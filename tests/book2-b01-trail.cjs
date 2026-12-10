'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const trail = require('../dist/book2-b01-trail.js');

function setup() {
  return {
    place: 'lindero',
    book2: { b01Crossing: { phase: 'complete', method: 'elara' }, b01Echo: 'complete', b02: 'independent' },
    flags: { elara: true, c02Seen: true, edgeRoots: false, edgeBell: false },
    items: ['Broche personal de Elara', 'Diapasón', 'Carta sellada'],
    position: { x: 393, y: 738 },
    encounter: { id: 'lindero-raices', turn: 2 },
    hp: 13,
    gold: 8,
    xp: 11,
    level: 2,
    log: [],
  };
}

test('B01 high trail stays unavailable on legacy saves, partial echoes and other maps', () => {
  const before = setup();
  for (const state of [
    null,
    {},
    { place: 'lindero' },
    { ...before, book2: null },
    { ...before, book2: { b01Echo: 'ready', b01Trail: 'active' } },
    { ...before, book2: { b01Echo: 'heard', b01Trail: 'active' } },
    { ...before, book2: { b01Trail: 'active' } },
    { ...before, place: 'bosque', book2: { b01Echo: 'complete', b01Trail: 'active' } },
  ]) {
    const copy = JSON.parse(JSON.stringify(state));
    assert.equal(trail.inspect(state), null);
    assert.equal(trail.choose(state, true), null);
    assert.equal(trail.choose(state, false), null);
    assert.equal(trail.protects(state, 'lindero-raices', { x: 525, y: 680 }), false);
    assert.deepEqual(state, copy);
  }
});

test('B01 high trail explicitly selects or leaves, persists, and only changes its own key', () => {
  const before = setup();
  const state = JSON.parse(JSON.stringify(before));
  assert.equal(trail.inspect(state), 'ready');
  assert.equal(trail.choose(state, false), null);
  for (const value of ['true', 'active', null, 1]) {
    assert.equal(trail.choose(state, value), null);
    assert.deepEqual(state, before);
  }
  assert.equal(trail.choose(state, true), 'active');
  assert.deepEqual(state, { ...before, book2: { ...before.book2, b01Trail: 'active' } });
  assert.equal(trail.choose(state, true), null);
  const restored = JSON.parse(JSON.stringify(state));
  assert.equal(trail.inspect(restored), 'active');
  const elsewhere = { ...restored, place: 'bosque' };
  assert.equal(trail.inspect(elsewhere), null);
  assert.equal(trail.choose(elsewhere, false), null);
  assert.equal(elsewhere.book2.b01Trail, 'active');
  assert.equal(trail.choose(restored, false), 'ready');
  assert.deepEqual(restored, before);
});

test('B01 high trail protects only two encounters inside the 27 px corridor', () => {
  const state = setup();
  const roots = 'lindero-raices';
  const bell = 'lindero-campana';
  assert.equal(trail.radius, 27);
  assert.equal(trail.protects(state, roots, { x: 525, y: 680 }), false);
  assert.equal(trail.choose(state, true), 'active');
  assert.equal(trail.protects(state, roots, { x: 393, y: 738 }), true);
  assert.equal(trail.protects(state, roots, { x: 485, y: 695 }), true);
  assert.equal(trail.protects(state, bell, { x: 1050, y: 425 }), true);
  assert.equal(trail.protects(state, roots, { x: 510, y: 720 }), false);
  assert.equal(trail.protects(state, bell, { x: 1050, y: 475 }), false);
  assert.equal(trail.protects(state, roots, { x: 348, y: 760 }), true);
  assert.equal(trail.protects(state, roots, { x: 347.99, y: 760 }), false);
  assert.equal(trail.protects(state, bell, { x: 1327, y: 240 }), true);
  assert.equal(trail.protects(state, bell, { x: 1327.01, y: 240 }), false);
  for (const id of ['roots', 'willow', 'lindero', null]) {
    assert.equal(trail.protects(state, id, { x: 525, y: 680 }), false);
  }
  for (const point of [null, {}, { x: '525', y: 680 }, { x: 525, y: Infinity }]) {
    assert.equal(trail.protects(state, roots, point), false);
  }
});

test('B01 high trail browser export matches CommonJS and route art cannot change its geometry', () => {
  const sandbox = {};
  vm.runInNewContext(readFileSync(require.resolve('../dist/book2-b01-trail.js'), 'utf8'), sandbox);
  assert.equal(JSON.stringify(sandbox.CenizasBook2Trail.waypoints), JSON.stringify(trail.waypoints));
  assert.throws(() => { trail.waypoints.push([0, 0]); }, TypeError);
  assert.throws(() => { trail.waypoints[0][0] = 0; }, TypeError);
  assert.equal(sandbox.CenizasBook2Trail.inspect(setup()), 'ready');
});
