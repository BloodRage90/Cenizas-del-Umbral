'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, execSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const manifest = path.join(root, 'AUDIT-MANIFEST.md');

function git(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function tool(name) {
  return process.platform === 'win32' && name === 'pnpm' ? 'pnpm.cmd' : name;
}

function version(command, args) {
  if (process.platform === 'win32') return execSync(`${command.replace(/\.cmd$/, '')} ${args.join(' ')}`, { encoding: 'utf8' }).trim();
  return execFileSync(command, args, {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  }).trim();
}

function walk(relative) {
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute)) return [];
  const entries = fs.readdirSync(absolute, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const child = path.join(relative, entry.name);
    return entry.isDirectory() ? walk(child) : [child];
  });
}

function sha(relative) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(path.join(root, relative)));
  return hash.digest('hex');
}

const evidence = [
  ...walk('artifacts/locomotion-gameplay').filter((file) => /\.(webm|json)$/.test(file)),
  ...walk('artifacts/locomotion-videos').filter((file) => /\.(webm|json)$/.test(file)),
  ...walk('artifacts/locomotion-review').filter((file) => /\.(png|json)$/.test(file)),
  'artifacts/nimra-transparency-review.png',
  'artifacts/audio-review.png',
  ...walk('artifacts/audio-demos/alternatives').filter((file) => /\.(mp3|json|md)$/.test(file)),
];

const rows = evidence
  .filter((file) => fs.existsSync(path.join(root, file)))
  .sort()
  .map((file) => `| \`${file.replaceAll('\\', '/')}\` | \`${sha(file)}\` |`)
  .join('\n');

const stat = git(['diff', '--stat', 'main...HEAD']) || '(sin diferencias)';
const content = `# Manifiesto de auditoría · Quinta intervención

Fecha de ejecución: 2 de diciembre de 2026  
Rama: \`${git(['branch', '--show-current'])}\`  
Commit evaluado: \`${git(['rev-parse', 'HEAD'])}\`  
Base comparada: \`main\` (sin merge, push ni publicación)

## Alcance

Se corrigió la orientación física por personaje y dirección en runtime, revisión y clips;
se verificó Nimra en cuatro fondos; se comparó audio con igualación perceptual sin cambiar
la producción; y se registraron siete clips desde \`chapter.html\` real. Los guardados y
las claves de \`localStorage\` no se modificaron.

## Trazabilidad

- Punto de partida de esta intervención: \`59da08e\`.
- Corrección funcional: commit que introduce el mapa \`walkDirectionProfiles\`, la prueba
  de orientación y la captura real; consultar \`git log --oneline\` en esta rama.
- Herramientas: Node \`${process.version}\`, pnpm \`${version(tool('pnpm'), ['--version'])}\`,
  FFmpeg (\`${version(tool('ffmpeg'), ['-version']).split(/\r?\n/)[0]}\`) y Playwright del proyecto.
- Comandos reproducibles: \`node --test tests/*.cjs\`, \`pnpm lint\`, \`pnpm test:e2e\`,
  \`node scripts/capture-locomotion-gameplay.cjs\`, \`node scripts/capture-nimra-transparency.cjs\`,
  \`node scripts/render-locomotion-videos.cjs\`.

## Artefactos y hashes SHA-256

| Archivo | SHA-256 |
| --- | --- |
${rows}

## Tamaño y exclusiones

Los clips y capturas son evidencia liviana. El paquete de auditoría excluye masters WAV,
stems, MIDI, bancos, \`node_modules\`, temporales y credenciales. Los masters/stems se
conservan en la rama local de trabajo para reproducibilidad; no se reescribe su historial.

## Estado de integración

\`integration/locomotion-audio-clean\` se creará desde \`main\` actualizado y recibirá solo
runtime, pruebas, documentos y evidencia necesaria. Su contenido, tamaño, exclusiones,
riesgos y resultado de pruebas se documentarán en esta misma auditoría. La publicación en
GitHub/Sites queda expresamente fuera de alcance.

## Diferencias frente a main

\`git diff --stat main...HEAD\` al generar este manifiesto:

\`\`\`text
${stat}
\`\`\`
`;

fs.writeFileSync(manifest, content, 'utf8');
console.log(`PASS: ${path.relative(root, manifest).replaceAll('\\', '/')}`);

