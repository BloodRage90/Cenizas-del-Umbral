'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const archive = 'artifacts/cenizas-combat-audit-2026-12-03.zip';
assert.ok(fs.statSync(archive).size > 100_000, 'el paquete debe contener evidencia');
const listing = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' });
for (const expected of [
  'AUDIT-MANIFEST.md',
  'combat/balance-summary.json',
  'combat/balance-summary.csv',
  'combat/screenshots/guardia-basic.png',
  'combat/videos/guardia-basic.webm',
  'docs-and-scripts/COMBAT-SYSTEM-AUDIT.md',
  'docs-and-scripts/combat-balance-sim.cjs',
  'docs-and-scripts/combat-audit-sim.cjs',
]) assert.match(listing, new RegExp(`/${expected.replaceAll('/', '\\/')}$`, 'm'), expected);
for (const forbidden of ['masters/', 'stems/', 'node_modules/', '.env', 'credentials'])
  assert.doesNotMatch(listing, new RegExp(forbidden.replace('.', '\\.'), 'i'), `no incluir ${forbidden}`);
console.log('PASS: el paquete de combate contiene evidencia reproducible sin recursos excluidos.');
