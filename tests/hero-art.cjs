const assert = require('node:assert/strict');
const fs = require('node:fs');

const manifest = JSON.parse(fs.readFileSync('dist/hero-atlas.json', 'utf8'));
assert.equal(manifest.version, 3);
assert.equal(manifest.status, 'APPROVED_ART_INTEGRATED');

const ids = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];
assert.deepEqual(Object.keys(manifest.heroes).sort(), ids.slice().sort());
for (const id of ids) {
  const entry = manifest.heroes[id];
  assert.deepEqual(entry.combat.grid, [6, 4]);
  assert.deepEqual(entry.walk.grid, [6, 4]);
  assert.deepEqual(entry.walk.loop, [1, 2, 3, 4]);
  assert.equal(entry.status, 'integrated-approved');
  assert.equal(entry.combat.fxBaked, true);
  assert.equal(entry.walk.fxBaked, false);
  assert.deepEqual(entry.combat.pivot, [128, 236]);
  assert.deepEqual(entry.walk.pivot, [128, 236]);
  for (const file of [`dist/${entry.combat.file}`, `dist/${entry.walk.file}`]) {
    assert(fs.existsSync(file), `falta el asset de ${id}: ${file}`);
    const bytes = fs.readFileSync(file);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), 1536);
    assert.equal(bytes.readUInt32BE(20), 1024);
  }
}

const visuals = require('../dist/hero-visuals.js');
for (const id of ids) {
  const fixed = visuals.profile({ playableId: id });
  assert.equal(fixed.fixedId, id);
  assert.equal(fixed.combatFile, `combat-heroes/${id}.png`);
  assert.equal(fixed.walkFile, `hero-walk/${id}.png`);
  assert.deepEqual(fixed.combatGrid, [6, 4]);
  assert.deepEqual(fixed.walkGrid, [6, 4]);
}

console.log('PASS: el manifiesto de arte declara seis hojas aprobadas de combate y exploración.');
