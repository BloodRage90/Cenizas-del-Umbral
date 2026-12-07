const assert = require('node:assert/strict'),
  vm = require('node:vm'),
  fs = require('node:fs');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('dist/mission-data.js', 'utf8'), context);
const data = context.window.CenizasMissionData;
assert.equal(data.mainHours, 30);
assert.equal(data.macroArcs.length, 9);
assert.equal(
  data.macroArcs.reduce((sum, arc) => sum + arc.durationHours, 0),
  30,
);
assert.equal(data.missions.filter((m) => m.parent === 'MQ-00').length, 3);
assert.equal(data.missions.filter((m) => m.parent === 'MQ-01').length, 10);
assert.equal(data.missions.find((m) => m.id === 'V-07').optional, true);
assert.equal(
  JSON.stringify(data.missions.find((m) => m.id === 'V-03').dependsOn),
  JSON.stringify(['V-02']),
);
assert.equal(data.missions.find((m) => m.id === 'V-09').status, 'migration');
assert.equal(data.missions.find((m) => m.id === 'V-01').completionFlag, 'maelaMet');
assert.equal(data.missions.find((m) => m.id === 'P-02').bridgeFlag, 'p02');
assert.equal(data.cinematicBeats.find((c) => c.id === 'C01').seconds[0], 75);
assert.equal(data.cinematicBeats.find((c) => c.id === 'C02').seconds[1], 110);
assert.equal(data.cinematicBeats.find((c) => c.id === 'C02').notAutomatic, true);
const state = { flags: { custodian: true } };
assert.equal(data.progress(state).active, 'MQ-01');
assert.equal(data.reconcile(state).mainHours, 30);
assert.equal(
  JSON.stringify(data.progress({ flags: { custodian: true, c02Seen: true } }).completed),
  JSON.stringify(['V-04', 'V-05']),
);
assert.equal(
  data.completed(
    { flags: { maelaMet: true } },
    data.missions.find((m) => m.id === 'V-01'),
  ),
  true,
);
assert.equal(
  data.completed(
    { book1: { p02: true } },
    data.missions.find((m) => m.id === 'P-02'),
  ),
  true,
);
console.log(
  'PASS: mission catalog keeps the 30-hour main route and detailed prologue/Valdara records.',
);
