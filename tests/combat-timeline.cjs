const assert = require('node:assert/strict');
const { test } = require('node:test');
const Rules = require('../dist/combat.js');
const { Timeline, marks, enemyIntent, applyRules } = require('../dist/combat-timeline.js');

function makeBattle({ className = 'Guerrero', ally = true, rng } = {}) {
  let state = 701203;
  const roll =
    rng ??
    ((n) => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return (state % n) + 1;
    });
  const battle = new Rules.Battle(
    'echo',
    Rules.profile({ ...Rules.defaults, class: className }),
    {
      flags: { elara: ally },
      party: ally ? ['elara'] : [],
      spells: 2,
      pi: 5,
      techsLearned: ['elaraCombo', 'provocar'],
    },
    roll,
  );
  battle.setVariant('fungal-brute');
  battle.s.order = ['hero', ...(ally ? ['elara'] : []), 'enemy'];
  battle.s.index = 0;
  battle.s.noBoard = true;
  battle.begin();
  return battle;
}

function install(battle, data) {
  return new Timeline(
    'test',
    (action) => ({ ok: applyRules(battle, action), outcome: battle.s.result }),
    data,
  );
}

function simulate(hz) {
  const battle = makeBattle();
  const initialOrder = battle.s.order.slice();
  const run = install(battle);
  const attack = run.start({
    kind: 'act',
    actor: 'hero',
    target: 'enemy',
    value: 'attack',
    reaction: 'attack',
  });
  const entries = [
    [660, () => run.react(attack, 'attack', 660)],
    [1450, () => run.start({ kind: 'end', actor: 'hero' })],
    [2880, () => run.start({ kind: 'auto', actor: 'elara' })],
    [
      4370,
      () => {
        battle.s.opening = false;
        battle.s.warning = { type: 'pattern', action: 'heavy' };
        run.start(enemyIntent(battle, Rules.distance));
      },
    ],
    [5030, () => run.react(run.state.pending.id, 'block', 5030)],
  ];
  for (let frame = 1; frame <= hz * 6; frame++) {
    const now = Math.floor((frame * 1000) / hz);
    while (entries.length && entries[0][0] <= now) {
      const [at, event] = entries.shift();
      run.advance(at);
      event();
    }
    run.advance(now);
  }
  assert.deepEqual(battle.s.order, initialOrder);
  assert.equal(run.state.sequence, 4);
  return { clock: run.state, combat: battle.s, rolls: battle.rolls };
}

test('la secuencia completa comparte dados, resultados y reloj a 30 y 60 FPS', () => {
  assert.deepEqual(simulate(30), simulate(60));
});

test('un impacto adelantado o duplicado no consume conjuros ni concede otra victoria', () => {
  const battle = makeBattle({ className: 'Mago' });
  battle.enemy.hp = 1;
  battle.s.exposed = true;
  const run = install(battle);
  const id = run.start({
    kind: 'act',
    actor: 'hero',
    target: 'enemy',
    value: 'missile',
    reaction: 'attack',
  });
  assert.equal(run.impact(id), false);
  run.advance(marks.settle);
  assert.equal(run.impact(id), false);
  assert.equal(battle.s.spells, 1);
  assert.equal(battle.s.result, 'victory');
  assert.equal(run.state.wins, 1);
  const restored = install(battle, JSON.parse(JSON.stringify(run.state)));
  restored.advance(marks.end);
  assert.equal(restored.impact(id), false);
  assert.equal(restored.phase, 'finished');
  assert.equal(restored.state.wins, 1);
});

test('bloqueo inclusivo, calidad central y entradas duplicadas', () => {
  for (const [age, ok, quality] of [
    [455, false, null],
    [456, true, 'normal'],
    [575, true, 'normal'],
    [576, true, 'perfect'],
    [744, true, 'perfect'],
    [745, true, 'normal'],
    [840, true, 'normal'],
    [841, false, null],
  ]) {
    const battle = makeBattle();
    battle.s.index = 2;
    battle.s.opening = false;
    battle.s.warning = { type: 'pattern', action: 'heavy' };
    const run = install(battle);
    const id = run.start(enemyIntent(battle, Rules.distance));
    assert.equal(run.react(id, 'block', age), ok, 'límite ' + age);
    assert.equal(run.react(id, 'block', age), false);
    run.advance(marks.end);
    assert.equal(battle.s.nextAttackBonus, quality === 'perfect' ? 1 : 0);
    assert.equal(battle.s.blockStreak, ok ? 1 : 0);
  }
});

