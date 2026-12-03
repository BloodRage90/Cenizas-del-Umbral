const assert = require('node:assert/strict');
const Combat = require('../dist/combat.js');

const hero = Combat.profile({ name: 'Patrón', class: 'Guerrero', race: 'Humano', subclass: 'Guardia', base: [16, 14, 14, 12, 10, 8] });
const forceEnemy = (battle) => {
  battle.s.index = battle.s.order.indexOf('enemy');
  battle.begin();
};

{
  const battle = new Combat.Battle('echo', hero, {}, (sides) => sides);
  battle.setVariant('fungal-brute');
  battle.setArenaMode(true);
  battle.setExperimentalTactics(true);
  battle.hero.x = 3;
  battle.enemy.x = 3;
  battle.s.opening = false;
  battle.s.order = ['enemy', 'hero'];
  forceEnemy(battle);
  battle.enemyTurn();
  assert.deepEqual(battle.s.warning, { type: 'behavior', action: 'spore', zone: 'front', targetId: 'hero' });
  const before = battle.hero.hp;
  forceEnemy(battle);
  battle.enemyTurn();
  assert(battle.hero.hp < before, 'la nube de esporas inflige daño al resolver su aviso');
  assert.equal(battle.s.warning, null);
}

{
  const battle = new Combat.Battle('echo', hero, {}, (sides) => sides);
  battle.setVariant('umbral-spider');
  battle.setArenaMode(true);
  battle.setExperimentalTactics(true);
  battle.s.opening = false;
  battle.s.order = ['enemy', 'hero'];
  forceEnemy(battle);
  battle.enemyTurn();
  assert.equal(battle.s.warning.action, 'web');
  forceEnemy(battle);
  battle.enemyTurn();
  assert.equal(battle.hero.webbed, true);
  assert(battle.s.history.some((line) => line.includes('telaraña')));
}

{
  const battle = new Combat.Battle('echo', hero, {}, (sides) => sides);
  battle.setVariant('iron-boar');
  battle.setArenaMode(true);
  battle.setExperimentalTactics(true);
  battle.s.opening = false;
  battle.s.order = ['enemy', 'hero'];
  battle.enemy.x = 4;
  battle.hero.x = 1;
  forceEnemy(battle);
  battle.enemyTurn();
  const before = battle.hero.hp;
  forceEnemy(battle);
  battle.enemyTurn();
  assert(battle.hero.hp < before, 'la embestida resuelve un impacto después de anunciarse');
  assert.equal(battle.enemy.x, 2, 'la embestida acerca al enemigo a la zona contigua antes de golpear');
}

assert.deepEqual(Object.keys(Combat.systems.ENEMY_BEHAVIORS).sort(), ['charge', 'spore', 'web']);
console.log('PASS: esporas, telaraña y embestida conectan el behavior del enemigo solo en la táctica experimental.');
