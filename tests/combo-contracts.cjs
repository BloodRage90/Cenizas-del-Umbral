const assert = require('node:assert/strict');
const Systems = require('../dist/combat-systems.js');
const Rules = require('../dist/combat.js');

const elara = { id: 'elara', class: 'Guerrero', classes: ['Guerrero', 'Pícaro', 'Mago'], hp: 16 };
const rogue = { id: 'hero', class: 'Pícaro', hp: 10 };
const mage = { id: 'hero', class: 'Mago', hp: 10 };
const warrior = { id: 'hero', class: 'Guerrero', hp: 10 };

assert.equal(Systems.canUseTech('sombraDoble', [rogue, elara], 5, { strict: true }), false, 'Elara no habilita todas las clases implícitas');
assert.equal(Systems.canUseTech('elaraCombo', [warrior, elara], 5, { strict: true }), true);
assert.deepEqual(Systems.techParticipants('elaraCombo', [warrior, elara]).map((unit) => unit.id), ['elara', 'hero']);
assert.equal(Systems.canUseTech('caceriaSincronizada', [rogue, elara], 2, { strict: true }), true);
assert.equal(Systems.canUseTech('convergenciaCeniza', [mage, elara], 2, { strict: true }), true);
assert.equal(Systems.canUseTech('caceriaSincronizada', [{ ...rogue, hp: 0 }, elara], 2, { strict: true }), false);

function battleFor(profile, tech) {
  const state = { ...Rules.fresh(), flags: { elara: true }, party: ['elara'], techsLearned: [tech], pi: 5 };
  const battle = new Rules.Battle('whisper', profile, state, (sides) => Math.min(4, sides));
  battle.s.noBoard = true;
  battle.s.order = ['hero', 'elara', 'enemy'];
  battle.s.index = 0;
  battle.begin();
  return battle;
}

{
  const profile = Rules.profile({ ...Rules.defaults, class: 'Pícaro', subclass: 'Explorador', base: [12, 16, 14, 14, 10, 8] });
  const battle = battleFor(profile, 'caceriaSincronizada');
  const before = battle.s.pi;
  assert.equal(battle.useTech('caceriaSincronizada'), true);
  assert.equal(battle.s.pi, before - 2);
  assert.equal(battle.s.markBonusTarget, 'enemy');
}
{
  const profile = Rules.profile({ ...Rules.defaults, class: 'Mago', subclass: 'Tejedor', base: [8, 14, 14, 16, 12, 10] });
  const battle = battleFor(profile, 'convergenciaCeniza');
  const before = battle.enemy.hp;
  assert.equal(battle.useTech('convergenciaCeniza'), true);
  assert(battle.enemy.hp < before);
}

const missing = battleFor(Rules.profile({ ...Rules.defaults, class: 'Pícaro' }), 'caceriaSincronizada');
missing.s.units.find((unit) => unit.id === 'elara').hp = 0;
const pi = missing.s.pi;
assert.equal(missing.useTech('caceriaSincronizada'), false);
assert.equal(missing.s.pi, pi, 'un combo inválido no consume PI');
console.log('PASS: contratos de participantes concretos y dos técnicas experimentales con Elara.');
