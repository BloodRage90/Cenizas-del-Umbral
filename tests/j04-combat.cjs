const assert = require('node:assert/strict');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

function heroTurn(battle) {
  battle.s.order = ['hero', 'enemy'];
  battle.s.index = 0;
  battle.s.action = true;
  for (let i = 0; i < 8 && battle.actor.team !== 'party' && !battle.s.result; i += 1) battle.enemyTurn();
  assert.equal(battle.actor.team, 'party');
}

for (const playable of Data.playableCharacters) {
  const profile = Rules.profile({ ...Rules.defaults, ...playable, name: playable.name, feats: [] });

  const foci = new Rules.Battle('j04', profile, {}, () => 20);
  foci.s.noBoard = true;
  foci.hero.hp = foci.hero.max = 999;
  heroTurn(foci);
  assert(foci.act('mechanism'), `${playable.name}: cerámica`);
  foci.end();
  heroTurn(foci);
  assert(foci.act('mechanism'), `${playable.name}: pizarra`);
  assert.deepEqual(foci.s.j04Foci, ['ceramica', 'pizarra']);
  assert.equal(foci.s.result, 'victory', `${playable.name}: victoria por focos`);

  const damage = new Rules.Battle('j04', profile, {}, () => 20);
  damage.s.noBoard = true;
  damage.hero.hp = damage.hero.max = 999;
  for (let turn = 0; turn < 24 && !damage.s.result; turn += 1) {
    heroTurn(damage);
    assert(damage.act('attack'), `${playable.name}: ataque`);
    if (!damage.s.result) damage.end();
  }
  assert.equal(damage.s.result, 'victory', `${playable.name}: victoria por daño`);
}

const migrated = Rules.migrate({
  v: 2,
  place: 'bosque',
  flags: {},
  level: 1,
  items: [],
  log: [],
  potions: 2,
  gold: 0,
  book2: { j04Foci: ['ceramica', 'ceramica', 'other'] }
});
assert.deepEqual(migrated.state.book2, { j04Foci: ['ceramica', 'ceramica', 'other'] });

console.log('PASS: J04 resuelve por focos o daño para los seis protagonistas y conserva book2.');
