const assert = require('node:assert/strict');
const Combat = require('../dist/combat.js');
const Systems = require('../dist/combat-systems.js');

const normal = Systems.beginBlock('hero', { startedAt: 1000, duration: 1200, profile: 'normal' });
const perfect = Systems.beginBlock('hero', { startedAt: 1000, duration: 1200, profile: 'perfect' });
assert.equal(Systems.resolveBlock(normal, 500).reduction, 0.5);
const perfectResult = Systems.resolveBlock(perfect, 600);
assert.equal(perfectResult.success, true);
assert.equal(perfectResult.quality, 'perfect');
assert.equal(perfectResult.reduction, 0.6);
assert.equal(perfectResult.attackBonus, 1);
assert.equal(Systems.resolveBlock(perfect, 600).ignored, true, 'la protección contra doble pulsación se conserva');
assert.equal(normal.profile, 'timed', 'la calidad perfecta no se selecciona antes de la amenaza');

const monotonic = Systems.beginBlock('hero', { clock: 'monotonic', startedAt: 100, duration: 1000 });
assert.equal(monotonic.clock, 'monotonic', 'la defensa de producción declara reloj monotónico');
assert.equal(Systems.resolveBlock(monotonic, 500).success, true, 'el progreso monotónico se interpreta en milisegundos');
assert.equal(Systems.resolveBlock(monotonic, 500).ignored, true, 'una segunda resolución no vuelve a aplicar efectos');

const profile = Combat.profile({ ...Combat.defaults, class: 'Guerrero', subclass: 'Guardia' });
const battle = new Combat.Battle('echo', profile, {}, () => 10);
battle.prepareBlock('hero', { startedAt: 1000, duration: 1200, profile: 'perfect' });
assert.equal(battle.resolveBlock(600).reduction, 0.6);
assert.equal(battle.s.block.result.attackBonus, 1);
assert.equal(battle.s.nextAttackBonus, 1);
battle.s.order = ['hero', 'enemy'];
battle.s.index = 0;
battle.s.noBoard = true;
battle.begin();
battle.hit(battle.hero, battle.enemy);
assert.equal(battle.s.nextAttackBonus, 0, 'la bonificación ofensiva se consume una sola vez');
console.log('PASS: defensa normal y perfecta mantienen ventanas, reducción configurable y protección contra repetición.');
