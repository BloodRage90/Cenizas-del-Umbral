'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'locomotion-videos');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'hero-atlas.json'), 'utf8'));
const heroes = [
  ['guardia', 'hero-walk/guardia.png', 6, 4, [1, 2, 3, 4], 9],
  ['explorador', 'hero-walk/explorador.png', 6, 4, [1, 2, 3, 4], 9],
  ['tejedor', 'hero-walk/tejedor.png', 6, 4, [1, 2, 3, 4], 9],
  ['berserker', 'hero-walk/berserker.png', 6, 4, [1, 2, 3, 4], 9],
  ['sombra', 'hero-walk/sombra.png', 6, 4, [1, 2, 3, 4], 9],
  ['arcanista', 'hero-walk/arcanista.png', 6, 4, [1, 2, 3, 4], 9],
  ['elara', 'elara-walk.webp', 4, 4, [1, 2, 3, 0], 8],
];

function run(args) {
  const result = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
    encoding: 'utf8',
  });
  if (result.status !== 0) throw new Error(result.stderr || `ffmpeg terminó con ${result.status}`);
}

function main() {
  fs.mkdirSync(output, { recursive: true });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cenizas-locomotion-'));
  try {
    for (const [id, relativeSource, columns, rows, loop, fps] of heroes) {
      const source = path.join(root, 'dist', relativeSource);
      const sequence = [];
      let index = 1;
      const directionNames = ['down', 'left', 'right', 'up'];
      for (let row = 0; row < rows; row += 1) {
        const direction = directionNames[row];
        const mapping = manifest.heroes[id]?.walk?.directions?.[direction]
          || manifest.directionProfiles?.npc?.[id]?.[direction]
          || { row, flipX: false };
        for (const frame of loop) {
          const file = path.join(tmp, `${id}-${String(index).padStart(3, '0')}.png`);
          const x = `(iw/${columns})*${frame}`;
          const y = `(ih/${rows})*${mapping.row}`;
          const flip = mapping.flipX ? ',hflip' : '';
          run([
            '-y',
            '-i',
            source,
            '-vf',
            `crop=iw/${columns}:ih/${rows}:${x}:${y}${flip},format=rgba`,
            '-frames:v',
            '1',
            file,
          ]);
          sequence.push(file);
          index += 1;
        }
      }
      const pattern = path.join(tmp, `${id}-%03d.png`);
      const destination = path.join(output, `${id}-locomotion.webm`);
      run([
        '-y',
        '-framerate',
        String(fps),
        '-start_number',
        '1',
        '-i',
        pattern,
        '-vf',
        'scale=384:384:flags=neighbor,format=yuv420p',
        '-c:v',
        'libvpx-vp9',
        '-b:v',
        '0',
        '-crf',
        '34',
        '-an',
        destination,
      ]);
      console.log(`created ${path.relative(root, destination)} (${sequence.length} frames)`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

try {
  main();
} catch (error) {
  console.error(error.stack || error.message);
  process.exitCode = 1;
}
