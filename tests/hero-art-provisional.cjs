const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = process.cwd();
const manifestFile = path.join(root, 'art', 'provisional', 'hero-atlas.json');
const reportFile = path.join(root, 'docs', 'ART-REPORT.md');
assert(fs.existsSync(manifestFile), 'ejecuta node scripts/build-hero-atlases.cjs --provisional');
const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
const ids = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];

assert.equal(manifest.status, 'PROVISIONAL_PENDING_VISUAL_APPROVAL');
assert.deepEqual(manifest.cell, [256, 256]);
assert.deepEqual(manifest.pivot, [128, 236]);
assert.deepEqual(Object.keys(manifest.heroes).sort(), ids.slice().sort());

const sourceHashes = new Set();
for (const id of ids) {
  const hero = manifest.heroes[id];
  assert.deepEqual(hero.grid, [6, 4]);
  assert.deepEqual(hero.loop.walk, [1, 2, 3, 4]);
  assert.equal(hero.loop.rest, 0);
  assert.equal(hero.impactFrame, 2);
  assert.equal(hero.fxBaked.combat, true);
  assert.equal(hero.fxBaked.walk, false);
  assert(fs.existsSync(path.join(root, hero.outputs.combat)));
  assert(fs.existsSync(path.join(root, hero.outputs.walk)));
  for (const relative of [hero.outputs.combat, hero.outputs.walk]) {
    const bytes = fs.readFileSync(path.join(root, relative));
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), 1536);
    assert.equal(bytes.readUInt32BE(20), 1024);
    assert.equal(bytes[25], 6, `${id}: la salida debe ser RGBA`);
  }
  sourceHashes.add(hero.sourceSha256.combat);
  const map = JSON.parse(fs.readFileSync(path.join(root, 'art', 'pose-map', `${id}.json`), 'utf8'));
  const allCells = Object.values(map.states).flat();
  assert.equal(new Set(allCells).size, allCells.length, `${id}: estados físicos solapados`);
  assert.equal(new Set(map.states.hurt).size, map.states.hurt.length);
  assert(map.states.critical.every(cell => !map.states.hurt.includes(cell)));
  assert(map.states.down.every(cell => !map.states.hurt.includes(cell) && !map.states.critical.includes(cell)));
  for (const type of ['combat', 'walk']) {
    const sheet = report.sheets[`${id}/${type}`];
    assert.equal(sheet.after.borderTouchCount, 0, `${id}/${type}: salida toca borde`);
    assert.deepEqual(sheet.after.emptyCells, []);
    assert(sheet.after.footY.every(value => Math.abs(value - 236) <= 3));
  }
}
assert.equal(sourceHashes.size, ids.length, 'dos protagonistas comparten hash de combate');
assert(manifest.heroes.guardia.walkCandidates.length === 2);
assert(manifest.heroes.explorador.walkCandidates.length === 2);

console.log('PASS: las hojas provisionales tienen pivote, transparencia, estados físicos y mapas sin solapamiento.');
