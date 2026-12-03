#!/usr/bin/env node
/*
 * Deterministic, engine-backed combat audit.
 *
 * This runner is deliberately a harness, not a second combat engine. Every
 * action is sent through dist/combat.js and the engine's generated initiative
 * order is respected. The runner never writes a campaign save.
 */
const fs = require('node:fs');
const path = require('node:path');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'artifacts', 'combat-audit');
const SEEDS = Number(process.env.COMBAT_AUDIT_SEEDS || 100);
const MAX_ROUNDS = 40;
const MAX_ACTIONS = 240;

const builds = Data.playableCharacters.map((entry) => ({
  id: entry.id,
  name: entry.name,
  subclass: entry.subclass,
  class: entry.class,
  race: entry.race,
  gender: entry.gender,
  base: Data.classes[entry.class].pres,
}));

const encounters = [
  { id: 'tutorial-echo', kind: 'echo', variant: null, tier: 'initial' },
  { id: 'fungal-brute', kind: 'whisper', variant: 'fungal-brute', tier: 'intermediate' },
  { id: 'ash-guardian', kind: 'ash', variant: null, tier: 'advanced' },
];

/* Keep these as independent rows. In particular, basic never casts a spell,
 * precision is not weakness exploitation, and defense has a separately
 * configurable skill level (see runOne's options.defenseSkill). */
const strategies = [
  { id: 'basic', label: 'A. ataques básicos estrictos' },
  { id: 'class', label: 'B. acción propia de clase' },
  { id: 'smart', label: 'C. uso inteligente de habilidades' },
  { id: 'weakness', label: 'D. aprovechamiento de debilidades' },
  { id: 'precision', label: 'E. precisión' },
  { id: 'defense', label: 'F. defensa activa' },
  { id: 'combo', label: 'G. técnica combinada' },
  { id: 'position', label: 'H. posicionamiento experimental' },
  { id: 'consumables', label: 'I. uso de consumibles' },
  { id: 'elara-manual', label: 'J. Elara manual' },
  { id: 'elara-auto', label: 'K. Elara automática' },
];

const defenseSkillLevels = [0, 0.25, 0.5, 0.75, 1];

function rngFactory(seed) {
  let state = (seed >>> 0) || 0x6d2b79f5;
  return (sides) => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return Math.floor(value * sides) + 1;
  };
}

function scenarioFor(strategy, options = {}) {
  const scenario = options.scenario === 'campaign' ? 'campaign' : 'lab';
  const includeElara = options.includeElara ?? ['combo', 'elara-manual', 'elara-auto'].includes(strategy);
  return { scenario, includeElara };
}

function makeBattle(build, encounter, seed, options = {}) {
  const { scenario, includeElara } = scenarioFor(options.strategy, options);
  const level = scenario === 'campaign' ? 1 : Number(options.level || 3);
  const profile = Rules.profile({
    ...Rules.defaults,
    name: build.name,
    class: build.class,
    subclass: build.subclass,
    race: build.race,
    gender: build.gender,
    base: build.base,
    feats: scenario === 'campaign' ? [] : ['Dureza'],
  }, level);
  const learned = scenario === 'campaign'
    ? (build.subclass === 'Guardia' ? ['provocar'] : [])
    : Object.keys(Rules.systems.TECHS);
  const save = {
    ...Rules.fresh(),
    flags: includeElara ? { elara: true } : {},
    party: includeElara ? ['elara'] : [],
    techsLearned: learned,
    pi: scenario === 'campaign' ? 1 : Rules.systems.MAX_PI,
    potions: scenario === 'campaign' ? 1 : 2,
    spells: profile.spells,
    experimentalArena: options.strategy === 'position' || options.experimentalArena === true,
  };
  const battle = new Rules.Battle(encounter.kind, profile, save, rngFactory(seed));
  /* The published arena remains side-on/no-board. Position is explicitly
   * opt-in to the prototype so it cannot silently change campaign combat. */
  battle.s.experimentalArena = save.experimentalArena === true;
  battle.s.noBoard = !battle.s.experimentalArena;
  if (encounter.variant) battle.setVariant(encounter.variant, { variant: encounter.variant });
  battle.s.experimentalTactics = options.experimentalTactics === true;
  battle.s.opening = false;
  battle.s.exposed = encounter.kind !== 'ash';
  return battle;
}

