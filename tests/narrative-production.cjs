const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const required = [
  'docs/narrative/NARRATIVE-AUDIT.md',
  'docs/narrative/ELARA-NARRATIVE-ARC.md',
  'docs/narrative/FINAL-TWIST-DESIGN.md',
  'docs/production/BOSS-PRODUCTION-ROADMAP.md',
  'docs/production/CINEMATIC-CATALOG.md',
  'docs/production/CINEMATIC-STORYBOARDS.md',
  'docs/production/CAMPAIGN-30H-DESIGN.md',
  'docs/production/AUDIO-PRODUCTION-ROADMAP.md',
  'docs/decisions/2026-12-04-narrative-production.md'
];

for (const file of required) assert(fs.existsSync(path.join(root, file)), `existe ${file}`);

const bosses = read('docs/production/BOSS-PRODUCTION-ROADMAP.md');
for (const id of ['J01', 'J04', 'J02', 'J05', 'J06', 'J03', 'J07']) assert(bosses.includes(id), `el roadmap incluye ${id}`);
assert(bosses.includes('PROPUESTA PENDIENTE'), 'J07 permanece pendiente');

const cinematics = read('docs/production/CINEMATIC-CATALOG.md');
for (let i = 1; i <= 10; i++) assert(cinematics.includes(`C${String(i).padStart(2, '0')}`), `el catálogo incluye C${String(i).padStart(2, '0')}`);
const storyboards = read('docs/production/CINEMATIC-STORYBOARDS.md');
for (let i = 1; i <= 10; i++) assert(storyboards.includes(`C${String(i).padStart(2, '0')} ·`), `el storyboard incluye C${String(i).padStart(2, '0')}`);

const elara = read('docs/narrative/ELARA-NARRATIVE-ARC.md');
assert(elara.includes('No es la fuente original del ritual') && elara.includes('Hasta aprobar este documento'), 'Elara no se activa como posesión ni giro aprobado');
const audio = read('docs/production/AUDIO-PRODUCTION-ROADMAP.md');
assert(audio.includes('SOUNDFONT_PATH') && audio.includes('FLUIDSYNTH_BIN'), 'el bloqueo de audio queda reproducible');
const prompt = read('docs/prompts/2026-12-04-requisito-jefes-cinematica.md');
assert(prompt.includes('secciones 11') && prompt.includes('J07'), 'el requisito adicional queda respaldado');

console.log('PASS: documentación narrativa y de producción trazable.');
