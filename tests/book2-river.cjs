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
    choose(path);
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
