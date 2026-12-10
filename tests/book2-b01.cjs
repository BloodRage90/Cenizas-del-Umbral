'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const crossing = require('../dist/book2-b01.js');

function ready() {
  return {
    place: 'lindero',
    flags: { elara: true, c02Seen: true, c02Pending: false },
    items: ['Broche personal de Elara', 'Diapasón'],
    hp: 9,
    level: 2,
    xp: 4,
    position: { x: 510, y: 720 },
    book2: { b02: 'broche-y-pregunta' }
  };
}

test('B01 is available on the Lindero after C02 is seen or skipped, without a class or battle-party requirement', () => {
  const state = ready();
  assert.equal(crossing.canStart(state), true);
  assert.deepEqual(crossing.read(state), { phase: 'marker', method: null });
  assert.equal(Object.hasOwn(state.book2, 'b01Crossing'), false);
  for (const unavailable of [
    null, {}, { ...state, place: 'bosque' }, { ...state, flags: {} },
    ...[{ elara: false }, { c02Seen: false }, { c02Pending: true }, { monasteryEntered: true }, { elara: 'true' }]
      .map(flags => ({ ...state, flags: { ...state.flags, ...flags } }))
  ]) {
    assert.equal(crossing.canStart(unavailable), false);
    assert.equal(crossing.read(unavailable), null);
    assert.equal(crossing.advance(unavailable, 'mark'), null);
  }
  const older = { ...state, flags: { elara: true, forest: true } };
  assert.equal(crossing.read(older), null);
  assert.deepEqual(older.flags, { elara: true, forest: true });
});

test('advanced legacy saves do not start B01; an existing B01 route survives later forest or dock progress', () => {
  for (const advanced of ['forest', 'dockVisited']) {
    const state = ready();
    state.flags[advanced] = true;
    assert.equal(crossing.canStart(state), false);
    assert.equal(crossing.read(state), null);
    assert.equal(crossing.advance(state, 'mark'), null);
    delete state.flags[advanced];
    assert.equal(crossing.advance(state, 'mark').phase, 'marked');
    state.flags[advanced] = true;
    assert.equal(crossing.canStart(state), true);
    assert.equal(crossing.read(state).phase, 'marked');
    assert.equal(crossing.advance(state, 'elara').phase, 'secured');
    assert.equal(crossing.advance(state, 'cross').phase, 'complete');
    assert.equal(state.flags[advanced], true);
  }
});

test('hook and tie produce the same persistent crossing as Elara, without costs or global flag changes', () => {
  for (const [steps, method] of [
    [['mark', 'hook', 'tie', 'cross'], 'self'],
    [['mark', 'elara', 'cross'], 'elara']
  ]) {
    let state = ready();
    const before = JSON.parse(JSON.stringify(state));
    for (const verb of steps) {
      const saved = JSON.parse(JSON.stringify(state));
      const view = crossing.advance(saved, verb);
      assert.ok(view);
      assert.deepEqual(crossing.read(saved), view);
      assert.notEqual(saved.book2.b01Crossing, view);
      view.phase = 'marker';
      assert.notEqual(crossing.read(saved).phase, 'marker');
      state = saved;
    }
    const { book2, ...rest } = state;
    const { book2: previousBookSection, ...previousRest } = before;
    const { b01Crossing, ...previousBook } = book2;
    assert.deepEqual(rest, previousRest);
    assert.deepEqual(previousBook, previousBookSection);
    assert.deepEqual(b01Crossing, { phase: 'complete', method });
  }
});

test('a dismissed dialogue, unsafe edge, or stale/out-of-order action cannot secure or cross', () => {
  const state = ready();
  const all = ['mark', 'hook', 'tie', 'elara', 'cross', 'cancel', 'slip', null, ['cross']];
  for (const [phase, allowed, next] of [
    ['marker', ['mark'], 'mark'],
    ['marked', ['hook', 'elara'], 'hook'],
    ['hooked', ['tie'], 'tie'],
    ['secured', ['cross'], 'cross'],
    ['complete', [], null]
  ]) {
    assert.equal(crossing.read(state).phase, phase);
    for (const action of all) {
      if (allowed.includes(action)) continue;
      const saved = JSON.parse(JSON.stringify(state));
      assert.equal(crossing.advance(state, action), null);
      assert.deepEqual(state, saved);
    }
    if (next) assert.ok(crossing.advance(state, next));
  }
});

test('an absent Book II section migrates additively, while malformed progress is not silently repaired', () => {
  const fresh = ready();
  delete fresh.book2;
  assert.deepEqual(crossing.advance(fresh, 'mark'), { phase: 'marked', method: null });
  assert.deepEqual(fresh.book2, { b01Crossing: { phase: 'marked', method: null } });
  for (const book2 of [
    [], null, 'legacy',
    ...[null, [], 'complete', { phase: 'complete' }, { phase: 'hooked', method: 'elara' }, { phase: 'secured', method: 'bogus' }]
      .map(b01Crossing => ({ b01Crossing }))
  ]) {
    const state = { ...ready(), book2 };
    assert.equal(crossing.read(state), null);
    assert.equal(crossing.advance(state, 'mark'), null);
    assert.equal(crossing.advance(state, 'cross'), null);
    assert.equal(state.book2, book2);
  }
});

test('browser global exposes the same additive persistence transitions as CommonJS', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const browser = vm.createContext({});
  vm.runInContext(fs.readFileSync(require.resolve('../dist/book2-b01.js'), 'utf8'), browser);
  const state = ready();
  assert.equal(browser.CenizasBook2Crossing.read(state).phase, 'marker');
  assert.equal(browser.CenizasBook2Crossing.advance(state, 'mark').phase, 'marked');
  assert.equal(browser.CenizasBook2Crossing.advance(state, 'elara').phase, 'secured');
});
