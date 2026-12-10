const assert = require('node:assert/strict');
const R = require('../dist/combat.js');

const partyTurn = battle => {
  for (let i = 0; i < 8 && battle.actor.team !== 'party' && !battle.s.result; i += 1) battle.enemyTurn();
};

const profile = R.profile(R.defaults);
const battle = new R.Battle('custodian', profile, {}, () => 10);
battle.s.noBoard = true;
partyTurn(battle);
assert.equal(battle.act('mechanism'), true, 'la primera rueda se puede cerrar');
assert.equal(battle.s.result, null, 'una rueda no resuelve J01');
battle.end();
partyTurn(battle);
assert.equal(battle.act('mechanism'), true, 'la segunda rueda se puede cerrar');
assert.equal(battle.s.result, 'victory', 'las dos ruedas resuelven J01');
assert.equal(battle.enemy.hp, 0);
assert.equal(battle.s.history.filter(line => line === 'Encuentro resuelto.').length, 1);
battle.check();
assert.equal(battle.s.history.filter(line => line === 'Encuentro resuelto.').length, 1, 'resolver es idempotente');

const legacy = JSON.parse(JSON.stringify(battle.s));
legacy.result = null;
legacy.enemy = undefined;
legacy.units = legacy.units.map(unit => unit.id === 'enemy' ? { ...unit, hp: 12 } : unit);
legacy.wheels = [0, 1];
legacy.exposed = true;
const resumed = new R.Battle('custodian', profile, { combat: legacy }, () => 10);
assert.equal(resumed.s.result, 'victory', 'un guardado antiguo con ambas ruedas se repara al cargar');
assert.equal(resumed.enemy.hp, 0);
assert.equal(legacy.result, null, 'la migración no muta el objeto recibido');

console.log('PASS: J01 resuelve ambas ruedas, solo una vez y repara el guardado antiguo.');
