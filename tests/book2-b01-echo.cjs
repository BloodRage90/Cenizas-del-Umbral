'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const crossing = require('../dist/book2-b01.js');
const echo = require('../dist/book2-b01-echo.js');

function setup() {
  return {
    place: 'lindero',
    flags: { elara: true, c02Seen: true, c02Pending: false },
    items: ['Broche personal de Elara', 'Diapasón', 'Carta sellada'],
    hp: 12,
    gold: 5,
    level: 2,
    xp: 3,
    log: [],
    position: { x: 397, y: 755 },
    book2: { b01Crossing: { phase: 'complete', method: 'elara' }, b02: 'independent' },
  };
}

test('B01 local echo requires Elara, C02, the physical crossing and both original objects', () => {
  const source = setup();
  assert.equal(echo.inspect(source), 'ready');
  const bad = [
    null,
    {},
    { ...source, place: 'bosque' },
    { ...source, place: 'plaza' },
    { ...source, flags: { elara: false, c02Seen: true } },
    { ...source, flags: { elara: true, c02Seen: true, c02Pending: true } },
    { ...source, flags: { elara: true, c02Seen: true, monasteryEntered: true } },
    { ...source, book2: {} },
    { ...source, book2: { b01Crossing: { phase: 'secured', method: 'self' } } },
    { ...source, items: 'Broche personal de Elara y Diapasón' },
    { ...source, items: ['Broche de la orilla', 'Diapasón'] },
    { ...source, items: ['Broche personal de Elara', 'diapasón'] },
    { ...source, items: ['Diapasón'] },
  ];
  for (const state of bad) {
    assert.equal(echo.inspect(state), null);
    assert.equal(echo.advance(state, 'hear'), null);
  }
  source.book2.b01Crossing.method = 'self';
  assert.equal(echo.inspect(source), 'ready');
});

test('hearing and subsequent retreat persist in order without changing anything else', () => {
  const before = setup();
  const state = JSON.parse(JSON.stringify(before));
  for (const action of ['retreat', null, 'cancel', 'skip']) {
    assert.equal(echo.advance(state, action), null);
    assert.deepEqual(state, before);
  }
  assert.equal(echo.advance(state, 'hear'), 'heard');
  assert.equal(echo.inspect(state), 'heard');
  assert.equal(echo.advance(state, 'hear'), null);
  const reloaded = JSON.parse(JSON.stringify(state));
  assert.equal(echo.inspect(reloaded), 'heard');
  assert.equal(echo.advance(reloaded, 'retreat'), 'complete');
  assert.equal(echo.inspect(JSON.parse(JSON.stringify(reloaded))), 'complete');
  assert.equal(echo.advance(reloaded, 'hear'), null);
  assert.equal(echo.advance(reloaded, 'retreat'), null);
  assert.deepEqual(reloaded, { ...before, book2: { ...before.book2, b01Echo: 'complete' } });
});

test('malformed saved proof fails closed without normalization or side effects', () => {
  for (const value of [null, 'ready', 'finished', 1, false, { phase: 'complete' }, ['heard']]) {
    const state = setup();
    state.book2.b01Echo = value;
    const before = JSON.parse(JSON.stringify(state));
    assert.equal(echo.inspect(state), null);
    assert.equal(echo.advance(state, 'hear'), null);
    assert.equal(echo.advance(state, 'retreat'), null);
    assert.deepEqual(state, before);
  }
});

test('the bounded field includes its axes but not rectangle corners or the dry side', () => {
  assert.deepEqual(echo.field, { x: 390, y: 730, rx: 12, ry: 9 });
  for (const p of [
    [390, 730],
    [378, 730],
    [402, 730],
    [390, 721],
    [390, 739],
    [396, 736],
  ]) {
    assert.equal(echo.inField({ x: p[0], y: p[1] }), true);
  }
  for (const p of [
    [402, 739],
    [403, 730],
    [390, 740],
    [397, 755],
    [379, 740],
    [399, 737],
  ]) {
    assert.equal(echo.inField({ x: p[0], y: p[1] }), false);
  }
  for (const bad of [null, undefined, {}, { x: '390', y: '730' }, { x: NaN, y: 730 }]) {
    assert.equal(echo.inField(bad), false);
  }
});

test('browser and CommonJS use the same literal phrase and eligibility', () => {
  const code = readFileSync(require.resolve('../dist/book2-b01-echo.js'), 'utf8');
  const context = { CenizasBook2Crossing: crossing };
  vm.runInNewContext(code, context);
  const browser = context.CenizasBook2Echo;
  assert.equal(echo.phrase, 'Lo reconocería si me lo pusieras al revés');
  assert.equal(browser.phrase, echo.phrase);
  assert.equal(browser.inspect(setup()), 'ready');
  const withoutCrossing = {};
  vm.runInNewContext(code, withoutCrossing);
  assert.equal(withoutCrossing.CenizasBook2Echo.inspect(setup()), null);
});
