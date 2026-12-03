const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const file = 'artifacts/combat-audit/tactical-lab/manifest.json';
assert(fs.existsSync(file), 'falta capturar evidencia del laboratorio');
const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.equal(manifest.sessions.length, 6);
assert(manifest.sessions.every((session) => session.files.length === 3 && session.errors.length === 0));
assert(manifest.sessions.some((session) => session.elara === 'auto'));
for (const session of manifest.sessions) {
  for (const asset of session.files) {
    const resolved = path.resolve(asset.replace(/[\\/]/g, path.sep));
    assert(fs.statSync(resolved).size > 100, `${asset} debe existir`);
  }
}
console.log('PASS: evidencia del laboratorio cubre los seis protagonistas y Elara manual/automática.');
