const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

for (const [id, min, max] of [['boss-preview', 145, 155], ['victory-preview', 8, 15]]) {
  const file = `artifacts/audio-demos/combat-tactical/${id}.mp3`;
  assert(fs.statSync(file).size > 1000, `${id} debe contener audio`);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=channels,sample_rate', '-of', 'json', file]));
  assert.equal(probe.streams[0].channels, 2);
  assert.equal(Number(probe.streams[0].sample_rate), 44100);
  assert(Number(probe.format.duration) >= min && Number(probe.format.duration) <= max, `${id} duración fuera de rango`);
  execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'null', '-']);
}
assert(!fs.readFileSync('dist/music/sources.json', 'utf8').includes('boss-preview'), 'las demos no entran en producción');
console.log('PASS: demos experimentales de jefe y victoria decodifican y quedan fuera de producción.');
