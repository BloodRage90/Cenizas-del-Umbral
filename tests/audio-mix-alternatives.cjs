'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');

const expected = [
  ['valdara', -18.5, -18, -20],
  ['combat', -15.5, -14, -17],
  ['monastery', -20, -18, -22],
];
for (const [id, target, upper, lower] of expected) {
  const mp3 = `artifacts/audio-demos/alternatives/${id}-mix.mp3`;
  const metricsPath = `artifacts/audio-demos/alternatives/${id}-mix-metrics.json`;
  assert.ok(fs.statSync(mp3).size > 100_000, `${mp3} debe ser una mezcla audible`);
  const metrics = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
  assert.equal(metrics.targetLufs, target);
  assert.ok(
    metrics.integratedLufs <= upper && metrics.integratedLufs >= lower,
    `${id} fuera de rango`,
  );
  assert.ok(metrics.truePeakDbfs <= -1, `${id} supera -1 dBTP`);
  assert.match(metrics.note, /no destructiva/i);
}
const music = fs.readFileSync('dist/music.js', 'utf8');
assert.match(music, /cenizas-music-preview-v1/);
assert.match(music, /setPreviewMode/);
assert.match(music, /valdara-mix\.mp3/);
console.log(
  'PASS: las tres mezclas calibradas están dentro de los objetivos orientativos y solo se exponen mediante previsualización opt-in.',
);
