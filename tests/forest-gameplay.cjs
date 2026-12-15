const { test } = require('node:test');
const assert = require('node:assert/strict');
const Rules = require('../dist/combat.js');
const { Timeline, marks } = require('../dist/combat-timeline.js');
const Forest = require('../dist/forest-gameplay.js');

function make(kind = 'j04') {
  const battle = new Rules.Battle(
    kind,
    Rules.profile(Rules.defaults, 2),
    {
      flags: { elara: true },
      party: ['elara'],
      pi: 5,
    },
    (n) => n,
  );
  if (kind === 'whisper') battle.setVariant('willow-spirit');
  battle.s.noBoard = true;
  battle.s.order = ['hero', 'elara', 'enemy'];
  battle.s.index = 2;
  battle.begin();
  return battle;
}

test('los dos enemigos anuncian patrones distintos y levantan su objetivo del estado del grupo', () => {
  const nudo = make();
  assert.equal(Forest.enemyIntent(nudo, true).pattern, 'lash');
  nudo.s.warning = { type: 'j04-sweep' };
  nudo.hero.hp = 1;
  assert.equal(Forest.enemyIntent(nudo, true).target, 'hero');
  nudo.hero.guard = true;
  assert.equal(Forest.enemyIntent(nudo, true).target, 'elara');
  const willow = make('whisper');
  assert.equal(Forest.enemyIntent(willow, true).pattern, 'vine');
  willow.hero.webbed = true;
  assert.equal(Forest.enemyIntent(willow, true).target, 'elara');
  nudo.s.warning = null;
  nudo.s.round = 3;
  nudo.s.j04Foci = ['ceramica'];
  assert.equal(Forest.enemyIntent(nudo, true).pattern, 'guard');
});

test('debilitar consume 1 PI y corta el estado; interrumpir consume 2 y anula el impacto', () => {
  function strike(kind) {
    const battle = make('whisper');
    const a = Forest.enemyIntent(battle, true);
    const victim = battle.s.units.find((u) => u.id === a.target);
    const hp = victim.hp;
    const clock = new Timeline('willow', (action) => ({ ok: Forest.applyEnemy(battle, action) }));
    const id = clock.start(a);
    if (kind) assert.equal(clock.react(id, kind, marks.contact - 1), true);
    clock.advance(marks.settle);
    assert.equal(clock.impact(id), false);
    return { damage: hp - victim.hp, pi: battle.s.pi, webbed: Boolean(victim.webbed) };
  }
  const direct = strike(null);
  assert.ok(direct.damage > 0);
  assert.equal(direct.webbed, true);
  assert.deepEqual(strike('disrupt'), {
    damage: Math.floor(direct.damage / 2),
    pi: 4,
    webbed: false,
  });
  assert.deepEqual(strike('interrupt'), { damage: 0, pi: 3, webbed: false });
});

test('Resonancia usa PI y acción, y la IA de Elara responde a curación y focos', () => {
  const b = make();
  b.s.index = 0;
  assert.equal(Forest.resonance(b), true);
  assert.equal(Forest.resonance(b), false);
  assert.equal(b.s.pi, 3);
  assert.equal(b.s.action, false);
  b.s.index = 1;
  b.s.j04Foci = ['ceramica'];
  assert.equal(Forest.autoAction(b, 'protect'), 'mechanism');
  b.actor.hp = 2;
  assert.equal(Forest.autoAction(b, 'protect'), 'potion');
});

test('debilidades y resistencias reutilizan el daño tipado y la derrota conserva el resultado', () => {
  const b = make();
  b.enemy.weak = 'fire';
  b.enemy.resist = 'slash';
  assert.equal(b.typedDamage(b.hero, b.enemy, 10, 'fire'), 15);
  assert.equal(b.typedDamage(b.hero, b.enemy, 10, 'slash'), 5);
  b.s.warning = { type: 'j04-sweep' };
  b.hero.hp = 1;
  assert.equal(Forest.applyEnemy(b, Forest.enemyIntent(b, true)), true);
  assert.equal(b.s.result, 'defeat');
});

test('J04 puede cerrarse por daño sin alterar el número de focos', () => {
  const b = make();
  b.s.index = 0;
  b.enemy.hp = 2;
  assert.equal(b.act('attack'), true);
  assert.equal(b.s.result, 'victory');
  assert.deepEqual(b.s.j04Foci, []);
});

test('el Custodio anuncia su fase y la interrupción protege al objetivo anunciado', () => {
  const b = make('custodian');
  b.s.warning = { type: 'pulse' };
  b.s.wheels.push(0);
  b.hero.guard = true;
  const action = Forest.nativeIntent(b, true);
  assert.equal(action.target, 'elara');
  assert.match(action.announce, /sello debilitado/);
  const hp = b.s.units.map((unit) => unit.hp);
  assert.equal(Forest.applyNativeEnemy(b, { ...action, input: { kind: 'interrupt' } }), true);
  assert.deepEqual(
    b.s.units.map((unit) => unit.hp),
    hp,
  );
  assert.equal(b.s.pi, 3);
  assert.equal(b.s.warning, null);
});

test('cerrar las dos ruedas conserva la victoria de campaña sin inflar estadísticas', () => {
  const b = make('custodian');
  b.s.index = 0;
  b.begin();
  assert.equal(b.act('mechanism'), true);
  assert.equal(b.s.result, null);
  b.end();
  assert.equal(b.act('mechanism'), true);
  assert.equal(b.s.result, 'victory');
  assert.deepEqual(b.s.wheels, [0, 1]);
});
