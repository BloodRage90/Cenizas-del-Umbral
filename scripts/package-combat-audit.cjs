'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const archive = path.join(root, 'artifacts', 'cenizas-combat-audit-2026-12-03.zip');
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'cenizas-combat-audit-'));
const packageRoot = path.join(staging, 'Cenizas-del-Umbral-combat-audit-2026-12-03');
fs.mkdirSync(packageRoot, { recursive: true });

function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function copy(relative, destination = relative) {
  const source = path.join(root, relative);
  const target = path.join(packageRoot, destination);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
}

function copyDirectory(relative, destination = relative, filter = () => true) {
  const source = path.join(root, relative);
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const child = path.join(relative, entry.name);
    const target = path.join(destination, entry.name);
    if (entry.isDirectory()) copyDirectory(child, target, filter);
    else if (filter(child)) copy(child, target);
  }
}

if (fs.existsSync(archive)) fs.unlinkSync(archive);

copyDirectory('artifacts/combat-audit', 'combat', (file) =>
  /\.(json|csv|png|webm)$/i.test(file),
);
for (const file of [
  'docs/COMBAT-SYSTEM-AUDIT.md',
  'docs/COMBAT-BALANCE-BASELINE.md',
  'docs/CLASS-IDENTITY-MATRIX.md',
  'docs/ENEMY-DESIGN-AUDIT.md',
  'docs/COMBAT-REDESIGN-PROPOSAL.md',
  'docs/COMBAT-SOUND-DIRECTION.md',
  'docs/ANIMATION-MISSING-PROMPTS.md',
  'docs/audits/COMBAT-AUDIT-MANIFEST.md',
  'docs/audits/COMBAT-SIXTH-BASELINE.md',
  'docs/decisions/COMBAT-DEPTH-DECISIONS.md',
  'docs/prompts/2026-12-03-fase-14-respaldo.md',
  'scripts/combat-balance-sim.cjs',
  'scripts/capture-combat-audit.cjs',
  'tests/combat-audit-sim.cjs',
  'CHANGELOG.md',
]) copy(file, path.join('docs-and-scripts', path.basename(file)));

const manifest = [
  '# Paquete de auditoría de combate',
  '',
  `- Rama: \`${git(['branch', '--show-current'])}\``,
  `- Commit al empaquetar: \`${git(['rev-parse', 'HEAD'])}\``,
  '- Base funcional: `544e6d12b0de6a5cf4e1ee240d4091c064cda2f7`',
  '- Evidencia: 14.400 simulaciones, 8 sesiones WebM y 8 capturas PNG.',
  '- Exclusiones: credenciales, dependencias, cachés, temporales, masters, stems y bancos instrumentales.',
  '',
  'Los cambios de reglas y arte final quedan como propuesta pendiente de aprobación.',
  '',
  '```text',
  git(['status', '--short']) || '(sin cambios no comprometidos)',
  '```',
  '',
].join('\n');
fs.writeFileSync(path.join(packageRoot, 'AUDIT-MANIFEST.md'), `${manifest}\n`);

try {
  execFileSync('tar', ['-a', '-c', '-f', archive, '-C', staging, path.basename(packageRoot)], {
    stdio: 'ignore',
  });
} finally {
  fs.rmSync(staging, { recursive: true, force: true });
}

console.log(`PASS: paquete de auditoría creado en ${path.relative(root, archive).replaceAll('\\', '/')}.`);
