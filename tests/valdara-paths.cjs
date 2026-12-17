const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CenizasPaths } = require('../dist/valdara-paths');
for (const [path, result, success] of [
  ['witnesses', 'oral', true],
  ['witnesses', 'private', true],
  ['witnesses', 'partial', false],
  ['depot', 'original', true],
  ['depot', 'copy', true],
  ['depot', 'partial', false],
]) {
  test(path + ' · ' + result, async () => {
    let state = { place: 'plaza', flags: {}, potions: 2 },
      options;
    const open = () =>
      CenizasPaths({
        state,
        say: (_, text, list) => (options = list),
        item: () => {},
        note: () => {},
        hud: () => {},
        skillCheck: async (...args) => {
          assert.equal(args[4], 2);
          return { ok: success };
        },
        opposedCheck: async () => ({ success }),
      })[path]();
    open();
    await options[1][1]();
    if (success) {
      state = JSON.parse(JSON.stringify(state));
      open();
      options[Number(['oral', 'original'].includes(result))][1]();
      if (result === 'oral') options[0][1]();
    }
    if (path === 'depot') {
      const visit = (id) =>
        CenizasPaths({
          state,
          say: (_, text, list) => (options = list),
          note: () => {},
          hud: () => {},
        }).visit(id);
      assert(!state.flags.branchDone);
      visit('courtyardGate');
      assert(!state.flags.branchDone);
      visit('board');
      options[0][1]();
      state = JSON.parse(JSON.stringify(state));
      visit('courtyardGate');
    }
    assert(state.flags.branchDone);
    assert.equal(state.flags[path === 'depot' ? 'document' : 'statement'], result);
    assert.equal(!!state.flags.officeAlerted, result === 'original');
    assert.equal(!!state.flags.seal, path === 'depot' && success);
    assert.equal(state.potions, path === 'witnesses' && success ? 3 : 2);
  });
}
