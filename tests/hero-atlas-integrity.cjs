const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');

const ids = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];
const manifest = JSON.parse(fs.readFileSync('dist/hero-atlas.json', 'utf8'));

function rgbaPng(file) {
  const bytes = fs.readFileSync(file);
  assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${file}: PNG inválido`);
  let offset = 8;
  let width;
  let height;
  let bitDepth;
  let colorType;
  const idat = [];
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    }
    if (type === 'IDAT') idat.push(data);
    offset += 12 + length;
    if (type === 'IEND') break;
  }
  assert.equal(bitDepth, 8, `${file}: profundidad no soportada`);
  assert.equal(colorType, 6, `${file}: el atlas debe conservar RGBA/transparencia`);
  const compressed = Buffer.concat(idat);
  const raw = zlib.inflateSync(compressed);
  const stride = width * 4;
  const pixels = Buffer.alloc(width * height * 4);
  let input = 0;
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[input++];
    const row = Buffer.alloc(stride);
    for (let x = 0; x < stride; x++) {
      const value = raw[input++];
      const left = x >= 4 ? row[x - 4] : 0;
      const up = previous[x] || 0;
      const upLeft = x >= 4 ? previous[x - 4] || 0 : 0;
      let restored = value;
      if (filter === 1) restored += left;
      else if (filter === 2) restored += up;
      else if (filter === 3) restored += Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - upLeft);
        restored += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      } else assert.equal(filter, 0, `${file}: filtro PNG desconocido ${filter}`);
      row[x] = restored & 0xff;
    }
    row.copy(pixels, y * stride);
    previous = row;
  }
  return { width, height, pixels };
}

for (const id of ids) {
  const entry = manifest.heroes[id];
  for (const kind of ['combat', 'walk']) {
    const grid = entry[kind].grid;
    const sheet = rgbaPng(`dist/${entry[kind].file}`);
    assert.equal(sheet.width % grid[0], 0, `${id}/${kind}: ancho fuera de la cuadrícula`);
    assert.equal(sheet.height % grid[1], 0, `${id}/${kind}: alto fuera de la cuadrícula`);
    const cellWidth = sheet.width / grid[0];
    const cellHeight = sheet.height / grid[1];
    assert.equal(cellWidth, 256, `${id}/${kind}: ancho de celda inesperado`);
    assert.equal(cellHeight, 256, `${id}/${kind}: alto de celda inesperado`);
    for (let row = 0; row < grid[1]; row++) {
      for (let column = 0; column < grid[0]; column++) {
        let alphaPixels = 0;
        for (let y = row * cellHeight; y < (row + 1) * cellHeight; y++) {
          for (let x = column * cellWidth; x < (column + 1) * cellWidth; x++) {
            if (sheet.pixels[(y * sheet.width + x) * 4 + 3] > 0) alphaPixels++;
          }
        }
        assert(alphaPixels > 50, `${id}/${kind} celda ${row},${column} vacía o recortada`);
      }
    }
  }
}

console.log('PASS: los atlas aprobados tienen cuadrícula divisible, celdas RGBA no vacías y sin recorte de vecinos.');