function totalPartyHp(battle) {
  return battle.s.units.filter((u) => u.team === 'party').reduce((n, u) => n + Math.max(0, u.hp), 0);
}

function threatPending(battle) {
  const warning = battle.s.warning;
  if (!warning) return false;
  if (warning.type === 'radius' || warning.type === 'pulse') return true;
  if (warning.type === 'pattern') return !['guard', 'pulse'].includes(warning.action);
  if (warning.type === 'behavior') return true;
  return false;
}

function actionName(build, strategy, memory) {
  if (strategy === 'basic') return 'attack';
  if (build.class === 'Mago' && strategy === 'weakness') return 'missile';
  if (strategy === 'class' || strategy === 'smart') {
    if (build.subclass === 'Guardia') return 'tech:provocar';
    if (build.subclass === 'Berserker') return 'furia';
    if (build.subclass === 'Sombra') return 'finta';
    if (build.subclass === 'Explorador') return 'marcar';
    if (build.subclass === 'Arcanista') return 'canalizar';
    if (build.subclass === 'Tejedor') return 'missile';
  }
  if (strategy === 'consumables' && !memory.potion && memory.hp < memory.max * 0.55) return 'potion';
  if (strategy === 'smart' && build.class === 'Mago' && memory.spells > 0) return 'missile';
  return build.class === 'Mago' && strategy !== 'basic' && memory.spells > 0 ? 'missile' : 'attack';
}

function selectTech(battle, build, strategy) {
  if (strategy !== 'combo') return null;
  const preference = build.class === 'Mago' ? 'llamaArcana' : build.class === 'Pícaro' ? 'sombraDoble' : 'elaraCombo';
  return battle.availableTechs().some((tech) => tech.id === preference) ? preference : null;
}

function attempt(battle, kind, options, metrics) {
  metrics.actionsAttempted += 1;
  metrics.actionKinds[kind] = (metrics.actionKinds[kind] || 0) + 1;
  const ok = kind.startsWith('tech:')
    ? battle.useTech(kind.slice(5))
    : battle.act(kind, options);
  if (ok) metrics.actionsExecuted += 1;
  else {
    metrics.actionsRejected += 1;
    metrics.rejectedActions.push({ kind, actor: battle.actor?.id || null, round: battle.s.round });
  }
  return ok;
}

function heroAction(battle, build, strategy, memory, metrics) {
  const actor = battle.actor;
  if (!actor || actor.hp <= 0) return false;
  memory.hp = actor.hp;
  memory.max = actor.max;
  memory.spells = battle.s.spells || 0;
  const tech = selectTech(battle, build, strategy);
  if (tech) return attempt(battle, `tech:${tech}`, {}, metrics);
  if (battle.s.kind === 'ash' && !battle.s.exposed && !['basic', 'position'].includes(strategy)) {
    return attempt(battle, battle.s.wheels.length < 2 ? 'mechanism' : 'lever', {}, metrics);
  }
  if (strategy === 'position' && battle.s.experimentalArena && battle.s.movement > 0) {
    const target = battle.enemy;
    if (battle.tactical?.zoneOf(actor) === 'front' && battle.tactical?.zoneOf(target) === 'back') {
      if (battle.moveZone('middle')) return true;
    }
  }
  const kind = actionName(build, strategy, memory);
  if (kind === 'potion') {
    memory.potion = true;
    return attempt(battle, kind, {}, metrics);
  }
  if (kind === 'tech:provocar' && strategy === 'class') return attempt(battle, kind, {}, metrics);
  if (kind === 'finta' && memory.finta) return attempt(battle, 'attack', {}, metrics);
  if (kind === 'marcar' && memory.marca) return attempt(battle, 'attack', {}, metrics);
  if (kind === 'canalizar' && memory.canal) return attempt(battle, 'missile', {}, metrics);
  if (kind === 'finta') memory.finta = true;
  if (kind === 'marcar') memory.marca = true;
  if (kind === 'canalizar') memory.canal = true;
  return attempt(battle, kind, { precision: strategy === 'precision' }, metrics);
}

function elaraAction(battle, strategy, metrics) {
  if (battle.actor?.id !== 'elara' || battle.actor.hp <= 0) return false;
  if (strategy === 'elara-auto') {
    metrics.actionsAttempted += 1;
    metrics.actionKinds.auto = (metrics.actionKinds.auto || 0) + 1;
    battle.auto('protect');
    metrics.actionsExecuted += 1;
    return true;
  }
  return attempt(battle, 'attack', {}, metrics);
}

