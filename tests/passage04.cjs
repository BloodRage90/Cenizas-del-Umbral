const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function edition(name, enabled = true, document) {
  const window = { CenizasWebDev: { isRebuilt: () => enabled } };
  vm.runInNewContext(fs.readFileSync(require.resolve('../dist/' + name + '.js'), 'utf8'), {
    window,
    document,
    performance: { now: () => 1 },
    matchMedia: () => ({ matches: true }),
  });
  return window;
}
test('18.A.4 · la escalera es transitable y el muro no lo es', () => {
  const road = edition('world').ValdaraWorld,
    top = { x: 84, y: 240 };
  assert.ok(road.walkable(top.x, top.y));
  assert.ok(!road.walkable(295, 392));
  assert.ok(!edition('world', false).ValdaraWorld.walkable(top.x, top.y));
  for (const [a, b] of [
    [road.start, top],
    [top, road.talkSpot],
    [road.talkSpot, road.gate],
  ]) {
    const path = road.path(a, b);
    assert.ok(path.length);
    for (const p of path) assert.ok(road.walkable(p.x, p.y));
    assert.ok(Math.hypot(path.at(-1).x - b.x, path.at(-1).y - b.y) < 12);
  }
});
test('18.A.4 · la inscripción proyectada en el centro coincide con cada resultado', () => {
  let front = [],
    corners = 0;
  const ctx = new Proxy(
    {
      beginPath() {
        corners = 0;
      },
      lineTo() {
        corners++;
      },
      transform(a, b, c, d, x, y) {
        this.centre = Math.hypot(x, y) < 0.001;
      },
      fillText(value) {
        if (this.centre) front.push([value, corners]);
      },
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  );
  const document = {
    documentElement: { classList: { add() {} } },
    createElement: () => ({ getContext: () => ctx, dataset: {}, setAttribute() {} }),
  };
  assert.equal(edition('bridge04', false).Bridge04, undefined);
  const { die } = edition('bridge04', true, document).Bridge04;
  for (const sides of [4, 6, 8, 10, 12, 20])
    for (let value = 1; value <= sides; value++) {
      front = [];
      die({ sides, value }, 300);
      assert.deepEqual(front, [[value, sides === 6 ? 4 : sides === 12 ? 5 : 3]]);
    }
});
