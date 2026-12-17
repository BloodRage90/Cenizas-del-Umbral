const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
test('Efectos · primer acceso audible, silencio explícito y volumen independiente', () => {
  const data = new Map();
  function open() {
    const window = {};
    const localStorage = {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => data.set(k, v),
    };
    vm.runInNewContext(fs.readFileSync('dist/combat-sfx.js', 'utf8'), {
      window,
      localStorage,
      document: { getElementById: () => null },
    });
    return window.CenizasSfx;
  }
  assert.equal(open().volume, 0.42);
  open().setVolume(0);
  assert.equal(open().volume, 0);
  open().setVolume(0.17);
  assert.equal(open().volume, 0.17);
  assert.equal(data.size, 1);
});
