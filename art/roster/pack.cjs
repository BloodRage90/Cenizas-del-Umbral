// Extract independent ImageGen poses. Find clear gutters near the planned grid,
// measure alpha bounds, and register on the foot line, never on the frame top.
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
async function draw({ src, cols, rows, kind, names, custom }) {
  const art = new Image();
  art.src = src;
  await art.decode();
  const w = art.width,
    h = art.height;
  const input = document.createElement('canvas');
  input.width = w;
  input.height = h;
  const raw = input.getContext('2d');
  raw.drawImage(art, 0, 0);
  const data = raw.getImageData(0, 0, w, h);
  const alpha = (x, y) => data.data[(y * w + x) * 4 + 3];
  const grid = (size, count, evaluate) => {
    const seams = [0];
    for (let k = 1; k < count; k++) {
      const mid = Math.round((k * size) / count);
      let best = Infinity,
        boundary = mid;
      for (
        let i = mid - Math.floor((0.31 * size) / count);
        i <= mid + Math.floor((0.31 * size) / count);
        i++
      ) {
        const score = evaluate(i) + 0.001 * Math.abs(i - mid);
        if (score < best) {
          best = score;
          boundary = i;
        }
      }
      seams.push(boundary);
    }
    return [...seams, size];
  };
  const ys =
    custom?.y ||
    grid(h, rows, (y) => {
      let a = 0;
      for (let i = 0; i < w; i++) a += alpha(i, y) > 80;
      return a;
    });
  // A straight crop can sever a spear that crosses an adjacent cell.
  // Assign connected ink to its owner before extracting these interleaved sheets.
  const labels = new Uint8Array(w * h);
  if (custom?.connected) {
    const pending = new Uint32Array(w * h);
    for (let start = 0; start < w * h; start++) {
      if (labels[start] || data.data[start * 4 + 3] < 24) continue;
      pending[0] = start;
      labels[start] = 255;
      let end = 1,
        sx = 0,
        sy = 0;
      for (let i = 0; i < end; i++) {
        const pos = pending[i],
          x = pos % w,
          y = Math.floor(pos / w);
        sx += x;
        sy += y;
        for (const d of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
          const j = pos + d;
          if (labels[j] || !(data.data[j * 4 + 3] >= 24)) continue;
          labels[j] = 255;
          pending[end++] = j;
        }
      }
      if (end >= 45) {
        const owner =
          1 + Math.floor(((sx / end) * cols) / w) + cols * Math.floor(((sy / end) * rows) / h);
        for (let i = 0; i < end; i++) labels[pending[i]] = owner;
      }
    }
  }
  const result = [];
  const [cx, cy, foot, size] =
    kind === 'enemy'
      ? [176, 152, 142, 131]
      : kind === 'fight'
        ? [192, 144, 134, 105]
        : [128, 128, 119, 108];
  const batch = rows / names.length;
  for (let idx = 0; idx < names.length; idx++) {
    if (!names[idx]) continue;
    const frames = [];
    for (let row = idx * batch; row < (idx + 1) * batch; row++) {
      const top = ys[row],
        bottom = ys[row + 1];
      const xs =
        custom?.[row] ||
        grid(w, cols, (x) => {
          let a = 0;
          for (let j = top; j < bottom; j++) a += alpha(x, j) > 80;
          return a;
        });
      for (let col = 0; col < cols; col++) {
        const index = 1 + row * cols + col;
        const start = custom?.connected ? 0 : xs[col],
          end = custom?.connected ? w : xs[col + 1];
        let x0 = w,
          x1 = 0,
          y0 = h,
          y1 = 0;
        for (let y = custom?.connected ? 0 : top; y < (custom?.connected ? h : bottom); y++)
          for (let x = start; x < end; x++)
            if ((!custom?.connected || labels[y * w + x] === index) && alpha(x, y) > 108) {
              x0 = Math.min(x, x0);
              x1 = Math.max(x, x1);
              y0 = Math.min(y, y0);
              y1 = Math.max(y, y1);
            }
        if (x0 >= x1 || y0 >= y1) throw Error(names[idx] + ' missing pose ' + row + '/' + col);
        let sum = 0,
          n = 0;
        for (let y = Math.round(y1 - (y1 - y0) * 0.09); y <= y1; y++)
          for (let x = x0; x <= x1; x++)
            if (alpha(x, y) > 140) {
              n++;
              sum += x;
            }
        const mid = (x0 + x1) / 2;
        const pivot = kind === 'person' && n ? mid * 0.28 + (0.72 * sum) / n : mid;
        frames.push({
          index,
          x0,
          y0,
          w: x1 - x0 + 1,
          h: y1 - y0 + 1,
          pivot,
          touch: x0 === start || x1 === end - 1 || y0 === top || y1 === bottom - 1,
        });
      }
    }
    const out = document.createElement('canvas');
    out.width = cols * cx;
    out.height = batch * cy;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const heights = frames.map((f) => f.h).sort((a, b) => b - a);
    const unit = heights[kind === 'fight' ? 2 : Math.floor(heights.length * 0.22)];
    for (const [k, f] of frames.entries()) {
      const scale = Math.min(
        (cx / 2 - 2) / Math.max(f.pivot - f.x0, f.x0 + f.w - f.pivot),
        (foot - 2) / f.h,
        size / (kind === 'person' ? f.h : unit),
      );
      f.height = Math.round(f.h * scale);
      let tile = art;
      if (custom?.connected) {
        tile = document.createElement('canvas');
        tile.width = f.w;
        tile.height = f.h;
        const clip = tile.getContext('2d');
        const pixels = raw.getImageData(f.x0, f.y0, f.w, f.h);
        for (let y = 0; y < f.h; y++)
          for (let x = 0; x < f.w; x++) {
            const owner = labels[(f.y0 + y) * w + x + f.x0];
            if (owner && owner !== f.index) pixels.data[(y * f.w + x) * 4 + 3] = 0;
          }
        clip.putImageData(pixels, 0, 0);
      }
      ctx.drawImage(
        tile,
        tile === art ? f.x0 : 0,
        tile === art ? f.y0 : 0,
        f.w,
        f.h,
        (k % cols) * cx + cx / 2 + (f.x0 - f.pivot) * scale,
        Math.floor(k / cols) * cy + foot - f.h * scale,
        f.w * scale,
        f.h * scale,
      );
    }
    result.push({
      name: names[idx],
      bytes: out.toDataURL('image/webp', 0.95).split(',')[1],
      frames,
    });
  }
  return result;
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    const page = await browser.newPage();
    fs.mkdirSync('dist/roster', { recursive: true });
    const catalog = require('./layout.json');
    for (const [sheet, [kind, cols, rows, names, custom]] of Object.entries(catalog)) {
      if (process.argv[2] && !process.argv.slice(2).includes(sheet)) continue;
      const src =
        'data:image/png;base64,' +
        fs.readFileSync('art/roster/' + sheet + '.png').toString('base64');
      for (const { name, bytes, frames } of await page.evaluate(draw, {
        src,
        cols,
        rows,
        kind,
        names,
        custom,
      })) {
        console.log(name, frames.map((f) => f.height + (f.touch ? '!' : '')).join(' '));
        fs.writeFileSync('dist/roster/' + name + '.webp', Buffer.from(bytes, 'base64'));
      }
    }
  } finally {
    await browser.close();
  }
})();
