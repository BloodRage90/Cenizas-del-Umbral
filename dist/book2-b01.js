(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CenizasBook2Crossing = factory();
})(globalThis, function () {
  'use strict';

  const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

  function canStart(state) {
    return state?.place === 'lindero'
      && state.flags?.elara === true
      && state.flags?.c02Seen === true
      && state.flags?.c02Pending !== true
      && state.flags?.monasteryEntered !== true
      && ((state.flags?.forest !== true && state.flags?.dockVisited !== true)
        || (record(state.book2) && Object.hasOwn(state.book2, 'b01Crossing')));
  }

  function read(state) {
    if (!canStart(state)) return null;
    const book = state.book2;
    if (book !== undefined && !record(book)) return null;
    if (!book || !Object.hasOwn(book, 'b01Crossing')) return { phase: 'marker', method: null };
    const step = book.b01Crossing;
    if (!record(step)) return null;
    const { phase, method } = step;
    if (phase === 'marked' && method === null) return { phase, method };
    if (phase === 'hooked' && method === 'self') return { phase, method };
    if ((phase === 'secured' || phase === 'complete') && (method === 'self' || method === 'elara')) {
      return { phase, method };
    }
    return null;
  }

  // Proximity / physical crossing are verified by the scene before it sends an action.
  function advance(state, action) {
    const step = read(state);
    if (!step) return null;
    let next;
    if (step.phase === 'marker' && action === 'mark') next = { phase: 'marked', method: null };
    else if (step.phase === 'marked' && action === 'hook') next = { phase: 'hooked', method: 'self' };
    else if (step.phase === 'marked' && action === 'elara') next = { phase: 'secured', method: 'elara' };
    else if (step.phase === 'hooked' && action === 'tie') next = { phase: 'secured', method: 'self' };
    else if (step.phase === 'secured' && action === 'cross') next = { phase: 'complete', method: step.method };
    if (!next) return null;
    state.book2 = { ...state.book2, b01Crossing: next };
    return read(state);
  }

  return Object.freeze({ canStart, read, advance });
});
