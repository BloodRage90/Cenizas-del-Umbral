#!/usr/bin/env node
/*
 * Deterministic, engine-backed combat audit.
 *
 * This is intentionally a diagnostic runner, not a second combat engine. It
 * instantiates dist/combat.js, injects a seeded d20/dN function and records
 * the observable state after each logical turn. It never writes a save file.
 */
const fs = require('node:fs');
const path = require('node:path');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'artifacts', 'combat-audit');
const SEEDS = Number(process.env.COMBAT_AUDIT_SEEDS || 100);
const MAX_ROUNDS = 40;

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

const strategies = [
  { id: 'basic', label: 'A. solo ataques básicos' },
  { id: 'skills', label: 'B. habilidad individual' },
  { id: 'defense', label: 'C. defensa activa exitosa' },
  { id: 'combo', label: 'D. técnica combinada disponible' },
  { id: 'weakness', label: 'E. debilidad/resistencia' },
  { id: 'elara-manual', label: 'F. Elara manual' },
  { id: 'elara-auto', label: 'G. Elara automática' },
  { id: 'position', label: 'H. movimiento/posicionamiento (modo arena)' },
];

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

function makeBattle(build, encounter, seed, includeElara = false) {
  const profile = Rules.profile({
    ...Rules.defaults,
    name: build.name,
    class: build.class,
    subclass: build.subclass,
    race: build.race,
    gender: build.gender,
    base: build.base,
    feats: [],
  });
  const save = {
    ...Rules.fresh(),
    flags: includeElara ? { elara: true } : {},
    party: includeElara ? ['elara'] : [],
    techsLearned: Object.keys(Rules.systems.TECHS),
    pi: Rules.systems.MAX_PI,
  };
  const battle = new Rules.Battle(encounter.kind, profile, save, rngFactory(seed));
  battle.s.noBoard = true; // the published side arena has no player grid
  if (encounter.variant) battle.setVariant(encounter.variant, { variant: encounter.variant });
  battle.s.opening = false;
  battle.s.exposed = encounter.kind !== 'ash';
  battle.s.order = includeElara ? ['hero', 'elara', 'enemy'] : ['hero', 'enemy'];
  battle.s.index = 0;
  battle.s.action = true;
  battle.s.movement = battle.hero.move;
  return battle;
}

function totalPartyHp(battle) {
  return battle.s.units.filter((u) => u.team === 'party').reduce((n, u) => n + Math.max(0, u.hp), 0);
}

function selectTech(battle, build, strategy) {
  if (strategy === 'combo') {
    const preference = build.class === 'Mago' ? 'llamaArcana' : build.class === 'Pícaro' ? 'sombraDoble' : 'elaraCombo';
    if (battle.availableTechs().some((tech) => tech.id === preference)) return preference;
  }
  return null;
}

function heroAction(battle, build, strategy, memory) {
  const actor = battle.actor;
  if (!actor || actor.hp <= 0) return false;
  if (battle.s.kind === 'ash' && !battle.s.exposed && !['basic', 'position'].includes(strategy)) {
    if (battle.s.wheels.length < 2) return battle.act('mechanism');
    return battle.act('lever');
  }
  const combo = selectTech(battle, build, strategy);
  if (combo) return battle.useTech(combo);

  if (strategy === 'skills') {
    if (build.subclass === 'Guardia' && battle.s.pi > 0) return battle.useTech('provocar');
    if (build.subclass === 'Berserker' && battle.s.pi > 0) return battle.act('furia');
    if (build.subclass === 'Sombra' && !memory.finta) {
      memory.finta = true;
      return battle.act('finta');
    }
    if (build.subclass === 'Explorador' && !memory.marca) {
      memory.marca = true;
      return battle.act('marcar');
    }
    if (build.subclass === 'Arcanista' && battle.s.pi > 0 && !memory.canal) {
      memory.canal = true;
      return battle.act('canalizar');
    }
  }

  if (build.class === 'Mago' && battle.s.spells > 0) return battle.act('missile', { precision: strategy === 'weakness' });
  return battle.act('attack', { precision: strategy === 'weakness' });
}

function elaraAction(battle, strategy) {
  const actor = battle.actor;
  if (!actor || actor.id !== 'elara' || actor.hp <= 0) return false;
  if (strategy === 'elara-auto') {
    battle.auto('protect');
    return true;
  }
  return battle.act('attack');
}