function maybeDefense(battle, strategy, seed, options, metrics) {
  if (!['defense', 'elara-auto'].includes(strategy) || !threatPending(battle)) return;
  const skill = Number.isFinite(options.defenseSkill) ? Math.max(0, Math.min(1, options.defenseSkill)) : 0.5;
  metrics.defenseAttempts += 1;
  battle.prepareBlock('hero', { startedAt: 0, duration: 1200 });
  const chance = rngFactory(seed + metrics.defenseAttempts * 7919)(100) / 100;
  const block = battle.resolveBlock(chance <= skill ? 600 : 100);
  if (block.success) metrics.defenseSuccesses += 1;
}

function runOne(build, encounter, strategy, seed, options = {}) {
  const started = process.hrtime.bigint();
  const battle = makeBattle(build, encounter, seed, { ...options, strategy });
  const memory = {};
  const metrics = { actionsAttempted: 0, actionsExecuted: 0, actionsRejected: 0, rejectedActions: [], actionKinds: {}, defenseAttempts: 0, defenseSuccesses: 0 };
  let damageDealt = 0;
  let damageReceived = 0;
  let iterations = 0;

  while (!battle.s.result && battle.s.round <= MAX_ROUNDS && iterations++ < MAX_ACTIONS) {
    const actor = battle.actor;
    if (!actor || actor.hp <= 0) { battle.check(); break; }
    if (actor.team === 'enemy') {
      maybeDefense(battle, strategy, seed, options, metrics);
      const before = totalPartyHp(battle);
      battle.enemyTurn();
      damageReceived += Math.max(0, before - totalPartyHp(battle));
      continue;
    }
    const beforeEnemy = battle.enemy.hp;
    const beforeParty = totalPartyHp(battle);
    const ok = actor.id === 'hero'
      ? heroAction(battle, build, strategy, memory, metrics)
      : elaraAction(battle, strategy, metrics);
    damageDealt += Math.max(0, beforeEnemy - battle.enemy.hp);
    damageReceived += Math.max(0, beforeParty - totalPartyHp(battle));
    if (!battle.s.result) {
      /* A rejected action is recorded, then the actor yields the turn. This
       * prevents a malformed strategy from spinning forever. Successful
       * engine actions set `s.action=false`; they still need the normal end(). */
      if (!ok && battle.s.action) battle.act('guard');
      if (!battle.s.result) battle.end();
    }
  }

  const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
  const result = battle.s.result || 'timeout';
  const participation = Object.fromEntries(battle.s.units.filter((unit) => unit.team === 'party').map((unit) => [unit.id, { hp: Math.max(0, unit.hp), actions: metrics.actionKinds[unit.id] || 0 }]));
  return {
    seed,
    scenario: options.scenario === 'campaign' ? 'campaign' : 'lab',
    protagonist: build.id,
    protagonistName: build.name,
    subclass: build.subclass,
    encounter: encounter.id,
    tier: encounter.tier,
    strategy,
    result,
    victory: result === 'victory',
    rounds: Math.max(1, battle.s.round),
    actions: metrics.actionsExecuted,
    actionsAttempted: metrics.actionsAttempted,
    actionsRejected: metrics.actionsRejected,
    rejectedActions: metrics.rejectedActions,
    actionKinds: metrics.actionKinds,
    damageDealt,
    damageReceived,
    defenseAttempts: metrics.defenseAttempts,
    defenseSuccesses: metrics.defenseSuccesses,
    defenseSkill: Number.isFinite(options.defenseSkill) ? options.defenseSkill : 0.5,
    piSpent: Rules.systems.MAX_PI - (battle.s.pi || 0),
    piRemaining: battle.s.pi || 0,
    spellsRemaining: battle.s.spells,
    potionsRemaining: battle.s.potions,
    participation,
    rolls: battle.rolls.length,
    durationMs: Number(elapsedMs.toFixed(3)),
    simulationMs: Number(elapsedMs.toFixed(3)),
    note: strategy === 'position' ? 'Arena experimental con zonas discretas; la arena publicada permanece sin tablero.' : '',
  };
}

function percentile(values, p) {
  const sorted = values.filter(Number.isFinite).slice().sort((a, b) => a - b);
  if (!sorted.length) return 0;
  return sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * p))];
}

function median(values) { return percentile(values, 0.5); }

