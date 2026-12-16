const test = require('node:test');
const assert = require('node:assert/strict');
const { definition, formation } = require('../dist/scene-encounters.js');

test('el catálogo admite encuentros de los mapas de los libros I y II', () => {
  assert.equal(definition('taller', 'echo').spot, 'ordan');
  assert.equal(definition('criptas', 'custodian').spot, 'register');
  assert.equal(definition('bosque', 'j04').policy, 'forest');
  assert.equal(definition('enfermeria', 'whisper', { id: 'bell' }).policy, 'native');
  assert.equal(definition('montana', 'whisper', { id: 'spider' }), null);
  assert.equal(definition('capilla', 'coro'), null);
});

test('la formación busca el lado transitable y rechaza un origen encerrado', () => {
  const nav = { safe: (room, point) => point, clear: (room, from, to) => room(to) };
  const hero = { x: 200, y: 200 };
  assert.deepEqual(formation(nav, (to) => to.x < 210, hero).enemy, { x: 104, y: 188 });
  assert.equal(
    formation(nav, () => false, hero),
    null,
  );
});

test('la formación persiste coordenadas propias aunque el origen sea un actor mutable', () => {
  const nav = { safe: (room, point) => point, clear: () => true };
  const actor = { x: 200, y: 200, scene: {} };
  actor.scene.actor = actor;
  const anchor = { x: 310, y: 200, id: 'encounter' };
  const placements = formation(nav, {}, actor, anchor);
  actor.x = 210;
  assert.deepEqual(placements.hero, { x: 200, y: 200 });
  assert.deepEqual(placements.enemy, { x: 310, y: 200 });
  assert.doesNotThrow(() => JSON.stringify(placements));
});
test('las sendas diagonales admiten al grupo sin cruzar el agua', () => {
  const nav = { safe: (_, p) => p, clear: (_, a, b) => Math.abs(b.x - b.y) < 10 };
  const scene = formation(nav, {}, { x: 0, y: 0 });
  assert(scene.enemy && scene.elara);
  assert(Math.hypot(scene.enemy.x - scene.elara.x, scene.enemy.y - scene.elara.y) >= 60);
});
