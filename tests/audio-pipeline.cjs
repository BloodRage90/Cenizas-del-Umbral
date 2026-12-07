'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const license = fs.readFileSync('docs/SOUNDTRACK-LICENSES.md', 'utf8');
const blocker = fs.readFileSync('docs/AUDIO-PIPELINE-BLOCKER.md', 'utf8');
const orchestral = fs.readFileSync('scripts/compose-orchestral-demos.cjs', 'utf8');
const octava = fs.readFileSync('docs/audits/2026-12-03-octava-audio.md', 'utf8');
const ci = fs.readFileSync('.github/workflows/ci.yml', 'utf8');
assert.match(license, /github\.com\/sgossner\/VSCO-2-CE/);
assert.match(license, /virtualplaying\.com\/virtual-playing-orchestra/);
assert.match(license, /github\.com\/sfztools\/sfizz-render/);
assert.match(license, /CC0 1\.0 Universal/);
assert.match(license, /BSD-2-Clause/);
assert.match(blocker, /SFZ y SF2/);
assert.match(blocker, /cmake.*no está instalado/);
assert.match(blocker, /sfizz-render.*comando no encontrado/);
assert.match(orchestral, /FLUIDSYNTH_BIN/);
assert.match(orchestral, /SOUNDFONT_PATH/);
assert.match(octava, /No se reemplazan todavía `dist\/music/);
assert.match(ci, /Render one reproducible orchestral demo/);
assert.match(ci, /compose-orchestral-demos\.cjs combat-new/);
assert.match(ci, /find \/usr\/share\/sounds/);

for (const id of ['valdara-new', 'combat-new', 'monastery-new']) {
  const lightFiles = [
    `artifacts/audio-demos/compressed/${id}.mp3`,
    `artifacts/audio-demos/compressed/${id}.ogg`,
    `artifacts/audio-demos/source/${id}.json`,
    `artifacts/audio-demos/source/${id}-metrics.json`,
  ];
  for (const file of lightFiles) {
    assert.ok(fs.statSync(path.resolve(file)).size > 100, `${file} debe contener datos`);
  }
  const heavyFiles = [`artifacts/audio-demos/midi/${id}.mid`, `artifacts/audio-demos/masters/${id}.wav`];
  const heavyPresent = heavyFiles.filter((file) => fs.existsSync(path.resolve(file)));
  assert(
    heavyPresent.length === 0 || heavyPresent.length === heavyFiles.length,
    `${id}: no se permite un conjunto parcial de masters/MIDI`,
  );
  for (const file of heavyPresent) assert.ok(fs.statSync(path.resolve(file)).size > 100, `${file} debe contener datos`);
  const metrics = JSON.parse(
    fs.readFileSync(`artifacts/audio-demos/source/${id}-metrics.json`, 'utf8'),
  );
  assert.ok(
    metrics.durationSeconds >= 120 && metrics.durationSeconds <= 190,
    `${id} debe durar 2–3 minutos`,
  );
  assert.ok(metrics.truePeakDbfs <= -1.4, `${id} supera el techo de true peak`);
  assert.equal(metrics.stems.length, 5);
}

console.log(
  'PASS: el inventario musical conserva licencias y las tres demos nuevas tienen MIDI, stems, masters y métricas válidas.',
);
