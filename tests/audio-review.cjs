'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const page = fs.readFileSync('art/audio-review.html', 'utf8');
const blocker = fs.readFileSync('docs/AUDIO-PIPELINE-BLOCKER.md', 'utf8');
for (const id of ['plaza', 'battle', 'monasterio']) {
  assert.match(page, new RegExp(`current-${id}`));
  assert.match(page, new RegExp(`dist/music/${id}\\.mp3`));
  assert.match(page, new RegExp(`new-${id}`));
  assert.match(page, new RegExp(`calibrated-${id}`));
}
assert.equal((page.match(/<audio\b/g) || []).length, 9);
assert.equal((page.match(/<audio\b[^>]*preload="none"/gs) || []).length, 9);
assert.equal((page.match(/data-version="actual"/g) || []).length, 3);
assert.equal((page.match(/data-version="nueva"/g) || []).length, 3);
assert.equal((page.match(/data-version="calibrada"/g) || []).length, 3);
assert.doesNotMatch(page, /Bloqueada:/);
assert.match(page, /addEventListener\('play'/);
assert.match(page, /Pausar todo/);
assert.match(page, /master-volume/);
assert.match(page, /equal-loudness/);
assert.match(page, /data-lufs="-16\.7"/);
assert.match(page, /data-target-lufs="-18\.4"/);
assert.match(page, /perceptualVolume/);
assert.match(page, /Sonoridad igualada por zona/);
assert.match(page, /AUDIO-PIPELINE-BLOCKER/);
assert.match(blocker, /cmake/);
assert.match(blocker, /sfizz-render/);
assert.match(blocker, /VSCO 2 CE/);

console.log(
  'PASS: la audición A/B/C ofrece nueve archivos reales, niveles documentados y pausa cruzada sin sustituir producción.',
);
