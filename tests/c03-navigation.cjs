const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const Nav = require('../dist/navigation.js');

const chapter = fs.readFileSync('dist/chapter.js', 'utf8');
const start = chapter.indexOf('const rooms=');
const rooms = vm.runInNewContext(
  chapter.slice(start, chapter.indexOf('\n};', start) + 3) + ';rooms',
);
const point = (x, y) => ({ x, y });
const returnPoint = point(900, 635);
const lookout = point(1400, 435);
const courtyard = point(800, 930);

assert.equal(Nav.walkable(rooms.bosque, 778, 896), false);
assert.deepEqual(Nav.safe(rooms.bosque, returnPoint), returnPoint);
assert.deepEqual(Nav.safe(rooms.bosque, lookout), lookout);
assert.deepEqual(Nav.safe(rooms.monasterio, courtyard), courtyard);
const path = [
  returnPoint,
  point(1040, 667),
  point(1080, 688),
  point(1160, 726),
  point(1290, 690),
  point(1390, 651),
  point(1500, 580),
  point(1490, 520),
  point(1450, 472),
  lookout,
];
for (let i = 1; i < path.length; i++) assert(Nav.clear(rooms.bosque, path[i - 1], path[i]));