function runOne(build, encounter, strategy, seed) {
  const started = process.hrtime.bigint();
  const includeElara = ['combo', 'elara-manual', 'elara-auto'].includes(strategy);
  const battle = makeBattle(build, encounter, seed, includeElara);
  const memory = {};
  let damageDealt = 0;
  let damageReceived = 0;
  let actions = 0;
  let defenseAttempts = 0;
  let defenseSuccesses = 0;
  let rounds = 0;
  let guardBefore = totalPartyHp(battle);

  for (let round = 1; round <= MAX_ROUNDS && !battle.s.result; round += 1) {
    rounds = round;
    for (const id of ['hero', 'elara']) {
      if (battle.s.result) break;
      const index = battle.s.order.indexOf(id);
      if (index < 0) continue;
      battle.s.index = index;
      battle.s.action = true;
      battle.s.movement = battle.actor.move || 0;
      const beforeEnemy = battle.enemy.hp;
      const beforeActor = battle.actor.hp;
      const ok = id === 'hero' ? heroAction(battle, build, strategy, memory) : elaraAction(battle, strategy);
      if (ok) actions += 1;
      damageDealt += Math.max(0, beforeEnemy - battle.enemy.hp);
      if (battle.s.result) break;
      if (battle.s.action) battle.end();
      if (id === 'hero' && beforeActor > battle.hero.hp) damageReceived += beforeActor - battle.hero.hp;
    }
    if (battle.s.result) break;
    const enemyIndex = battle.s.order.indexOf('enemy');
    battle.s.index = enemyIndex;
    battle.s.action = true;
    if (strategy === 'defense' || strategy === 'elara-auto') {
      defenseAttempts += 1;
      battle.prepareBlock('hero', { startedAt: 0, duration: 1200 });
      const block = battle.resolveBlock(strategy === 'defense' ? 600 : 100);
      if (block.success) defenseSuccesses += 1;
    }
    guardBefore = totalPartyHp(battle);
    battle.enemyTurn();
    damageReceived += Math.max(0, guardBefore - totalPartyHp(battle));
  }

  const elapsedMs = Number(process.hrtime.bigint() - started) / 1e6;
  const result = battle.s.result || 'timeout';
  return {
    seed,
    protagonist: build.id,
    protagonistName: build.name,
    subclass: build.subclass,
    encounter: encounter.id,
    tier: encounter.tier,
    strategy,
    result,
    victory: result === 'victory',
    rounds,
    actions,
    damageDealt,
    damageReceived,
    defenseAttempts,
    defenseSuccesses,
    piSpent: Rules.systems.MAX_PI - (battle.s.pi || 0),
    spellsRemaining: battle.s.spells,
    potionsRemaining: battle.s.potions,
    rolls: battle.rolls.length,
    simulationMs: Number(elapsedMs.toFixed(3)),
    note: strategy === 'position' ? 'El modo arena activa s.noBoard=true; movimiento no cambia el resultado.' : '',
  };
}

function summarize(rows) {
  const groups = new Map();
  for (const row of rows) {
    const key = [row.protagonist, row.encounter, row.strategy].join('|');
    const group = groups.get(key) || { ...row, runs: 0, wins: 0, roundsTotal: 0, damageDealtTotal: 0, damageReceivedTotal: 0, defenseSuccesses: 0, defenseAttempts: 0, simulationMsTotal: 0 };
    group.runs += 1;
    group.wins += row.victory ? 1 : 0;
    group.roundsTotal += row.rounds;
    group.damageDealtTotal += row.damageDealt;
    group.damageReceivedTotal += row.damageReceived;
    group.defenseSuccesses += row.defenseSuccesses;
    group.defenseAttempts += row.defenseAttempts;
    group.simulationMsTotal += row.simulationMs;
    groups.set(key, group);
  }
  return [...groups.values()].map((group) => ({
    protagonist: group.protagonist,
    protagonistName: group.protagonistName,
    subclass: group.subclass,
    encounter: group.encounter,
    tier: group.tier,
    strategy: group.strategy,
    runs: group.runs,
    wins: group.wins,
    winRate: Number((group.wins / group.runs).toFixed(3)),
    averageRounds: Number((group.roundsTotal / group.runs).toFixed(2)),
    averageDamageDealt: Number((group.damageDealtTotal / group.runs).toFixed(2)),
    averageDamageReceived: Number((group.damageReceivedTotal / group.runs).toFixed(2)),
    averageDefenseSuccesses: Number((group.defenseSuccesses / group.runs).toFixed(2)),
    averageDefenseAttempts: Number((group.defenseAttempts / group.runs).toFixed(2)),
    simulationMs: Number(group.simulationMsTotal.toFixed(3)),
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
    for (let seed = 1; seed <= SEEDS; seed += 1) rows.push(runOne(build, encounter, strategy.id, seed));
  }
  const summary = summarize(rows);
  fs.mkdirSync(OUTPUT, { recursive: true });
  fs.writeFileSync(path.join(OUTPUT, 'balance-runs.json'), JSON.stringify({ generatedAt: new Date().toISOString(), seedsPerCombination: SEEDS, rows }, null, 2));
  fs.writeFileSync(path.join(OUTPUT, 'balance-summary.json'), JSON.stringify({ generatedAt: new Date().toISOString(), seedsPerCombination: SEEDS, rows: summary }, null, 2));
  fs.writeFileSync(path.join(OUTPUT, 'balance-summary.csv'), csv(summary));
  console.log(`Wrote ${rows.length} deterministic combat runs and ${summary.length} summaries to ${path.relative(ROOT, OUTPUT)}.`);
}

if (require.main === module) main();
module.exports = { builds, encounters, strategies, runOne, summarize };
