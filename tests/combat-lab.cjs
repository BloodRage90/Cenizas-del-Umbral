const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('art/combat-lab.html', 'utf8');
for (const id of ['protagonist', 'enemy', 'level', 'equipment', 'elara', 'seed', 'arenaMode', 'balance', 'defense', 'music', 'start', 'attack', 'classAction', 'combo', 'guard', 'enemyTurn', 'quick']) assert(html.includes(`id="${id}"`), `falta el control ${id}`);
for (const script of ['../dist/combat-systems.js', '../dist/combat-tactical.js', '../dist/combat.js']) assert(html.includes(`<script src="${script}">`), `el laboratorio debe cargar ${script}`);
assert.match(html, /new Rules\.Battle/);
assert.match(html, /setArenaMode\(experimental\)/);
assert.match(html, /setExperimentalTactics\(experimental\)/);
assert.match(html, /experimental\/.*localStorage|localStorage|sessionStorage/si, 'el contrato del laboratorio debe mencionar el aislamiento de guardado');
assert.match(html, /prefers-reduced-motion/);
console.log('PASS: laboratorio táctico usa el motor real, separa arena/configuración y declara controles accesibles.');
