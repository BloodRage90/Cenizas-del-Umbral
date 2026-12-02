'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const zlib = require('node:zlib');

const manifest = JSON.parse(fs.readFileSync('dist/hero-atlas.json', 'utf8'));
const ids = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];
const names = ['down', 'left', 'right', 'up'];
const expectedMirrors = new Set(['explorador', 'tejedor', 'berserker', 'arcanista']);

function rgbaPng(file) {
  const bytes = fs.readFileSync(file);
  let offset = 8;
  let width = 0;
  let height = 0;
  const chunks = [];
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
    const data = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      assert.equal(data[8], 8, `${file}: se espera profundidad 8`);
      assert.equal(data[9], 6, `${file}: se espera RGBA`);
    }
    if (type === 'IDAT') chunks.push(data);
    offset += 12 + length;
    if (type === 'IEND') break;
  }
  const raw = zlib.inflateSync(Buffer.concat(chunks));
  const stride = width * 4;
  const pixels = Buffer.alloc(width * height * 4);
  let at = 0;
  let previous = Buffer.alloc(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[at++];
    const row = Buffer.alloc(stride);
    for (let x = 0; x < stride; x += 1) {
      const left = x >= 4 ? row[x - 4] : 0;
      const up = previous[x] || 0;
      const upLeft = x >= 4 ? previous[x - 4] || 0 : 0;
      let value = raw[at++];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += Math.floor((left + up) / 2);
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - upLeft);
        value += pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      } else assert.equal(filter, 0, `${file}: filtro PNG no soportado`);
      row[x] = value & 255;
    }
    row.copy(pixels, y * stride);
    previous = row;
  }
  return { width, height, pixels };
}

function maskSimilarity(sheet, rowA, rowB, mirrored) {
  const size = 256;
  let same = 0;
  let total = 0;
  const alpha = (row, x, y) => sheet.pixels[((row * size + y) * sheet.width + x) * 4 + 3] > 20;
  for (let y = 16; y < 240; y += 2) {
    for (let x = 8; x < 248; x += 2) {
      const otherX = mirrored ? size - 1 - x : x;
      const a = alpha(rowA, x, y);
      const b = alpha(rowB, otherX, y);
      if (a === b) same += 1;
      total += 1;
    }
  }
  return same / total;
}

for (const id of ids) {
  const directions = manifest.heroes[id].walk.directions;
  assert.deepEqual(Object.keys(directions).sort(), names.slice().sort(), `${id}: faltan direcciones`);
  for (const name of names) {
    assert.equal(Number.isInteger(directions[name].row), true, `${id}/${name}: fila explícita`);
    assert.equal(typeof directions[name].flipX, 'boolean', `${id}/${name}: flip explícito`);
    assert.deepEqual(manifest.heroes[id].walk.activeFrames, [1, 2, 3, 4]);
    assert.deepEqual(manifest.heroes[id].walk.contacts, [1, 3]);
  }
  const side = directions.left;
  const right = directions.right;
  assert.notEqual(side.row, right.row, `${id}: izquierda y derecha deben usar filas distintas`);
  assert.equal(side.flipX, expectedMirrors.has(id), `${id}: espejado izquierdo único y documentado`);
  assert.equal(right.flipX, false, `${id}: derecha no puede sufrir doble espejado`);
  const sheet = rgbaPng(`dist/${manifest.heroes[id].walk.file}`);
  const direct = maskSimilarity(sheet, side.row, right.row, false);
  const mirrored = maskSimilarity(sheet, side.row, right.row, true);
  if (expectedMirrors.has(id)) assert(direct + 0.08 >= mirrored, `${id}: las dos filas laterales deben ser la misma orientación física`);
  else assert(mirrored + 0.08 >= direct, `${id}: las filas laterales deben conservar orientación opuesta`);
}

assert.deepEqual(manifest.directionProfiles.npc.elara.left, { row: 1, physical: 'left', flipX: false });
const source = fs.readFileSync('dist/locomotion.js', 'utf8');
assert.match(source, /sprite\.walkDirections\?\./);
assert.match(source, /sprite\.heroProfile\?\.walkDirections\?\./);
assert.doesNotMatch(source, /mirroredDirections\)\.includes\(directionNames\[frameDirection\]\)/);
console.log('PASS: orientación física validada con máscaras de píxeles, filas, contactos y ausencia de doble espejado.');
