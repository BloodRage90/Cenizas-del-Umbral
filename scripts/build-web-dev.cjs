'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
if (!process.argv[2]) throw new Error('Indica un directorio de salida nuevo.');
const target = path.resolve(process.argv[2]);
const tracked = new Set(
  execFileSync('git', ['ls-files', '-z'], { cwd: repo, encoding: 'utf8' }).split('\0'),
);
const maxAssetBytes = 25 * 1024 * 1024;
const previewAudio = [
  'alternatives/valdara-mix.mp3',
  'alternatives/combat-mix.mp3',
  'alternatives/monastery-mix.mp3',
  'combat-tactical/boss-preview.mp3',
  'combat-tactical/victory-preview.mp3',
];

function source(file) {
  const absolute = path.join(repo, file);
  const stat = fs.lstatSync(absolute);
  if (!tracked.has(file) || !stat.isFile() || stat.size > maxAssetBytes) {
    throw new Error('Archivo fuera del contrato WEB DEV: ' + file);
  }
  return absolute;
}

function place(file, destination = file, transform) {
  const to = path.join(target, destination);
  const from = source(file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  if (transform) fs.writeFileSync(to, transform(fs.readFileSync(from, 'utf8')));
  else fs.copyFileSync(from, to);
}

function preloadStorage(html) {
  const insertAt = /<head(?:\s[^>]*)?>/i;
  if (!insertAt.test(html)) throw new Error('Página DEV sin elemento head');
  return html.replace(insertAt, '$&<script src="../dev-storage.js"></script>');
}

// Build into a new directory to protect existing files.
fs.mkdirSync(target);
for (const file of tracked) {
  if (!file.startsWith('dist/') || file === 'dist/build-info.json') continue;
  let transform;
  if (file.endsWith('.html')) transform = preloadStorage;
  if (file.endsWith('.js') && file !== 'dist/phaser.min.js') {
    // Only the DEV distribution uses the adapter. The sources in dist stay intact.
    transform = (js) => js.replace(/(?<![\w$.])localStorage\b/g, 'window.CenizasDevStorage');
  }
  place(file, 'game/' + file.slice('dist/'.length), transform);
}

for (const file of previewAudio) place('artifacts/audio-demos/' + file);
place('art/locomotion-review.html', 'labs/locomotion.html', (html) =>
  html.replaceAll('../dist/', '../game/'),
);
for (const file of ['combat-timeline-view.js']) place('art/' + file, 'labs/' + file);
place('art/combat-lab.html', 'labs/combat.html', (html) =>
  html
    .replaceAll('../dist/', '../game/')
    .replace(
      'protagonist.value = playable[0].id;',
      "const requestedHero = new URLSearchParams(location.search).get('hero');\n  protagonist.value = playable.find(({ id }) => id === requestedHero)?.id || playable[0].id;",
    ),
);

for (const [file, destination] of Object.entries({
  'index.html': 'index.html',
  'dev.css': 'dev.css',
  'room.js': 'room.js',
  'storage.js': 'dev-storage.js',
  'cinematics.html': 'game/cinematics-dev.html',
  'cinematics.js': 'game/cinematics-dev.js',
  _headers: '_headers',
})) {
  place('web-dev/' + file, destination, file === 'cinematics.html' ? preloadStorage : undefined);
}
for (const file of [
  'index.html',
  'lab.css',
  'lab.js',
  'poses.js',
  ...[...tracked]
    .filter((file) => /^web-dev\/pixel\/enemy-[a-z-0-9]+\.png$/.test(file))
    .map((file) => path.basename(file)),
  ...['cael', 'eiren', 'soren', 'kaira', 'vesper', 'nimra', 'elara', 'maela', 'ordan', 'nilo'].map(
    (id) => id + '-poses.png',
  ),
  'eiren.png',
  'soren.png',
  'kaira.png',
  'vesper.png',
  'nimra.png',
  'cael.png',
  'elara.png',
  'maela.png',
  'ordan.png',
  'nilo.png',
]) {
  place('web-dev/pixel/' + file, 'pixel/' + file);
}
const buildInfo = path.join(target, 'build-info.json');
execFileSync(process.execPath, [path.join(__dirname, 'write-build-info.cjs')], {
  cwd: repo,
  env: { ...process.env, PREVIEW_CHANNEL: 'web-dev', BUILD_INFO_PATH: buildInfo },
  stdio: 'inherit',
});
fs.copyFileSync(buildInfo, path.join(target, 'game', 'build-info.json'));
const assets = fs
  .readdirSync(target, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile());
if (assets.length > 20000)
  throw new Error('Se supera el límite de archivos de Workers Static Assets.');
const largest = Math.max(
  ...assets.map((entry) => fs.statSync(path.join(entry.parentPath, entry.name)).size),
);
if (largest > maxAssetBytes)
  throw new Error('Se supera el límite por archivo de Workers Static Assets.');
console.log(`WEB DEV · ${assets.length} archivos · máximo ${largest} bytes · ${target}`);
