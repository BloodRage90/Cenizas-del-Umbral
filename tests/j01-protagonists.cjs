const assert = require('node:assert/strict');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

const heroTurn = battle => {
  battle.s.order = ['hero', 'enemy'];
  battle.s.index = 0;
  battle.s.action = true;
  for (let i = 0; i < 8 && battle.actor.team !== 'party' && !battle.s.result; i += 1) battle.enemyTurn();
  assert.equal(battle.actor.team, 'party');
};

for (const playable of Data.playableCharacters) {
  const profile = Rules.profile({
    ...Rules.defaults,
    ...playable,
    name: playable.name,
    feats: []
  });

  const wheels = new Rules.Battle('custodian', profile, {}, () => 20);
  wheels.s.noBoard = true;
  wheels.hero.hp = wheels.hero.max = 999;
  heroTurn(wheels);
  assert(wheels.act('mechanism'), `${playable.name}: primera rueda`);
  wheels.end();
  heroTurn(wheels);
  assert(wheels.act('mechanism'), `${playable.name}: segunda rueda`);
  assert.equal(wheels.s.result, 'victory', `${playable.name}: victoria por ruedas`);

  const damage = new Rules.Battle('custodian', profile, {}, () => 20);
  damage.s.noBoard = true;
  damage.hero.hp = damage.hero.max = 999;
  for (let turn = 0; turn < 16 && !damage.s.result; turn += 1) {
    heroTurn(damage);
    assert(damage.act('attack'), `${playable.name}: ataque de daño`);
    if (!damage.s.result) damage.end();
  }
  assert.equal(damage.s.result, 'victory', `${playable.name}: victoria por daño`);
}

console.log('PASS: J01 acredita ruta de ruedas y ruta de daño para los seis protagonistas fijos.');
