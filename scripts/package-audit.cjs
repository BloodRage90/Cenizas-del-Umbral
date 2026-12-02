'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const archive = path.join(root, 'artifacts', 'cenizas-audit-2026-12-02.zip');
const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'cenizas-audit-'));
const packageRoot = path.join(staging, 'Cenizas-del-Umbral-audit-2026-12-02');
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
    if (entry.isDirectory()) copyDirectory(child, path.join(destination, entry.name), filter);
    else if (filter(child)) copy(child, path.join(destination, entry.name));
  }
}

if (fs.existsSync(archive)) fs.unlinkSync(archive);

copyDirectory(
  'artifacts/locomotion-review',
  'locomotion/captures',
  (file) => file.endsWith('.png') || file.endsWith('.json'),
);
copyDirectory(
  'artifacts/locomotion-videos',
  'locomotion/clips',
  (file) => file.endsWith('.webm') || file.endsWith('README.md'),
);
copyDirectory(
  'artifacts/locomotion-gameplay',
  'locomotion/gameplay',
  (file) => file.endsWith('.webm') || file.endsWith('.json') || file.endsWith('README.md'),
);
copy('artifacts/audio-review.png', 'audio/audio-review.png');
copy('artifacts/nimra-transparency-review.png', 'nimra/nimra-transparency-review.png');
for (const file of ['valdara-new.mp3', 'combat-new.mp3', 'monastery-new.mp3'])
  copy(`artifacts/audio-demos/compressed/${file}`, `audio/new/${file}`);
for (const file of ['plaza.mp3', 'battle.mp3', 'monasterio.mp3'])
  copy(`dist/music/${file}`, `audio/original/${file}`);
copyDirectory(
  'artifacts/audio-demos/alternatives',
  'audio/calibrated',
  (file) => file.endsWith('.mp3') || file.endsWith('metrics.json') || file.endsWith('README.md'),
);
for (const file of [
  'docs/LOCOMOTION-QUALITY-MATRIX.md',
  'docs/LOCOMOTION-ART-GAPS.md',
  'docs/LOCOMOTION-ART-PROMPTS.md',
  'docs/ORCHESTRAL-DEMO-NOTES.md',
  'docs/AUDIO-MIX-ALTERNATIVES.md',
  'docs/AUDIO-PIPELINE-BLOCKER.md',
  'docs/SOUNDTRACK-LICENSES.md',
  'docs/PLAYTEST-REPORT.md',
  'docs/INTEGRATION-PROPOSAL.md',
  'docs/NIMRA-TRANSPARENCY.md',
  'docs/COMBAT-TACTICAL-DIAGNOSTIC.md',
])
  copy(file, `docs/${path.basename(file)}`);
copy('CHANGELOG.md', 'CHANGELOG.md');
if (fs.existsSync(path.join(root, 'TEST-RESULTS.md'))) copy('TEST-RESULTS.md', 'TEST-RESULTS.md');

const testResults = fs.existsSync(path.join(root, 'artifacts', 'audit-test-results.txt'))
  ? fs.readFileSync(path.join(root, 'artifacts', 'audit-test-results.txt'), 'utf8')
  : 'Resultados completos: ejecutar node --test tests/*.cjs, pnpm test:e2e y pnpm lint en esta rama.\n';
fs.writeFileSync(path.join(packageRoot, 'TEST-RESULTS.md'), testResults);

const manifest = [
  '# Paquete de auditoría · Cenizas del Umbral',
  '',
  `- Rama: \`${git(['branch', '--show-current'])}\``,
  `- Commit: \`${git(['rev-parse', 'HEAD'])}\``,
  '- Comparación: `git diff --stat main...HEAD`',
  '```text',
  git(['diff', '--stat', 'main...HEAD']),
  '```',
  '',
  'Este paquete contiene evidencia liviana para revisar locomoción y música sin bancos, stems WAV, masters WAV, node_modules, credenciales ni temporales.',
  '',
  'La carpeta `audio/new/` contiene tres demos nuevas; `audio/original/` conserva las tres pistas de producción comparadas; `audio/calibrated/` contiene las alternativas no destructivas usadas solo por el modo opt-in.',
  '',
  'La propuesta de integración y los impactos de guardado están en `docs/INTEGRATION-PROPOSAL.md`.',
  '',
  `Estado de trabajo al empaquetar:\n\n\`\`\`text\n${git(['status', '--short']) || '(sin cambios no comprometidos)'}\n\`\`\``,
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

console.log(
  `PASS: paquete de auditoría creado en ${path.relative(root, archive).replaceAll('\\', '/')}.`,
);
