// Paired sensitivity analysis using the same simple builds and PRNG as balance181.
// Independent encounters, not an estimate of human campaign completion.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const { playableCharacters, classes } = require('../../dist/character-data');
const rules = require('../../dist/combat');
const plans = require('../../dist/forest-gameplay');
const src = fs.readFileSync(require.resolve('../../dist/app.js'), 'utf8');
const feats = vm.runInNewContext(src.match(/const simpleBuilds=[\s\S]*?\n};/)[0] + 'simpleBuilds');
const seeds = 128;
function run(player, kind, policy, stock, defense, seed) {
  let value = Math.imul(seed, 0x9e3779b1) >>> 0;
  const roll = (sides) =>
    1 + Math.floor(((value = (Math.imul(value, 1664525) + 1013904223) >>> 0) / 4294967296) * sides);
  const duo = kind === 'j04';
  const b = new rules.Battle(
    kind,
    rules.profile(player, duo ? 2 : 1),
    { party: duo ? ['elara'] : [], flags: { elara: duo }, potions: stock },
    roll,
  );
  b.s.noBoard = true;
  let reactions = 0;
  for (let i = 0; i < 500 && !b.s.result; i++) {
    if (b.actor.team === 'enemy') {
      const a = duo ? plans.enemyIntent(b, true) : plans.nativeIntent(b, true);
      if (a.reaction) {
        reactions++;
        if (defense === 'perfecto' || (defense === 'alterno' && reactions % 2 === 0))
          a.input = { kind: 'block', age: 610 };
      }
      assert.ok(duo ? plans.applyEnemy(b, a) : plans.applyNativeEnemy(b, a));
      continue;
    }
    let move = 'attack';
    if (policy === 'mecanismo' || (kind === 'echo' && !b.s.exposed)) move = 'mechanism';
    else if (b.actor.id === 'elara') move = plans.autoAction(b, 'attack');
    else if (b.actor.hp <= 5 && b.s.potions) move = 'potion';
    else if (b.actor.class === 'Mago' && b.s.spells) move = 'missile';
    assert.ok(b.act(move), [player.name, kind, move, b.actor.id].join(' '));
    if (!b.s.result) b.end();
  }
  assert.ok(b.s.result);
  return [
    +(b.s.result === 'victory'),
    stock - b.s.potions,
    +(b.s.potions === 0),
    b.hero.hp,
    b.s.round,
  ];
}
console.log(
  'perfil,jefe,via,pociones_iniciales,defensa,semillas,victorias,pociones_gastadas,fin_sin_pociones,PG_finales_medios,rondas_medias',
);
for (const hero of playableCharacters) {
  const player = { ...hero, base: classes[hero.class].pres, feats: feats[hero.subclass] };
  for (const [kind, policy] of [
    ['echo', 'valvula'],
    ['custodian', 'mecanismo'],
    ['custodian', 'dano'],
    ['j04', 'mecanismo'],
    ['j04', 'dano'],
  ]) {
    for (const stock of policy === 'mecanismo' ? [0] : [0, 2]) {
      for (const defense of ['sin', 'alterno', 'perfecto']) {
        const sums = [0, 0, 0, 0, 0];
        for (let i = 1; i <= seeds; i++)
          run(player, kind, policy, stock, defense, i).forEach((v, k) => (sums[k] += v));
        console.log(
          [
            hero.name,
            kind,
            policy,
            stock,
            defense,
            seeds,
            ...sums.map((v, k) => (k < 3 ? v : (v / seeds).toFixed(2))),
          ].join(','),
        );
      }
    }
  }
}