test('la carga acepta interrupción a 659 ms y rechaza al llegar al contacto', () => {
  for (const age of [marks.contact - 1, marks.contact]) {
    const battle = makeBattle({ rng: () => 10 });
    battle.s.index = 2;
    battle.s.opening = false;
    battle.s.warning = { type: 'pattern', action: 'heavy' };
    const run = install(battle);
    const id = run.start(enemyIntent(battle, Rules.distance));
    const hp = battle.hero.hp;
    const accepted = age < marks.contact;
    assert.equal(run.react(id, 'interrupt', age), accepted);
    run.advance(marks.settle);
    assert.equal(run.impact(id), false);
    assert.equal(battle.s.pi, accepted ? 4 : 5);
    if (accepted) assert.equal(battle.hero.hp, hp);
    assert.ok(
      battle.s.history.some((line) =>
        line.includes(accepted ? 'Carga interrumpida' : 'descarga un golpe pesado'),
      ),
    );
  }
});

test('una técnica pierde elegibilidad si cae Elara antes del impacto', () => {
  const battle = makeBattle();
  const run = install(battle);
  run.start({ kind: 'tech', actor: 'hero', target: 'enemy', value: 'elaraCombo' });
  const hp = battle.enemy.hp;
  battle.s.units.find((unit) => unit.id === 'elara').hp = 0;
  run.advance(marks.end);
  assert.equal(run.state.last.ok, false);
  assert.equal(battle.s.pi, 5);
  assert.equal(battle.enemy.hp, hp);
});

test('una recarga durante el ataque recupera tiempo, entrada e ID sin repetir el gasto', () => {
  const battle = makeBattle({ className: 'Mago' });
  const run = install(battle);
  const id = run.start({
    kind: 'act',
    actor: 'hero',
    target: 'enemy',
    value: 'missile',
    reaction: 'attack',
  });
  run.react(id, 'attack', marks.contact);
  const saved = JSON.parse(JSON.stringify({ clock: run.state, combat: battle.s }));
  const rebuilt = new Rules.Battle('echo', battle.hero, { combat: saved.combat }, () => 4);
  const restored = install(rebuilt, saved.clock);
  assert.equal(restored.phase, 'impact');
  assert.equal(rebuilt.s.spells, 2);
  restored.advance(marks.settle);
  assert.equal(rebuilt.s.spells, 1);
  const again = install(rebuilt, JSON.parse(JSON.stringify(restored.state)));
  again.advance(marks.end);
  assert.equal(rebuilt.s.spells, 1);
});

test('el ataque sin reacción usa exactamente las fórmulas y dados del sistema actual', () => {
  const current = makeBattle();
  const candidate = makeBattle();
  current.act('attack');
  const run = install(candidate);
  run.start({ kind: 'act', actor: 'hero', target: 'enemy', value: 'attack', reaction: 'attack' });
  run.advance(marks.end);
  assert.deepEqual(candidate.s, current.s);
  assert.deepEqual(candidate.rolls, current.rolls);
});

test('bloquear el impacto reduce daño con la fórmula existente y concede un PI', () => {
  function hit(reaction) {
    const battle = makeBattle({ ally: false, rng: (n) => n });
    battle.hero.hp = 100;
    battle.s.pi = 0;
    battle.s.opening = false;
    battle.s.index = 1;
    battle.s.warning = { type: 'pattern', action: 'heavy' };
    const run = install(battle);
    const id = run.start(enemyIntent(battle, Rules.distance));
    if (reaction) assert.equal(run.react(id, 'block', reaction), true);
    run.advance(marks.end);
    return { damage: 100 - battle.hero.hp, pi: battle.s.pi };
  }
  const direct = hit(null);
  assert.ok(direct.damage > 0);
  assert.equal(direct.pi, 0);
  assert.deepEqual(hit(456), { damage: Math.floor(direct.damage * 0.5), pi: 1 });
  assert.deepEqual(hit(660), { damage: Math.floor(direct.damage * 0.4), pi: 1 });
});

test('el reloj de campaña acepta el evento entre fotogramas y resuelve en el contacto', () => {
  const { Timeline, sceneMarks, eventTime } = require('../dist/combat-timeline.js');
  const applied = [];
  const clock = new Timeline(
    'scene',
    (action) => {
      applied.push(action.input);
      return { ok: true };
    },
    undefined,
    sceneMarks,
  );
  const id = clock.start({ kind: 'enemy', reaction: 'block' });
  clock.advance(650);
  assert.equal(clock.react(id, 'block', eventTime(650, 1020, 1027, 1031)), true);
  clock.advance(659);
  assert.equal(applied.length, 0);
  clock.advance(660);
  assert.deepEqual(applied, [{ kind: 'block', age: 657 }]);
  assert.equal(clock.react(id, 'block', 661), false);
  assert.equal(clock.impact(id), false);
});

test('una entrada en el contacto ya no modifica el recibo de campaña', () => {
  const { Timeline, sceneMarks } = require('../dist/combat-timeline.js');
  const clock = new Timeline('scene', () => ({ ok: true }), undefined, sceneMarks);
  const id = clock.start({ kind: 'enemy', reaction: 'block' });
  assert.equal(clock.react(id, 'block', 660), false);
  assert.equal(clock.state.last.reaction, null);
});
