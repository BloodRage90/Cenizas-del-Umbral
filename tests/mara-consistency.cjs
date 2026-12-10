const assert = require('node:assert/strict');
const fs = require('node:fs');
const { documents, displayEntry } = require('../dist/investigation.js');
const chapter = fs.readFileSync('dist/chapter.js', 'utf8');
const legacy = 'Registro de defunción de Mara, hija de Sereth';
const oldLog =
  legacy +
  ': Registro de defunción · año 47. Mara, hija de Sereth, murió durante la inundación del río.';

assert.match(chapter, /Mi hermana Mara recuerda mi nombre/);
assert.match(chapter, /como hermana de Sereth/);
assert.doesNotMatch(chapter, /hija de Sereth/);
assert.match(documents.maraDeath.text, /Mara murió durante la inundación/);
assert.doesNotMatch(documents.maraDeath.text, /hija|hermana|Sereth/);
assert.equal(displayEntry(legacy), documents.maraDeath.title);
assert.equal(displayEntry(oldLog), documents.maraDeath.title + ': ' + documents.maraDeath.text);
assert.equal(displayEntry('Otra entrada de la bitácora'), 'Otra entrada de la bitácora');