function summarize(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = [row.scenario, row.protagonist, row.encounter, row.strategy, row.defenseSkill].join('|');
    const group = groups.get(key) || { ...row, runs: 0, wins: 0, timeouts: 0, rounds: [], durationMs: [], damageDealt: [], damageReceived: [], piSpent: [], actionsRejected: [], defenseSuccesses: 0, defenseAttempts: 0 };
    group.runs += 1;
    group.wins += row.victory ? 1 : 0;
    group.timeouts += row.result === 'timeout' ? 1 : 0;
    group.rounds.push(row.rounds);
    group.durationMs.push(row.durationMs);
    group.damageDealt.push(row.damageDealt);
    group.damageReceived.push(row.damageReceived);
    group.piSpent.push(row.piSpent);
    group.actionsRejected.push(row.actionsRejected);
    group.defenseSuccesses += row.defenseSuccesses;
    group.defenseAttempts += row.defenseAttempts;
    groups.set(key, group);
  }
  return [...groups.values()].map((group) => ({
    scenario: group.scenario,
    protagonist: group.protagonist,
    protagonistName: group.protagonistName,
    subclass: group.subclass,
    encounter: group.encounter,
    tier: group.tier,
    strategy: group.strategy,
    defenseSkill: group.defenseSkill,
    runs: group.runs,
    wins: group.wins,
    losses: group.runs - group.wins - group.timeouts,
    timeouts: group.timeouts,
    winRate: Number((group.wins / group.runs).toFixed(3)),
    averageRounds: Number((group.rounds.reduce((a, b) => a + b, 0) / group.runs).toFixed(2)),
    medianRounds: median(group.rounds),
    p90Rounds: percentile(group.rounds, 0.9),
    averageDurationMs: Number((group.durationMs.reduce((a, b) => a + b, 0) / group.runs).toFixed(3)),
    p90DurationMs: Number(percentile(group.durationMs, 0.9).toFixed(3)),
    averageDamageDealt: Number((group.damageDealt.reduce((a, b) => a + b, 0) / group.runs).toFixed(2)),
    averageDamageReceived: Number((group.damageReceived.reduce((a, b) => a + b, 0) / group.runs).toFixed(2)),
    averagePiSpent: Number((group.piSpent.reduce((a, b) => a + b, 0) / group.runs).toFixed(2)),
    averageActionsRejected: Number((group.actionsRejected.reduce((a, b) => a + b, 0) / group.runs).toFixed(2)),
    averageDefenseSuccesses: Number((group.defenseSuccesses / group.runs).toFixed(2)),
    averageDefenseAttempts: Number((group.defenseAttempts / group.runs).toFixed(2)),
  }));
}

function csv(rows) {
  const fields = Object.keys(rows[0] || {});
  const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  return [fields.join(','), ...rows.map((row) => fields.map((field) => quote(row[field])).join(','))].join('\n') + '\n';
}

function main() {
  const rows = [];
  for (const build of builds) for (const encounter of encounters) for (const strategy of strategies) {
    const levels = strategy.id === 'defense' ? defenseSkillLevels : [0.5];
    for (const defenseSkill of levels) for (let seed = 1; seed <= SEEDS; seed += 1) {
      rows.push(runOne(build, encounter, strategy.id, seed, { defenseSkill, scenario: 'lab', experimentalTactics: false }));
    }
  }
  const summary = summarize(rows);
  const metadata = {
    generatedAt: new Date().toISOString(),
    methodologyVersion: 2,
    seedsPerCombination: SEEDS,
    maxRounds: MAX_ROUNDS,
    strategies: strategies.map(({ id, label }) => ({ id, label })),
    defenseSkillLevels,
    scenarios: ['lab', 'campaign'],
    rows,
  };
  fs.mkdirSync(OUTPUT, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT, 'balance-runs.json'), JSON.stringify(metadata, null, 2));
  fs.writeFileSync(path.join(OUTPUT, 'balance-summary.json'), JSON.stringify({ ...metadata, rows: summary }, null, 2));
  fs.writeFileSync(path.join(OUTPUT, 'balance-summary.csv'), csv(summary));
  console.log(`Wrote ${rows.length} deterministic combat runs and ${summary.length} summaries to ${path.relative(ROOT, OUTPUT)}.`);
}

if (require.main === module) main();
module.exports = { builds, encounters, strategies, defenseSkillLevels, makeBattle, runOne, summarize, percentile };
