const assert = require('node:assert/strict');
const Combat = require('../dist/combat.js');
const Systems = require('../dist/combat-systems.js');

const normal = Systems.beginBlock('hero', { startedAt: 1000, duration: 1200, profile: 'normal' });
const perfect = Systems.beginBlock('hero', { startedAt: 1000, duration: 1200, profile: 'perfect' });
assert.equal(Systems.resolveBlock(normal, 600).reduction, 0.5);
const perfectResult = Systems.resolveBlock(perfect, 600);
assert.equal(perfectResult.success, true);
assert.equal(perfectResult.reduction, 0.6);
assert.equal(perfectResult.attackBonus, 1);
assert.equal(Systems.resolveBlock(perfect, 600).ignored, true, 'la protección contra doble pulsación se conserva');

const profile = Combat.profile({ ...Combat.defaults, class: 'Guerrero', subclass: 'Guardia' });
const battle = new Combat.Battle('echo', profile, {}, () => 10);
battle.prepareBlock('hero', { startedAt: 1000, duration: 1200, profile: 'perfect' });
assert.equal(battle.resolveBlock(600).reduction, 0.6);
assert.equal(battle.s.block.result.attackBonus, 1);
console.log('PASS: defensa normal y perfecta mantienen ventanas, reducción configurable y protección contra repetición.');
