(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CenizasBook2Trail = factory();
})(globalThis, function () {
  'use strict';

  const radius = 27;
  const waypoints = Object.freeze([
    [375, 760],
    [445, 710],
    [525, 680],
    [665, 616],
    [770, 574],
    [900, 507],
    [1050, 425],
    [1150, 363],
    [1220, 309],
    [1260, 265],
    [1300, 240],
  ].map((point) => Object.freeze(point)));

  function inspect(state) {
    if (state?.place !== 'lindero' || state.book2?.b01Echo !== 'complete') return null;
    return state.book2.b01Trail === 'active' ? 'active' : 'ready';
  }

  // An explicit selection adds only the route preference, not an encounter result.
  function choose(state, enabled) {
    const phase = inspect(state);
    if (phase === 'ready' && enabled === true) {
      state.book2 = { ...state.book2, b01Trail: 'active' };
      return 'active';
    }
    if (phase === 'active' && enabled === false) {
      const updated = { ...state.book2 };
      delete updated.b01Trail;
      state.book2 = updated;
      return 'ready';
    }
    return null;
  }

  function protects(state, id, point) {
    if ((id !== 'lindero-raices' && id !== 'lindero-campana') || inspect(state) !== 'active') return false;
    const x = point?.x;
    const y = point?.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    for (let i = 1; i < waypoints.length; i++) {
      const [ax, ay] = waypoints[i - 1];
      const [bx, by] = waypoints[i];
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      if ((x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= radius * radius) return true;
    }
    return false;
  }

  return Object.freeze({ waypoints, radius, inspect, choose, protects });
});
