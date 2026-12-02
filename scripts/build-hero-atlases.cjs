#!/usr/bin/env node
/*
 * Hero art pipeline.
 *
 * Default mode keeps the legacy runtime manifest validation intact.  The
 * `--provisional` mode ingests the canonical 1536×1024 source sheets under
 * art/src/, trims each cell by connected components, aligns the feet to
 * (128,236), and writes review-only sheets under art/provisional/.  It never
 * writes dist/ and never changes the source files.
 * `--integrate` promotes the approved provisional sheets into dist/ and emits
 * the runtime manifest.  It is deliberately explicit so an unapproved sheet
 * can never replace the live art by accident.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist', 'hero-atlas.json');
const ids = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];
const directionProfiles = {
  guardia: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'left', flipX: false }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
  explorador: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'right', flipX: true }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
  tejedor: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'right', flipX: true }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
  berserker: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'right', flipX: true }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
  sombra: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'left', flipX: false }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
  arcanista: { down: { row: 0, physical: 'front', flipX: false }, left: { row: 1, physical: 'right', flipX: true }, right: { row: 2, physical: 'right', flipX: false }, up: { row: 3, physical: 'back', flipX: false } },
};
const sourceIds = {
  guardia: 'cael',
  explorador: 'eiren',
  tejedor: 'soren',
  berserker: 'kaira',
  sombra: 'vesper',
  arcanista: 'nimra',
};
const cellSize = 256;
const alphaThreshold = 20;
const scaleBias = {
  guardia: 1,
  explorador: 0.96,
  tejedor: 1.05,
  berserker: 1.05,
  sombra: 0.75,
  arcanista: 0.82,
};

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function decodePng(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') {
    throw new Error(`${file}: no es PNG`);
  }
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    offset += 4;
    const type = bytes.subarray(offset, offset + 4).toString('ascii');
    offset += 4;
    const data = bytes.subarray(offset, offset + length);
    offset += length + 4;
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
  }
  if (bitDepth !== 8 || ![2, 6].includes(colorType)) {
    throw new Error(`${file}: requiere PNG RGB/RGBA de 8 bits`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const stride = width * channels;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const pixels = Buffer.alloc(width * height * 4);
  let cursor = 0;
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[cursor++];
    const scan = raw.subarray(cursor, cursor + stride);
    cursor += stride;
    const row = Buffer.alloc(stride);
    for (let x = 0; x < stride; x += 1) {
      const left = x >= channels ? row[x - channels] : 0;
      const up = previous[x] || 0;
      const upLeft = x >= channels ? previous[x - channels] || 0 : 0;
      const value = scan[x];
      row[x] = filter === 0
        ? value
        : filter === 1
          ? (value + left) & 255
          : filter === 2
            ? (value + up) & 255
            : filter === 3
              ? (value + Math.floor((left + up) / 2)) & 255
              : (value + paeth(left, up, upLeft)) & 255;
    }
    for (let x = 0; x < width; x += 1) {
      const source = x * channels;
      const target = (y * width + x) * 4;
      pixels[target] = row[source];
      pixels[target + 1] = row[source + 1];
      pixels[target + 2] = row[source + 2];
      pixels[target + 3] = channels === 4 ? row[source + 3] : 255;
    }
    previous = row;
  }
  return { width, height, pixels };
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const tag = Buffer.from(type, 'ascii');
  const result = Buffer.alloc(12 + data.length);
  result.writeUInt32BE(data.length, 0);
  tag.copy(result, 4);
  data.copy(result, 8);
  result.writeUInt32BE(crc32(Buffer.concat([tag, data])), 8 + data.length);
  return result;
}

function encodePng(image) {
  const { width, height, pixels } = image;
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    const row = y * (1 + width * 4);
    raw[row] = 0;
    pixels.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const signature = Buffer.from('89504e470d0a1a0a', 'hex');
  return Buffer.concat([
    signature,
    pngChunk('IHDR', header),
    pngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function rgba(image, x, y) {
  const i = (y * image.width + x) * 4;
  return image.pixels.subarray(i, i + 4);
}

function alphaAt(image, x, y) {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return 0;
  return image.pixels[(y * image.width + x) * 4 + 3];
}

function globalComponents(image) {
  const visited = new Uint8Array(image.width * image.height);
  const components = [];
  for (let y = 0; y < image.height; y += 1) {
    for (let x = 0; x < image.width; x += 1) {
      const start = y * image.width + x;
      if (visited[start]) continue;
      visited[start] = 1;
      if (alphaAt(image, x, y) <= alphaThreshold) continue;
      const queue = [start];
      let cursor = 0;
      let count = 0;
      let minX = x;
      let minY = y;
      let maxX = x;
      let maxY = y;
      let sumX = 0;
      let sumY = 0;
      while (cursor < queue.length) {
        const current = queue[cursor++];
        const cx = current % image.width;
        const cy = Math.floor(current / image.width);
        count += 1;
        sumX += cx;
        sumY += cy;
        minX = Math.min(minX, cx);
        minY = Math.min(minY, cy);
        maxX = Math.max(maxX, cx);
        maxY = Math.max(maxY, cy);
        const neighbours = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
        for (const [nx, ny] of neighbours) {
          if (nx < 0 || ny < 0 || nx >= image.width || ny >= image.height) continue;
          const ni = ny * image.width + nx;
          if (visited[ni]) continue;
          visited[ni] = 1;
          if (alphaAt(image, nx, ny) > alphaThreshold) queue.push(ni);
        }
      }
      const centroidX = sumX / count;
      const centroidY = sumY / count;
      components.push({
        count,
        minX,
        minY,
        maxX,
        maxY,
        col: Math.max(0, Math.min(5, Math.floor(centroidX / cellSize))),
        row: Math.max(0, Math.min(3, Math.floor(centroidY / cellSize))),
      });
    }
  }
  return components;
}

function componentsForCell(image, col, row, allComponents) {
  const components = allComponents.filter(component => component.col === col && component.row === row);
  if (!components.length) return { col, row, empty: true, components: 0, colors: 0, borderTouch: false };
  const minX = Math.min(...components.map(component => component.minX));
  const minY = Math.min(...components.map(component => component.minY));
  const maxX = Math.max(...components.map(component => component.maxX));
  const maxY = Math.max(...components.map(component => component.maxY));
  const footPixels = [];
  for (let x = minX; x <= maxX; x += 1) {
    if (alphaAt(image, x, maxY) > alphaThreshold) footPixels.push(x);
  }
  const margin = 4;
  const crop = {
    x: Math.max(0, minX - margin),
    y: Math.max(0, minY - margin),
    width: Math.min(image.width - Math.max(0, minX - margin), maxX - minX + 1 + margin * 2),
    height: Math.min(image.height - Math.max(0, minY - margin), maxY - minY + 1 + margin * 2),
  };
  const colors = new Set();
  for (let y = crop.y; y < crop.y + crop.height; y += 1) {
    for (let x = crop.x; x < crop.x + crop.width; x += 1) {
      const pixel = rgba(image, x, y);
      if (pixel[3] > alphaThreshold) colors.add(`${pixel[0]},${pixel[1]},${pixel[2]},${pixel[3]}`);
    }
  }
  const cellX = col * cellSize;
  const cellY = row * cellSize;
  const borderTouch = components.some(component => (
    component.minX <= cellX || component.minY <= cellY
      || component.maxX >= cellX + cellSize - 1
      || component.maxY >= cellY + cellSize - 1
  ));
  return {
    col,
    row,
    empty: false,
    components: components.length,
    componentPixels: components.reduce((sum, component) => sum + component.count, 0),
    colors: colors.size,
    borderTouch,
    before: {
      footX: footPixels.length ? footPixels.reduce((sum, value) => sum + value, 0) / footPixels.length - cellX : 128,
      footY: maxY - cellY,
      height: maxY - minY + 1,
    },
    bbox: { minX, minY, maxX, maxY },
    crop,
  };
}

function analyzeSheet(image) {
  if (image.width !== cellSize * 6 || image.height !== cellSize * 4) {
    throw new Error(`Hoja ${image.width}×${image.height}; se esperaba 1536×1024`);
  }
  const allComponents = globalComponents(image);
  const cells = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) cells.push(componentsForCell(image, col, row, allComponents));
  }
  return cells;
}

function cellMask(image, col, row) {
  const mask = new Uint8Array(cellSize * cellSize);
  const x0 = col * cellSize;
  const y0 = row * cellSize;
  for (let y = 0; y < cellSize; y += 1) {
    for (let x = 0; x < cellSize; x += 1) {
      mask[y * cellSize + x] = alphaAt(image, x0 + x, y0 + y) > alphaThreshold ? 1 : 0;
    }
  }
  return mask;
}

function iou(first, second, mirrored = false) {
  let intersection = 0;
  let union = 0;
  for (let y = 0; y < cellSize; y += 1) {
    for (let x = 0; x < cellSize; x += 1) {
      const a = first[y * cellSize + x];
      const bx = mirrored ? cellSize - 1 - x : x;
      const b = second[y * cellSize + bx];
      if (a && b) intersection += 1;
      if (a || b) union += 1;
    }
  }
  return union ? intersection / union : 1;
}

function rowComparison(image, leftRow = 1, rightRow = 2) {
  let direct = 0;
  let mirrored = 0;
  for (let col = 0; col < 6; col += 1) {
    const left = cellMask(image, col, leftRow);
    const right = cellMask(image, col, rightRow);
    direct += iou(left, right, false);
    mirrored += iou(left, right, true);
  }
  return { direct: direct / 6, mirrored: mirrored / 6, gap: mirrored / 6 - direct / 6 };
}

function maskDifference(image, row, a, b) {
  const first = cellMask(image, a, row);
  const second = cellMask(image, b, row);
  let changed = 0;
  let total = 0;
  for (let i = 0; i < first.length; i += 1) {
    if (first[i] || second[i]) total += 1;
    if (first[i] !== second[i]) changed += 1;
  }
  return total ? changed / total : 0;
}

function pivotVariance(cells) {
  const values = cells.filter(cell => !cell.empty).map(cell => cell.before.footY);
  if (!values.length) return 0;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  return Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
}

function detectRenderMode(image) {
  const colors = new Set();
  let nonBinaryAlpha = false;
  for (let y = 0; y < Math.min(image.height, cellSize); y += 1) {
    for (let x = 0; x < Math.min(image.width, cellSize); x += 1) {
      const p = rgba(image, x, y);
      colors.add(`${p[0]},${p[1]},${p[2]},${p[3]}`);
      if (p[3] > 0 && p[3] < 255) nonBinaryAlpha = true;
    }
  }
  return colors.size <= 512 && !nonBinaryAlpha ? 'nearest' : 'linear';
}

function median(values) {
  if (!values.length) return 0;
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

function chooseScale(cells, id) {
  const valid = cells.filter(cell => !cell.empty);
  if (!valid.length) return 1;
  const fit = Math.min(...valid.map(cell => Math.min((cellSize - 8) / cell.crop.width, (cellSize - 20) / cell.crop.height)));
  const reference = Math.min(
    (cellSize - 8) / median(valid.map(cell => cell.crop.width)),
    (cellSize - 20) / median(valid.map(cell => cell.crop.height)),
  );
  return Math.max(0.1, Math.min(fit * 0.96, reference * scaleBias[id]));
}

function sampleLinear(image, x, y) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = x - x0;
  const ty = y - y0;
  const samples = [[x0, y0], [x0 + 1, y0], [x0, y0 + 1], [x0 + 1, y0 + 1]];
  const weights = [(1 - tx) * (1 - ty), tx * (1 - ty), (1 - tx) * ty, tx * ty];
  const out = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i += 1) {
    const [sx, sy] = samples[i];
    const p = rgba(image, Math.max(0, Math.min(image.width - 1, sx)), Math.max(0, Math.min(image.height - 1, sy)));
    const alpha = p[3] / 255;
    out[0] += p[0] * alpha * weights[i];
    out[1] += p[1] * alpha * weights[i];
    out[2] += p[2] * alpha * weights[i];
    out[3] += p[3] * weights[i];
  }
  if (out[3] > 0) {
    const alpha = out[3] / 255;
    out[0] /= alpha;
    out[1] /= alpha;
    out[2] /= alpha;
  }
  return out.map(value => Math.max(0, Math.min(255, Math.round(value))));
}

function drawCell(source, target, analysis, scale, mode, destX, destY) {
  if (analysis.empty) return { pivot: [128, 236], drawn: false };
  const crop = analysis.crop;
  const width = Math.max(1, Math.round(crop.width * scale));
  const height = Math.max(1, Math.round(crop.height * scale));
  const footX = analysis.col * cellSize + analysis.before.footX;
  const footY = analysis.row * cellSize + analysis.before.footY;
  let x = Math.round(128 - (footX - crop.x) * scale);
  let y = Math.round(236 - (footY - crop.y) * scale);
  x = Math.max(4, Math.min(cellSize - width - 4, x));
  y = Math.max(4, Math.min(cellSize - height - 4, y));
  for (let dy = 0; dy < height; dy += 1) {
    for (let dx = 0; dx < width; dx += 1) {
      const sx = crop.x + (dx + 0.5) / scale - 0.5;
      const sy = crop.y + (dy + 0.5) / scale - 0.5;
      const pixel = mode === 'nearest'
        ? rgba(source, Math.max(0, Math.min(source.width - 1, Math.round(sx))), Math.max(0, Math.min(source.height - 1, Math.round(sy))))
        : sampleLinear(source, sx, sy);
      const tx = destX + x + dx;
      const ty = destY + y + dy;
      if (tx < 0 || ty < 0 || tx >= target.width || ty >= target.height) continue;
      const index = (ty * target.width + tx) * 4;
      target.pixels[index] = pixel[0];
      target.pixels[index + 1] = pixel[1];
      target.pixels[index + 2] = pixel[2];
      target.pixels[index + 3] = pixel[3];
    }
  }
  return { pivot: [destX + 128, destY + 236], drawn: true, width, height };
}

function alignRenderedCell(target, destX, destY) {
  const tile = Buffer.alloc(cellSize * cellSize * 4);
  for (let y = 0; y < cellSize; y += 1) {
    const sourceOffset = ((destY + y) * target.width + destX) * 4;
    tile.set(target.pixels.subarray(sourceOffset, sourceOffset + cellSize * 4), y * cellSize * 4);
  }
  let minX = cellSize;
  let minY = cellSize;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < cellSize; y += 1) {
    for (let x = 0; x < cellSize; x += 1) {
      if (tile[(y * cellSize + x) * 4 + 3] <= alphaThreshold) continue;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  if (maxX < 0) return { footX: 128, footY: 236 };
  const bottom = [];
  for (let x = minX; x <= maxX; x += 1) {
    if (tile[(maxY * cellSize + x) * 4 + 3] > alphaThreshold) bottom.push(x);
  }
  const footX = bottom.length ? bottom.reduce((sum, value) => sum + value, 0) / bottom.length : 128;
  let dx = Math.round(128 - footX);
  let dy = Math.round(236 - maxY);
  if (minX + dx < 4) dx += 4 - (minX + dx);
  if (maxX + dx > cellSize - 4) dx -= maxX + dx - (cellSize - 4);
  if (minY + dy < 4) dy += 4 - (minY + dy);
  if (maxY + dy > cellSize - 4) dy -= maxY + dy - (cellSize - 4);
  const aligned = Buffer.alloc(tile.length);
  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const sourceIndex = (y * cellSize + x) * 4;
      const tx = x + dx;
      const ty = y + dy;
      if (tx < 0 || ty < 0 || tx >= cellSize || ty >= cellSize) continue;
      const targetIndex = (ty * cellSize + tx) * 4;
      tile.copy(aligned, targetIndex, sourceIndex, sourceIndex + 4);
    }
  }
  for (let y = 0; y < cellSize; y += 1) {
    const targetOffset = ((destY + y) * target.width + destX) * 4;
    target.pixels.set(aligned.subarray(y * cellSize * 4, (y + 1) * cellSize * 4), targetOffset);
  }
  return { footX: footX + dx, footY: maxY + dy };
}

function renderSheet(source, cells, id) {
  const target = { width: cellSize * 6, height: cellSize * 4, pixels: Buffer.alloc(cellSize * 6 * cellSize * 4 * 4) };
  const scale = chooseScale(cells, id);
  const mode = detectRenderMode(source);
  const pivots = [];
  for (const cell of cells) {
    const destX = cell.col * cellSize;
    const destY = cell.row * cellSize;
    drawCell(source, target, cell, scale, mode, destX, destY);
    const aligned = alignRenderedCell(target, destX, destY);
    pivots.push({ pivot: [destX + aligned.footX, destY + aligned.footY], drawn: !cell.empty });
  }
  return { target, scale, mode, pivots };
}

function outputMetrics(image) {
  const cells = analyzeSheet(image);
  return {
    footY: cells.filter(cell => !cell.empty).map(cell => cell.before.footY),
    borderTouchCount: cells.filter(cell => cell.borderTouch).length,
    emptyCells: cells.filter(cell => cell.empty).map(cell => cell.row * 6 + cell.col + 1),
    colors: cells.reduce((sum, cell) => sum + cell.colors, 0),
  };
}

function walkEvaluation(image, cells) {
  const direction = rowComparison(image);
  const loopError = [0, 1, 2, 3].reduce((sum, row) => sum + maskDifference(image, row, 4, 1), 0) / 4;
  return {
    direction,
    pivotVariance: Number(pivotVariance(cells).toFixed(3)),
    loopError: Number(loopError.toFixed(3)),
    score: Number((direction.gap - loopError - pivotVariance(cells) / 100).toFixed(4)),
  };
}

function chooseWalkSource(sourceId) {
  const candidates = [`art/src/${sourceId}/walk.png`];
  if (['cael', 'eiren'].includes(sourceId) && fs.existsSync(path.join(root, 'art', 'src', sourceId, 'walk-v2.png'))) {
    candidates.push(`art/src/${sourceId}/walk-v2.png`);
  }
  const evaluated = candidates.map(relative => {
    const file = path.join(root, relative);
    const image = decodePng(file);
    const cells = analyzeSheet(image);
    return { relative, image, cells, metrics: walkEvaluation(image, cells) };
  });
  evaluated.sort((a, b) => b.metrics.score - a.metrics.score);
  return { chosen: evaluated[0], candidates: evaluated.map(candidate => ({ file: candidate.relative, metrics: candidate.metrics })) };
}

function sourceHash(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function buildProvisional() {
  const outputDir = path.join(root, 'art', 'provisional');
  fs.mkdirSync(outputDir, { recursive: true });
  const manifest = {
    version: 2,
    status: 'PROVISIONAL_PENDING_VISUAL_APPROVAL',
    cell: [cellSize, cellSize],
    pivot: [128, 236],
    note: 'Resultados reproducibles fuera de dist; no son runtime hasta aprobar la hoja visual.',
    heroes: {},
  };
  const report = {
    version: 1,
    generatedAt: new Date().toISOString(),
    threshold: alphaThreshold,
    cell: [cellSize, cellSize],
    sheets: {},
  };
  for (const id of ids) {
    const sourceId = sourceIds[id];
    const combatRelative = `art/src/${sourceId}/combat.png`;
    const combatFile = path.join(root, combatRelative);
    const walkChoice = chooseWalkSource(sourceId);
    const combat = decodePng(combatFile);
    const combatCells = analyzeSheet(combat);
    const combatRender = renderSheet(combat, combatCells, id);
    const walkRender = renderSheet(walkChoice.chosen.image, walkChoice.chosen.cells, id);
    const combatOut = path.join(outputDir, `${id}-combat.png`);
    const walkOut = path.join(outputDir, `${id}-walk.png`);
    fs.writeFileSync(combatOut, encodePng(combatRender.target));
    fs.writeFileSync(walkOut, encodePng(walkRender.target));
    const combatRelativeOut = path.relative(root, combatOut).replaceAll(path.sep, '/');
    const walkRelativeOut = path.relative(root, walkOut).replaceAll(path.sep, '/');
    const walkRelative = walkChoice.chosen.relative;
    const directions = directionProfiles[id];
    const mirroredDirections = Object.entries(directions).filter(([, value]) => value.flipX).map(([name]) => name);
    const horizontalOffsets = walkChoice.chosen.cells.map(cell => Number((cell.before.footX - 128).toFixed(2)));
    manifest.heroes[id] = {
      sourceId,
      sources: { combat: combatRelative, walk: walkRelative },
      outputs: { combat: combatRelativeOut, walk: walkRelativeOut },
      grid: [6, 4],
      pivot: [128, 236],
      scale: { combat: Number(combatRender.scale.toFixed(4)), walk: Number(walkRender.scale.toFixed(4)) },
      render: { combat: combatRender.mode, walk: walkRender.mode },
      fps: { combat: 10, walk: 9 },
      loop: { walk: [1, 2, 3, 4], rest: 0 },
      impactFrame: 2,
      fxAnchor: { x: 128, y: 116 },
      horizontalOffsets,
      fxBaked: { combat: true, walk: false },
      directions,
      activeFrames: [1, 2, 3, 4],
      contacts: [1, 3],
      orientationSource: 'physical-row-map-v1',
      mirroredDirections,
      walkCandidates: walkChoice.candidates,
      poseMap: `art/pose-map/${id}.json`,
      status: 'provisional-pending-visual-approval',
      sourceSha256: { combat: sourceHash(combatFile), walk: sourceHash(path.join(root, walkRelative)) },
    };
    report.sheets[`${id}/combat`] = {
      id,
      source: combatRelative,
      output: combatRelativeOut,
      grid: [6, 4],
      sourceSha256: sourceHash(combatFile),
      before: {
        borderTouchCount: combatCells.filter(cell => cell.borderTouch).length,
        footY: combatCells.filter(cell => !cell.empty).map(cell => cell.before.footY),
        emptyCells: combatCells.filter(cell => cell.empty).map(cell => cell.row * 6 + cell.col + 1),
        colors: combatCells.reduce((sum, cell) => sum + cell.colors, 0),
      },
      after: outputMetrics(combatRender.target),
      components: combatCells.map(cell => cell.components),
      render: combatRender.mode,
      fxBaked: true,
    };
    report.sheets[`${id}/walk`] = {
      id,
      source: walkRelative,
      output: walkRelativeOut,
      grid: [6, 4],
      sourceSha256: sourceHash(path.join(root, walkRelative)),
      before: {
        borderTouchCount: walkChoice.chosen.cells.filter(cell => cell.borderTouch).length,
        footY: walkChoice.chosen.cells.filter(cell => !cell.empty).map(cell => cell.before.footY),
        emptyCells: walkChoice.chosen.cells.filter(cell => cell.empty).map(cell => cell.row * 6 + cell.col + 1),
        colors: walkChoice.chosen.cells.reduce((sum, cell) => sum + cell.colors, 0),
      },
      after: outputMetrics(walkRender.target),
      components: walkChoice.chosen.cells.map(cell => cell.components),
      render: walkRender.mode,
      fxBaked: false,
      walkSelection: walkChoice.candidates,
      mirroredDirections,
      cycle: [1, 2, 3, 4],
      rest: 0,
    };
  }
  fs.writeFileSync(path.join(outputDir, 'hero-atlas.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  fs.writeFileSync(path.join(root, 'docs', 'ART-REPORT.md'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Provisional art written: ${path.relative(root, outputDir)}`);
  console.log(`Report written: ${path.relative(root, path.join(root, 'docs', 'ART-REPORT.md'))}`);
}

function buildRuntimeManifest() {
  const provisionalFile = path.join(root, 'art', 'provisional', 'hero-atlas.json');
  if (!fs.existsSync(provisionalFile)) {
    throw new Error('Falta art/provisional/hero-atlas.json. Ejecuta --provisional antes de integrar.');
  }
  const provisional = JSON.parse(fs.readFileSync(provisionalFile, 'utf8'));
  if (provisional.status !== 'PROVISIONAL_PENDING_VISUAL_APPROVAL') {
    throw new Error(`Estado de arte inesperado: ${provisional.status}`);
  }
  const combatDir = path.join(root, 'dist', 'combat-heroes');
  const walkDir = path.join(root, 'dist', 'hero-walk');
  fs.mkdirSync(combatDir, { recursive: true });
  fs.mkdirSync(walkDir, { recursive: true });
  const heroes = {};
  for (const id of ids) {
    const source = provisional.heroes[id];
    if (!source) throw new Error(`Falta ${id} en el manifiesto provisional`);
    const combatSource = path.join(root, source.outputs.combat);
    const walkSource = path.join(root, source.outputs.walk);
    if (!fs.existsSync(combatSource) || !fs.existsSync(walkSource)) {
      throw new Error(`Faltan hojas provisionales para ${id}`);
    }
    const combatTarget = path.join(combatDir, `${id}.png`);
    const walkTarget = path.join(walkDir, `${id}.png`);
    fs.copyFileSync(combatSource, combatTarget);
    fs.copyFileSync(walkSource, walkTarget);
    const poseMapFile = path.join(root, source.poseMap);
    const poseMap = JSON.parse(fs.readFileSync(poseMapFile, 'utf8'));
    const combatSize = pngSize(combatTarget);
    const walkSize = pngSize(walkTarget);
    const walkGrid = source.walkGrid || source.grid;
    assertAtlasGrid(combatTarget, source.grid, `${id} combate`);
    assertAtlasGrid(walkTarget, walkGrid, `${id} caminar`);
    heroes[id] = {
      id,
      sourceId: source.sourceId,
      combat: {
        file: `combat-heroes/${id}.png`,
        grid: source.grid,
        width: combatSize.width,
        height: combatSize.height,
        scale: source.scale.combat,
        fps: source.fps.combat,
        pivot: source.pivot,
        fxAnchor: source.fxAnchor,
        horizontalOffsets: source.horizontalOffsets,
        fxBaked: source.fxBaked.combat,
        render: source.render.combat,
      },
      walk: {
        file: `hero-walk/${id}.png`,
        grid: walkGrid,
        width: walkSize.width,
        height: walkSize.height,
        scale: source.scale.walk,
        fps: source.fps.walk,
        pivot: source.pivot,
        loop: source.loop.walk,
        rest: source.loop.rest,
        directions: source.directions,
        activeFrames: source.activeFrames,
        contacts: source.contacts,
        orientationSource: source.orientationSource,
        mirroredDirections: source.mirroredDirections,
        fxBaked: source.fxBaked.walk,
        render: source.render.walk,
        source: source.sources.walk,
      },
      states: Object.fromEntries(Object.entries(poseMap.states).map(([state, frames]) => [state, frames.map(frame => frame - 1)])),
      techniqueName: poseMap.techniqueName,
      impactFrame: poseMap.impactFrame,
      poseMap: `art/pose-map/${id}.json`,
      approach: ['tejedor', 'arcanista', 'explorador'].includes(id) ? 'ranged' : ['sombra', 'berserker', 'guardia'].includes(id) ? 'melee' : 'caster',
      status: 'integrated-approved',
      sourceSha256: source.sourceSha256,
    };
  }
  const manifest = {
    version: 3,
    status: 'APPROVED_ART_INTEGRATED',
    approvedAt: new Date().toISOString(),
    cell: [cellSize, cellSize],
    pivot: [128, 236],
    note: 'Hojas aprobadas: atlas de combate y exploración 6×4. Las variantes avanzadas sin playableId conservan el marcador procedural documentado.',
    heroes,
  };
  fs.writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Runtime art integrated: ${path.relative(root, output)}`);
}

function pngSize(file) {
  const bytes = fs.readFileSync(file);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function assertAtlasGrid(file, grid, label) {
  if (!Array.isArray(grid) || grid.length !== 2 || !grid.every(value => Number.isInteger(value) && value > 0)) {
    throw new Error(`${label}: cuadrícula inválida`);
  }
  const size = pngSize(file);
  if (!size || size.width % grid[0] !== 0 || size.height % grid[1] !== 0) {
    throw new Error(`${label}: ${size?.width || 0}×${size?.height || 0} no es divisible por ${grid[0]}×${grid[1]}`);
  }
}

if (process.argv.includes('--provisional')) {
  buildProvisional();
  process.exit(0);
}

if (process.argv.includes('--integrate')) {
  buildRuntimeManifest();
  process.exit(0);
}

const heroes = {};
for (const id of ids) {
  const file = path.join(root, 'dist', 'combat-heroes', `${id}.png`);
  if (!fs.existsSync(file)) throw new Error(`Falta la hoja de combate: ${file}`);
  const size = pngSize(file);
  if (!size) throw new Error(`${id}: el archivo no es un PNG válido`);
  if (size.width < 4 || size.height < 1) throw new Error(`${id}: dimensiones inválidas`);
  heroes[id] = {
    file: `combat-heroes/${id}.png`,
    grid: [4, 1],
    poses: ['idle', 'windup', 'strike', 'hurt', 'critical'],
    poseFrames: { critical: 3 },
    directions: ['down', 'left', 'right', 'up'],
    walkGrid: [6, 4],
    status: 'placeholder-approved-sheet',
    source: `art/src/${sourceIds[id]}/combat.png`,
    width: size.width,
    height: size.height,
  };
}

const manifest = {
  version: 1,
  status: 'PLACEHOLDER_ART_PENDING_APPROVAL',
  note: 'No se sustituyen hojas ni se generan variantes finales sin aprobación de arte.',
  heroes,
};

fs.writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Manifest written: ${path.relative(root, output)}`);
