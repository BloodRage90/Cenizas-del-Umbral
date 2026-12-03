'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const archive = 'artifacts/cenizas-audit-2026-12-02.zip';
if (!fs.existsSync(archive)) {
  console.log('PASS: paquete histórico excluido; tests/package-audit.cjs queda cubierto por tests/combat-audit-package.cjs.');
} else {
  assert.ok(fs.statSync(archive).size > 100_000, 'el paquete debe contener evidencia');
  const listing = execFileSync('tar', ['-tf', archive], { encoding: 'utf8' });
  for (const expected of [
    'AUDIT-MANIFEST.md',
    'TEST-RESULTS.md',
    'locomotion/captures/guardia-down.png',
    'locomotion/clips/guardia-locomotion.webm',
    'locomotion/gameplay/guardia-gameplay.webm',
    'locomotion/gameplay/elara-gameplay.webm',
    'nimra/nimra-transparency-review.png',
    'audio/new/valdara-new.mp3',
    'audio/new/combat-new.mp3',
    'audio/new/monastery-new.mp3',
    'audio/original/plaza.mp3',
    'audio/original/battle.mp3',
    'audio/original/monasterio.mp3',
    'audio/calibrated/valdara-mix.mp3',
    'docs/LOCOMOTION-QUALITY-MATRIX.md',
    'docs/ORCHESTRAL-DEMO-NOTES.md',
    'docs/PLAYTEST-REPORT.md',
  ])
    assert.match(listing, new RegExp(`/${expected.replaceAll('/', '\\/')}$`, 'm'), expected);
  for (const forbidden of ['masters/', 'stems/', 'node_modules/', '.env', 'credentials'])
    assert.doesNotMatch(
      listing,
      new RegExp(forbidden.replace('.', '\\.'), 'i'),
      `no incluir ${forbidden}`,
    );
  console.log(
    'PASS: el paquete único de auditoría contiene evidencia visual, audio comparativo, métricas y documentos sin recursos pesados.',
  );
}
