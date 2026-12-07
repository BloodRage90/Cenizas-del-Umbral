'use strict';

const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const files = [
  'scripts/archive.cjs',
  'scripts/format-check.cjs',
  'scripts/package-audit.cjs',
  'scripts/package-combat-audit.cjs',
  'scripts/write-build-info.cjs',
  'tests/combat-audit-package.cjs',
  'tests/helpers/zip-list.cjs',
  'tests/mission-data.cjs',
];
const prettier = path.join(root, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

execFileSync(process.execPath, [prettier, '--check', ...files], { cwd: root, stdio: 'inherit' });
console.log('PASS: formato verificado en ' + files.length + ' archivos de esta intervención.');
