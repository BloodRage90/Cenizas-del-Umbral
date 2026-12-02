'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const page = fs.readFileSync('art/locomotion-review.html', 'utf8');
const server = fs.readFileSync('scripts/serve-review.cjs', 'utf8');
const archive = fs.statSync('artifacts/locomotion-review.zip');

for (const id of [
  'guardia',
  'explorador',
  'tejedor',
  'berserker',
  'sombra',
  'arcanista',
  'elara',
]) {
  assert.match(page, new RegExp(id), `falta ${id} en la revisión visual`);
}
for (const control of [
  'hero-select',
  'direction-select',
  'background-select',
  'play',
  'previous',
  'next',
  'speed',
  'pivot',
  'contacts',
  'compare',
]) {
  assert.match(page, new RegExp(`id="${control}"`), `falta el control ${control}`);
}
assert.match(page, /prefers-reduced-motion: reduce/);
assert.match(page, /requestAnimationFrame/);
assert.match(page, /6×4 físico/);
assert.match(page, /Recorte 5×4 anterior/);
assert.match(page, /aria-live="polite"/);
assert.match(server, /path\.resolve\(__dirname, '\.\.'\)/);
assert.match(server, /locomotion-review\.html/);
assert.ok(archive.size > 100_000, 'el paquete de locomoción debe contener capturas y clips');

console.log(
  'PASS: la hoja de revisión cubre protagonistas, direcciones, pausa, pasos, pivote, contactos y comparación histórica.',
);
