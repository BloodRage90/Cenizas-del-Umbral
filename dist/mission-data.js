/* Canonical Book I mission metadata. Runtime saves keep their historical
 * flags; this catalog is the stable vocabulary used by story, QA and local
 * telemetry. No mission here silently deletes or rewrites a save. */
(function(root){
  'use strict';
  const macroArcs=[
    {id:'MQ-00',title:'La carta sellada',zone:'prologue',entry:'new-game',exit:'valdara',durationHours:1,main:true},
    {id:'MQ-01',title:'La plaza de los nombres',zone:'valdara',entry:'plaza',exit:'forest',boss:'J01',cinematic:'C02',durationHours:4,main:true},
    {id:'MQ-02',title:'El Nudo que escucha',zone:'bosque',entry:'forest',exit:'monastery',boss:'J04',cinematic:'C03',durationHours:5,main:true,status:'proposal'},
    {id:'MQ-03',title:'El precio de obedecer',zone:'monastery',entry:'monastery',exit:'mountain',boss:'J02',cinematic:'C04',durationHours:5,main:true,status:'proposal'},
    {id:'MQ-04',title:'La campana hendida',zone:'mountain',entry:'mountain',exit:'umbral',boss:'J05',cinematic:'C05',durationHours:4,main:true,status:'proposal'},
    {id:'MQ-05',title:'El peso de los nombres',zone:'umbral',entry:'threshold',exit:'final',boss:'J06',cinematic:'C06',durationHours:5,main:true,status:'proposal'},
    {id:'MQ-06',title:'El último tañido',zone:'final',entry:'antechamber',exit:'safe-platform',boss:'J03',cinematic:'C07',durationHours:3,main:true},
    {id:'MQ-07',title:'El último juramento',zone:'final',entry:'safe-platform',exit:'epilogue',boss:'J07',cinematic:'C08',durationHours:2,main:true,status:'proposal'},
    {id:'MQ-08',title:'La justicia de los vivos',zone:'epilogue',entry:'epilogue',exit:'credits',cinematic:'C09/C10',durationHours:1,main:true,status:'proposal'}
  ];
  const byParent=id=>macroArcs.find(arc=>arc.id===id)?.zone||'valdara';
  const record=(id,title,parent,objectives,prerequisites,completionFlag,rewards,extra={})=>({
    id,title,parent,zone:byParent(parent),objectives,prerequisites,completionFlag,
    events:{start:'mission:'+id+':start',complete:'mission:'+id+':complete'},
    rewards,rewardsText:rewards,consequences:extra.consequences||[],dependsOn:extra.dependsOn||[],bridgeFlag:extra.bridgeFlag||null,
    optional:Boolean(extra.optional),branch:extra.branch||null,status:extra.status||'runtime',
    legacyIds:extra.legacyIds||[]
  });
  const missions=[
    record('P-01','Una carta sin remitente','MQ-00',['Observar el sello caliente','Conservar la carta y el diario'],[], 'intro',['Carta sellada','Diario del viajero'],{dependsOn:[],bridgeFlag:'p01',status:'runtime'}),
    record('P-02','El camino de las señales','MQ-00',['Leer las señales del camino','Elegir la ruta segura junto al río'],['intro'],'pathReached',['Herramienta de ruta'],{dependsOn:['P-01'],bridgeFlag:'p02',status:'runtime'}),
    record('P-03','La guardia del puente','MQ-00',['Mostrar la carta a Elara','Preguntar por Darien y la campana'],['pathReached'],'bridgeReached',['Acceso a Valdara'],{dependsOn:['P-02'],bridgeFlag:'p03',status:'runtime'}),
    record('V-01','La plaza de los nombres','MQ-01',['Hablar con Maela','Conservar una copia de los avisos'],['bridgeReached'],'maelaMet',['Pista sobre Darien'],{dependsOn:['P-03'],status:'runtime'}),
    record('V-02','El peso de un testimonio','MQ-01',['Proteger a los testigos o seguir los documentos','Dejar una pista verificable'],['elara'],'branchDone',['Testimonio de los vecinos'],{dependsOn:['V-01'],branch:{id:'V-02A/V-02B',choices:['proteger-testigos','seguir-documentos']},status:'runtime'}),
    record('V-03','El taller del silencio','MQ-01',['Investigar el taller de Ordan','Aislar el eco del conducto'],['branchDone'],'workshop',['Residuo de ceniza fría'],{dependsOn:['V-02'],status:'runtime'}),
    record('V-04','Las cuerdas que bajan','MQ-01',['Leer el registro bajo el río','Cerrar las dos ruedas de la compuerta'],['workshop'],'custodian',['Registro de traslados','Abrazadera de compuerta'],{dependsOn:['V-03'],status:'runtime'}),
    record('V-05','Debajo del río','MQ-01',['Volver a la plaza con el registro','Resolver el encuentro con Elara'],['custodian'],'c02Seen',['Copia de las pruebas'],{dependsOn:['V-04'],status:'runtime'}),
    record('V-06','Los que vigilan el agua','MQ-01',['Dejar una copia con Maela','Abrir la salida visible al bosque'],['c02Seen'],'forestUnlocked',['Ruta al bosque'],{dependsOn:['V-05'],status:'runtime'}),
    record('V-07','El testimonio que permanece','MQ-01',['Proteger a Maela o seguir al escriba','Aceptar la consecuencia de la elección'],['elara'],'witnesses',['Consecuencia social registrada'],{dependsOn:['V-01'],optional:true,branch:{id:'V-07A/V-07B',choices:['maela','depot']},status:'optional'}),
    record('V-08','La copia de Maela','MQ-01',['Dejar una copia de las pruebas','Confirmar que el testimonio no depende del grupo'],['custodian'],'copies',['Copia de seguridad de los nombres'],{dependsOn:['V-04'],optional:true,status:'optional'}),
    record('V-09','La ruta de Ordan','MQ-01',['Descansar y revisar el equipo'],['branchDone'],'workshop.ready',['Punto de descanso'],{dependsOn:['V-03'],optional:true,legacyIds:['V-09'],status:'migration'}),
    record('V-10','La puerta y el nombre','MQ-01',['Entrar por la salida visible al bosque'],['c02Seen'],'forestUnlocked',['Transición Valdara → bosque'],{dependsOn:['V-05'],optional:true,legacyIds:['V-10'],status:'migration'})
  ];
  const cinematicBeats=[
    {id:'C01',title:'La cera y el silencio',from:'MQ-00',to:'MQ-01',seconds:[75,75],status:'implemented-runtime',trigger:'new-game',requires:['no-character']},
    {id:'C-J01',title:'La rueda que se detiene',from:'J01',to:'V-05',seconds:[18,25],status:'roadmap',trigger:'j01-victory'},
    {id:'C02',title:'La carta conserva una copia',from:'V-05',to:'MQ-02',seconds:[110,110],status:'implemented-runtime',trigger:'return-to-plaza-and-elara-meeting',notAutomatic:true},
    {id:'C03',title:'Las voces no saben responder',from:'J04',to:'MQ-03',seconds:[60,90],status:'implemented-provisional'},
    {id:'C04',title:'El precio de obedecer',from:'J02',to:'MQ-04',seconds:[120,180],status:'roadmap'},
    {id:'C05',title:'El peso de los nombres',from:'J05',to:'MQ-05',seconds:[60,120],status:'roadmap'},
    {id:'C06',title:'Nadie ocupa el lugar de nadie',from:'J06',to:'MQ-06',seconds:[90,120],status:'roadmap'},
    {id:'C07',title:'El último tañido',from:'MQ-06',to:'J03',seconds:[90,180],status:'roadmap'},
    {id:'C08',title:'El último juramento',from:'J03',to:'J07',seconds:[120,180],status:'roadmap'},
    {id:'C09',title:'La justicia de los vivos',from:'J07',to:'MQ-08',seconds:[90,150],status:'roadmap'},
    {id:'C10',title:'La campana del puente',from:'MQ-08',to:'credits',seconds:[90,120],status:'roadmap'}
  ];
  function readPath(value,path){return path.split('.').reduce((node,key)=>node&&node[key],value);}
  function completed(state,mission){
    const flags=state?.flags||{},direct=readPath(flags,mission.completionFlag),bridge=mission.bridgeFlag&&readPath(state,`book1.${mission.bridgeFlag}`);
    return Boolean(direct||bridge||mission.completionFlag==='workshop.ready'&&flags.workshop||mission.completionFlag==='bridgeReached'&&flags.intro);
  }
  function progress(state){
    const flags=state?.flags||{};
    const active=flags.campaignComplete?'MQ-08':flags.umbralClosed?'MQ-07':flags.namesUnbound?'MQ-06':flags.mountainStarted?'MQ-04':flags.captivesFreed?'MQ-03':flags.forest?'MQ-02':flags.custodian?'MQ-01':'MQ-00';
    return {active,completed:missions.filter(m=>completed(state,m)).map(m=>m.id)};
  }
  function reconcile(state){const result=progress(state),active=macroArcs.find(a=>a.id===result.active)||macroArcs[0];return {active,result,missions:missions.filter(m=>m.parent===active.id),mainHours:30};}
  root.CenizasMissionData={version:2,mainHours:30,macroArcs,missions,cinematicBeats,progress,reconcile,completed};
})(typeof window!=='undefined'?window:globalThis);
