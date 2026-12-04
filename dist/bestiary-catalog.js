/* Full 57-entry production matrix. Proposed rows are inert until approved. */
(function(root){
  'use strict';
  /* Names are copied from the approved bestiary sections 10–11. Runtime
   * activation is intentionally kept separate: proposed rows remain inert. */
  const regularNames=[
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
  const regular=regularNames.map((name,index)=>({
    id:'E'+String(index+1).padStart(2,'0'),name,category:'regular',zone:index<10?'prologue/valdara':index<25?'bosque/monastery':'mountain/umbral',
    status:index<10?'implemented':'proposal',active:index<10,asset:index<10?'existing':'placeholder',encounterId:index<4?['echo','whisper','sentinel','whisper'][index]:null
  }));
  const bosses=[
    ['J01','Custodio de la compuerta','Valdara','implemented','custodian'],
    ['J02','Guardián de ceniza','Monasterio','implemented','ash'],
    ['J03','El Coro Vacío','final','implemented','coro'],
    ['J04','El Nudo de los Susurros','Bosque','proposal',null],
    ['J05','Coloso de la Campana Hendida','Montaña','proposal',null],
    ['J06','El Escriba sin Nombre','Umbral','proposal',null],
    ['J07','Elara, el Último Juramento','plataforma segura','proposal',null]
  ].map(([id,name,zone,status,encounterId])=>({id,name,category:'boss',zone,status,active:Boolean(encounterId),asset:status==='implemented'?'existing':'placeholder',encounterId}));
  const miniboss=[
    'Centinela del claro','El Relojero de las Esclusas','La Madre del Micelio','La Tejedora del Lindero',
    'El Carcelero sin Rostro','El Organista de Cobre','El Vigía del Desfiladero',
    'La Serpiente del Sello Partido','El Portador de las Voces Prestadas'
  ].map((name,index)=>({id:'MB'+String(index+1).padStart(2,'0'),name,category:'miniboss',zone:['lindero','molino','enfermeria','criptas','monasterio','capilla','montana','archivo','antesala'][index],status:index<4?'implemented':'proposal',active:index<4,asset:index<4?'existing':'placeholder',encounterId:null}));
  const antagonist=[{id:'A01',name:'Sereth, priora de la Última Vigilia',category:'antagonist',zone:'final',status:'narrative',active:false,asset:'npc-own-design',encounterId:null}];
  const all=[...regular,...bosses,...miniboss,...antagonist];
  function byId(id){return all.find(item=>item.id===id)||null;}
  function canActivate(id){return Boolean(byId(id)?.active);}
  root.CenizasBestiary={version:1,total:57,regular,bosses,miniboss,antagonist,all,byId,canActivate,categories:{regular:40,boss:7,miniboss:9,antagonist:1}};
})(typeof window!=='undefined'?window:globalThis);
