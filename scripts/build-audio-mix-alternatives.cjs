'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const masterDir = path.join(root, 'artifacts', 'audio-demos', 'masters');
const outputDir = path.join(root, 'artifacts', 'audio-demos', 'alternatives');
fs.mkdirSync(outputDir, { recursive: true });

const specs = [
  {
    id: 'valdara',
    source: 'valdara-new.wav',
    output: 'valdara-mix.mp3',
    targetLufs: -18.5,
    role: 'exploración / Valdara',
  },
  {
    id: 'combat',
    source: 'combat-new.wav',
    output: 'combat-mix.mp3',
    targetLufs: -15.5,
    role: 'combate',
  },
  {
    id: 'monastery',
    source: 'monastery-new.wav',
    output: 'monastery-mix.mp3',
    targetLufs: -20,
    role: 'narrativa / monasterio',
  },
];

function measure(file) {
  const duration = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    { encoding: 'utf8' },
  ).trim();
  const detail = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', 'NUL'],
    { encoding: 'utf8' },
  );
  const text = `${detail.stdout || ''}\n${detail.stderr || ''}`;
  const integrated = text
    .match(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)
    ?.at(-1)
    ?.match(/-?\d+(?:\.\d+)?/);
  const peak = text
    .match(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)
    ?.at(-1)
    ?.match(/-?\d+(?:\.\d+)?/);
  return {
    durationSeconds: Number(Number(duration).toFixed(3)),
    integratedLufs: integrated ? Number(integrated[0]) : null,
    truePeakDbfs: peak ? Number(peak[0]) : null,
  };
}

for (const spec of specs) {
  const source = path.join(masterDir, spec.source);
  const output = path.join(outputDir, spec.output);
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      source,
      '-af',
      `loudnorm=I=${spec.targetLufs}:TP=-1:LRA=11`,
      '-ar',
      '44100',
      '-ac',
      '2',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '192k',
      '-metadata',
      `title=${spec.role} · mezcla calibrada`,
      '-metadata',
      'artist=Cenizas del Umbral · audición interna',
      output,
    ],
    { stdio: 'ignore' },
  );
  const metrics = {
    ...measure(output),
    id: spec.id,
    role: spec.role,
    targetLufs: spec.targetLufs,
    truePeakTargetDbtp: -1,
    source: path.relative(root, source).replaceAll('\\', '/'),
    output: path.relative(root, output).replaceAll('\\', '/'),
    note: 'Alternativa no destructiva para A/B y previsualización opt-in; no sustituye dist/music.',
  };
  fs.writeFileSync(
    path.join(outputDir, `${spec.id}-mix-metrics.json`),
    `${JSON.stringify(metrics, null, 2)}\n`,
  );
  console.log(JSON.stringify(metrics));
}

fs.writeFileSync(
  path.join(outputDir, 'README.md'),
  '# Mezclas calibradas de audición\n\n' +
    'Alternativas no destructivas derivadas de los masters WAV de `artifacts/audio-demos/masters/`.\n' +
    'Se usan únicamente en la audición A/B y en el modo opt-in de previsualización del juego; las pistas de `dist/music/` no se reemplazan.\n\n' +
    '- Valdara: objetivo -18,5 LUFS (exploración).\n' +
    '- Combate: objetivo -15,5 LUFS (acción).\n' +
    '- Monasterio: objetivo -20 LUFS (narrativa).\n',
);
