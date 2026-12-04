const assert = require('node:assert/strict');
const Tactical = require('../dist/combat-tactical.js');
const Rules = require('../dist/combat.js');
const Systems = require('../dist/combat-systems.js');

const state = {
  units: [
    { id: 'hero', team: 'party', hp: 10, x: 1, y: 2 },
    { id: 'ally', team: 'party', hp: 10, x: 2, y: 2 },
    { id: 'enemy', team: 'enemy', hp: 10, x: 4, y: 1 },
  ],
};
assert.equal(Tactical.zoneOf(state.units[0]), 'rear');
assert.equal(Tactical.zoneOf(state.units[2]), 'front');
assert.equal(Tactical.zoneDistance(state.units[0], state.units[2]), 2);
assert.equal(Tactical.canAttack(state.units[0], state.units[2], 1), false);
assert.equal(Tactical.canAttack(state.units[0], state.units[2], 2), true);
assert(!Tactical.validZones(state, state.units[0]).some((zone) => zone.id === 'middle'), 'una posición ocupada no se marca como disponible');
assert.equal(Tactical.moveToZone(state, state.units[0], 'middle'), false, 'una posición ocupada no se puede atravesar');
assert.equal(Tactical.moveToZone(state, state.units[0], 'front'), false, 'no se puede saltar una zona contigua');
state.units[1].hp = 0;
assert.equal(Tactical.moveToZone(state, state.units[0], 'middle'), true);
assert.equal(Tactical.zoneOf(state.units[0]), 'middle');
assert.equal(Tactical.moveToZone(state, state.units[0], 'middle'), true, 'permanecer en la zona no consume movimiento');
assert.deepEqual(Tactical.visualPosition(state.units[0], state).zone, 'middle');

const hero = Rules.profile({ ...Rules.defaults, class: 'Guerrero', subclass: 'Guardia' });
const battle = new Rules.Battle('echo', hero, { experimentalArena: true, party: [] }, () => 10);
assert.equal(battle.s.experimentalArena, true);
assert.equal(battle.s.noBoard, false);
battle.s.order = ['hero', 'enemy'];
battle.s.index = 0;
battle.begin();
assert.equal(battle.canTarget(battle.enemy, 1), false, 'el alcance cuerpo a cuerpo respeta las zonas');
assert.equal(battle.moveZone('middle'), true);
assert.equal(battle.s.movement, hero.move - 1);
assert.equal(battle.canTarget(battle.enemy, 1), true, 'acercarse habilita el golpe');
assert.equal(battle.act('attack'), true);

const published = new Rules.Battle('echo', hero, { party: [] }, () => 10);
assert.equal(published.s.experimentalArena, false);
assert.equal(published.tactical, null);

const saved = JSON.parse(JSON.stringify(battle.s));
saved.units.find((unit) => unit.id === 'hero').x = 2;
saved.units.find((unit) => unit.id === 'hero').y = 4;
saved.index = saved.order.indexOf('hero');
saved.block = Systems.beginBlock('hero', { clock: 'monotonic', startedAt: 123, duration: 1200 });
const restored = new Rules.Battle('echo', hero, { combat: saved, party: [] }, () => 10);
const restoredHero = restored.s.units.find((unit) => unit.id === 'hero');
assert.deepEqual({ x: restoredHero.x, y: restoredHero.y }, { x: 2, y: 4 }, 'recargar no reinicia la posición guardada');
assert.equal(restored.s.experimentalArena, true);
assert.equal(restored.s.block.status, 'pending', 'la amenaza pendiente se conserva al recargar');
assert.equal(restored.s.block.clock, 'monotonic');
console.log('PASS: arena táctica experimental por zonas, alcance y economía de movimiento; producción intacta.');
