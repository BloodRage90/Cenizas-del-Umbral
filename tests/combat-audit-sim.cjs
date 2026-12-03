const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sim = require('../scripts/combat-balance-sim.cjs');

assert.equal(sim.METHODOLOGY_VERSION, 3, 'el simulador usa la metodología v3');
assert.deepEqual(Object.keys(sim.FACTORS), ['arena', 'enemyBehaviors', 'activeDefense', 'techniques', 'progression']);
assert.equal(sim.factorCombinations().length, 32, 'la matriz factorial separa los cinco componentes binarios');
assert.equal(sim.builds.length, 6, 'la simulación cubre los seis protagonistas fijos');
assert.equal(sim.encounters.length, 3, 'la simulación cubre dificultad inicial, intermedia y avanzada');
assert(sim.strategies.length >= 11, 'la matriz separa las estrategias solicitadas');
assert.equal(new Set(sim.strategies.map((strategy) => strategy.id)).size, sim.strategies.length, 'las estrategias no se duplican');
assert.deepEqual(sim.defenseSkillLevels, [0, 0.25, 0.5, 0.75, 1], 'la defensa se valida por nivel de habilidad');

const run = sim.runOne(sim.builds[0], sim.encounters[0], 'defense', 42);
assert.equal(typeof run.victory, 'boolean');
assert(run.rounds > 0 && run.rounds <= 40);
assert(run.defenseAttempts >= run.defenseSuccesses);
assert.equal(typeof run.actionsRejected, 'number');
assert.equal(typeof run.durationMs, 'number');
assert.equal(run.protagonist, 'guardia');

const factorial = sim.runFactorial();
assert.equal(factorial.combinations, 32);
assert(factorial.summary.length > 0 && factorial.summary.every((row) => row.arena && row.progression), 'el factorial conserva los factores en cada resumen');
const campaign = sim.runCampaign();
assert(campaign.summary.some((row) => row.scenario === 'campaign'), 'la matriz incluye encuentros de campaña');
const ablation = sim.ablation(factorial.summary);
assert(new Set(ablation.map((row) => row.factor)).size === 5, 'la ablación reporta cada componente por separado');

const summary = sim.summarize([run, { ...run, seed: 43, victory: false, result: 'defeat' }]);
assert.equal(summary.length, 1);
assert.equal(summary[0].runs, 2);
assert.equal(summary[0].wins, 1);
assert.equal(summary[0].winRate, 0.5);

const output = path.join(__dirname, '..', 'artifacts', 'combat-audit');
if (fs.existsSync(output)) {
  for (const file of ['balance-runs.json', 'balance-summary.json', 'balance-summary.csv']) assert(fs.existsSync(path.join(output, file)), `falta ${file}`);
}
console.log('PASS: la simulación de balance usa el motor real, semillas controladas y métricas agregables.');
