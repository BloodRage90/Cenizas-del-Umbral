const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const { playableCharacters, classes } = require('../dist/character-data.js');
const rules = require('../dist/combat.js');
const gear = require('../dist/equipment.js');
const plans = require('../dist/forest-gameplay.js');
const source = (name) => readFileSync(require.resolve('../dist/' + name + '.js'), 'utf8');
const builds = vm.runInNewContext(
  source('app').match(/const simpleBuilds=[\s\S]*?\n};/)[0] + 'simpleBuilds',
);
const chapter = source('chapter');
const shopCode = chapter.slice(
  chapter.indexOf('const shops='),
  chapter.indexOf('\n', chapter.indexOf('function buyFromShop')),
);
const noop = () => {};
function economy(player) {
  const state = rules.fresh();
  const { shops, buyFromShop } = vm.runInNewContext(
    shopCode + '\nshowShop=()=>{};({shops,buyFromShop})',
    { state, save: noop, hud: noop, item: (name) => state.items.push(name), CURRENCY: 'Brasas' },
  );
  for (const [owner, { items }] of Object.entries(shops)) {
    const potion = items.find((i) => i.id === 'potion');
    state.gold = potion.price;
    state.potions = 8;
    buyFromShop(owner, potion);
    assert.equal(state.gold, 0);
    assert.equal(state.potions, 9);
    state.gold = 30;
    buyFromShop(owner, potion);
    assert.equal(state.gold, 30, 'No cobrar al alcanzar el límite de pociones');
  }
  const salt = shops.maela.items.find((i) => i.id === 'salt');
  buyFromShop('maela', salt);
  buyFromShop('maela', salt);
  assert.equal(state.gold, 30 - salt.price);
  assert.equal(state.items.length, 1);
  state.level = 2;
  state.potions = 1;
  Object.assign(state.flags, { millAccepted: true, millEcho1: true, millEcho2: true });
  assert.ok(gear.collect(state));
  assert.ok(gear.claim(state));
  assert.ok(!gear.claim(state));
  assert.equal(state.gold, 50 - salt.price);
  assert.equal(state.potions, 2);
  const before = gear.profile(rules, player, state);
  assert.ok(gear.toggle(state));
  assert.equal(gear.profile(rules, player, JSON.parse(JSON.stringify(state))).ac, before.ac + 1);
  assert.ok(gear.toggle(state));
  assert.equal(gear.profile(rules, player, state).ac, before.ac);
}
function sample(profile, kind, block) {
  let wins = 0,
    drinks = 0,
    blocks = 0;
  for (let seed = 1; seed <= 64; seed++) {
    let value = Math.imul(seed, 0x9e3779b1) >>> 0;
    const roll = (sides) =>
      1 +
      Math.floor(((value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296) * sides);
    const b = new rules.Battle(kind, profile, { party: [], potions: 2 }, roll);
    b.s.noBoard = true;
    for (let i = 0; i < 500 && !b.s.result; i++) {
      if (b.actor.team === 'enemy') {
        const action = plans.nativeIntent(b, true);
        if (block && action.reaction) {
          action.input = { kind: 'block', age: 610 };
          blocks++;
        }
        assert.ok(plans.applyNativeEnemy(b, action));
        continue;
      }
      let move = 'attack';
      if (!b.s.exposed) move = 'mechanism';
      else if (b.actor.hp <= 5 && b.s.potions) {
        move = 'potion';
        drinks++;
      } else if (b.actor.class === 'Mago' && b.s.spells) move = 'missile';
      assert.ok(b.act(move));
      if (!b.s.result) b.end();
    }
    assert.ok(b.s.result);
    wins += Number(b.s.result === 'victory');
  }
  return { wins, drinks, blocks };
}
assert.equal(playableCharacters.length, 6);
for (const hero of playableCharacters) {
  const player = { ...hero, base: classes[hero.class].pres, feats: builds[hero.subclass] };
  const first = rules.profile(player, 1),
    second = rules.profile(player, 2);
  assert.ok(second.max > first.max);
  const results = ['echo', 'custodian'].map((kind) =>
    [false, true].map((block) => sample(first, kind, block)),
  );
  for (const [passive, active] of results) {
    assert.ok(passive.wins > 0 && active.blocks > 0);
    assert.ok(active.wins >= passive.wins && active.drinks <= passive.drinks);
  }
  console.log(hero.subclass, first.max, second.max, first.ac, JSON.stringify(results));
  economy(player);
}
