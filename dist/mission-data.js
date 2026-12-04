/* Canonical mission metadata. Runtime flags remain the save format; this
 * catalog gives story, QA and telemetry one stable vocabulary. */
(function(root){
  'use strict';
  const macroArcs=[
    {id:'MQ-00',title:'La carta sellada',zone:'prologue',entry:'new-game',exit:'valdara',durationHours:1,main:true},
    {id:'MQ-01',title:'Las campanas de Valdara',zone:'valdara',entry:'plaza',exit:'forest',boss:'J01',cinematic:'C02',durationHours:4,main:true},
    {id:'MQ-02',title:'El Nudo que escucha',zone:'bosque',entry:'forest',exit:'monastery',boss:'J04',cinematic:'C03',durationHours:5,main:true,status:'proposal'},
    {id:'MQ-03',title:'El precio de obedecer',zone:'monastery',entry:'monastery',exit:'mountain',boss:'J02',cinematic:'C04',durationHours:5,main:true},
    {id:'MQ-04',title:'La campana hendida',zone:'mountain',entry:'mountain',exit:'umbral',boss:'J05',cinematic:'C05',durationHours:4,main:true,status:'proposal'},
    {id:'MQ-05',title:'El peso de los nombres',zone:'umbral',entry:'threshold',exit:'final',boss:'J06',cinematic:'C06',durationHours:5,main:true,status:'proposal'},
    {id:'MQ-06',title:'El último tañido',zone:'final',entry:'antechamber',exit:'safe-platform',boss:'J03',cinematic:'C07',durationHours:3,main:true},
    {id:'MQ-07',title:'El último juramento',zone:'final',entry:'safe-platform',exit:'epilogue',boss:'J07',cinematic:'C08',durationHours:2,main:true,status:'proposal'},
    {id:'MQ-08',title:'La justicia de los vivos',zone:'epilogue',entry:'epilogue',exit:'credits',cinematic:'C09/C10',durationHours:1,main:true,status:'proposal'}
  ];
  const missions=[
    ['P-01','Abrir la carta','MQ-00',['Observar el sello caliente'],['letter.seen'],'letter.seen','carta y pista inicial'],
    ['P-02','Cruzar el puente','MQ-00',['Llegar al puente de Valdara'],['letter.seen'],'bridge.reached','entrada visible a Valdara'],
    ['P-03','Escuchar la campana','MQ-00',['Reconocer la resonancia bajo la ciudad'],['bridge.reached'],'bell.heard','tutorial de interacción'],
    ['V-01','La guardia del puente','MQ-01',['Hablar con Elara','Mostrar la carta'],['bridge.reached'],'elara.met','pista sobre Darien'],
    ['V-02','Un nombre menos en la plaza','MQ-01',['Obtener el aviso de Maela'],['elara.met'],'maela.clue','testigo protegido o registro seguido'],
    ['V-03','La cera de Ordan','MQ-01',['Investigar el taller','Abrir el acceso a las criptas'],['maela.clue'],'ordan.workshop','acceso a compuerta'],
    ['V-04','El registro bajo el río','MQ-01',['Cerrar las ruedas','Enfrentar al Custodio'],['ordan.workshop'],'custodian.defeated','Registro de traslados'],
    ['V-05','Al otro lado de la puerta','MQ-01',['Leer el registro','Elegir acompañar a Elara'],['custodian.defeated'],'C02.seen','ruta al bosque y primera pista ambigua'],
    ['V-06','La salida al bosque','MQ-01',['Entrar por la puerta visible'],['C02.seen'],'forest.unlocked','transición Valdara → bosque'],
    ['V-07','Los testigos de la plaza','MQ-01',['Proteger a Maela o seguir al escriba'],['maela.clue'],'witness.branch','consecuencia social opcional'],
    ['V-08','La copia que conserva Maela','MQ-01',['Dejar una copia de las pruebas'],['custodian.defeated'],'evidence.copy','seguridad de testigos'],
    ['V-09','La ruta de Ordan','MQ-01',['Descansar y revisar equipo'],['ordan.workshop'],'workshop.ready','preparación de J01'],
    ['V-10','La puerta y el nombre','MQ-01',['Entrar a la siguiente zona'],['C02.seen'],'forest.unlocked','misión de cierre de Valdara']
  ].map(([id,title,parent,objectives,prerequisites,completion,reward],index)=>({
    id,title,parent,zone:macroArcs.find(a=>a.id===parent)?.zone||'valdara',objectives,prerequisites,
    events:{start:'mission:'+id+':start',complete:'mission:'+id+':complete'},
    completion,rewards:[reward],consequences:[],dependsOn:index?['P-01','P-02','P-03','V-01','V-02','V-03','V-04','V-05','V-06','V-07','V-08','V-09'][index-1]:null,
    optional:false,status:'catalog'
  }));
  const cinematicBeats=[
    {id:'C01',title:'La cera y el silencio',from:'MQ-00',to:'MQ-01',seconds:[60,90],status:'implemented-runtime'},
    {id:'C02',title:'Al otro lado de la puerta',from:'J01',to:'MQ-02',seconds:[90,120],status:'implemented-runtime'},
    {id:'C03',title:'Las voces no saben responder',from:'J04',to:'MQ-03',seconds:[60,90],status:'roadmap'},
    {id:'C04',title:'El precio de obedecer',from:'J02',to:'MQ-04',seconds:[120,180],status:'roadmap'},
    {id:'C05',title:'El peso de los nombres',from:'J05',to:'MQ-05',seconds:[60,120],status:'roadmap'},
    {id:'C06',title:'Nadie ocupa el lugar de nadie',from:'J06',to:'MQ-06',seconds:[90,120],status:'roadmap'},
    {id:'C07',title:'El último tañido',from:'MQ-06',to:'J03',seconds:[90,180],status:'roadmap'},
    {id:'C08',title:'El último juramento',from:'J03',to:'J07',seconds:[120,180],status:'roadmap'},
    {id:'C09',title:'La justicia de los vivos',from:'J07',to:'MQ-08',seconds:[90,150],status:'roadmap'},
    {id:'C10',title:'La campana del puente',from:'MQ-08',to:'credits',seconds:[90,120],status:'roadmap'}
  ];
  function progress(state){
    const flags=state?.flags||{};
    return {active:flags.campaignComplete?'MQ-08':flags.umbralClosed?'MQ-07':flags.namesUnbound?'MQ-06':flags.mountainStarted?'MQ-04':flags.captivesFreed?'MQ-03':flags.forest?'MQ-02':flags.custodian?'MQ-01':'MQ-00',
      completed:missions.filter(m=>Boolean(flags[m.completion])).map(m=>m.id)};
  }
  function reconcile(state){
    const result=progress(state),active=macroArcs.find(a=>a.id===result.active)||macroArcs[0];
    return {active,result,missions:missions.filter(m=>m.parent===active.id),mainHours:30};
  }
  root.CenizasMissionData={version:1,mainHours:30,macroArcs,missions,cinematicBeats,progress,reconcile};
})(typeof window!=='undefined'?window:globalThis);
