'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const archive = path.join(root, 'artifacts', 'locomotion-review.zip');
fs.mkdirSync(path.dirname(archive), { recursive: true });
if (fs.existsSync(archive)) fs.unlinkSync(archive);
execFileSync(
  'tar',
  [
    '-a',
    '-c',
    '-f',
    archive,
    '-C',
    root,
    'artifacts/locomotion-review',
    'artifacts/locomotion-videos',
    'docs/LOCOMOTION-ART-GAPS.md',
    'docs/LOCOMOTION-ART-PROMPTS.md',
  ],
  { stdio: 'ignore' },
);
console.log(
  `PASS: paquete de revisión creado en ${path.relative(root, archive).replaceAll('\\', '/')}.`,
);
