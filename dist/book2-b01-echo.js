(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./book2-b01.js'));
  } else {
    root.CenizasBook2Echo = factory(root.CenizasBook2Crossing);
  }
})(globalThis, function (crossing) {
  'use strict';

  const phrase = 'Lo reconocería si me lo pusieras al revés';
  const field = Object.freeze({ x: 390, y: 730, rx: 12, ry: 9 });
  const brooch = 'Broche personal de Elara';
  const fork = 'Diapasón';

  function inspect(state) {
    if (crossing?.read(state)?.phase !== 'complete'
        || !Array.isArray(state.items)
        || !state.items.includes(brooch)
        || !state.items.includes(fork)) return null;
    if (!Object.hasOwn(state.book2, 'b01Echo')) return 'ready';
    const phase = state.book2.b01Echo;
    return phase === 'heard' || phase === 'complete' ? phase : null;
  }

  // Scene code owns the evidence of actual entry/action and retreat.
  function advance(state, action) {
    const phase = inspect(state);
    let next;
    if (phase === 'ready' && action === 'hear') next = 'heard';
    else if (phase === 'heard' && action === 'retreat') next = 'complete';
    else return null;
    state.book2 = { ...state.book2, b01Echo: next };
    return next;
  }

  function inField(position) {
    const x = position?.x;
    const y = position?.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    return ((x - field.x) / field.rx) ** 2 + ((y - field.y) / field.ry) ** 2 <= 1;
  }

  return Object.freeze({ inspect, advance, inField, phrase, field });
});
