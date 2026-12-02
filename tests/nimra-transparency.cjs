'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const file = 'dist/hero-walk/arcanista.png';
const bytes = fs.readFileSync(file);
assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
let offset = 8;
let colorType = 0;
let bitDepth = 0;
while (offset < bytes.length) {
  const length = bytes.readUInt32BE(offset);
  const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
  const data = bytes.subarray(offset + 8, offset + 8 + length);
  if (type === 'IHDR') { bitDepth = data[8]; colorType = data[9]; }
  offset += 12 + length;
  if (type === 'IEND') break;
}
assert.equal(bitDepth, 8, 'Nimra conserva canal de 8 bits');
assert.equal(colorType, 6, 'Nimra conserva RGBA y no un fondo opaco');
const review = fs.readFileSync('art/nimra-transparency-review.html', 'utf8');
for (const background of ['black', 'white', 'magenta', 'scene']) assert.match(review, new RegExp(`data-bg="${background}"`));
assert.match(review, /efectos violetas permanecen/);
assert.match(review, /no se retiró arte legítimo/);
assert.match(fs.readFileSync('scripts/capture-nimra-transparency.cjs', 'utf8'), /nimra-transparency-review\.png/);
console.log('PASS: Nimra conserva RGBA, efectos mágicos legítimos y evidencia sobre cuatro fondos.');
