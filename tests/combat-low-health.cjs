const assert = require('node:assert/strict');
const fs = require('node:fs');

const visuals = fs.readFileSync('dist/battle-visuals.js', 'utf8');
const polish = fs.readFileSync('dist/combat-polish.css', 'utf8');
const brief = fs.readFileSync('docs/ART-BRIEF.md', 'utf8');

assert.match(visuals, /const poseFrames=\{idle:approvedStates\.idle\?\.\[0\]\?\?0,windup:approvedStates\.prepare\?\.\[0\]\?\?approvedStates\.windup\?\.\[0\]\?\?1,strike:approvedStates\.strike\?\.\[0\]\?\?2/);
assert.match(visuals, /u\.hp>0&&u\.max>0&&u\.hp\/u\.max<=\.25/);
assert.match(visuals, /n\.classList\.toggle\('low-health',critical\)/);
assert.match(visuals, /combatArt\.dataset\.pose='critical'/);
assert.match(polish, /\.battle-actor\.low-health \.combat-art/);
assert.match(polish, /low-health-breath/);
assert.match(polish, /prefers-reduced-motion:reduce/);
assert.match(brief, /25 % de PG o menos/);
assert.match(brief, /poses que todavía no\s+existen se mantienen como pendientes explícitos/);

console.log('PASS: critical-health pose is persistent and documented');
