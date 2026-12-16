const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CenizasRiver } = require('../dist/book2-river');
for (const [path, route, wagon] of [
  [[2], 'base', false],
  [[0, 1], 'rope', false],
  [[0, 0, 0], 'guide', false],
  [[0, 0, 1, 0], 'sealed', false],
  [[1, 0, 0], 'captives', true],
  [[1, 1, 0], 'captives', false],
  [[1, 0, 1], 'travellers', true],
  [[1, 1, 1], 'travellers', false],
]) {
  test('B02 y B03 · ' + route + ' · carro ' + wagon, () => {
    let state = { flags: {}, book2: {}, items: ['Broche auténtico'], potions: 2 },
      options;
    const open = () =>
      CenizasRiver({
        state,
        say: (_, text, list) => {
          options = list;
        },
        note: () => {},
        item: (i) => state.items.push(i),
        hud: () => {},
        refresh: () => {},
      });
    const choose = (steps) => steps.forEach((i) => options[i][1]());
    open().cart();
    assert.equal(state.items.length, 1);
    open().proof();
    choose([+wagon, +wagon, 0, 0, 0, path[0]]);
    assert.equal(state.book2.brooch.method, wagon ? 'bank' : 'rod');
    assert.equal(state.flags.forest, undefined);
    open().cart();
    choose([0]);
    state = JSON.parse(JSON.stringify(state));
    open().cart();
    const [branch, ...decisions] = path;
    choose([branch]);
    if (branch === 1) choose([decisions.shift()]);
    state = JSON.parse(JSON.stringify(state));
    open().cart();
    choose([+wagon]);
    if (branch !== 2) {
      state = JSON.parse(JSON.stringify(state));
      assert.equal(state.book2.route, undefined);
      state.place = branch === 0 ? 'bosque' : 'embarcadero';
      options = undefined;
      const handle = branch === 0 ? 'dock' : 'medicine';
      open()[handle]();
      assert.equal(options, undefined);
      state.place = branch === 0 ? 'embarcadero' : 'bosque';
      open()[handle]();
      choose(decisions);
      assert.equal(state.book2.errand, undefined);
    }
    state = JSON.parse(JSON.stringify(state));
    assert.equal(state.book2.water, wagon ? 'high' : 'low');
    state = JSON.parse(JSON.stringify(state));
    open().cart();
    assert.equal(options, undefined);
    assert.equal(state.book2.route, route);
    assert.equal(state.book2.wagon, wagon);
    assert.deepEqual(state.items, [
      'Broche auténtico',
      'Residuo frío',
      'Orden de entrega al monasterio',
      ...(route === 'sealed' ? ['Fragmento aislado para Ordan'] : []),
    ]);
    assert.equal(state.potions, 2);
  });
}
test('B04 · la crecida corta las losas y abre un paso de ida y vuelta', () => {
  const nav = require('../dist/navigation.js');
  const text = require('node:fs').readFileSync('dist/chapter.js', 'utf8');
  const room = require('node:vm').runInNewContext(
    '(' + text.split('const rooms=')[1].split('\n};')[0] + '\n})',
  ).bosque;
  const high = CenizasRiver.terrain(room, true);
  const low = CenizasRiver.terrain(room, false);
  assert(nav.walkable(low, 980, 644));
  assert(!nav.walkable(high, 980, 644));
  assert(!nav.walkable(low, 980, 571));
  const route = [
    [900, 630],
    [953, 572],
    [1009, 572],
    [1077, 681],
  ].map(([x, y]) => ({ x, y }));
  for (let i = 1; i < route.length; i++) {
    assert(nav.clear(high, route[i - 1], route[i]));
    assert(nav.clear(high, route[i], route[i - 1]));
  }
});
