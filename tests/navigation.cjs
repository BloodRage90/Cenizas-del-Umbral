const assert=require('node:assert/strict'),Nav=require('../dist/navigation.js');
const room={start:[770,770],obstacles:[{x:730,y:640,rx:155,ry:90}],poly:[[420,470],[930,450],[1200,675],[1000,870],[530,900],[340,690]]};
assert(!Nav.walkable(room,730,640),'fountain water is blocked');assert(!Nav.walkable(room,850,660),'fountain rim is blocked');assert(Nav.walkable(room,770,770),'arrival remains on pavement');assert(!Nav.clear(room,{x:920,y:640},{x:520,y:610}),'cannot talk through fountain');
const safe=Nav.safe(room,{x:730,y:640});assert(Nav.walkable(room,safe.x,safe.y),'old saves in water move to dry ground');
const queue=[{x:770,y:770}],seen=new Set(['770,770']);let found=false;for(let i=0;i<queue.length;i++){const p=queue[i];if(Math.hypot(p.x-520,p.y-610)<100&&Nav.clear(room,p,{x:520,y:610})){found=true;break;}for(const [dx,dy]of [[10,0],[-10,0],[0,10],[0,-10]]){const q={x:p.x+dx,y:p.y+dy},key=q.x+','+q.y;if(!seen.has(key)&&Nav.walkable(room,q.x,q.y)){seen.add(key);queue.push(q);}}}assert(found,'Maela is reachable around fountain');console.log('PASS: fountain, rim, conversation obstruction, saved position recovery and route to Maela.');

const ledge = {
  start: [40, 60],
  polys: [
    [[0, 50], [100, 50], [100, 100], [0, 100]],
    [[0, 0], [100, 0], [100, 35], [0, 35]],
  ],
};
const upper = { x: 40, y: 30 };
const lower = { x: 40, y: 60 };
assert.equal(Nav.clear(ledge, lower, upper), false);
assert.deepEqual(
  Nav.surfaceTransition(ledge, lower, { takeoff: lower, landing: upper, radius: 12 }),
  upper,
);
assert.deepEqual(
  Nav.surfaceTransition(ledge, upper, { takeoff: upper, landing: lower, radius: 12 }),
  lower,
);
assert.equal(
  Nav.surfaceTransition(ledge, { x: 81, y: 61 }, { takeoff: lower, landing: upper, radius: 12 }),
  null,
);
assert.equal(
  Nav.surfaceTransition(ledge, lower, { takeoff: lower, landing: { x: 40, y: 41 }, radius: 12 }),
  null,
);

const start = { x: 770, y: 770 };
const maela = { x: 520, y: 610 };
const route = Nav.route(room, start, maela);
assert(route.length > 1, 'la brújula rodea la fuente');
assert.deepEqual(route.at(-1), maela);
route.forEach((point, i) => assert(Nav.clear(room, route[i - 1] || start, point)));
assert.deepEqual(Nav.route(ledge, lower, upper), [], 'no dirige por una pared');

const companion = Nav.companionStart(room, start);
assert(Nav.clear(room, start, companion));
assert(Math.hypot(companion.x - start.x, companion.y - start.y) >= 48);
