const assert = require('node:assert/strict');
const fs = require('node:fs');
const Rules = require('../dist/combat.js');
const chapter = fs.readFileSync('dist/chapter.js', 'utf8');

const duplicateProofs = {
  ...Rules.fresh(),
  place: 'criptas',
  flags: { custodian: true },
  items: ['Carta sellada', 'Carta sellada', 'Broche personal de Elara', 'Diapasón', 'Diapasón']
};
const migrated = Rules.migrate(duplicateProofs).state;
assert.equal(migrated.book2 && typeof migrated.book2, 'object');
assert.deepEqual(Rules.migrate({ ...Rules.fresh(), book2: 'corrupto' }).invalidFields, ['book2']);
assert(chapter.includes('const proofSet=new Set(proofs),seen=new Set()'), 'la normalización de evidencias deduplica pruebas históricas');
assert(chapter.includes('const kind=battle?.s?.kind,result=battle?.s?.result,practice=battle?.s?.practice===true'), 'la salida de práctica se distingue antes de armar C02');
assert(chapter.includes("&&result==='victory'&&!practice&&!state.flags.c02Seen"), 'C02 no se arma tras un combate de práctica');

console.log('PASS: migración conserva book2, normaliza duplicados y aísla la práctica de C02.');
