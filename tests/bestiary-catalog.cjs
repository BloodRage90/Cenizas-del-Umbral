const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync('dist/bestiary-catalog.js','utf8'),context);
const bestiary=context.window.CenizasBestiary;
assert.equal(bestiary.total,57);
assert.equal(JSON.stringify(bestiary.categories),JSON.stringify({regular:40,boss:7,miniboss:9,antagonist:1}));
assert.equal(new Set(bestiary.all.map(entry=>entry.id)).size,57);
const canonicalRegular=[
  'Eco de ceniza incipiente','Eco del murmullo','Guardia de la Última Vigilia','Ballestero de la Vigilia',
  'Custodio del archivo','Cantor de los conductos','Armadura vacía','Incendiario de los registros',
  'Náyade de la compuerta','Diablillo de la rueda','Trasgo de espinas','Sombra de espejo',
  'Polilla campana','Lobo de brasa','Bruja del pantano','Bruto micelial','Caballero ahogado',
  'Minero bermejo','Espíritu de sauce','Cuervo de engranajes','Serpiente de vidrio','Revenante de escarcha',
  'Escarabajo rúnico','Draco de ceniza','Jabalí de hierro','Guardián de pavesas','Centinela de raíces',
  'Araña umbría','Ciervo de los cascabeles','Cangrejo de las esclusas','Rastrojo de voces','Tejón de obsidiana',
  'Pez linterna de ceniza','Escultor de cera','Manto de ceniza','Gárgola del contrapeso','Cabra de pedernal',
  'Sanguijuela de resonancia','Mano de las firmas','Perro de la campana rota'
];
assert.equal(JSON.stringify(bestiary.regular.map(entry=>entry.name)),JSON.stringify(canonicalRegular));
assert.equal(JSON.stringify(bestiary.miniboss.map(entry=>entry.name)),JSON.stringify([
  'Centinela del claro','El Relojero de las Esclusas','La Madre del Micelio','La Tejedora del Lindero',
  'El Carcelero sin Rostro','El Organista de Cobre','El Vigía del Desfiladero',
  'La Serpiente del Sello Partido','El Portador de las Voces Prestadas'
]));
assert.equal(bestiary.bosses.find(entry=>entry.id==='J01').encounterId,'custodian');
assert.equal(bestiary.bosses.find(entry=>entry.id==='J04').active,false);
assert.equal(bestiary.bosses.find(entry=>entry.id==='J07').asset,'placeholder');
assert.equal(bestiary.byId('A01').name,'Sereth, priora de la Última Vigilia');
console.log('PASS: 57-entry bestiary matrix distinguishes active assets from inert proposals.');
