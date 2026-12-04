const assert=require('node:assert/strict');
const R=require('../dist/combat.js');

assert.deepEqual(R.book1Reference.E01,{id:'E01',name:'Eco de ceniza incipiente',status:'implemented',runtimeKind:'echo'});
assert.deepEqual(R.book1Reference.E03,{id:'E03',name:'Guardia de la Última Vigilia',status:'implemented',runtimeKind:'sentinel'});
assert.deepEqual(R.book1Reference.J01,{id:'J01',name:'Custodio de la compuerta',currentHp:16,maxHp:31,ac:13,initiative:-1,attackBonus:2,damage:'1d4+1',discharge:'1d4 electricidad',reflexDc:12,conduit:{ac:10,hp:3,reductionOnce:4},wheels:2,wheelAction:'standard',victory:['disable','defeat']});

const battle=new R.Battle('custodian',R.profile(),{},n=>n);
assert.equal(battle.enemy.hp,R.book1Reference.J01.currentHp,'J01 entra con los PG actuales de la ficha');
assert.equal(battle.enemy.max,R.book1Reference.J01.maxHp);
assert.equal(battle.enemy.ac,R.book1Reference.J01.ac);
assert.equal(battle.enemy.attack,R.book1Reference.J01.attackBonus);
assert.equal(battle.enemy.damage,4);
assert.equal(battle.enemy.bonus,1);
assert.equal(battle.s.conduitHP,undefined,'el conducto se crea al interactuar y no duplica el estado inicial');
console.log('PASS: Book I E01/E03/J01 contract is explicit and J01 runtime stats match the source sheet.');
