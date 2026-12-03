const assert = require('node:assert/strict');
const fs = require('node:fs');

const file = 'artifacts/combat-audit/tactical-comparison.json';
assert(fs.existsSync(file), 'falta ejecutar la comparación original/experimental');
const report = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.equal(report.seedsPerCombination, 100);
assert.deepEqual(report.strategies, ['basic', 'class', 'position']);
assert.deepEqual(new Set(report.rows.map((row) => row.mode)), new Set(['published', 'experimental']));
assert(report.rows.every((row) => row.runs === 100 && row.timeouts >= 0));
console.log('PASS: comparación de balance publicada/experimental documentada con 100 semillas por combinación.');
