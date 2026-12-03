'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { builds, encounters, runOne, summarize } = require('./combat-balance-sim.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'combat-audit');
const seeds = Number(process.env.COMBAT_COMPARE_SEEDS || 100);
const selected = encounters.filter((encounter) => ['tutorial-echo', 'fungal-brute'].includes(encounter.id));
const strategies = ['basic', 'class', 'position'];
const rows = [];
for (const mode of ['published', 'experimental']) {
  for (const build of builds) for (const encounter of selected) for (const strategy of strategies) for (let seed = 1; seed <= seeds; seed += 1) {
    rows.push({ mode, ...runOne(build, encounter, strategy, seed, { scenario: 'lab', experimentalArena: mode === 'experimental', experimentalTactics: mode === 'experimental', defenseSkill: 0.5 }) });
  }
}
const summary = ['published', 'experimental'].flatMap((mode) => summarize(rows.filter((row) => row.mode === mode)).map((row) => ({ mode, ...row })));
fs.mkdirSync(output, { recursive: true });
fs.writeFileSync(path.join(output, 'tactical-comparison.json'), `${JSON.stringify({ generatedAt: new Date().toISOString(), seedsPerCombination: seeds, strategies, encounters: selected.map((item) => item.id), rows: summary }, null, 2)}\n`);
const fields = ['mode', 'protagonist', 'protagonistName', 'encounter', 'strategy', 'runs', 'wins', 'losses', 'timeouts', 'winRate', 'averageRounds', 'p90Rounds', 'averageDamageReceived', 'averageActionsRejected'];
const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
fs.writeFileSync(path.join(output, 'tactical-comparison.csv'), `${fields.join(',')}\n${summary.map((row) => fields.map((field) => quote(row[field])).join(',')).join('\n')}\n`);
console.log(`Wrote ${rows.length} mode-comparison runs and ${summary.length} summaries.`);
