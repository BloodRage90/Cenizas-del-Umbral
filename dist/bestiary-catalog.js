/* Full 57-entry production matrix. Proposed rows are inert until approved. */
(function(root){
  'use strict';
  const regularNames=[
    'Eco de ceniza incipiente','Eco del murmullo','Centinela del claro','Eco de enfermería','Espíritu del río',
    'Rata de las criptas','Cuervo de la Vigilia','Bandido del puente','Escriba novicio','Guardián de archivo',
    'Raíz susurrante','Limo de campana','Polilla de ceniza','Perro de la orden','Vigía de bronce',
    'Araña de tinta','Monje de ceniza','Portador de brasas','Cabra del paso','Eco de campanario',
    'Salteador del bosque','Náyade del embarcadero','Diablillo de rueda','Copia sin firma','Guardián de atril',
    'Velo de ceniza','Autómata de registro','Murmullo del puente','Heraldo de Sereth','Cascabel errante',
    'Raíces del lindero','Custodio menor','Escriba sin tinta','Ala de campana','Cera animada',
    'Rostro prestado','Gólem de compuerta','Vigilante del umbral','Eco de Mara','Sombra de la Vigilia'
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
    'Centinela del claro','Guardián de la rueda','Eco de la enfermería','Náyade de la compuerta',
    'Monje de la campana','Heraldo de las cenizas','Autómata del paso','Portador del registro','Vigía de la antesala'
  ].map((name,index)=>({id:'MB'+String(index+1).padStart(2,'0'),name,category:'miniboss',zone:['lindero','molino','enfermeria','criptas','monasterio','capilla','montana','archivo','antesala'][index],status:index<4?'implemented':'proposal',active:index<4,asset:index<4?'existing':'placeholder',encounterId:null}));
  const antagonist=[{id:'A01',name:'Sereth, priora de la Última Vigilia',category:'antagonist',zone:'final',status:'narrative',active:false,asset:'npc-own-design',encounterId:null}];
  const all=[...regular,...bosses,...miniboss,...antagonist];
  function byId(id){return all.find(item=>item.id===id)||null;}
  function canActivate(id){return Boolean(byId(id)?.active);}
  root.CenizasBestiary={version:1,total:57,regular,bosses,miniboss,antagonist,all,byId,canActivate,categories:{regular:40,boss:7,miniboss:9,antagonist:1}};
})(typeof window!=='undefined'?window:globalThis);
