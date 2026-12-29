'use strict';
(()=>{
const $=id=>document.getElementById(id),R=window.CenizasRules,CD=window.CenizasCharacterData,CS=window.CenizasCombatSystems||R?.systems,HV=window.CenizasHeroVisuals,Nav=window.CenizasNavigation,Motion=window.CenizasLocomotion,Dice=window.CenizasDice,Cinema=window.CenizasBattleScene,Investigation=window.CenizasInvestigation,NPCs=window.CenizasNPCs,Sfx=window.CenizasSfx,Tactical=window.CenizasTactical,KEY='cenizas-campaign-v2',BACKUP_KEY=KEY+'-backup',CURRENCY='Brasas',tacticalParam=new URLSearchParams(location.search).get('arena');
const skillNames=CD.skillNames||[];
const J04=window.CenizasJ04Scene;
const forestMode=new URLSearchParams(location.search).get('j04');
const consolidated=window.CenizasWebDev?.isConsolidated?.()===true||
 (forestMode==='campaign'&&window.CenizasWebDev?.isScenario?.()===true);
const sceneEncounters=window.CenizasSceneEncounters;
const booksEdition=window.CenizasWebDev?.isBooks?.()===true;
const reviewBooks=booksEdition&&window.CenizasWebDev?.isPolished?.()===true;
const booksPixel=window.CenizasWebDev?.isBooksPixel?.()===true;
const rosterMode=window.CenizasWebDev?.isRoster?.()===true;
if(rosterMode)document.documentElement.classList.add('illustrated');
const painted=window.CenizasWebDev?.isPainted?.()===true;
const vertical=window.CenizasWebDev?.isVertical?.()===true;
const pixelCast={guardia:'cael',explorador:'eiren',tejedor:'soren',berserker:'kaira',sombra:'vesper',arcanista:'nimra'};
const advancedForest=forestMode==='advanced'||consolidated;
const pilotJ04=forestMode==='scene'||advancedForest;
let sceneFight=null;
const C03_RETURN=Object.freeze({x:900,y:635});
const FOREST_LOOKOUT=Object.freeze({x:1400,y:435});
const MONASTERY_ENTRY=Object.freeze({x:800,y:930});
const sceneAsset=path=>String(path).replace(/\.png$/i,'.webp');
const sample=window.CenizasWebDev?.isRebuilt?.();
let state=R.fresh(),character=R.defaults,migrationNotice='',scene=null,battle=null,ready=false,moveAt=0,autoAt=0,toastTimer,focused=true,encounterBusy=false,elaraBusy=false,enemyBusy=false,autoOnce=false,blockTimer=null;
try{
 const rawText=localStorage.getItem(KEY);
 if(rawText!==null){let rawSave=null;try{rawSave=JSON.parse(rawText);}catch{try{localStorage.setItem(BACKUP_KEY,JSON.stringify({at:Date.now(),reason:'json-invalido',raw:rawText}));}catch{/* optional storage/API unavailable; safe fallback */}migrationNotice='El guardado anterior tenía datos inválidos; se restauró una copia segura.';}
 if(rawSave){const migrated=R.migrate(rawSave);state=migrated.state;if(migrated.changed){try{localStorage.setItem(BACKUP_KEY,JSON.stringify({at:Date.now(),reason:'migración',fields:migrated.invalidFields,payload:rawSave}));}catch{/* optional storage/API unavailable; safe fallback */}migrationNotice='Se corrigieron campos inválidos del guardado anterior. Conservamos una copia de respaldo.';}}
 }
 const c=JSON.parse(localStorage.getItem('cenizas-character-v1'));if(c&&Array.isArray(c.base))character=c;
}catch{migrationNotice='No se pudo leer el guardado; esta sesión empieza desde un punto seguro.';}
function syncValdaraEvidence(progress,atCrypts=false){
 if(!progress?.flags||(!progress.flags.custodian&&!atCrypts))return;
 progress.items=Array.isArray(progress.items)?progress.items:[];
 const proofs=['Carta sellada','Broche personal de Elara','Folio de sustitución'];
 if(progress.flags.custodian)proofs.push('Registro de traslados','Diapasón');
  const proofSet=new Set(proofs),seen=new Set();
  progress.items=progress.items.filter(item=>{
   if(!proofSet.has(item))return true;
   if(seen.has(item))return false;
   seen.add(item);return true;
  });
 for(const proof of proofs)if(!progress.items.includes(proof))progress.items.push(proof);
}
syncValdaraEvidence(state);
 if(tacticalParam==='tactical')state.experimentalArena=true;
 if(tacticalParam==='published')state.experimentalArena=false;
 if(!state.flags.economySeeded){if(state.gold===0)state.gold=12;state.flags.economySeeded=true;}
let heroProfile=window.CenizasEquipment.profile(R,character,state);
const parsedHP=Number(state.hp),parsedSpells=Number(state.spells);state.hp=state.hp===null?heroProfile.max:Number.isFinite(parsedHP)?Math.max(0,Math.min(heroProfile.max,Math.floor(parsedHP))):heroProfile.max;state.spells=state.spells===null?heroProfile.spells:Number.isFinite(parsedSpells)?Math.max(0,Math.min(heroProfile.spells,Math.floor(parsedSpells))):heroProfile.spells;
const stick=window.createJoystick($('joystick'),$('joystick-knob')),held=new Set(),visibility=Motion?.VisibilityGuard?new Motion.VisibilityGuard():null;
const characterVisuals={Guerrero:{Guardia:{sigil:'✦',accent:'#d9b56c',tint:0xf3d39a},Berserker:{sigil:'✹',accent:'#e47f5f',tint:0xf1ae8d}},Pícaro:{Sombra:{sigil:'◈',accent:'#8fc8b1',tint:0xbfe2d0},Explorador:{sigil:'✧',accent:'#c7d98c',tint:0xd7e6ae}},Mago:{Arcanista:{sigil:'✧',accent:'#b9aaf4',tint:0xd0c8ff},Tejedor:{sigil:'◌',accent:'#d6a17c',tint:0xe3b59a}}};
const genderVisuals={Mujer:{className:'woman',sigil:'✧'},Hombre:{className:'man',sigil:'◆'},'No binario':{className:'nonbinary',sigil:'◇'}};
const raceVisuals={Humano:{sigil:'◇'},Elfo:{sigil:'✧'},Enano:{sigil:'⬟'},Orco:{sigil:'◆'},Mediano:{sigil:'•'},Gnomo:{sigil:'✿'},Semielfo:{sigil:'◈'},Semiorco:{sigil:'✹'}};
function characterVisual(){const cls=characterVisuals[character?.class]||characterVisuals.Guerrero,sub=cls[character?.subclass]||Object.values(cls)[0],gender=genderVisuals[character?.gender]||genderVisuals['No binario'],race=raceVisuals[character?.race]||raceVisuals.Humano;return{className:character?.class||'Guerrero',subclass:character?.subclass||Object.keys(cls)[0],gender:character?.gender||'No binario',race:character?.race||'Humano',sigil:sub.sigil,accent:sub.accent,tint:sub.tint,genderClass:gender.className,genderSigil:gender.sigil,raceSigil:race.sigil};}
function characterReady(candidate=character){return typeof candidate?.name==='string'&&candidate.name.trim().length>0&&CD.raceData[candidate.race]&&CD.classes[candidate.class]&&CD.subclassData[candidate.class]?.some(entry=>entry[0]===candidate.subclass)&&CD.genderData.some(entry=>entry[0]===candidate.gender)&&Array.isArray(candidate.base)&&candidate.base.length===6;}
function ensureCreatorStyles(){if(document.getElementById('creator-style'))return;const style=document.createElement('style');style.id='creator-style';style.textContent='#character-onboarding{width:min(1080px,calc(100% - 24px));height:min(860px,calc(100dvh - 24px));max-width:none;padding:22px;background:linear-gradient(145deg,#f4ead2,#e5d2a6);color:#243d31;border:1px solid #c39b55;border-radius:18px;box-shadow:0 24px 90px #061710cc;overflow:hidden}#character-onboarding::backdrop{background:#061710d9;backdrop-filter:blur(7px)}#character-onboarding h2{margin:3px 0 2px;font-size:30px}#character-onboarding .creator-kicker{font:11px system-ui;letter-spacing:.18em;color:#8c6a30}#character-onboarding .creator-intro{margin:5px 0 12px;max-width:760px;font:14px/1.5 system-ui;color:#5b604d}#character-onboarding iframe{display:block;width:100%;height:calc(100% - 130px);border:1px solid #c8b27d;border-radius:12px;background:#151916}#character-onboarding .creator-actions{display:flex;justify-content:space-between;align-items:center;gap:14px;padding-top:12px;font:12px system-ui;color:#5b604d}#character-onboarding .creator-actions button{min-height:46px;padding:10px 18px;background:linear-gradient(180deg,#f3d37f,#c18a42);border-color:#ffe5a0;color:#1c3029;box-shadow:0 7px 16px #604c2a44}body[data-hero-class="Mago"] #battle [data-unit="hero"] .combat-art{filter:hue-rotate(36deg) saturate(1.14) brightness(1.05)}body[data-hero-class="Pícaro"] #battle [data-unit="hero"] .combat-art{filter:hue-rotate(118deg) saturate(.86) brightness(.94)}body[data-hero-class="Guerrero"] #battle [data-unit="hero"] .combat-art{filter:saturate(1.08) brightness(1.04)}body[data-hero-subclass="Berserker"] #battle [data-unit="hero"] .combat-art{filter:hue-rotate(-12deg) saturate(1.3) brightness(1.03)}body[data-hero-subclass="Arcanista"] #battle [data-unit="hero"] .combat-art{filter:hue-rotate(24deg) saturate(1.22) brightness(1.08)}body[data-hero-subclass="Tejedor"] #battle [data-unit="hero"] .combat-art{filter:hue-rotate(-16deg) saturate(1.15)}@media(max-width:650px){#character-onboarding{height:calc(100dvh - 12px);width:calc(100% - 12px);padding:14px;border-radius:14px}#character-onboarding h2{font-size:24px}#character-onboarding .creator-intro{font-size:12px;margin-bottom:8px}#character-onboarding iframe{height:calc(100% - 142px)}#character-onboarding .creator-actions{align-items:stretch;flex-direction:column;gap:7px}#character-onboarding .creator-actions button{width:100%}}';document.head.append(style)}
function applyHeroVisual(target=scene){const v=characterVisual();document.body.dataset.heroClass=character?.class||'Guerrero';document.body.dataset.heroSubclass=character?.subclass||v.subclass;document.body.dataset.heroGender=character?.gender||v.gender;document.body.dataset.heroRace=character?.race||v.race;if(!target?.hero)return;target.applyHeroSprite?.(character);if(battle)renderBattle();}
function openCharacterCreator(){if($('character-onboarding'))return;const dialog=document.createElement('dialog');dialog.id='character-onboarding';dialog.innerHTML='<div class="creator-kicker">CENIZAS DEL UMBRAL · PRÓLOGO</div><h2>Antes de cruzar el puente</h2><p class="creator-intro">Tu historia empieza con una decisión. Elige clase, subclase y género para que tu silueta, emblema y presencia en Valdara sean tuyos.</p><iframe title="Creación de personaje" src="character.html?campaign=1&creator=1"></iframe><div class="creator-actions"><span id="creator-status">Guarda tu personaje en la hoja y vuelve aquí para comenzar.</span><button id="creator-enter" type="button">Entrar a Valdara</button></div>';document.body.append(dialog);const status=dialog.querySelector('#creator-status'),enter=dialog.querySelector('#creator-enter');enter.onclick=()=>{let c=null;try{c=JSON.parse(localStorage.getItem('cenizas-character-v1'));}catch{/* optional storage/API unavailable; safe fallback */}if(!c||!characterReady(c)){status.textContent='Completa nombre, clase, subclase y género antes de entrar.';return;}character=c;heroProfile=window.CenizasEquipment.profile(R,character,state);dialog.close();dialog.remove();applyHeroVisual();hud();save();};dialog.addEventListener('cancel',e=>e.preventDefault());dialog.addEventListener('close',()=>{if(document.body.contains(dialog))dialog.remove();});dialog.showModal();}
const rooms={
 montana:{name:'Paso de las voces',img:'scenes/montana.png',start:[230,805],polys:[[[150,800],[210,750],[430,815],[540,790],[665,700],[675,650],[570,565],[560,500],[680,395],[760,350],[1000,325],[1070,290],[1230,175],[1315,100],[1390,115],[1405,175],[1330,240],[1125,405],[1050,430],[785,465],[710,515],[710,550],[795,645],[810,720],[750,795],[580,880],[430,950],[330,940],[170,850]]],spots:[['monasterio','Regresar al monasterio',230,805],['mountainVoice','Fragmento de campana',690,535],['anteDoor','Entrada en la montaña',1350,155]]},
 antesala:{name:'Antesala del Umbral',img:'scenes/antesala.png',start:[770,850],poly:[[490,960],[1020,960],[1160,630],[1070,400],[915,285],[620,285],[430,380],[300,570],[380,770]],obstacles:[{x:450,y:495,rx:72,ry:55}],spots:[['montana','Volver al sendero',770,885],['originalRegister','Registro original',545,535],['umbralDoor','Puerta del Umbral',770,320]]},
 umbral:{name:'Cámara del Umbral',img:'scenes/umbral.png',start:[770,860],poly:[[575,975],[960,975],[960,800],[1200,700],[1390,520],[1370,340],[1200,300],[930,280],[600,280],[340,300],[160,340],[150,520],[360,700],[575,800]],obstacles:[{x:770,y:550,rx:85,ry:55},{x:280,y:385,rx:52,ry:38},{x:1250,y:385,rx:52,ry:38},{x:770,y:305,rx:110,ry:60}],spots:[['antesala','Regresar a la antesala',770,890],['serethFinal','Sereth',1030,600],['finalAnchor','Piedra ancla',770,400]]},

 explanada:{name:'Explanada de las huertas',img:'scenes/explanada.webp',start:[768,900],
  polys:[[[290,440],[1240,440],[1240,855],[875,855],[875,960],[670,960],[670,855],[290,855]],[[404,299],[1201,299],[1201,405],[404,405]]],
  spots:[['bosque','Volver al mirador',768,900],['subirLosa','Subir a la losa',768,451],['bajarLosa','Bajar a la explanada',768,395],['b06','Comprobar la marca del arco',944,333]]},
 capilla:{name:'Capilla de los nombres',img:'scenes/capilla.png',start:[770,840],poly:[[610,970],[930,970],[930,745],[1240,690],[1210,390],[1010,320],[970,260],[565,260],[510,320],[315,390],[285,690],[610,745]],spots:[['serethChapel','Sereth',760,365],['monasterio','Patio del monasterio',770,885],['chapelAfter','Nicho de la Vigilia',960,335]]},
 monasterio:{name:'Monasterio de Ceniza · patio',img:'scenes/monasterio.png',start:[800,930],obstacles:[{x:880,y:525,rx:125,ry:85}],polys:[[[430,600],[510,420],[720,310],[770,355],[1040,380],[1100,340],[1220,360],[1340,430],[1400,550],[1270,670],[1090,720],[970,760],[910,860],[895,1024],[650,1024],[700,820],[610,750],[490,700]],[[1080,390],[1090,265],[1200,265],[1220,390]],[[1310,450],[1410,460],[1440,500],[1435,535],[1340,565]]],spots:[['sereth','Sereth · priora',880,390],['novice','Novicio de la Vigilia',550,500],['raceInscription','Inscripción del Umbral',690,350],['archiveDoor','Entrar al archivo',1140,330],['forestReturn','Volver al mirador',800,930],['infirmaryDoor','Ala oeste',710,360],['chapelDoor','Entrar a la capilla',1420,510]]},
 archivo:{name:'El archivo de los reemplazos',img:'scenes/archivo.png',start:[1170,730],poly:[[230,470],[300,395],[610,360],[670,345],[980,410],[1030,480],[1230,520],[1235,700],[1240,820],[1190,900],[1120,920],[950,835],[820,770],[640,705],[500,640],[340,585],[240,530]],blockedPolys:[[[1270,530],[1360,520],[1400,770],[1300,845],[1260,800]],[[330,250],[545,230],[570,325],[365,360]],[[710,240],[940,250],[950,355],[720,345]],[[1040,330],[1265,365],[1270,460],[1050,425]]],spots:[['oath','Libro encuadernado',450,420],['captives','Cuaderno de raciones',830,445],['copies','Papeles sueltos',1150,530],['maraRecord','Registro de defunción de Mara',980,600],['evidence','Hablar de lo descubierto',760,610],['monasterio','Salir al patio',1220,760]]},
 enfermeria:{name:'Enfermería de la Vigilia',img:'scenes/enfermeria.png',start:[1120,640],blockedPolys:[[[1110,850],[1175,810],[1300,815],[1300,960],[1220,1024],[1090,1024]]],poly:[[190,455],[485,430],[510,315],[730,280],[900,290],[1080,280],[1120,335],[1230,385],[1350,440],[1400,515],[1240,570],[1180,640],[1450,800],[1480,960],[1060,960],[410,960],[310,830],[180,730],[190,620],[240,575]],spots:[['darien','Darien',540,435],['bell','Desconectar la campana',1210,395],['monasterio','Salir al patio',1400,865]]},
 molino:{name:'Garganta del molino',img:'scenes/molino.png',start:[180,910],polys:[[[0,940],[170,840],[370,760],[500,685],[680,580],[805,485],[940,420],[1000,370],[1040,325],[1080,340],[1085,390],[1010,470],[855,560],[725,660],[550,770],[395,835],[205,935],[60,1024],[0,1024]],[[960,290],[1040,245],[1180,205],[1270,230],[1290,285],[1220,325],[1100,365],[1030,350]]],spots:[['embarcadero','Volver al embarcadero',180,910],['millCargo','Carga del molino',1210,275]]},
 embarcadero:{name:'Embarcadero de la Vigilia',img:'scenes/embarcadero.png',start:[1190,140],polys:[[[1210,25],[1280,50],[1190,175],[1080,255],[1005,355],[980,415],[1110,470],[1230,460],[1290,490],[1250,540],[1130,565],[1230,665],[1340,740],[1300,790],[1210,760],[1100,695],[990,715],[850,665],[710,640],[700,605],[780,550],[830,505],[960,490],[895,425],[920,340],[1015,230],[1150,120]],[[410,565],[510,555],[710,600],[785,625],[710,650],[590,630],[420,590]]],spots:[['bosque','Volver al bosque',1190,140],['boatman','Tovin · barquero',800,580],['cargo','Cargamento perdido',1230,505],['riverRest','Descansar y guardar',1100,680],['molino','Garganta del molino',1280,745]]},
 lindero:{name:'Lindero de Valdara',img:'scenes/lindero.png',start:[220,890],polys:[[[140,950],[230,840],[270,775],[360,730],[440,665],[610,600],[760,530],[895,460],[1030,380],[1120,320],[1190,260],[1280,140],[1360,70],[1450,80],[1390,200],[1290,310],[1200,380],[1120,440],[1020,500],[890,560],[790,620],[650,660],[520,730],[410,770],[330,840],[250,970]],[[1000,460],[1040,410],[950,370],[905,305],[810,285],[715,315],[735,360],[855,390],[915,410],[945,465]]],spots:[['plaza','Regresar a Valdara',220,890],['bosque','Claro de Iria',1300,240],['chest','Cofre del claro',800,340]]},
 plaza:{name:'La plaza de Valdara',img:'scenes/plaza-forest.png',start:[770,770],obstacles:[{x:730,y:640,rx:155,ry:90}],polys:[[[420,470],[930,450],[1200,675],[1000,870],[530,900],[340,690]],[[380,820],[560,820],[540,920],[375,925]],[[475,520],[615,475],[540,430],[498,386],[477,340],[475,290],[419,285],[418,349],[435,393],[475,448]]],spots:[['maela','Maela',520,610],['depot','Depósito',1100,650],['taller','Taller de Ordan',410,888],['bosque','Salida al bosque',450,335],['bridge','Volver al puente',480,780]]},
 taller:{name:'El taller del silencio',img:'scenes/taller.png',start:[680,620],poly:[[460,440],[835,390],[1100,545],[950,690],[580,810],[360,590]],spots:[['ordan','Ordan',620,540],['rest','Descansar y guardar',500,620],['crypt','Bajar a las criptas',790,710],['plaza','Volver a la plaza',980,565]]},
 criptas:{name:'Las criptas del río',img:'scenes/criptas.png',start:[760,690],poly:[[430,490],[700,460],[1150,560],[1150,700],[930,795],[580,755],[370,610]],spots:[['guard','Puesto de la Vigilia',530,615],['register','Registro y compuerta',790,545],['taller','Subir al taller',1080,650]]},
 bosque:{name:'Bosque de los Susurros',img:'scenes/bosque.png',start:[430,730],polys:[
 [[80,990],[200,875],[325,785],[445,710],[535,650],[620,608],[700,582],[780,614],[780,659],[690,644],[598,669],[513,703],[399,773],[285,851],[170,943],[110,1010]],
 [[565,660],[700,640],[700,590],[655,597],[652,545],[594,483],[523,430],[460,375],[423,309],[386,245],[361,207],[329,215],[357,276],[385,340],[407,395],[474,448],[548,503],[602,552]],
 [[540,675],[650,675],[715,635],[700,585],[660,545],[610,515],[565,535],[595,580],[585,625]],
 [[750,615],[865,602],[982,623],[1085,663],[1095,711],[970,665],[853,641],[755,662]],
 [[1065,669],[1150,705],[1220,686],[1320,640],[1415,595],[1475,540],[1535,550],[1510,640],[1350,723],[1220,790],[1130,788],[1065,722]],
 [[1170,730],[1260,715],[1350,750],[1450,785],[1535,770],[1535,865],[1420,860],[1310,815],[1210,805]],
 [[1130,732],[1260,685],[1340,702],[1410,743],[1490,758],[1520,802],[1440,829],[1340,782],[1260,777],[1190,796],[1120,779]],
 [[1350,695],[1430,650],[1480,589],[1475,532],[1430,492],[1465,463],[1525,507],[1535,545],[1535,650],[1440,712]],
 [[1450,600],[1535,600],[1535,520],[1485,463],[1430,421],[1380,396],[1335,411],[1360,453],[1425,485],[1470,535]],
 [[329,240],[375,225],[333,155],[280,111],[220,93],[194,124],[250,157],[298,198]]
 ],spots:[['echo','Voz entre raíces',460,400],['supplies','Carro abandonado',600,550],['tracks','Huellas de la Vigilia',270,150],['ranger','Iria · guardabosques',665,622],['trail','Mirador del monasterio',1400,435],['embarcadero','Bajar al embarcadero',1480,805],['lindero','Lindero · Valdara ↓',430,730]]}
};
const dryForest=rooms.bosque;
function drawCrossing(sc){
 sc.crossing?.destroy();sc.crossing=null;
 if(!booksEdition)return;
 const high=state.book2.water==='high';
 rooms.bosque=window.CenizasRiver.terrain(dryForest,high);
 if(state.place==='bosque'&&high){
  if(window.LivingWorld)return window.LivingWorld.crossing(sc,rooms.bosque);
  const g=sc.crossing=sc.add.graphics().setDepth(1);
  g.fillStyle(0x245465,.94).fillRect(958,605,53,82);
  for(let i=0;i<10;i++)g.fillStyle(0x98d1c4,.72).fillRect(960+(i*17)%28,608+i*8,17,2);
  const line=rooms.bosque.polys.at(-1).map(([x,y])=>({x,y}));
  g.fillStyle(0x574736).fillPoints(line,true);
  for(let i=0;i<19;i++){
   const x=905+9*i,y=573+Math.max(0,954-x,x-1006)*1.28;
   g.fillStyle(i%2?0xb5a077:0x918768).fillRoundedRect(x-10,y-10,21,21,5);
   g.fillStyle(0xd6c59c).fillRect(x-8,y-9,13,2);
  }
 }
 if(state.place==='explanada'){
  const g=sc.crossing=sc.add.graphics().setDepth(1);
  for(const y of [392,449])g.fillStyle(0x594f3c).fillRect(504,y,64,9).fillStyle(0xd8be89).fillRect(506,y,60,4);
 }
}
if(sample){
 const shop=rooms.taller;
 shop.start=[945,949];
 shop.polys=[shop.poly,[[733,751],[811,704],[1008,948],[915,994]]];
 delete shop.poly;
 shop.spots=shop.spots.filter(p=>p[0]!=='crypt'&&p[0]!=='plaza');
 shop.spots.push(['plaza','Volver a la plaza',965,960]);
}
const waySigns={explanada:{at:[930,750],text:'La losa lleva a la tapia de las huertas. El sendero de vuelta baja al mirador.'},montana:{at:[505,845],text:'↙ Monasterio.\n↗ Sigue el sendero de piedra hasta la entrada en la montaña.'},antesala:{at:[920,810],text:'↓ Sendero de la montaña.\n↑ Puerta del Umbral.'},umbral:{at:[925,810],text:'↓ Antesala.\n↑ Piedra ancla y conductores.'},capilla:{at:[950,780],text:'↓ Patio del monasterio.\n↑ Capilla y campanas del sello.'},enfermeria:{at:[1120,710],text:'← Camas y zona de atención.\n↗ Plataforma de la campana.\n↘ Umbral abierto hacia el patio.'},monasterio:{at:[1000,690],text:'↖ Enfermería: arco del claustro izquierdo.\n↑ Sereth recibe a los viajeros en el patio.\n← Novicio: pregunta por Darien.\n↗ Archivo: puerta grande del fondo.\n→ Capilla: puerta iluminada con vitral y campana, al extremo derecho.\n↓ Regreso al mirador y al bosque.'},archivo:{at:[1220,780],text:'Archivo de la Vigilia.\nConserva el orden de los libros.\n→ Salida al patio.'},molino:{at:[320,835],text:'↙ Embarcadero y Tovin.\n↗ Molino y carga: sigue el sendero de la garganta. Hay ecos en el camino.'},embarcadero:{at:[1040,530],text:'↗ Bosque de los Susurros: sube por el camino.\n← Tovin y el embarcadero.\n↓ Descanso. Más abajo: sendero a la garganta del molino.'},lindero:{at:[780,590],text:'↙ Valdara: sigue el camino de regreso.\n↗ Claro de Iria: atraviesa el lindero. Los fragmentos de campana pueden atraer ecos.\n↖ Cofre: entra al claro por el desvío de la derecha y bordea las raíces.'},plaza:{at:[920,755],text:'↙ Taller de Ordan: puerta bajo el toldo azul, en la parte baja izquierda.\n↖ Bosque: sigue el sendero de piedra hacia el arco entre los árboles, arriba a la izquierda.\n← Puente de Valdara: acceso de regreso.'},taller:{at:[855,620],text:'← Ordan y zona de descanso.\n↙ Escalera a las criptas, junto al fondo del taller.\n→ Salida a la plaza.'},criptas:{at:[930,690],text:'← Puesto de la Vigilia.\n↖ Registro y compuerta.\n→ Escalera de regreso al taller.'},bosque:{at:[720,618],text:'↙ Abajo: regreso al Lindero de Valdara y, después, a la plaza.\n↖ Voz entre raíces y carro abandonado: sube por la senda de piedra.\n↗ Arriba a la derecha: camino al monasterio, pasando el puente y Bren. Acércate al mirador y elige «Continuar al monasterio».\n↖ Arriba a la izquierda: raíces, carro y huellas; esa senda no lleva al monasterio.\n↘ Abajo a la derecha, después del puente: embarcadero de la Vigilia.'}};
const residents={montana:[['ordanChapel',1,410,885]],antesala:[['ordanChapel',1,595,585]],umbral:[['ordanChapel',1,640,685],['serethFinal',0,1030,600]],capilla:[['serethChapel',0,760,365],['mara',0,770,260],['ordanChapel',1,590,480],['darienChapel','darien',630,610]],enfermeria:[['darien','darien',540,435],['nurse',0,440,435],['attendant','darien',720,350],['patientA','darien',525,335],['patientB','darien',825,295],['patientC','darien',985,305]],monasterio:[['sereth',0,880,390],['novice',2,550,500]],embarcadero:[['boatman',2,800,580]],plaza:[['maela',0,520,610],['depot',2,1100,650]],taller:[['ordan',1,620,540]],criptas:[['guard','elara',530,615]],bosque:[['ranger',3,665,622]]};
const villagers={courier:{name:'Nilo · mensajero',place:'plaza',route:[[620,790],[750,800]],color:0xb8d6ff,text:'Llevo cartas de una punta a otra de la plaza. Últimamente devuelven sobres diciendo que sus destinatarios nunca existieron.',after:'Maela me pidió que guarde una copia de cada carta. Esta vez no van a desaparecer todos los nombres.'},apprentice:{name:'Tessa · aprendiz',place:'taller',route:[[700,620],[825,590]],color:0xffd49c,text:'Ordan dice que una campana recuerda todos sus golpes. Yo creo que esta recuerda algo que quisiera olvidar.',after:'Por fin puedo trabajar sin escuchar esa voz en el conducto. Gracias por ayudar a Ordan.'},pilgrim:{name:'Bren · peregrino',place:'bosque',route:[[1190,755],[1240,742]],color:0xd8c3ed,text:'Iba al monasterio, pero escuché a mi madre llamarme desde el río. Murió hace diez años. Prefiero esperar aquí.',after:'Ya no oigo esa voz. Iria tenía razón: el camino es más seguro que cualquier atajo.'}};
const racialMyths={Humano:'La primera puerta se abrió porque una ciudad negoció el paso y escribió cada nombre.',Elfo:'La inundación no fue castigo: las raíces desviaron el agua para salvar la memoria de los árboles.',Enano:'La compuerta cedió por una grieta que nadie quiso admitir; el metal aún conserva la cuenta de los muertos.',Orco:'El río respetó a quien sostuvo la línea. El mito de la Vigilia borró esa fuerza para atribuirse el rescate.',Mediano:'Los pequeños cruzaron por debajo del arco con las listas a salvo; después los escribas los dejaron fuera.',Gnomo:'Una criatura diminuta encontró la llave en la piedra y oyó al Umbral pedir que no lo nombraran.',Semielfo:'Dos relatos pueden ser ciertos a la vez: alguien abrió la puerta y alguien decidió quién podía cruzarla.',Semiorco:'La ciudad llamó barbarie a la resistencia y convirtió una negociación en una orden de obediencia.'};
function rememberQuestion(answer,continuation){state.flags.questionAnswer=answer;state.flags.questionAnswers=Array.isArray(state.flags.questionAnswers)?state.flags.questionAnswers:[];if(!state.flags.questionAnswers.includes(answer))state.flags.questionAnswers.push(answer);note('Respuesta al Umbral: '+answer+'.');continuation?.();}
function recurrentQuestion(source,continuation){say(source,'¿Qué llevarás tú cuando cruces el Umbral?',[['Los nombres de quienes no están',()=>rememberQuestion('los nombres de quienes no están',continuation)],['La verdad aunque duela',()=>rememberQuestion('la verdad aunque duela',continuation)],['A quienes caminan conmigo',()=>rememberQuestion('a quienes caminan conmigo',continuation)]]);}
const castNames={serethFinal:'Sereth',darien:'Darien',nurse:'Liora · sanadora',attendant:'Tomás · enfermero',patientA:'Ada · cautiva',patientB:'Iven · cautivo',patientC:'Nerea · cautiva',ordanRescue:'Ordan',mara:'Mara…',ordanChapel:'Ordan',darienChapel:'Darien'};
const exitSpots=new Set(['montana','antesala','anteDoor','umbralDoor','chapelDoor','taller','bosque','bridge','plaza','crypt','trail','embarcadero','molino','monasterio','infirmaryDoor','archiveDoor','forestReturn','lindero']);
const cueDone={mountainVoice:'mountainEcho',originalRegister:'namesUnbound',finalAnchor:'umbralClosed',bell:'captivesFreed',chest:'chestOpened',millCargo:'millRecovered',cargo:'dockManifest',supplies:'supplies',tracks:'forestTracks',echo:'forest',register:'custodian',oath:'archiveOath',captives:'archiveCaptives',copies:'archiveCopies',maraRecord:'maraDeath',raceInscription:'racialMythRead'};
const cueAnchors={montana:{mountainVoice:[805,495]},antesala:{originalRegister:[450,405]},umbral:{finalAnchor:[770,160]},enfermeria:{bell:[1305,118]},archivo:{oath:[450,260],captives:[830,265],copies:[1150,355]},lindero:{chest:[800,295]},embarcadero:{cargo:[1230,465]},molino:{millCargo:[1210,235]}};
function bookSpot(){if(booksEdition)return window.CenizasPaths?.target(state)||window.CenizasRiver?.target?.(state);}
function spots(){const entries=rooms[state.place].spots.filter(p=>!(state.place==='enfermeria'&&state.flags.captivesFreed&&p[0]==='darien')&&!(state.place==='capilla'&&state.flags.chapelWon&&p[0]==='serethChapel')&&!(state.place==='monasterio'&&state.flags.captivesFreed&&p[0]==='sereth')).map(p=>p.slice());const task=bookSpot();if(task)entries.push(task);const sign=waySigns[state.place];for(const p of entries){if(p[0]==='infirmaryDoor'&&state.flags.archiveCompared)p[1]='Enfermería · Darien';}entries.push(['signpost','↔ Señal del camino',...sign.at]);for(const n of scene?.npcs||[]){const found=entries.find(p=>p[0]===n.npcId);if(found){found[2]=n.x;found[3]=n.y;}else entries.push([n.npcId,villagers[n.npcId]?.name||castNames[n.npcId]||n.npcId,n.x,n.y]);}if(state.flags.elara&&scene?.ally)entries.push(['elara','Hablar con Elara',scene.ally.x,scene.ally.y]);return entries;}
const exteriorSpots=spots;
spots=function(){
 const entries=exteriorSpots();
 if(state.place!=='explanada'||!scene?.hero)return entries;
 const upper=scene.hero.y<425;
 entries.push(['jump','Saltar el canal',536,upper?395:451]);
 return entries.filter(([id])=>upper?!['bosque','subirLosa'].includes(id):!['bajarLosa','b06'].includes(id));
};
const baseSpots=spots;spots=function(){const entries=baseSpots();const key=state.place+':'+(character?.race||'Humano');const locations={plaza:['racialSecret','Hendidura tras la fuente',650,560],bosque:['racialSecret','Secreto entre las raíces',570,520],monasterio:['racialSecret','Piedra de los ocho relatos',600,420]};const at=locations[state.place];if(at&&!state.flags.racialSecrets?.includes(key))entries.push(at);const classSpots={Guerrero:{plaza:['classVerbEmbate','Pared agrietada · Embate',720,650],taller:['classVerbEmbate','Atajo de servicio · Embate',780,650]},Pícaro:{bosque:['classVerbRegistro','Marcas ocultas · Registro',520,540],lindero:['classVerbRegistro','Trampa cubierta · Registro',640,500]},Mago:{archivo:['classVerbDiscernir','Glifo sellado · Discernir',680,430],monasterio:['classVerbDiscernir','Piedra arcana · Discernir',760,450]}};const classAt=classSpots[character?.class]?.[state.place];if(classAt&&!state.flags[classAt[0]])entries.push(classAt);if(state.flags.extraChest&&state.place==='lindero'&&!state.flags.extraChestOpened)entries.push(['extraChest','Cofre oculto',720,460]);return entries;};
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modal=()=>!!document.querySelector('dialog[open]');
function save(){if(battle)state.combat=battle.s;try{localStorage.setItem(KEY,JSON.stringify(state));$('saved').textContent='Guardado en este dispositivo';}catch{$('saved').textContent='No se pudo guardar';}}
function note(t){state.log.push(t);state.log=state.log.slice(-100);save();}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3600);}
function publishFoot(point){const stage=$('scene');stage.dataset.footX=point.x;stage.dataset.footY=point.y;}
function stop(){stick.reset();held.clear();scene?.hero?.anims.stop();scene?.ally?.anims?.stop();for(const n of scene?.npcs||[])n.anims?.stop();}
function open(id){stop();if(!$(id).open)$(id).showModal();}
function close(id){$(id).close();stop();autoAt=performance.now()+2800;}
function say(who,text,options=[['Continuar',()=>{}]]){stop();$('voice').textContent=rooms[state.place].name.toUpperCase();$('speaker').textContent=who;$('speech').textContent=text;$('choices').replaceChildren(...options.map(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{close('story');fn();};return b;}));if(!$('story').open)open('story');}
function paper(title,html){$('paper').classList.remove('map-paper');$('paper-title').textContent=title;$('paper-content').innerHTML=html;open('paper');}
function roll(sides=20){const a=new Uint32Array(1),limit=Math.floor(4294967296/sides)*sides;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%sides+1;}
function skill(index,ability){const base=character.base||R.defaults.base,race=CD.raceData[character.race]||CD.raceData.Humano,modifiers=race.mods||[0,0,0,0,0,0],name=skillNames[index];let total=(Number(character.ranks?.[index])||0)+Math.floor((base[ability]+(modifiers[ability]||0)-10)/2);return total+(race.skillBonuses?.[name]||((race.skill||'').split('|').includes(name)?2:0));}
async function skillCheck(name,index,ability,dc,extra=0){const key=name+':'+index+':'+dc;state.rollResults=state.rollResults||{};const bonus=(index<0?Math.floor(((character.base||R.defaults.base)[ability]+(CD.raceData[character.race]?.mods?.[ability]||0)-10)/2):skill(index,ability))+extra,previous=state.rollResults[key];stop();const result=await Dice.show({title:name,detail:`d20 ${bonus>=0?'+':''}${bonus} contra CD ${dc}. Puedes retirarte antes de tirar.`,optional:!previous,auto:!!previous,previewDice:previous?.dice,resolve:()=>{if(previous)return previous;const die=roll(),ok=die+bonus>=dc,text=`${name}: ${die} ${bonus>=0?'+':''}${bonus} = ${die+bonus} · CD ${dc} · ${ok?'Éxito':'Fallo'}`;const q={dice:[{sides:20,value:die}],summary:text,ok,text};state.rollResults[key]=q;note(text);return q;}});return result;}
function skillRoute(label,name,index,ability,dc,done){return [label,async()=>{const q=await skillCheck(name,index,ability,dc);if(!q)return;done(q);save();hud();}];}
async function opposedCheck(stealth=false){state.rollResults=state.rollResults||{};const previous=state.rollResults.depot,bonus=stealth?skill(12,1):skill(9,5);stop();return Dice.show({title:stealth?'Esconderse tras la carga':'Engañar al encargado',detail:`Tu d20 ${bonus>=0?'+':''}${bonus} contra su d20 +2. Puedes retirarte sin intentarlo.`,optional:!previous,auto:!!previous,previewDice:previous?.dice,resolve:()=>{if(previous)return previous;let a=roll(),b=roll();const dice=[{sides:20,value:a,label:'Tu d20'},{sides:20,value:b,label:'Encargado'}];let success=a+bonus>b+2||(a+bonus===b+2&&bonus>2);let summary=`Tu tirada: ${a} ${bonus>=0?'+':''}${bonus} = ${a+bonus}\nEncargado: ${b} +2 = ${b+2}`;if(a+bonus===b+2&&bonus===2){do{a=roll();b=roll();dice.push({sides:20,value:a,label:'Tu desempate'},{sides:20,value:b,label:'Su desempate'});}while(a===b);success=a>b;summary+='\nDesempate: '+a+' contra '+b;}summary+='\n'+(success?'Éxito':'Fallo');const q={dice,summary,success};state.rollResults.depot=q;note(summary);return q;}});}
function showCombatRolls(title='Tirada de combate'){if(!battle?.rolls.length)return;const dice=battle.rolls.splice(0),summary=battle.events.splice(0).join('\n');stop();Dice.show({title,detail:'La acción ya está resuelta. Lanza los dados para revelar sus resultados.',previewDice:dice,combat:true,resolve:()=>({dice,summary})});}
function c02Pending(){const f=state.flags;return !!(f.custodian&&f.c02Pending&&!f.c02Seen&&!f.forest&&!f.dockVisited&&!f.monasteryEntered);}
function needsValdaraCopy(){
 // Old saves may have watched C02 before visiting Maela. Do not replay it.
 const f=state.flags;
 return booksEdition&&!f.valdaraCopyDeposited&&(f.c02Seen||(reviewBooks&&f.elara&&c02Pending()));
}
function forestRouteUnlocked(){return !!state.flags.elara&&!c02Pending()&&!needsValdaraCopy();}
function riverTarget(){
 const task=bookSpot();if(task)return task;
 // Leaving the cart dialogue after choosing the base route has no errand.
 // Recover the outstanding choice without gating older saves already at C03.
 if(reviewBooks&&state.place==='bosque'&&state.flags.supplies&&!state.book2.c03&&!state.book2.j04Closure&&!state.book2.ending&&!state.book2.errand){
  if(!state.book2.route)return ['supplies','Decidir si hacemos una parada junto al carro'];
  if(!state.book2.water)return ['supplies','Elegir el paso junto al carro'];
 }
 if(!booksEdition||!state.book2?.errand)return;
 if(state.place==='bosque'){
  if(!state.book2.water)return ['supplies','Elegir el paso junto al carro'];
  return state.book2.errand==='dock'?['embarcadero','Bajar al embarcadero por el sur']:['ranger','Llevar las medicinas a Iria'];
 }
 if(state.place==='embarcadero')return state.book2.errand==='dock'?['cargo','Investigar los golpes junto al cargamento']:['bosque','Volver al claro de Iria'];
}
function objective(){if(sample&&state.place==='taller')return state.flags.workshop?'Muestra completa · Taller seguro':'Sube las escaleras y habla con Ordan';if(sample&&state.place==='plaza'&&state.flags.branchDone)return 'Taller ↙ · al sur de Maela';if(riverTarget())return riverTarget()[1];if(booksEdition&&state.place==='bosque'&&!state.flags.supplies)return state.book2.brooch||state.flags.forest?'Examinar el carro junto al fresno':'Comprobar la voz entre raíces';if(state.place==='plaza'&&needsValdaraCopy())return 'Dejar a Maela una copia del registro';if(reviewBooks&&state.place==='plaza'&&state.flags.elara&&c02Pending())return 'Hablar con Maela para cerrar la reunión';if(booksEdition&&state.place==='explanada')return state.book2?.ending?'Libro II · completado':'Comprobar la marca junto a las huertas';if(state.flags.campaignComplete)return 'Los nombres vuelven a Valdara';if(state.flags.umbralClosed)return 'Regresar con los rescatados';if(state.flags.namesUnbound)return state.place==='umbral'?'Detener al Coro':'Cruzar la puerta del Umbral';if(state.flags.mountainEcho)return 'Examinar el registro de la antesala';if(state.flags.mountainStarted)return 'Seguir el rastro de Sereth por la montaña';if(!['archivo','monasterio','enfermeria','capilla'].includes(state.place)&&state.flags.millAccepted&&!state.flags.millReward)return state.flags.millRecovered?'Entregar la carga a Tovin':'Recuperar la carga del molino';if(state.flags.chapelWon)return 'La ruta de la montaña · hablar con Ordan';if(state.flags.captivesFreed)return 'Buscar a Sereth en la capilla';if(state.flags.captivesFreed)return 'Cautivos a salvo · hablar con Darien';if(state.flags.infirmaryEcho)return 'Romper el vínculo de los cautivos';if(state.flags.darienMet)return 'Aislar el eco de la campana';if(state.flags.archiveCompared)return state.place==='archivo'?'Salir al patio → enfermería del claustro izquierdo':'Encontrar a Darien en la enfermería';if(state.flags.archiveOpen)return 'Averiguar qué oculta la Vigilia';if(state.flags.monasteryEntered)return 'Hablar con Sereth y preguntar por Darien';if(state.flags.forest)return 'Continuar al monasterio desde el mirador';if(state.flags.elara&&c02Pending())return 'Cerrar la reunión en Valdara antes de partir';if(state.flags.elara)return 'Cruzar el bosque con Elara';if(state.flags.custodian)return 'Volver a la plaza y hablar con Elara';if(state.flags.workshop)return 'Investigar el registro bajo el río';if(state.flags.branchDone)return 'Buscar respuestas con Ordan';if(state.branch)return state.branch==='maela'?'Proteger a los testigos con Maela':'Investigar el depósito';return 'Hablar con Maela sobre los desaparecidos';}
function score(){window.CenizasMusic?.set(state.place==='explanada'?'bosque':state.flags.campaignComplete&&state.place==='plaza'?'epilogue':state.place,battle?.s.kind||false);}function hud(){score();$('name').textContent=heroProfile.name;$('character').setAttribute('aria-label','Abrir personaje: '+heroProfile.name);$('level').textContent=state.level;$('hp').textContent=`${battle?battle.hero.hp:state.hp} / ${heroProfile.max} PG · ${heroProfile.class}`;$('place').textContent=rooms[state.place].name;$('chapter-label').textContent=['montana','antesala','umbral'].includes(state.place)?'CAPÍTULO III':['bosque','lindero','embarcadero','molino','explanada','monasterio','archivo','enfermeria','capilla'].includes(state.place)?'CAPÍTULO II':'CAPÍTULO I';$('quest').textContent=objective()+' ›';}
function dressHero(){const wearing=window.CenizasEquipment.wearing(state);document.body.classList.toggle('wearing-vigilia',wearing);if(scene?.hero)scene.applyHeroSprite?.(character);}
function equipCape(){if(!window.CenizasEquipment.toggle(state))return;heroProfile=window.CenizasEquipment.profile(R,character,state);dressHero();save();hud();close('paper');inventory();}
const shops={
 tovin:{name:'Tovin · suministros del muelle',items:[{id:'potion',name:'Poción de raíz',price:8,detail:'Añade 1 poción.'},{id:'salt',name:'Tiza de sal',price:12,detail:'Útil para marcar rutas y focos de eco.',once:true},{id:'memory-vial',name:'Vial de memoria',price:16,detail:'Un frasco para conservar residuos fríos.',once:true}]},
 ordan:{name:'Ordan · taller del silencio',items:[{id:'potion',name:'Poción de raíz',price:7,detail:'Añade 1 poción.'},{id:'camp-kit',name:'Kit de campamento',price:18,detail:'Recupera 4 PG fuera de combate.'}]},
 maela:{name:'Maela · puesto de la plaza',items:[{id:'potion',name:'Poción de raíz',price:9,detail:'Añade 1 poción.'},{id:'salt',name:'Tiza de sal',price:11,detail:'Útil para marcar rutas y focos de eco.',once:true}]}
};
function shopItemName(id){return id==='salt'?'Tiza de sal':id==='memory-vial'?'Vial de memoria':'Kit de campamento';}
function hasShopItem(id){return state.items.includes(shopItemName(id));}
function potionLimit(product){return product.id==='potion'&&state.potions>=9;}
function showShop(owner){const shop=shops[owner];if(!shop)return;paper(shop.name,`<p>Brasas disponibles: <b>${state.gold}</b></p><p class="muted">Los comerciantes aceptan Brasas de Vigilia.</p><div id="shop-items" class="shop-items"></div>`);const box=$('shop-items');for(const product of shop.items){const bought=product.once&&hasShopItem(product.id),b=document.createElement('button');b.type='button';b.disabled=bought||potionLimit(product)||state.gold<product.price;b.innerHTML=`<b>${product.name}</b><small>${product.price} ${CURRENCY} · ${product.detail}${bought?' · agotado':potionLimit(product)?' · mochila llena':''}</small>`;b.onclick=()=>buyFromShop(owner,product);box.append(b);}}
function buyFromShop(owner,product){if(potionLimit(product)||state.gold<product.price||(product.once&&hasShopItem(product.id)))return;state.gold-=product.price;if(product.id==='potion')state.potions=Math.min(9,state.potions+1);else if(product.id==='camp-kit'){state.hp=Math.min(heroProfile.max,state.hp+4);item('Kit de campamento');}else item(shopItemName(product.id));state.log.push(`Compra: ${product.name} por ${product.price} ${CURRENCY}.`);state.log=state.log.slice(-100);save();hud();showShop(owner);}
function millQuest(){
 if(state.flags.millRecovered&&!state.flags.millReward){say('Tovin · la carga recuperada','Has vuelto. Esa capa resistirá la humedad de la garganta. Es tuya, junto con 20 Brasas y una poción.',[['Entregar y recibir recompensa',()=>{if(!window.CenizasEquipment.claim(state))return;note('La carga de la garganta: entregada. Recibiste Capa de la Vigilia, 20 Brasas y una poción.');hud();say('Capa de la Vigilia','Abre la mochila para equiparla: +1 CA de desvío y un nuevo aspecto.',[['Abrir mochila',inventory],['Continuar',()=>{}]]);}],['Entregar después',()=>{}]]);return;}
 const choices=[];if(!state.flags.millReward)choices.push([state.flags.millAccepted?'Recordar el recorrido':'Aceptar el encargo',()=>{state.flags.millAccepted=true;note('Tovin te envía a la garganta del molino para recuperar la carga.');hud();say('La carga de la garganta','Desde aquí, sigue el camino hacia abajo. Atraviesa la garganta, resuelve sus dos encuentros y recupera la carga junto al molino. Después vuelve a Tovin.');}]);choices.push(['Hablar del registro anterior',()=>interact('boatmanLegacy')],['Comprar en el muelle',()=>showShop('tovin')],['Seguir explorando',()=>{}]);
 say('Tovin · la garganta del molino',state.flags.millReward?'La carga está a salvo. Gracias por recorrer la garganta.':state.flags.millAccepted?'La carga está junto al molino, al otro extremo de la garganta. Descansa y prepara tus pociones antes de partir.':'Falta la carga principal. Quedó junto al molino, más abajo del río. Los fragmentos de campana atraen ecos al desfiladero. Ve preparado y vuelve con los suministros: te daré una capa protectora, 20 Brasas y una poción.',choices);
}
function recoverMill(){
 const target=rooms.molino.spots.find(x=>x[0]==='millCargo');if(state.place!=='molino'||Math.hypot(scene.hero.x-target[2],scene.hero.y-target[3])>130||!Nav.clear(rooms.molino,scene.hero,{x:target[2],y:target[3]}))return;
 if(!state.flags.millAccepted){say('Carga de Tovin','El sello pertenece al barquero del embarcadero. Habla con él antes de llevarte la carga.');return;}
 if(state.flags.millRecovered){say('Carga recuperada','Llevas los suministros. Regresa a Tovin por el mismo camino.');return;}
 if(!state.flags.millEcho1||!state.flags.millEcho2){say('El camino sigue amenazado','No puedes transportar la carga mientras los dos ecos de la garganta sigan activos.');return;}
 say('Los suministros del molino','Recupera las herramientas y las provisiones para llevarlas de regreso al embarcadero.',[['Recoger la carga',()=>{if(!window.CenizasEquipment.collect(state))return;note('Recuperaste la carga del molino. Regresa a Tovin para recibir la recompensa.');hud();}],['Volver después',()=>{}]]);
}
function refreshCharacter(){try{const c=JSON.parse(localStorage.getItem('cenizas-character-v1'));if(c&&Array.isArray(c.base))character=c;}catch{/* optional storage/API unavailable; safe fallback */}const old=heroProfile;heroProfile=window.CenizasEquipment.profile(R,character,state);state.hp=Math.max(1,Math.min(heroProfile.max,state.hp+(heroProfile.max-old.max)));state.spells=Math.min(heroProfile.spells,state.spells);hud();save();}
function item(name){if(!Array.isArray(state.items))state.items=[];if(!state.items.includes(name))state.items.push(name);}
const umbralNames=['Mara','Liora','Ada','Tomás','Bren','Nilo','Sira','Oren'];
async function umbralSilence(){if(state.flags.bellUmbral||state.flags.umbralSilenceSeen||state.place!=='umbral')return;state.flags.bellUmbral=true;state.flags.umbralSilenceSeen=true;state.flags.umbralWallNames=umbralNames.filter((_,index)=>index%2===0);state.flags.lastName=state.flags.umbralWallNames.at(-1)||'Mara';note('Al entrar en el Umbral, todas las campanas callan a la vez. La pared conserva nombres incompletos.');await runStage([{text:'El Umbral se queda sin aire. Las campanas dejan de responder.',focus:[770,320]}]);}
function travel(place){if(battle||encounterBusy)return;
 if(sample){
  if(!['plaza','taller'].includes(place))return toast('Fin de la muestra · Explora el taller o vuelve a la plaza.');
  if(place===state.place)return;
  const door=rooms[state.place].spots.find(p=>p[0]===place);
  if(!door||!inReach({x:door[2],y:door[3]}))return toast(place==='taller'?'Rodea la fuente por el sur. El taller está al suroeste.':'Baja la escalera del taller.');
 }
 const from=state.place;if(place==='montana'&&!state.flags.mountainStarted)return;if(place==='antesala'&&!state.flags.mountainEcho)return;if(place==='umbral'&&!state.flags.namesUnbound)return;if(place==='bosque'&&from==='plaza')place='lindero';if(place==='plaza'&&from==='bosque')place='lindero';if(place==='plaza'&&state.flags.custodian&&!state.flags.elara){state.place='plaza';state.position=null;scene.enter();reunion();return;}if(place==='taller'&&!state.flags.branchDone){toast('Primero resuelve la situación de los testigos.');return;}if(place==='criptas'&&!state.flags.workshop){toast('Habla con Ordan y resuelve el eco del taller.');return;}if(['bosque','lindero','embarcadero','molino'].includes(place)&&!forestRouteUnlocked()){if(state.place==='plaza'&&state.flags.elara&&c02Pending())offerC02();else toast(needsValdaraCopy()?'Deja a Maela una copia del registro antes de partir.':'Elara te espera en la plaza.');return;}if(place==='capilla'&&!state.flags.captivesFreed)return;if(place==='enfermeria'&&!state.flags.archiveCompared){toast('El novicio aún no se atreve a abrir este paso.');return;}state.place=place;if(place==='embarcadero')state.flags.dockVisited=true;state.position=sample&&from==='taller'?{x:438,y:876}:from==='umbral'&&place==='antesala'?{x:770,y:390}:from==='antesala'&&place==='montana'?{x:1320,y:220}:from==='montana'&&place==='monasterio'?{x:800,y:900}:from==='capilla'&&place==='monasterio'?{x:1350,y:525}:from==='enfermeria'&&place==='monasterio'?{x:740,y:395}:from==='bosque'&&place==='monasterio'?{...MONASTERY_ENTRY}:['monasterio','explanada'].includes(from)&&place==='bosque'?{...FOREST_LOOKOUT}:from==='archivo'&&place==='monasterio'?{x:1140,y:385}:from==='molino'&&place==='embarcadero'?{x:1240,y:710}:from==='embarcadero'&&place==='bosque'?{x:1390,y:790}:from==='bosque'&&place==='lindero'?{x:1240,y:290}:from==='lindero'&&place==='plaza'?{x:465,y:385}:null;scene.enter();if(place==='umbral')umbralSilence().catch(error=>{console.error('umbralSilence',error);});toast(rooms[place].name);save();}
function cityPaths(){return window.CenizasPaths({state,say,item,note,hud,skillCheck,opposedCheck,travel});}
function riverStory(){
 return window.CenizasRiver({state,reviewBooks,say,note,item,hud,skillCheck,refresh:()=>{scene.enter();hud();},
  fight:()=>startBattle('whisper',{id:'fresno',flag:'forest',enemyName:'Eco del murmullo',x:600,y:550})});
}
async function interact(id){if(!ready||battle||encounterBusy||modal())return;
 if(booksEdition)Sfx?.play(['axle','mount','courtyardGate'].includes(id)?'mechanism':['post','freeDriver'].includes(id)?'water':'page');
const task=bookSpot();
if(task&&id===task[0]){
 if(Math.hypot(scene.hero.x-task[2],scene.hero.y-task[3])>65||!Nav.clear(rooms[state.place],scene.hero,{x:task[2],y:task[3]}))return;
 return state.place==='plaza'?cityPaths().visit(id):riverStory().visit(id);
}
if(state.place==='explanada'&&id==='jump'){crossExteriorLedge(scene.hero.y>=425,true);return;}
if(state.place==='explanada'&&id==='subirLosa'){crossExteriorLedge(true);return;}
if(state.place==='explanada'&&id==='bajarLosa'){crossExteriorLedge(false);return;}
if(state.place==='explanada'&&id==='b06'){bookTwoEnding();return;}
if(id==='racialSecret'){const key=state.place+':'+(character?.race||'Humano'),data=CS?.racialSecret?.(character?.race||'Humano',state.place)||{verb:'Recordar',promise:'Conservas una marca del lugar.',dialogue:'El Umbral reconoce tu voz.'};state.flags.racialSecrets=Array.isArray(state.flags.racialSecrets)?state.flags.racialSecrets:[];if(state.flags.racialSecrets.includes(key)){say('Secreto racial','Ya dejaste una marca aquí. El camino recuerda que pasaste.');return;}state.flags.racialSecrets.push(key);state.flags.racialSecretsCount=state.flags.racialSecrets.length;item(`Recuerdo de ${character.race} · ${state.place}`);state.gold+=3;note(`${character.race}: ${data.verb} en ${state.place}. +3 ${CURRENCY}.`);save();hud();say(`${data.verb} · secreto reconocido`,`${data.dialogue} ${data.promise} Encuentras 3 ${CURRENCY} y un recuerdo que queda registrado en el diario.`,[['Guardar el recuerdo',()=>{}]]);return;}
if(id==='classVerbEmbate'){if(booksEdition&&!state.flags.workshop)return say('Ordan','Antes de abrir el paso hay que apagar el eco de la válvula.');if(character?.class!=='Guerrero'){say('Pared agrietada','Solo un Guerrero puede abrir este atajo con un Embate.');return;}state.flags.classVerbEmbate=true;state.flags.workshop=true;item('Atajo de servicio');note('Embate: abriste el atajo hacia las criptas sin depender de Ordan.');save();hud();say('Embate · atajo abierto','La pared cede con un golpe preciso. El paso de servicio conduce a las criptas.',[['Entrar en las criptas',()=>travel('criptas')],['Volver a la ruta',()=>{}]]);return;}
if(id==='classVerbRegistro'){if(character?.class!=='Pícaro'){say('Marcas ocultas','Solo un Pícaro puede leer el patrón de esta trampa.');return;}state.flags.classVerbRegistro=true;state.flags.hiddenTraps=true;state.flags.extraChest=true;note('Registro: encontraste las trampas ocultas y un cofre fuera de ruta.');save();hud();say('Registro · ruta revelada','Sigues las marcas sin activar el mecanismo. El mapa muestra un cofre oculto junto a las raíces.',[['Buscar el cofre',()=>{}],['Continuar',()=>{}]]);return;}
if(id==='classVerbDiscernir'){if(character?.class!=='Mago'){say('Glifo sellado','Solo un Mago puede discernir la escritura arcana.');return;}state.flags.classVerbDiscernir=true;state.flags.racialMythRead=true;state.flags.racialMythVersion=(racialMyths[character?.race]||racialMyths.Humano)+' El glifo confirma que la Vigilia alteró el relato original.';item('Glifo descifrado');note('Discernir: leíste el mito completo y descubriste la alteración del registro.');save();hud();say('Discernir · mito completo',state.flags.racialMythVersion,[['Guardar la traducción',()=>{}]]);return;}
if(id==='extraChest'){if(!state.flags.extraChest){return;}if(state.flags.extraChestOpened){say('Cofre oculto','Ya recogiste lo que había dentro.');return;}state.flags.extraChestOpened=true;state.gold+=12;item('Piedra de ruta oculta');note('Cofre de la ruta del Pícaro: 12 Brasas y una piedra de ruta.');save();hud();say('Cofre oculto','La ruta alternativa recompensa la atención: encuentras 12 Brasas y una piedra de ruta.',[['Guardar el botín',()=>{}]]);return;}
if(id==='raceInscription'){const race=character?.race||'Humano';state.flags.racialMythRead=true;state.flags.racialMythVersion=racialMyths[race]||racialMyths.Humano;item(`Versión ${race} del mito`);note(`Inscripción ${race}: ${state.flags.racialMythVersion}`);save();hud();say(`Inscripción · ${race}`,state.flags.racialMythVersion,[['Anotar la contradicción',()=>{}]]);return;}
if(id==='maraRecord'){if(!state.flags.archiveOpen){say('Registro cerrado','El índice no permite consultar esta caja antes de abrir el archivo.');return;}const d=Investigation.documents.maraDeath,alreadyRead=!!state.flags.maraDeath;if(alreadyRead){say(d.title,d.text,[['Volver a las estanterías',()=>{}]]);return;}if(!Investigation.read(state,'maraDeath')){say(d.title,d.text,[['Volver a las estanterías',()=>{}]]);return;}state.flags.maraDeath=true;item(d.title);note(d.title+': '+d.text);save();hud();say(d.title,d.text,[['Guardar la prueba',()=>{}],['Pensar con Elara',archiveDiscussion]]);return;}
if(['montana','antesala'].includes(id)){travel(id);return;}
if(id==='anteDoor'){if(!state.flags.mountainEcho)mountainVoice();else travel('antesala');return;}
if(id==='umbralDoor'){if(!state.flags.namesUnbound)say('Ordan','El registro original está en el atril de la izquierda. Necesitamos entenderlo antes de tocar esa puerta.');else travel('umbral');return;}
if(id==='mountainVoice'){mountainVoice();return;}
if(id==='originalRegister'){originalRegister();return;}
if(id==='serethFinal'||id==='finalAnchor'){finalConfrontation();return;}
if(id==='maela'&&state.flags.campaignComplete){epilogue();return;}
if(id==='ordanChapel'&&['montana','antesala','umbral'].includes(state.place)){if(state.flags.umbralClosed)journeyEnding();else if(state.place==='montana')say('Ordan',state.flags.mountainEcho?'La entrada está al final del sendero, arriba a la derecha.':'Ese fragmento de campana está repitiendo nuestras voces. Podemos aislarlo como hicimos en el bosque.');else if(state.place==='antesala')originalRegister();else finalConfrontation();return;}
if(id==='chapelDoor'){if(Math.hypot(scene.hero.x-1420,scene.hero.y-510)>80){toast('Acércate al umbral de la puerta iluminada.');return;}if(!state.flags.captivesFreed){say('La capilla','Una voz canta al otro lado. Darien y los cautivos siguen necesitando ayuda.');return;}travel('capilla');return;}
if(id==='serethChapel'){chapelTalk();return;}
if(id==='ordanChapel'&&state.flags.chapelWon){chapelAfter();return;}
 if(id==='chapelAfter'){chapelAfter();return;}
 if(castNames[id]&&id!=='darien'){if(id==='nurse'){state.flags.lioraMet=true;save();}say(castNames[id],id==='nurse'?'La campana los debilita. Estoy cuidando de quienes todavía no pueden sostenerse.':id==='attendant'?'Llevo agua y vendas. Cuando Darien dé la señal, acompañaremos a los enfermos al patio.':id.startsWith('patient')?(state.flags.captivesFreed?'Por fin puedo respirar sin escuchar mi nombre en esas tuberías.':'Cada golpe de la campana me quita las fuerzas. Darien nos mantiene despiertos.'):id==='ordanRescue'?'El conducto está junto a la campana. Yo me ocuparé de liberar su abrazadera.':id==='ordanChapel'?'Esos dos soportes alimentan al guardián. Después de apagarlos podremos accionar la palanca central.':'Aquí estoy. No es la voz de una tubería.');return;}
 if(id==='boatman'){state.flags.tovinMet=true;save();millQuest();return;}
if(id==='boatmanLegacy'){
 if(state.flags.dockManifest&&!state.flags.dockReward){state.flags.dockReward=true;state.potions++;note('Tovin reconoció el cargamento del monasterio y entregó una poción.');hud();say('Tovin','Sí, es mi registro. La Vigilia pagó por alimentos y ropa para más personas de las que viven en el monasterio. Guarda la copia: puede servirte como prueba. Esta poción es por ayudarme.',[['Comprar suministros',()=>showShop('tovin')],['Volver al camino',()=>{}]]);return;}
 if(state.flags.dockReward){say('Tovin','El sendero de arriba vuelve al puente. Desde allí puedes subir al monasterio o regresar a Valdara. Mi banco está disponible si necesitas descansar.',[['Comprar suministros',()=>showShop('tovin')],['Volver al camino',()=>{}]]);return;}
 state.flags.dockTask=true;save();say('Tovin, barquero','La corriente rompió una amarra y dejó un cajón de mi cargamento junto al almacén. Necesito recuperar el registro que lleva dentro. No hace falta meterse al agua.',[['Buscar el registro',()=>{}],skillRoute('Recordar el cierre · Abrir cerraduras','Abrir cerraduras',0,1,13,q=>{state.flags.lockBypassed=q.ok;note(q.ok?'Reconociste el nudo del cierre y podrás abrir el cajón sin forzarlo.':'El cierre está oxidado; tendrás que desatarlo con paciencia.');}),['Preguntar por el monasterio',()=>say('Tovin','Sus carros bajan por ese sendero. Últimamente piden raciones extra y ordenan no anotar los nombres de quienes las reciben.')],['Volver al camino',()=>{}]]);return;
}
if(id==='millCargo'){recoverMill();return;}
if(id==='cargo'){
 if(state.place!=='embarcadero'||Math.hypot(scene.hero.x-1230,scene.hero.y-505)>130||!Nav.clear(rooms.embarcadero,scene.hero,{x:1230,y:505})){toast('Acércate al cargamento por el camino.');return;}
 if(booksEdition&&state.book2.errand==='dock')return riverStory().dock();
 if(state.flags.dockManifest){say('Cargamento revisado','Ya conservas una copia del registro. Habla con Tovin en el muelle.');return;}
 const recoverCargo=()=>{state.flags.dockManifest=true;item('Copia del cargamento de la Vigilia');note('Recuperaste el registro del embarcadero. Tovin puede identificar las entregas.');toast('Registro recuperado · habla con Tovin.');};
 say('El cajón varado','Un cordel sujeta la tapa. Dentro hay un registro de entregas con el sello de la Vigilia.',[['Desatar y recuperar el registro',recoverCargo],skillRoute('Abrir el cierre · Abrir cerraduras','Abrir cerraduras',0,1,13,q=>{if(q.ok)recoverCargo();else say('El cajón varado','El cierre resiste. Puedes desatar el cordel con más calma.',[['Desatar el cordel',recoverCargo],['Dejarlo',()=>{}]]);}),['Dejarlo',()=>{}]]);return;
}
if(id==='riverRest'){rest();return;}
if(id==='chest'){await openChest();return;}
if(id==='signpost'){say('Señal del camino',waySigns[state.place].text,[['Seguir caminando',()=>{}],['Ver mapa regional',map]]);return;}
if(villagers[id]){const v=villagers[id],changed=state.flags[v.place==='bosque'?'forest':v.place==='taller'?'workshop':'branchDone'];const n=scene.npcs.find(n=>n.npcId===id);if(n){n.walkDirection=scene.hero.x<n.x?1:2;NPCs.step(n,0,0);}say(v.name,changed?v.after:v.text,[['Conversar un poco más',()=>say(v.name,v.place==='plaza'?'Si necesitas orientación, busca a Maela junto a la fuente. Yo tengo que seguir con las entregas.':v.place==='taller'?'Mi maestro deja descansar a los viajeros aquí. No desperdicies una poción si puedes recuperarte en el taller.':'Cruza el puente de piedra. El río parece tranquilo desde arriba, pero no perdona un mal paso.')],['Hasta luego',()=>{}]]);return;}
 if(booksEdition&&id==='ranger'&&state.place==='bosque'&&state.book2.errand==='medicine')return riverStory().medicine();
 if(id==='ranger'){state.flags.iriaMet=true;save();const join=state.flags.iriaJoined?['Recordar la ruta compartida',()=>say('Iria','El mapa sigue marcando la misma bifurcación: el monasterio arriba, el río abajo. Si escuchan una voz, esperen a que responda algo nuevo.')]:['Pedir a Iria que guíe el cruce',()=>{state.flags.iriaJoined=true;item('Mapa de Iria');note('Iria aceptó acompañarte hasta el monasterio.');hud();say('Iria','No prometo que el camino sea fácil. Prometo que nadie del grupo seguirá una voz a solas.',[['Continuar al mirador',mirador],['Hablar con Elara',()=>{}]]);}];say('Iria, guardabosques',state.flags.forest?'El bosque vuelve a sonar como debe. Vi una comitiva con faroles azules marchar hacia el monasterio. Crucen el puente y sigan el sendero de la derecha.':'No sigan una voz fuera del camino. El río ha socavado las orillas y las raíces ocultan barrancos. Hace un momento escuché a alguien llamar desde la curva del sendero.',[['Preguntar por los desaparecidos',()=>say('Iria','La Orden pasó con varias personas. Una llevaba una campanilla envuelta en tela; la hacía sonar cada vez que cruzaban el agua. No parecían viajeros libres.',[['Anotar el testimonio',()=>{if(!state.flags.iriaHeard){state.flags.iriaHeard=true;note('Iria vio a la Orden llevar personas hacia el monasterio; una transportaba una campanilla envuelta.');}toast('Testimonio de Iria añadido al diario.');}],['Volver al sendero',()=>{}]])],join,skillRoute('Comparar relatos · Reunir información','Reunir información',19,5,12,q=>{state.flags.iriaHeard=q.ok;if(q.ok)note('Iria confirma que las entregas y las huellas pertenecen a la misma comitiva.');}),['Seguir explorando',()=>{}]]);return;}
if(id==='bridge'){save();location.href='index.html';return;}
if(['plaza','taller','bosque','lindero','embarcadero','molino','monasterio'].includes(id)){travel(id);return;}
 if(id==='maela'){state.flags.maelaMet=true;save();
 if(needsValdaraCopy()){
  const reminder=({private:'El segundo testimonio está bajo llave. Ni siquiera el índice lleva su nombre. ',oral:'He anotado la hora y el lugar del traslado. El vecino se fue sin firmar, como prometimos. ',partial:'La vecina volvió a preguntar por el hombre que se marchó. Aún tenemos su recibo. '})[state.flags.statement]||({original:'El escriba ha vuelto dos veces a buscar la orden. Es mejor separar las pruebas. ',copy:'El escriba aún cree que el sello no salió del depósito. ',partial:'Ya podemos cotejar aquel renglón que leíste a toda prisa. '})[state.flags.document]||'';
  say('Maela',reminder+'Los originales de la plaza se quedan aquí. Deja conmigo una copia cotejada de los traslados y las sustituciones. Conserva contigo el registro y el folio que sacaste de las criptas.',[
   ['Entregar la copia cotejada',()=>{
    if(!needsValdaraCopy())return;
    state.flags.valdaraCopyDeposited=true;
    note('Libro I: Maela custodia el duplicado cotejado y los originales de la plaza.');
    hud();
    if(reviewBooks&&c02Pending())return offerC02();
    say('Maela','Ahora hay una segunda copia en Valdara. Elara conoce el paso hacia el Lindero.',[['Partir al bosque',()=>travel('bosque')],['Quedarme en Valdara',()=>{}]]);
   }],
   ['Volver después',()=>{}]
  ]);
  return;
 }
 if(state.flags.custodian){if(!state.flags.elara)reunion();else if(c02Pending())offerC02();else say('Maela','Los documentos están a salvo. Elara te espera para continuar hacia el bosque.',[['Ir al bosque',()=>travel('bosque')],['Comprar en la plaza',()=>showShop('maela')],['Quedarme en Valdara',()=>{}]]);return;}
 if(booksEdition&&!state.branch){
  if(!state.flags.escort)return say('Maela','La mujer del cesto espera en el portal de los tintoreros, al norte. Acompáñala a la botica. Deja que decida qué contar.',[
    ['Ir al portal de los tintoreros',()=>{state.flags.escort='portal';note('La vecina aguarda al norte de Maela.');hud();}]
  ]);
  if(state.flags.escort!=='safe')return say('Maela',bookSpot()?.[1]||'Volvamos a la botica.');
  say('Maela','Una vecina reconoce la letra del aviso. No quiere firmar. Si sigues al escriba, guardaré yo los recibos.',[
   ['Proteger a los testigos con Maela',()=>{state.branch='maela';save();interact('maela');}],
   ['Seguir los documentos al depósito',()=>{state.branch='depot';note('El escriba llevó los avisos al depósito.');hud();}],
   ['Dejar los recibos y seguir al taller',()=>{state.branch='direct';state.flags.branchDone=true;note('Maela custodia los recibos. Ordan puede identificar el sello.');hud();}]
  ]);return;
 }
 if(!state.branch){say('Maela','Otra familia busca a alguien que la Orden dice que nunca vivió aquí. Sereth perdió a Mara durante la inundación, y desde entonces confunde conservar un nombre con conservar a la persona. Necesito reunir a quienes aún la recuerdan. El escriba está llevando los avisos al depósito: si lo sigues ahora, quizá encuentres pruebas.',[['Proteger a los testigos con Maela',()=>{state.branch='maela';save();interact('maela');}],['Seguir los documentos al depósito',()=>{state.branch='depot';save();toast('Investiga el depósito al este de la plaza.');hud();}]]);return;}
 if(state.flags.branchDone){say('Maela','Ordan, el campanero, puede reconocer ese sello. Su taller está al fondo de la plaza.',[['Comprar en la plaza',()=>showShop('maela')],['Seguir explorando',()=>{}]]);return;}
 if(state.branch==='depot'){say('Maela','Yo me quedaré con las familias. Sigue los avisos antes de que desaparezcan.');return;}
 if(booksEdition)return cityPaths().witnesses();
 say('Maela','Los vecinos temen dar sus nombres. Puedes explicarles por qué su testimonio importa. Diplomacia CD 15; fallar no impide conservar el primer testimonio.',[['Pedir que permanezcan juntos · Diplomacia',async()=>{const q=await skillCheck('Diplomacia',8,5,15);if(!q)return;state.flags.witnesses=q.ok;state.flags.branchDone=true;state.potions+=q.ok?1:0;item('Testimonio de los vecinos');save();hud();say('Los nombres que quedan',q.text+'\n\n'+(q.ok?'Los vecinos se organizan. Maela te entrega una poción y promete ayudar en la evacuación.':'Varios vecinos se retiran, pero Maela conserva el primer testimonio. Ordan puede ayudarte igualmente.'),[['Buscar a Ordan',()=>travel('taller')]]);}]]);return;
}
if(id==='depot'){
 if(state.branch!=='depot'){say('Depósito municipal',state.branch?'Elegiste quedarte con los vecinos. El escriba ya trasladó los documentos.':'Maela, junto a la fuente, necesita hablar contigo.');return;}
 if(state.flags.branchDone){say('Depósito municipal','Ya conservaste la información que pudiste recuperar. Ordan espera en su taller.');return;}
 if(booksEdition)return cityPaths().depot();
 say('La tinta del silencio','El encargado ordena los avisos junto a una copia del sello. Puedes fingir que llevas una orden de revisión. Engañar contra Averiguar intenciones +2; fallar conserva la pista básica.',[['Intentar recuperar la orden · Engañar',async()=>{const q=await opposedCheck();if(!q)return;const success=q.success;state.flags.seal=success;state.flags.branchDone=true;item(success?'Orden de traslado sellada':'Copia parcial de los traslados');save();hud();say('Un rastro de tinta',success?'La orden confirma que los trasladados pasan por las criptas. Su sello permitirá evitar al guardia.':'El encargado te descubre y oculta la orden. Alcanzas a leer la referencia a las criptas; conservas una copia parcial.',[['Ir al taller de Ordan',()=>travel('taller')]]);}]]);return;
}
 if(id==='ordan'){state.flags.ordanMet=true;save();
 if(state.flags.workshop){say('Ordan','La campana no está llamando a los muertos. Alguien la alimenta con nombres. Baja a las criptas y recupera el registro. Yo abriré el mantenimiento de la compuerta. Puedes descansar aquí antes de bajar.',[['Bajar a las criptas',()=>travel('criptas')],['Descansar',()=>rest()],['Comprar en el taller',()=>showShop('ordan')]]);return;}
 if(booksEdition&&!state.flags.croquis){
  return say('Ordan','Aún tengo que terminar la aldaba de la vecina. Mira este croquis. ¿Por dónde cortarías la presión?',[
    ['Seguir la tubería hasta la válvula',()=>{state.flags.croquis=true;note('El croquis de Ordan muestra cómo cortar la presión del conducto.');interact('ordan');}],
    ['Preguntar por el herraje',()=>say('Ordan','Una casa sigue necesitando una puerta aunque hayan borrado un nombre. La aldaba estará lista hoy.',[['Mirar el croquis',()=>interact('ordan')]])],
    ['Volver después',()=>{}]
  ]);
 }
 say('Ordan','La cera sigue caliente… Darien vino con una advertencia parecida. Hay algo conectado al río. ¡Atrás! La ceniza del conducto está tomando forma.',[['Prepararme para el encuentro',()=>say('Primer combate',sample?'Elige una acción. Pulsa al contacto para potenciar el golpe o bloquear al Eco. El turno pasa al gastar la acción.':consolidated?'Cada turno tiene una acción. Usa el menú para atacar o cerrar la válvula. Pulsa Espacio o el botón de reacción cuando aparezca el aviso. Después, termina el turno.':'Cada turno tiene una acción. Selecciona un objetivo, elige una orden y pulsa «Tirar dados» cuando aparezcan desde el cielo. El Eco puede anunciar una descarga; el diario y los menús pausan el combate.',[['Comenzar',()=>startBattle('echo')]])],skillRoute('Leer el conducto · Saber (arcano)','Saber (arcano)',20,3,13,q=>{state.flags.arcaneHint=q.ok;note(q.ok?'Reconoces la runa que anuncia la descarga del Eco.':'La runa se deshace antes de que puedas leerla.');}),['Revisar mi personaje',()=>sheet()]]);return;
}
if(id==='rest'){rest();return;}
if(id==='crypt'){travel('criptas');return;}
if(id==='guard'){
 if(state.flags.guard){say('Puesto de la Vigilia','El acceso está despejado. El registro se encuentra junto a la compuerta.');return;}
 if(state.flags.seal){state.flags.guard=true;save();say('Guardia de la Vigilia',state.flags.document==='original'?'Aquí hay dos fechas para un mismo traslado. Alguien cambió la lista después de mi ronda. Pasa.':'La orden lleva el sello correcto. Puedes revisar el registro. Yo no he visto nada.',[['Continuar',()=>hud()]]);return;}
 say('Guardia de la Vigilia','Sin una orden no puedo dejarte revisar las listas. Si quieres insistir, tendrás que explicar a quién estás buscando.',[['Hablar de Darien y los desaparecidos',()=>{state.flags.guard=true;note('El guardia permitió revisar el registro al oír el nombre de Darien.');say('Guardia de la Vigilia','Ese nombre sí lo recuerdo. No deberían haberlo borrado. Revisa la compuerta; si alguien pregunta, estabas ayudando a Ordan.');}],skillRoute('Pasar sin ser visto · Esconderse','Esconderse',12,1,14,q=>{state.flags.guard=q.ok;if(q.ok)note('Te deslizaste hasta el puesto y revisaste el registro sin alertar a la guardia.');else note('La guardia te vio antes de llegar al registro; tendrás que hablar con ella.');}),skillRoute('Imponer la voz · Intimidar','Intimidar',15,5,13,q=>{state.flags.guard=q.ok;if(q.ok)note('La guardia retrocede al oír los nombres borrados.');else note('La guardia exige una orden antes de apartarse.');}),['Retirarme por ahora',()=>{}]]);return;
}
if(id==='register'){
 if(!state.flags.guard){toast('Habla primero con el guardia del puesto.');return;}
 if(state.flags.custodian){say('La compuerta abierta','El registro confirma traslados hacia el Monasterio de Ceniza. Elara necesita verlo.',[['Volver a la plaza',()=>travel('plaza')]]);return;}
 const intro=async()=>{syncValdaraEvidence(state,true);save();
 if(booksEdition&&!state.flags.gateIntro){
  await window.CenizasGateIntro(scene,booksPixel,runStage);
  state.flags.gateIntro=true;note('El registro está bajo vidrio. Las dos ruedas laterales controlan la presión.');
 }
 say('El Custodio de la compuerta','Al tocar el registro, la piedra despierta. Ordan señala dos ruedas: cerrarlas apagan al guardián. Sus golpes se anuncian antes de caer. Puedes cerrar ambas ruedas o derrotarlo con tus ataques.',[['Enfrentar al Custodio',()=>startBattle('custodian')],['Volver a prepararme al taller',()=>travel('taller')]]);};
 if(!state.flags.searched){const q=await skillCheck('Buscar',4,3,12);if(!q)return;state.flags.searched=true;state.flags.conduitHint=q.ok;save();say('Bajo el río',q.text+'\n\n'+(q.ok?'Encuentras el conducto defectuoso antes de retirar el registro. Podrás golpearlo para interrumpir una carga.':'Las notas de Darien siguen junto al registro: indican las dos ruedas de cierre. Ordan te explicará el conducto cuando se ilumine.'),[['Retirar el registro',intro]]);}else intro();return;
}
if(booksEdition&&state.place==='bosque'){
 if(id==='echo')return riverStory().proof();
 if(id==='supplies')return riverStory().cart();
}
if(id==='echo'){
 if(state.flags.forest){say('El bosque vuelve a respirar','El foco bajo las raíces está apagado. Puedes subir hacia el carro o cruzar el puente y seguir el sendero hasta la hornacina.');return;}
 revealEncounter({id:'roots',flag:'forest',x:460,y:400,title:'Una voz entre las raíces',text:'«Elara… ven». La ceniza sale de las raíces y toma forma en el sendero. Elara pregunta qué rompió Darien de niño. La voz solo repite la llamada. Un paño junto al foco permite aislarlo durante el combate.'});return;
}
if(id==='tracks'){state.flags.forestTracks=true;note('Las huellas del sendero alto regresan al carro y continúan hacia el puente.');say('Huellas de la Vigilia','Encuentras marcas de botas y una cinta azul en la senda alta. Quienes cargaron el carro regresaron por aquí y cruzaron el puente hacia el monasterio. La ladera termina entre rocas; el camino principal sigue por la otra orilla.',[skillRoute('Leer la pendiente · Trepar','Trepar',24,0,10,q=>{state.flags.highTrail=q.ok;note(q.ok?'Encuentras un paso seguro sobre la ladera y acortas el regreso al puente.':'La pendiente no ofrece un apoyo firme; mantienes la ruta principal.');}),['Seguir el camino principal',()=>{}]]);return;}
if(id==='supplies'){
 if(state.flags.supplies){say('Carro abandonado','Conservas la orden de entrega al Monasterio de Ceniza. El compartimento de medicinas ya está vacío.');return;}
 if(!state.flags.forest){interact('echo');return;}
 state.flags.supplies=true;state.potions+=2;item('Orden de entrega al monasterio');note(booksEdition?'Anotaste el destino de la carga y guardaste la orden de entrega.':'El carro llevaba alimentos para los cautivos. Recuperaste la orden de entrega y dos pociones.');hud();save();say('Elara',booksEdition?'La orden nombra el monasterio. Mira el dibujo del margen: un arco con tres rayas. Guardemos la orden para cotejarla al llegar.':'Estas cajas no son para monjes: las raciones están contadas por celda. La orden nombra el monasterio. Guardemos las dos pociones y crucemos el puente.',[['Seguir explorando',()=>{}]]);return;
}
if(id==='elara'&&state.place==='plaza'&&state.flags.elara&&c02Pending()){offerC02();return;}
if(id==='elara'&&state.place==='archivo'&&!state.flags.archiveCompared){archiveDiscussion();return;}
if(id==='elara'){say('Elara',state.flags.captivesFreed?'Darien está a salvo, y los demás también. No voy a salvar a mi hermano cerrando la puerta detrás de los demás.':state.flags.darienMet?'Primero aislamos el eco y después desconectamos la campana. Darien mantendrá unido al grupo.':state.flags.archiveCompared?'Salgamos al patio y tomemos el claustro izquierdo. La enfermería está señalizada allí.':state.flags.forest?'Cuando esa cosa imitó a Darien, casi le creí. Gracias por quedarte. Ahora sabemos hacia dónde seguir.':'Una voz conocida no siempre dice la verdad. Sigamos el camino y comprobemos lo que encontramos.',[['Ver ficha y control de Elara',()=>elaraSheet()],['Gestionar grupo',partyMenu],['Continuar',()=>{}]]);return;}
if(id==='trail'){mirador();return;}
if(id==='forestReturn'){travel('bosque');return;}
if(id==='sereth'){
 state.flags.serethHeard=true;save();hud();
 say('Sereth · hospitalidad de la Vigilia','Los desaparecidos están aquí para protegerlos de una contaminación de la memoria. Podrán ver las instalaciones después del oficio.',[['¿Y borrar sus nombres también es tratamiento?',()=>say('Sereth','Es impedir que el pánico convierta a sus familias en una segunda víctima.',[['Preguntar quién aceptó el encierro',()=>say('Elara','No ha respondido. Ese novicio mira hacia el archivo cada vez que nombramos a Darien. Hablemos con él.')],['Explorar el patio',()=>{}]])],skillRoute('Leer la respuesta · Averiguar intenciones','Averiguar intenciones',2,4,12,q=>{state.flags.serethIntent=q.ok;if(q.ok)note('La respuesta de Sereth evita la pregunta sobre el consentimiento.');}),skillRoute('Resistir el eco · Concentración','Concentración',5,2,12,q=>{state.flags.serethFocus=q.ok;if(q.ok)note('Mantienes la mente firme mientras la campana intenta distraerte.');}),['Buscar a Darien con el novicio',()=>{}]]);return;
}
if(id==='novice'&&state.flags.archiveCompared){say('Novicio de la Vigilia','Darien está en la enfermería. Toma el arco del claustro izquierdo, a mi derecha. Dejé el paso abierto.',[['Buscar la enfermería',()=>{}]]);return;}
if(id==='novice'){
 say('Novicio de la Vigilia',state.flags.archiveOpen?'La puerta del archivo sigue abierta. Yo solo reparto comida; no sé qué escribió Darien antes de desaparecer.':'Darien pasaba horas entre esos libros. Puedo dejarles entrar, pero no me pidan que los acompañe.',[['Preguntar por los registros',()=>{if(!state.flags.archiveOpen){state.flags.archiveOpen=true;note('Un novicio abrió el archivo al escuchar el nombre de Darien.');}hud();say('Elara','Vamos al archivo. Si las listas fueron alteradas, allí quedará algún rastro. La puerta está al fondo del patio.');}],skillRoute('Leer el sello · Descifrar escritura','Descifrar escritura',7,3,12,q=>{if(q.ok){state.flags.archiveOpen=true;note('Descifras el sello del archivo y el novicio te deja pasar.');}else note('El sello está demasiado borroso; tendrás que preguntar por los registros.');}),['Seguir explorando',()=>{}]]);return;
}
if(id==='infirmaryDoor'){if(!state.flags.archiveCompared){say('Enfermería cerrada','El novicio niega con la cabeza. «Sereth dice que es por su bien. Si la contradigo, necesito algo más que sospechas».');return;}travel('enfermeria');return;}
if(id==='darien'){darienTalk();return;}
if(id==='bell'){infirmaryBell();return;}
if(id==='archiveDoor'){if(!state.flags.archiveOpen){say('Puerta del archivo','Está cerrada. El novicio del patio parece querer hablar contigo.');return;}travel('archivo');return;}
if(Investigation.documents[id]){const d=Investigation.documents[id];if(Investigation.read(state,id)){item(d.title);note(d.title+': '+d.text);}save();hud();say(d.title,d.text,[['Guardar mis notas',()=>{}],['Pensar con Elara',archiveDiscussion]]);return;}
if(id==='evidence'){archiveDiscussion();return;}

}
function archiveDiscussion(){
 if(state.flags.archiveCompared){say('Elara','Tenemos motivos para exigir que abran el ala oeste. Darien está en la enfermería. El novicio puede ayudarnos.',[['Volver a explorar',()=>{}],['Ver el mapa',map]]);return;}
 const choices=[];
 if(Investigation.ready(state)&&!state.flags.archiveReviewRequired)choices.push(['Exponer una conclusión',archiveHypothesis]);
 choices.push(['Repasar lo que encontramos',journal],['Pedir una pista a Elara',()=>say('Elara',Investigation.hint(state),[['Seguir investigando',()=>{}]])],['Seguir investigando',()=>{}]);
 say('Elara',state.flags.archiveReviewRequired?'Antes de insistir, volvamos a mirar los documentos. No quiero acusar a alguien con una explicación que no se sostiene.':'Sereth habla de protección. ¿Lo que hemos visto respalda su historia?',choices);
}
function archiveHypothesis(){
 say('Tu interpretación','¿Qué crees que está haciendo la Vigilia?',[
 ['Mantiene el juramento de los antiguos custodios',()=>archiveSupport('continuity')],
 ['Sustituye a los custodios sin consentimiento',()=>archiveSupport('substitution')],
 ['Solo está corrigiendo errores de sus registros',()=>archiveSupport('clerical')],
 ['Todavía no quiero concluir',()=>{}]
 ]);
}
function archiveSupport(claim){
 say('Sostener la conclusión','¿Qué relación entre tus notas permite afirmarlo?',[
 ['Ordan firmó el acta; por tanto, autorizó los traslados actuales',()=>archiveResolve(claim,'ordan')],
 ['Las raciones prueban que los residentes aceptaron quedarse',()=>archiveResolve(claim,'rations')],
 ['El acta exige voluntad; el traslado y la transcripción no la acreditan',()=>archiveResolve(claim,'consent')],
 ['Volver a mis notas',journal]
 ]);
}
function archiveResolve(claim,support){
 const result=Investigation.deduce(state,claim,support);save();hud();
 if(result==='solved'){note('Relacionaste el acta, los traslados y las transcripciones: la Orden usa nombres sin consentimiento. El novicio abrirá el ala oeste al conocer tus hallazgos.');say('Elara','Una copia puede repetir un nombre, pero no la voluntad de quien lo lleva. Llevemos esto al ala oeste: ahora sabemos qué preguntar.',[['Buscar el ala oeste en el patio',()=>{}],['Ver el mapa',map]]);return;}
 if(result==='complete'){archiveDiscussion();return;}
 say('Elara',result==='contradiction'?'Esa explicación da por probado algo que esos papeles no dicen. Revisemos la fuente antes de presentársela al novicio.':'Todavía necesitamos contrastar nuestras notas.',[['Volver a investigar',()=>{}],['Consultar mis notas',journal]]);
}
function darienTalk(){
 if(state.flags.captivesFreed){if(!state.flags.darienDebrief){state.flags.darienDebrief=true;note('Darien confirmó que todos los cautivos están a salvo.');hud();}say('Darien','Los cautivos ya están fuera del alcance de la campana. Elara, no cierres la puerta detrás de nosotros. La capilla de Sereth será el próximo paso.',[['Volver al patio',()=>travel('monasterio')],['Revisar el diario',journal]]);return;}
 if(!state.flags.darienMet){state.flags.darienMet=true;note('Encontraste a Darien. La campana mantiene vinculados a los cautivos; hay que desconectarla antes de sacarlos.');}hud();
 say('Darien','Tardaste. Ya estaba pensando en escribir una queja a la guardia.',[['Elara: puedes presentarla cuando salgas',()=>say('Darien','La campana nos mantiene atados al registro. Si intentamos salir ahora, caeremos antes de llegar al patio. Un eco protege el conducto de la derecha. Aíslen su foco y podremos desconectar el mecanismo.',[['Buscar la campana',()=>{}],['Prepararme antes de actuar',inventory]])],['Preguntar cómo resisten los cautivos',()=>say('Darien','Cuento los golpes de las tuberías para avisarles de las patrullas. Mientras ustedes silencian la campana, mantendré al grupo unido.')]]);
}
async function infirmaryBell(){
 if(state.flags.captivesFreed){say('Campana en silencio','El mecanismo está desconectado. Habla con Darien para comprobar que todos están a salvo.');return;}
 if(!state.flags.darienMet){say('La campana inferior','Las tuberías vibran al ritmo de la respiración de los cautivos. Darien conoce este mecanismo: habla con él antes de tocarlo.');return;}
 if(!state.flags.infirmaryEcho){revealEncounter({id:'enfermeria-campana',flag:'infirmaryEcho',x:1150,y:440,title:'La voz junto a la campana',text:'La ceniza intenta repetir la voz de Darien. Él responde desde las camas: «Yo estoy aquí». Elara se coloca junto a ti. Aísla el foco o derrota al Eco del murmullo para alcanzar el conducto.'});return;}
 if(!state.flags.ordanArrived){await runStage([{text:'Unos pasos llegan desde el patio. Ordan trae el plano del conducto.',focus:[1100,610],moves:[['ordanRescue',[[1400,865],[1100,660],[980,450],[1160,410]]]]}]);state.flags.ordanArrived=true;save();}
 say('Ordan · la carta y la campana','Ordan extiende su plano junto al conducto. Darien reconoce la letra de la carta. «Te escribí porque necesitaba que alguien viniera —confiesa Ordan—. No te dije todo porque temí que nadie lo hiciera».', [['Me usaste',()=>disconnectInfirmary('reproche')],['Debiste confiar en mí',()=>disconnectInfirmary('confianza')],['Ahora termina lo que empezaste',()=>disconnectInfirmary('colaboracion')],['Prepararme antes de desconectar',()=>{}]]);
}
async function disconnectInfirmary(response){
 if(state.flags.captivesFreed||!state.flags.infirmaryEcho||!state.flags.darienMet||encounterBusy)return;
 state.flags.ordanResponse=response;
 await runStage([
 {text:'Ordan afloja la abrazadera del conducto. Elara sostiene el mecanismo mientras retiras el registro.',focus:[1200,330],moves:[['ordanRescue',[[1160,410],[1230,395]]],['ally',[[1050,520],[1160,455]]],['hero',[[1100,505],[1210,460]]]]},
 {text:'La última vibración se extingue. Los cautivos levantan la cabeza: la campana ya no tira de sus nombres.',focus:[750,400],quietBell:true},
 {text:'Darien: «De uno en uno. Liora, acompaña a Ada; Tomás, no dejes a nadie atrás».',focus:[1000,620],moves:[['darien',[[750,490],[1060,650],[1400,865]]],['patientA',[[670,450],[980,620],[1370,865]]],['patientB',[[880,440],[1020,620],[1340,850]]],['patientC',[[1010,440],[1080,650],[1310,830]]],['attendant',[[810,480],[1010,650],[1290,845]]]]}
 ]);
 state.flags.captivesFreed=true;state.flags.rescueSeen=true;
 state.level=Math.max(4,state.level);const oldMax=heroProfile.max;heroProfile=window.CenizasEquipment.profile(R,character,state);state.hp=Math.min(heroProfile.max,state.hp+heroProfile.max-oldMax);
 item('Plano de la campana inferior');note('Nadie queda atrás: Darien y el personal evacuaron a los cautivos por el umbral del patio. Nivel 4.');scene.enter();hud();
 say('Elara','Los he visto salir. Están a salvo. Ahora Sereth tendrá que escucharnos.',[['Salir al patio',()=>travel('monasterio')],['Quedarme un momento',()=>{}]]);
}
function stagedCast(){
 let list=(residents[state.place]||[]).map(x=>x.slice());if(state.place==='umbral'&&state.flags.umbralClosed){if(!state.flags.serethSaved)list=list.filter(x=>x[0]!=='serethFinal');else list=list.map(x=>x[0]==='serethFinal'?['serethFinal',0,920,670]:x);}if(state.place==='plaza'&&state.flags.campaignComplete)list.push(['darien','darien',850,800],['ordanChapel',1,700,840]);
 if(state.place==='enfermeria'){
  if(state.flags.captivesFreed)list=list.filter(x=>!['darien','patientA','patientB','patientC'].includes(x[0]));
  if(state.flags.ordanArrived&&!state.flags.captivesFreed)list.push(['ordanRescue','darien',1160,410]);
 }
  if(state.place==='monasterio'&&state.flags.iriaJoined&&!state.flags.captivesFreed)list.push(['ranger',3,1040,610]);
  if(state.place==='monasterio'&&state.flags.captivesFreed){list=list.filter(x=>x[0]!=='sereth');list.push(['darien','darien',720,480],['patientA','darien',570,565],['patientB','darien',640,560],['patientC','darien',710,570],['attendant','darien',590,620]);if(state.flags.iriaJoined)list.push(['ranger',3,820,610]);}
  if(state.place==='capilla'&&state.flags.captivesFreed){list.push(['nurse',0,520,620]);if(state.flags.iriaJoined)list.push(['ranger',3,1000,640]);}
  if(state.place==='capilla'&&state.flags.chapelWon)list=list.filter(x=>!['mara','serethChapel'].includes(x[0]));
 return list;
}
async function runStage(steps){
 if(encounterBusy||battle)return;
 if($('story').open)close('story');
 stop();encounterBusy=true;const cam=scene.cameras.main;cam.stopFollow();
 const box=document.createElement('section');box.className='story-stage';box.setAttribute('aria-live','polite');const text=document.createElement('p'),next=document.createElement('button');next.textContent='Continuar';box.append(text,next);document.body.append(box);
 const walk=async(id,path)=>{let actor=id==='hero'?scene.hero:id==='ally'?scene.ally:scene.npcs.find(n=>n.npcId===id);if(!actor){console.warn('Escena omitida: no existe el NPC '+id);return;}
 for(const [x,y]of path){const sx=actor.x,sy=actor.y,d=Math.hypot(x-sx,y-sy);let lastX=sx,lastY=sy;await new Promise(done=>scene.tweens.add({targets:actor,x,y,duration:Math.max(250,d/115*1000),ease:'Linear',onUpdate:()=>{const dx=actor.x-lastX,dy=actor.y-lastY,dt=scene.game?.loop?.delta||16;actor.setDepth(actor.y);if(actor===scene.hero||actor===scene.ally)Motion.frame(actor,dx,dy,dt);else NPCs.step(actor,dx,dy,dt);lastX=actor.x;lastY=actor.y;},onComplete:done}));}if(actor===scene.hero||actor===scene.ally)Motion.frame(actor,0,0,scene.game?.loop?.delta||16);else NPCs.step(actor,0,0,scene.game?.loop?.delta||16);};
 try{for(const step of steps){text.textContent=step.text;next.disabled=true;if(step.focus)cam.pan(...step.focus,900,'Sine.easeInOut');if(step.quietBell)scene.bellQuiet=true;await Promise.all((step.moves||[]).map(([id,path])=>walk(id,path)));await new Promise(done=>scene.time.delayedCall(1200,done));next.disabled=false;next.focus({preventScroll:true});await new Promise(done=>next.onclick=()=>{next.disabled=true;next.onclick=null;done();});}}
 finally{box.remove();encounterBusy=false;cam.startFollow(scene.hero,true,.12,.12);scene.follower=new Motion.Follower(scene.hero.x,scene.hero.y);state.position={x:scene.hero.x,y:scene.hero.y};stop();}
}
function chapelTalk(){
 if(state.flags.chapelWon){chapelAfter();return;}
 if(state.flags.chapelRevealed){say('Ordan','Los soportes alimentan al Guardián. Podemos apagarlos y accionar la palanca central. No hace falta sacrificar a nadie.',[['Enfrentar al Guardián de ceniza',()=>startBattle('ash')],['Prepararme',inventory],['Volver al patio',()=>travel('monasterio')]]);return;}
 say('Sereth','No vuelvas a decir que ella no está aquí. Mi hermana Mara recuerda mi nombre. Recuerda nuestra casa.',[
 ['Darien: preguntarle por el presente',()=>say('Darien','Si eres Mara, ¿qué está ocurriendo fuera de esta habitación?', [['Escuchar su respuesta',chapelReveal]])],
 ['Mostrar las firmas del archivo',()=>say('Sereth','Hice lo necesario para sostener el sello. Nadie más estaba dispuesto.', [['Elara: sin pedirles permiso',chapelReveal]])],['Observar antes de hablar',()=>{}]]);
}
async function chapelReveal(){
 await runStage([{text:'La figura repite un nombre antiguo. Sus labios se mueven; otras voces responden desde las dos campanas.',focus:[770,260]}, {text:'La campana grave responde tres veces, como en la plaza y en el bosque. Ordan marca cada golpe en el plano: no es un llamado, es una advertencia.',focus:[770,350]}, {text:'Ordan hace resonar el diapasón. La silueta pierde su contorno: son recuerdos superpuestos, no una persona que haya vuelto.',focus:[770,350]}]);
 state.flags.bellSounds=(state.flags.bellSounds||0)+1;state.flags.bellChapel=true;
 scene.npcs.find(n=>n.npcId==='mara')?.setAlpha(.18);
 state.flags.chapelRevealed=true;note('Mara no pudo responder sobre el presente. El diapasón reveló voces prestadas. Sereth activó los soportes de la capilla.');hud();
 say('Sereth','Todavía puedo completar el llamado. No dejaré que me la quiten otra vez.',[['Ver qué despierta',()=>revealEncounter({kind:'ash',id:'guardian-ceniza',flag:'chapelWon',x:800,y:440,title:'Guardián de ceniza',text:'Dos campanas laten fuera de ritmo. Entre ambas, la ceniza aprende a sostener un martillo.',detail:'J02 · 42 PG, CA 16. Dos soportes alimentan sus ataques. Ordan señala la palanca central.'})]]);
}
 async function groupCouncil(){
  if(encounterBusy||battle||state.flags.councilSeen)return;
  await runStage([
   {text:'Darien reúne a quienes siguen en pie. Liora revisa las vendas; Ordan coloca el núcleo frío sobre el plano de la montaña.',focus:[760,560],moves:[['darienChapel',[[680,580],[750,560]]],['nurse',[[520,620],[650,610]]],['ordanChapel',[[590,480],[700,520]]],['ally',[[850,620],[810,560]]]]},
   {text:'Iria señala una ruta lateral en el mapa. «Si el Umbral repite las voces, responderemos con más de una memoria». Nadie queda reducido a una sola versión de la historia.',focus:[780,560],moves:state.flags.iriaJoined?[['ranger',[[1000,640],[900,590]]]]:[]}
  ]);
  state.flags.councilSeen=true;note('El círculo de aliados decidió continuar unido: Darien y Liora protegerán a los rescatados; Ordan, Elara e Iria abrirán la ruta al Umbral.');save();
  say('Consejo de la Vigilia','La siguiente etapa no depende de una sola voz. Darien llevará las pruebas, Liora cuidará a los rescatados, Ordan leerá el mecanismo e Iria vigilará los senderos.',[['Partir con Ordan y Elara',departMountain],['Abrir el registro del grupo',()=>paper('Círculo de aliados',knownAllies())],['Quedarnos un momento',()=>{}]]);
 }
 function chapelAfter(){
 if(!state.flags.chapelWon){say('El nicho','El zumbido de los soportes impide acercarte con seguridad.');return;}
 if(state.flags.campaignComplete){epilogue();return;}
 if(state.flags.umbralClosed){journeyEnding();return;}
 if(!state.flags.chapelLoot){state.flags.chapelLoot=true;state.gold+=20;state.potions++;item('Núcleo frío');item('Broche de la Vigilia');item('Silbato de Darien');note('Recuperaste el núcleo frío, el broche, 20 Brasas y una poción. Darien entregó su silbato a Elara.');}
  const council=state.flags.councilSeen?[]:[['Reunir al círculo de aliados',typeof groupCouncil==='function'?groupCouncil:()=>{}]];
  say('Ordan · la ruta de la montaña','Sereth ha huido al Umbral. El núcleo conserva la misma marca que el paso de montaña; puedo guiarlos hasta allí. Darien y los rescatados permanecerán con Liora. Elara comprueba el silbato y asiente: «Esta vez volveremos todos».',[
  ...council,
 [state.flags.mountainStarted?'Retomar la ruta de montaña':'Partir con Ordan y Elara',departMountain],
 ['Prepararnos antes de partir',()=>say('Elara','Podemos recuperar fuerzas aquí. Avanzaremos cuando estés listo.',[['Descansar',async()=>{await restCinema(false);chapelAfter();}],['Revisar la mochila',inventory],['Volver a hablar con Ordan',chapelAfter]])],
 ['Quedarme en la capilla',()=>{}],['Consultar el diario',journal]]);hud();save();
}
async function departMountain(){
 if(!state.flags.chapelWon||battle||encounterBusy)return;
 await runStage([{text:'Darien se queda con los rescatados. Ordan toma la delantera; Elara comprueba que lo sigues antes de cruzar la puerta.',focus:[770,800],moves:[['ordanChapel',[[600,650],[720,740],[740,850]]],['hero',[[770,700],[800,850]]],['ally',[[700,700],[760,850]]]]}]);
 state.flags.mountainStarted=true;note('Partiste hacia el Paso de las voces con Ordan y Elara.');travel('montana');
}
async function bellMemory(){
 if(encounterBusy||battle)return false;stop();encounterBusy=true;
 try{const seen=await window.CenizasBellCinema.show();if(seen&&!state.flags.bellCinemaSeen){state.flags.bellCinemaSeen=true;note('Ordan reconstruyó el accidente: una campana del Umbral cayó de un carro de la Vigilia al romperse el eje. El fragmento conservó el vínculo con el Coro.');}return seen;}
 finally{encounterBusy=false;stop();save();}
}
async function mountainVoice(){
 if(!state.flags.bellCinemaSeen){if(!await bellMemory())return;}

 if(state.flags.mountainEcho){say('Elara','La voz se ha apagado. La entrada del Umbral está al final del sendero.',[['Recordar cómo cayó la campana',bellMemory],['Seguir por el sendero',()=>{}]]);return;}
  if(!state.flags.mountainReason){say('Una voz en la piedra','«Puedes marcharte. Nadie te reclamará nada». Elara mira el fragmento: «No le debes tu vida a Ordan. Si seguimos, que sea por una razón nuestra».',[
  ['Por la gente de Valdara',()=>chooseReason('valdara')],['Por quienes caminan conmigo',()=>chooseReason('companeros')],['Para que se conozca la verdad',()=>chooseReason('verdad')],['Para que nadie decida por nosotros',()=>chooseReason('libertad')],!state.flags.questionAnswer?['Responder al Umbral',()=>recurrentQuestion('La voz en la piedra',mountainVoice)]:null,skillRoute('Escalar el paso · Trepar','Trepar',24,0,10,q=>{state.flags.mountainClimb=q.ok;if(q.ok)note('Encuentras un apoyo firme y compruebas que la entrada sigue despejada.');}),['Recordar cómo cayó la campana',bellMemory],['Alejarme del fragmento',()=>{}]].filter(Boolean));return;}
 revealEncounter({id:'mountain-fragment',flag:'mountainEcho',x:690,y:535,title:'El último murmullo',text:'El fragmento repite tu respuesta, pero no entiende por qué la elegiste. Un Eco del murmullo se forma sobre el sendero. Ordan señala el foco que lo sostiene.'});
}
function chooseReason(reason){if(!state.flags.mountainReason){state.flags.mountainReason=reason;note('Decidiste continuar por '+({valdara:'Valdara',companeros:'tus compañeros',verdad:'la verdad',libertad:'la libertad'}[reason])+'.');}mountainVoice();}
function originalRegister(){
 if(state.flags.namesUnbound){say('Ordan','Conservamos los nombres verdaderos. La puerta del fondo conduce a Sereth y a la piedra ancla.',[['Seguir explorando',()=>{}],['Revisar nivel 5',sheet]]);return;}
  say('El registro original','Los nombres de la copia y del atril coinciden; las firmas de consentimiento fueron añadidas después. El Coro ofrece detenerse a cambio de Ordan. Él baja la mirada: «Quizá deba pagar yo». Ordan, no. No otra vez. No otro nombre que borrar. La pregunta vuelve a la piedra: «¿Qué llevarás tú cuando cruces el Umbral?»',[
  ['Nadie más será un reemplazo',()=>releaseNames('firmeza')],['Responde por lo que hiciste ayudándonos a terminarlo',()=>releaseNames('confianza')],!state.flags.questionAnswer?['Responder a la pregunta',()=>recurrentQuestion('El registro original',originalRegister)]:null,skillRoute('Desactivar el atril · Inutilizar mecanismo','Inutilizar mecanismo',14,3,13,q=>{state.flags.atrilSafe=q.ok;if(q.ok)note('Desactivaste el seguro del atril: la liberación no alimentará el ancla.');else note('El seguro del atril sigue activo; será necesario actuar con cuidado.');}),['Revisar el diario',journal],['Examinar la sala primero',()=>{}]].filter(Boolean));
}
async function releaseNames(response){
 if(state.flags.namesUnbound||encounterBusy)return;
 await runStage([{text:'Elara sostiene la copia mientras Ordan compara las firmas del atril. Los cautivos han salido, el conducto está desconectado y ahora conservas el registro original: ya no necesita un sustituto.',focus:[450,450]},
 {text:'Ordan: «Dos conductores alimentan la piedra ancla. Una vez apagados, habrá que liberar los nombres desde el atril de la cámara. Entonces podremos romper la piedra». El grupo recupera fuerzas antes de cruzar.',focus:[770,320]}]);
 state.flags.namesUnbound=true;state.flags.ordanFinalResponse=response;state.level=5;heroProfile=window.CenizasEquipment.profile(R,character,state);state.hp=heroProfile.max;state.spells=heroProfile.spells;state.elaraHP=16;item('Registro original del Umbral');note('Nivel 5. Descubriste cómo cerrar el Umbral sin ofrecer otra vida.');hud();save();
 say('La puerta del Umbral','Las marcas del registro responden en la puerta del fondo. Puedes cruzarla cuando estés listo.',[['Continuar por la sala',()=>{}],['Revisar nivel 5',sheet],['Revisar la mochila',inventory]]);
}
 function finalConfrontation(){
  if(state.flags.umbralClosed){journeyEnding();return;}
  if(!state.flags.umbralEntrySeen){state.flags.umbralEntrySeen=true;note('El Umbral recibió al grupo con una pared de nombres incompletos.');say('La pared de nombres','Las paredes no muestran héroes: muestran nombres a medias, fechas y manos que nunca firmaron. Elara toca una marca: «No dejemos que la piedra decida quién merece ser recordado». '+(state.flags.questionAnswer?'Tu respuesta —'+state.flags.questionAnswer+'— queda escrita junto a las otras.':'La pregunta de la piedra vuelve a sonar: «¿Qué llevarás tú cuando cruces el Umbral?»'),[['Responder antes de entrar',()=>recurrentQuestion('La pared de nombres',finalConfrontation)],['Cruzar la cámara',finalConfrontation]]);return;}
  if(!state.flags.serethConfronted){say('Sereth','«Sé que esa voz no es Mara. Pero si apago la piedra, tendré que aceptar que nunca volverá». Elara responde: «Y mientras tanto obligaste a otros a desaparecer». El Coro no busca gobernar: quiere que nadie pueda borrar su versión del accidente, aunque para ello borre a quienes siguen vivos.',[
 ['Recordarle a los cautivos',()=>confrontSereth('cautivos')],['Mostrar las firmas falsificadas',()=>confrontSereth('pruebas')],['Pedirle que deje de alimentar al Coro',()=>confrontSereth('mara')],['Retroceder y prepararme',()=>{}]]);return;}
 say('Ordan · el corazón del Umbral','Apaga los dos conductores con tus órdenes. Libera los nombres con dos acciones. Después rompe la piedra ancla con tus armas o con dos acciones de fractura. El Coro anunciará sus descargas antes de resolverlas. Sereth está junto a una palanca: rescatarla es opcional y hará que el enemigo revele su próximo golpe.',[['Enfrentar al Coro',()=>say('El Coro','No soy una voz perdida. Soy todos los nombres que intentaron borrar.',[['Entrar en el último combate',()=>startBattle('coro')]])],['Revisar la mochila',inventory],['Retroceder',()=>{}]]);
}
function confrontSereth(choice){state.flags.serethConfronted=choice;note('Enfrentaste a Sereth con '+({cautivos:'el daño a los cautivos',pruebas:'las firmas falsas',mara:'el recuerdo de Mara'}[choice])+'.');finalConfrontation();}
function journeyEnding(){
 if(state.flags.campaignComplete){epilogue();return;}
 if(!state.flags.umbralClosed)return;
 say('El último silencio',state.flags.serethSaved?'La piedra se apaga. Sereth está viva, lejos del ancla; Ordan le pide que entregue el registro y responda ante Valdara.':'La piedra se apaga. Sereth no logra escapar del mecanismo. Elara recoge el registro para que su muerte no borre lo ocurrido.',[
 ['Descender con Ordan y Elara',async()=>{
 await runStage([
 {text:'Elara: «Ordan, apóyate en mí. Ya terminó».',focus:[700,730],moves:[['ally',[[700,740]]],['ordanChapel',[[665,740]]]]},
  {text:'La cera de la carta se enfría. Desde abajo ya no responde ninguna voz. Por primera vez, la campana guarda silencio sin que nadie tenga que borrar un nombre.',focus:[770,840],moves:[['hero',[[770,800],[770,865]]],['ally',[[710,800],[735,865]]],['ordanChapel',[[680,800],[700,865]]]]}
 ]);
  state.flags.bellSilent=true;if(!state.flags.campaignComplete){state.flags.campaignComplete=true;state.gold+=100;item('Insignia del liberador');note('Regresaste a Valdara. Recibiste 100 Brasas y la Insignia del liberador.');}state.place='plaza';state.position={x:770,y:800};scene.enter();save();await epilogue();
 }],['Quedarme un momento',()=>{}]]);
}
async function epilogue(){
 if(encounterBusy||battle)return;
 if(!state.flags.homecomingSeen){
 await runStage([
 {text:'Darien: «Prometí no volver a entrar. No prometí quedarme sentado».',focus:[820,800],moves:[['darien',[[825,810]]],['ally',[[795,810]]]]},
 {text:'Maela: «Darien. Liora. Ada. Tomás…». Lee los nombres, uno por uno.',focus:[650,790],moves:[['maela',[[535,760],[640,800]]],['ordanChapel',[[690,805]]]]},
 {text:'Ordan: «¿Todos?». Maela baja la lista: «Todos los que salieron están aquí».',focus:[700,805]},
 {text:'Tres días después. La plaza vuelve a reunir a sus vecinos.',focus:[730,800],moves:[['hero',[[760,840]]],['darien',[[840,825]]],['ally',[[800,840]]]]},
 {text:'Ordan: «Ayudé a construir la campana. También ayudé a ocultar lo que ocurrió. Responderé por ello».',focus:[690,805],moves:[['ordanChapel',[[700,780]]]]},
 {text:'Elara: «Una puerta tiene que poder abrirse desde ambos lados».',focus:[790,810],moves:[['ally',[[780,790]]]]}
 ]);
 state.flags.homecomingSeen=true;save();
 }
 const why={valdara:'Las familias vuelven a pronunciar los nombres en la plaza.',companeros:'Darien devuelve a Elara el abrazo que quedó pendiente.',verdad:'Las copias del registro se leen públicamente, sin tachar a quienes no regresaron.',libertad:'Nadie firma en nombre de los ausentes: las familias deciden cómo recordarlos.'};
 const answer=state.flags.questionAnswer==='los nombres de quienes no están'?'Tu respuesta fue una lista de nombres que Maela copia en la plaza.':state.flags.questionAnswer==='la verdad aunque duela'?'Tu respuesta fue la verdad: las firmas y las pérdidas quedan expuestas.':state.flags.questionAnswer==='a quienes caminan conmigo'?'Tu respuesta fue el grupo: Elara y Ordan prometen no dejar a nadie atrás.':'La pregunta del Umbral queda abierta para quien continúe el viaje.';
 say('Valdara · tres días después',(why[state.flags.mountainReason]||why.valdara)+' '+answer+' Ordan entrega su testimonio y acepta responder por su participación. Elara ayuda a organizar una guardia que rinda cuentas a la ciudad. '+(state.flags.serethSaved?'Sereth declara bajo custodia: Mara murió en la inundación; los registros la identifican como hermana de Sereth.':'Los registros conservan las pruebas contra Sereth y la memoria de quienes murieron.')+' La historia principal ha terminado. Puedes seguir recorriendo la región y completar los encargos pendientes.',[['Explorar Valdara',()=>{}],['Leer el diario',journal]]);
}

 async function companionCampfire(){
  if(encounterBusy||battle||!state.flags.iriaJoined||state.flags.ensembleCamp)return;
  await runStage([
   {text:'Iria encuentra un claro junto al sendero. Elara deja la guardia y permite que el silencio hable primero.',focus:[1320,430],moves:[['ranger',[[1260,455],[1180,480]]],['ally',[[1100,500],[1160,500]]],['hero',[[1040,520],[1100,520]]]]},
   {text:'Iria: «No todos los caminos llevan al mismo lugar. Pero nadie debería cruzar uno de ellos sin saber quién camina a su lado».',focus:[1160,500]},
   {text:'Elara: «Entonces caminaremos con los nombres a la vista». La carta, el silbato y el mapa de Iria quedan sobre la misma piedra.',focus:[1130,500]}
  ]);
  state.flags.ensembleCamp=true;item('Mapa de Iria');note('Iria se unió al círculo de aliados. Elara y ella acordaron compartir señales y rutas.');hud();save();
  say('El círculo de aliados','El bosque ya no es solo un lugar de paso. Iria conoce los senderos; Elara conoce las patrullas. Puedes dejar que la conversación marque el rumbo.',[['Continuar al monasterio',enterMonastery],['Abrir el registro del grupo',()=>paper('Círculo de aliados',knownAllies())],['Quedarnos un momento',()=>{}]]);
 }
 function mirador(){
 if(booksEdition&&state.book2.errand){
  say('Elara',riverStory().summary(),[['Volver al sendero',()=>{}],['Renunciar a la parada y bajar a las huertas',()=>{
   delete state.book2.errand;delete state.book2.repair;delete state.book2.rescue;state.book2.wagon=false;state.book2.route='base';note('Dejamos la parada pendiente para seguir la orden.');hud();mirador();
  }]]);return;
 }
 if(!state.flags.forest){say('Elara','Antes de seguir, comprobemos la voz entre las raíces. No dejaremos esa trampa a espaldas de los viajeros.');return;}
 if(!state.flags.monasteryTrail){state.flags.monasteryTrail=true;note('Reconociste el camino al monasterio desde la hornacina.');}hud();
  const options=[['Continuar al monasterio',enterMonastery],['Descansar con Elara',async()=>{await restCinema(false);if(state.place==='bosque')mirador();}],['Seguir explorando el bosque',()=>{}]];
  if(booksEdition){options[0]=['Bajar a las huertas',enterMonastery];say('El camino de la Vigilia','Desde el mirador se distingue la tapia del monasterio. El sendero baja hasta las huertas.',options);return;}
  if(state.flags.iriaJoined&&!state.flags.ensembleCamp)options.unshift(['Reunir al grupo',companionCampfire]);
  say('El camino de la Vigilia','El sendero continúa hasta el patio del monasterio. Puedes avanzar ahora o recuperar fuerzas antes de partir.',options);
}
function enterMonastery(){
 if(state.place!=='bosque'||!state.flags.forest||battle||encounterBusy)return;
 if(booksEdition){
  if(!state.items.includes('Orden de entrega al monasterio')){
   say('Elara','Antes de acercarnos a la tapia, volvamos al carro del bosque. La orden de entrega puede ayudarnos a reconocer el lugar.',[['Volver al sendero',()=>{}]]);
   return;
  }
  if(!state.book2.c03&&!state.book2.ending){
   state.book2.route||='base';
   state.book2.c03={version:1,status:'pending',beat:null,exterior:true};
   save();offerC03();return;
  }
  travel('explanada');return;
 }
 if(!state.flags.monasteryEntered){state.flags.monasteryEntered=true;state.level=Math.max(3,state.level);heroProfile=window.CenizasEquipment.profile(R,character,state);state.hp=heroProfile.max;state.spells=heroProfile.spells;note('Llegaste al Monasterio de Ceniza. Nivel 3: habla con Sereth y busca información sobre Darien.');}
 travel('monasterio');
}
function crossExteriorLedge(up,jump=false){
 const x=jump?536:768;
 const map=rooms.explanada;
 const landing=Nav.surfaceTransition(map,scene.hero,{
  takeoff:{x,y:up?451:395},landing:{x,y:up?395:451},radius:58
 });
 if(!landing)return;
 stop();encounterBusy=true;
 const finish=()=>{
  scene.hero.airHeight=0;
  state.position=landing;
  Sfx?.step('stone');
  encounterBusy=false;
  scene.enter();
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
 if(jump){
  const from={x:scene.hero.x,y:scene.hero.y};
  scene.tweens.addCounter({from:0,to:1,duration:420,onUpdate:t=>{
   const u=t.getValue();
   scene.hero.airHeight=144*u*(1-u);
   scene.hero.setPosition(from.x+(landing.x-from.x)*u,from.y+(landing.y-from.y)*u-scene.hero.airHeight);
   scene.hero.setDepth(scene.hero.y+scene.hero.airHeight);
   if(booksPixel&&scene.hero.walkColumns===8){
    scene.hero.setFrame(scene.hero.atelierId?(up?8:0)+(u<.22?1:u<.75?2:3):(up?24:0)+(u<.22?3:u<.75?4:6));
    scene.hero.walkFrame=null;
   }
  },onComplete:finish});return;
 }
 let priorY=scene.hero.y;
 scene.tweens.add({targets:scene.hero,x:landing.x,y:landing.y,duration:280,ease:'Sine.easeInOut',
  onUpdate:()=>{Motion.frame(scene.hero,0,scene.hero.y-priorY);priorY=scene.hero.y;},onComplete:finish});
}

function bookTwoEnding(){
 if(!booksEdition||state.place!=='explanada'||!state.items.includes('Orden de entrega al monasterio'))return;
 const completed=state.book2?.ending?.version===1;
 const plan=({guide:'Elara marca en la tierra el camino que les enseñó el arriero. ',sealed:'Elara comprueba el cierre del recipiente antes de guardar el fragmento para Ordan. ',rope:'Elara mira hacia el río. Desde aquí ya no se oyen los golpes. ',travellers:'Elara dobla la venda que sobró y la guarda en el bolsillo. ',captives:'Elara deja las medicinas a mano, encima de la orden. '})[state.book2.route]||'';
 say('La marca de la orden',plan+(reviewBooks?'La horqueta indicaba el camino. ':'')+'El dibujo del margen coincide con la marca junto a las huertas: tres rayas bajo un arco. Tras la tapia se oye trabajar. Elara se queda contigo, antes de que nadie salga a recibiros.',[
  [completed?'Cerrar':'Cerrar el Libro II',()=>{
   if(state.book2?.ending?.version===1)return;
   state.book2={...state.book2,ending:{version:1,marker:'arch-three-lines'}};
   note('Libro II: cotejaste la marca de la orden en el exterior del monasterio.');
   hud();
  }]
 ]);
}
const REST_KEY='cenizas-rest-point-v1';
function rest(){if(battle||encounterBusy)return;const point=['taller','embarcadero'].includes(state.place);say(point?'Descansar y guardar':'Un momento de descanso',point?'Recuperarás los PG y la preparación de magia. Este lugar guarda un punto al que puedes volver desde el diario.':'Recuperarás fuerzas, pero este lugar no guarda un punto de regreso.',[['Descansar',()=>restCinema(point)],['Seguir explorando',()=>{}]]);}
async function restCinema(point=false){
 if(battle||encounterBusy)return;stop();encounterBusy=true;
 const cam=scene.cameras.main,zoom=cam.zoom,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const d=document.createElement('dialog');d.className='rest-cinema';d.setAttribute('aria-label','Descanso del grupo');d.innerHTML='<div class="rest-caption"><small>UN ALTO EN EL CAMINO</small><h2>El grupo descansa</h2><p role="status" aria-live="polite"></p><button hidden>Continuar el viaje</button></div>';document.body.append(d);d.addEventListener('cancel',e=>e.preventDefault());d.showModal();
 const line=d.querySelector('p'),title=d.querySelector('h2'),button=d.querySelector('button');
 line.textContent=state.place==='embarcadero'?'El río acompaña el silencio. Elara vigila mientras recuperas el aliento.':state.place==='taller'?'Ordan cierra la puerta. Por un momento, las campanas quedan lejos.':'Elara se sienta a tu lado. Los faroles del monasterio esperan a lo lejos.';
 if(!reduced)cam.zoomTo(zoom*1.12,2000,'Sine.easeInOut');
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
  await pause(3000);d.classList.add('rest-dusk');title.textContent='Las fuerzas regresan';line.textContent='El cansancio cede. Es hora de retomar el camino.';
  await pause(2500);state.hp=heroProfile.max;state.elaraHP=16;state.spells=heroProfile.spells;state.position={x:scene.hero.x,y:scene.hero.y};save();hud();
  let saved=false;if(point){try{localStorage.setItem(REST_KEY,JSON.stringify({v:1,name:rooms[state.place].name,at:Date.now(),state:JSON.parse(JSON.stringify(state))}));saved=true;}catch{/* optional storage/API unavailable; safe fallback */}}
  d.classList.remove('rest-dusk');title.textContent=point?(saved?'Punto de guardado registrado':'No se pudo guardar el punto'):'Descanso completo';line.textContent='PG y preparación de magia recuperados.'+(point?(saved?' Puedes volver a este descanso desde el diario.':' El almacenamiento del dispositivo no está disponible.'):' Este lugar no es un punto de guardado.');button.hidden=false;button.focus();await new Promise(resolve=>button.onclick=resolve);
 }finally{cam.zoom=zoom;d.close();d.remove();encounterBusy=false;stop();}
}
function restoreRest(){let entry;try{entry=JSON.parse(localStorage.getItem(REST_KEY));}catch{/* optional storage/API unavailable; safe fallback */}if(!entry||!R.valid(entry.state)){toast('Todavía no hay un punto de descanso guardado.');return;}close('paper');say('Volver al último descanso','Volverás a '+entry.name+'. Se perderán los cambios realizados después de ese descanso.',[['Volver al punto guardado',()=>{try{localStorage.setItem(KEY,JSON.stringify(entry.state));state=entry.state;ready=false;location.reload();}catch{toast('No se pudo recuperar el guardado.');}}],['Conservar mi avance',()=>{}]]);}

async function reunion(){
 if(encounterBusy||battle||state.place!=='plaza'||!state.flags.custodian||state.flags.elara)return;
 scene.ally.setVisible(true);
 await runStage([
 {text:'Elara se acerca al registro. Entre los nombres reconoce el de Darien.',focus:[770,800],moves:[['ally',[[805,820]]]]},
 {text:'Elara: «Si cruzo contigo, dejo de ser lo que fui. Y no sé qué seré después. Pero si no cruzo, sigo siendo lo que fui. Y eso ya no me sirve».',focus:[790,805]},
 {text:'Elara: «Hasta hoy pensé que mi trabajo era que nadie cruzara sin permiso».',focus:[790,805]},
 {text:'«Me equivoqué de lado de la puerta. Iré contigo».',focus:[770,800],moves:[['ally',[[790,790]]]]},
 {text:'Maela: «Dejen una copia conmigo. Estas pruebas no dependerán de que ustedes vuelvan».',focus:[650,790],moves:[['maela',[[535,760],[640,790]]]]}
 ]);
 state.flags.elara=true;save();
 if(c02Pending()){offerC02();return;}
 say('Elara','Busquemos a Darien. Ordan tomará la ruta de servicio.',[['Partir con Elara',()=>travel('bosque')],['Prepararme antes de partir',()=>{}]]);
}

async function plazaBell(){
 if(state.flags.bellPlaza)return;
 state.flags.bellPlaza=true;state.flags.bellSounds=(state.flags.bellSounds||0)+1;note('Una campana breve responde desde la plaza: el Umbral ha reconocido tu llegada.');
 await runStage([{text:'Una campana suena una sola vez sobre Valdara. Nadie la ha tocado.',focus:[770,640]}]);
}
async function plazaArrival(){
 if(state.place!=='plaza')return;
 try{
  await plazaBell();
  await runStage([
   {text:'Un escriba se lleva los avisos de búsqueda. Maela le cierra el paso.',focus:[1000,755],moves:[['depot',[[1040,760],[960,800]]],['maela',[[535,760],[650,825],[900,820]]]]},
   {text:'Escriba: «No figura ningún residente con ese nombre».',focus:[940,800]},
   {text:'Maela: «Entonces el registro necesita un médico, porque yo le vendé la mano».',focus:[900,820]},
   {text:'El escriba regresa al depósito. Maela conserva un aviso.',focus:[1000,760],moves:[['depot',[[1040,760],[1100,650]]]]},
   {text:'Maela vuelve junto a la fuente. La cera de tu carta sigue caliente.',focus:[620,770],moves:[['maela',[[650,825],[535,760],[520,610]]]]}
  ]);
  say('Valdara abre sus puertas','Habla con Maela junto a la fuente.',[['Explorar la plaza',()=>{}],['Revisar mi personaje',sheet]]);
 }catch(error){console.error('plazaArrival',error);encounterBusy=false;toast('La llegada a la plaza continúa sin la cinemática visual.');}
}
async function openChest(){
 const chest=window.CenizasChest;if(state.place!=='lindero'||battle||encounterBusy)return;
 if(Math.hypot(scene.hero.x-800,scene.hero.y-340)>120||!Nav.clear(rooms.lindero,scene.hero,{x:800,y:340})){toast('Entra al claro por el desvío y acércate al cofre.');return;}
 if(chest.status(state)==='empty'){say('Cofre vacío','Ya recogiste las provisiones y el medallón.');return;}
 if(chest.status(state)==='sealed'){
  const result=await Dice.show({title:'Suerte · cofre del claro',detail:'1d20 sin modificadores. 11–20: acceso directo. 1–10: debes vencer al Centinela del claro antes de abrir. Regla de suerte propia del juego; la tirada queda guardada. Puedes salir sin tirar.',optional:true,resolve:()=>{const d=chest.luck(state,roll());const summary=`Suerte: ${d} / 20 · ${d>=11?'El sello se libera.':'El Centinela del claro despierta.'}`;note(summary);return {dice:[{sides:20,value:d}],summary};}});if(!result)return;
 }
 if(chest.status(state)==='guarded'){revealEncounter({id:'chest-guardian',kind:'sentinel',flag:'chestDefeated',x:850,y:345,title:'Centinela del claro',text:'La cerradura vibra. El pequeño guardián de piedra se levanta entre las raíces y protege el cofre.',detail:'MB01 · 22 PG · CA 14. Sus golpes y pulsos se anuncian un turno antes; derrótalo para abrir el cofre.'});return;}
 say('El cofre está accesible','Contiene 25 Brasas, dos pociones de curar heridas leves y un medallón de la Vigilia sin efectos de combate.',[['Recoger el botín',()=>{if(!chest.collect(state))return;note('Cofre del claro: 25 Brasas, dos pociones y medallón de la Vigilia.');scene.enter();hud();say('Provisiones recuperadas','Guardas el botín en la mochila. El cofre queda vacío.');}],['Dejarlo para después',()=>{}]]);
}
const forestEncounters=[
 {id:'mill-river',place:'molino',flag:'millEcho1',visible:true,x:500,y:720,radius:120,kind:'whisper',variant:'river-wisp',enemyName:'Náyade de la compuerta',title:'Un murmullo en el desfiladero',text:'Las piedras devuelven una voz que no es tuya. Una Náyade de la compuerta se interpone en el camino hacia la carga.'},
 {id:'mill-wheel',place:'molino',flag:'millEcho2',visible:true,x:1010,y:420,radius:120,kind:'whisper',variant:'candle-imp',enemyName:'Diablillo de la rueda',title:'La rueda que no gira',text:'La rueda del molino está quieta, pero oyes su crujido. Un Diablillo de la rueda salta entre los suministros.'},
 {id:'lindero-raices',place:'lindero',flag:'edgeRoots',visible:true,x:510,y:720,radius:105,kind:'whisper',variant:'thorn-goblin',enemyName:'Trasgo de espinas',title:'Ceniza bajo las hojas',text:'Algo se mueve entre las raíces. Un Trasgo de espinas emerge junto al fragmento de campana.'},
 {id:'lindero-campana',place:'lindero',flag:'edgeBell',visible:true,x:1050,y:415,radius:100,kind:'whisper',variant:'mirror-shade',enemyName:'Sombra de espejo',title:'El fragmento responde',text:'Oyes tus propios pasos repetidos desde los matorrales. Una Sombra de espejo toma forma frente a Elara.'},
 {id:'roots',place:'bosque',flag:'forest',visible:false,x:490,y:420,radius:65,kind:'whisper',variant:'bell-moth',enemyName:'Polilla campana',title:'Una voz entre las raíces',text:'«Elara… ven». La voz de Darien sale de las raíces. Una Polilla campana bate las alas sobre el sendero.'},
 {id:'molino-ember-wolf',place:'molino',flag:'emberWolf',visible:false,x:700,y:580,radius:90,kind:'whisper',variant:'ember-wolf',enemyName:'Lobo de brasa',title:'Huellas encendidas',text:'Las huellas humean sobre la piedra. Un Lobo de brasa protege el desvío del molino.',detail:'E03 · Lobo de brasa: 12 PG, CA 13. Sus zarpas dejan una quemadura breve.'},
 {id:'bosque-marsh-hag',place:'bosque',flag:'marshHag',visible:false,x:600,y:550,radius:105,kind:'whisper',variant:'marsh-hag',enemyName:'Bruja del pantano',title:'El agua que murmura',text:'El barro se levanta como una figura. La Bruja del pantano guarda el sendero que lleva al claro.',detail:'E04 · Bruja del pantano: 12 PG, CA 13. Escucha el ritmo de sus palabras antes de atacar.'},
 {id:'bosque-willow-spirit',place:'bosque',flag:'willowSpirit',visible:false,x:1400,y:435,radius:105,kind:'whisper',variant:'willow-spirit',enemyName:'Espíritu del sauce',title:'La rama que recuerda',text:'Las ramas se inclinan hacia el sendero del monasterio. Un Espíritu del sauce protege la salida del bosque.',detail:'E04b · Espíritu del sauce: 12 PG, CA 13. Sus hojas repiten el último sonido del valle.'},
 {id:'molino-redcap-miner',place:'molino',flag:'redcapMiner',visible:false,x:1030,y:350,radius:90,kind:'whisper',variant:'redcap-miner',enemyName:'Minero capirrojo',title:'El túnel rojo',text:'Un pico golpea la roca desde el túnel. El Minero capirrojo no quiere que nadie alcance la compuerta.',detail:'E05 · Minero capirrojo: 12 PG, CA 13. El eco de su pico anuncia cada golpe.'},
 {id:'embarcadero-drowned-knight',place:'embarcadero',flag:'drownedKnight',visible:false,x:800,y:580,radius:105,kind:'whisper',variant:'drowned-knight',enemyName:'Caballero ahogado',title:'La armadura en el muelle',text:'El agua se abre y una espada oxidada golpea el embarcadero. El Caballero ahogado reclama el paso.',detail:'E06 · Caballero ahogado: 12 PG, CA 13. Su capa empapada pesa como una cadena.'},
 {id:'taller-fungal-brute',place:'taller',flag:'fungalBrute',visible:false,x:620,y:540,radius:100,kind:'whisper',variant:'fungal-brute',enemyName:'Bruto de hongos',title:'El taller respira',text:'Las esporas llenan la sala. Un Bruto de hongos se despega de la pared y bloquea el banco de Ordan.',detail:'E07 · Bruto de hongos: 12 PG, CA 13. No dejes que su nube tape los dados.'},
 {id:'taller-clockwork-raven',place:'taller',flag:'clockworkRaven',visible:false,x:850,y:620,radius:100,kind:'whisper',variant:'clockwork-raven',enemyName:'Cuervo de engranajes',title:'Alas de cobre',text:'Un mecanismo grazna desde las vigas. El Cuervo de engranajes vigila los planos del Umbral.',detail:'E08 · Cuervo de engranajes: 12 PG, CA 13. Sus alas cortan el aire antes de cada turno.'},
 {id:'criptas-glass-serpent',place:'criptas',flag:'glassSerpent',visible:false,x:790,y:545,radius:105,kind:'whisper',variant:'glass-serpent',enemyName:'Serpiente de vidrio',title:'El reflejo bajo el río',text:'Una línea de luz se desliza entre las lápidas. La Serpiente de vidrio protege el registro hundido.',detail:'E09 · Serpiente de vidrio: 12 PG, CA 13. Su cuerpo refleja el último ataque fallido.'},
 {id:'monasterio-frost-revenant',place:'monasterio',flag:'frostRevenant',visible:false,x:880,y:390,radius:105,kind:'whisper',variant:'frost-revenant',enemyName:'Revenante de escarcha',title:'El claustro sin huellas',text:'La escarcha dibuja pasos que nadie dio. Una Revenante de escarcha espera bajo los arcos del monasterio.',detail:'E10 · Revenante de escarcha: 12 PG, CA 13. Su silencio precede a cada tirada.'},
 {id:'archivo-rune-beetle',place:'archivo',flag:'runeBeetle',visible:false,x:830,y:445,radius:95,kind:'whisper',variant:'rune-beetle',enemyName:'Escarabajo rúnico',title:'El sello que camina',text:'Un sello se desprende del pergamino. El Escarabajo rúnico defiende las cajas del archivo.',detail:'E11 · Escarabajo rúnico: 12 PG, CA 13. Sus runas cambian cuando termina el turno.'},
 {id:'enfermeria-ash-drake',place:'enfermeria',flag:'ashDrake',visible:false,x:1210,y:395,radius:105,kind:'whisper',variant:'ash-drake',enemyName:'Draco de ceniza',title:'La campana rota',text:'Una chispa cae sobre las camas vacías. El Draco de ceniza custodia la cuerda de la campana.',detail:'E12 · Draco de ceniza: 12 PG, CA 13. Sus alas levantan ceniza, pero los dados siguen visibles.'},
 {id:'capilla-iron-boar',place:'capilla',flag:'ironBoar',visible:false,x:760,y:365,radius:105,kind:'whisper',variant:'iron-boar',enemyName:'Jabalí de hierro',title:'El portón abollado',text:'El portón se dobla hacia dentro. Un Jabalí de hierro embiste desde el patio de la capilla.',detail:'E13 · Jabalí de hierro: 12 PG, CA 13. Espera a que se anuncie su embestida.'},
 {id:'montana-umbral-spider',place:'montana',flag:'umbralSpider',visible:false,x:690,y:535,radius:105,kind:'whisper',variant:'umbral-spider',enemyName:'Araña umbría',title:'La seda del paso',text:'Hilos negros cruzan el sendero. Una Araña umbría desciende de la roca y corta la ruta al paso.',detail:'E14 · Araña umbría: 12 PG, CA 13. Su sombra se mueve antes que su cuerpo.'},
 {id:'antesala-ash-warden',place:'antesala',flag:'ashWarden',visible:false,x:545,y:535,radius:105,kind:'whisper',variant:'ash-warden',enemyName:'Guardián de pavesas',title:'El atril encendido',text:'El atril arde sin consumirse. Un Guardián de pavesas se forma entre las páginas de la Vigilia.',detail:'E15 · Guardián de pavesas: 12 PG, CA 13. La ceniza responde a cada resultado.'},
 {id:'umbral-rootbound-sentinel',place:'umbral',flag:'rootboundSentinel',visible:false,x:1030,y:600,radius:105,kind:'whisper',variant:'rootbound-sentinel',enemyName:'Centinela de raíces',title:'La raíz que vigila',text:'Las raíces abrazan el último corredor. Un Centinela de raíces se interpone antes del ancla.',detail:'E16 · Centinela de raíces: 12 PG, CA 13. El combate sigue siendo por turnos, sin casillas.'}
];
let bellApproachOffered=false;
function clearEnemyPreviews(){for(const group of scene?.enemyPreviews||[])group.destroy(true);if(scene)scene.enemyPreviews=[];}
 function previewName(e){return e.enemyName|| (e.kind==='ash'?'Guardián de ceniza':e.kind==='sentinel'?'Centinela':'Eco del murmullo');}
function drawEnemyPreviews(){if(!scene)return;clearEnemyPreviews();const list=forestEncounters.filter(e=>e.visible&&e.place===state.place&&!state.flags[e.flag]);for(const e of list){const p=Nav.safe(rooms[state.place],{x:e.x,y:e.y}),kind=['sentinel','ash'].includes(e.kind)?'forest-sentinel':'forest-echo',group=scene.add.container(p.x,p.y),halo=scene.add.ellipse(0,24,140,42,0x100d18,.6).setStrokeStyle(2,0xe89b6d,.55),sprite=scene.add.image(0,0,kind).setFrame(kind==='forest-sentinel'?'__BASE':'idle').setOrigin(.5,.95).setDisplaySize(125,125),badge=scene.add.text(0,-108,'⚔ ENEMIGO VISIBLE',{fontFamily:'system-ui',fontSize:'11px',fontStyle:'bold',color:'#ffe3b0',backgroundColor:'#17222add',padding:{left:7,right:7,top:4,bottom:4},stroke:'#17222a',strokeThickness:3}).setOrigin(.5),label=scene.add.text(0,-136,previewName(e),{fontFamily:'system-ui',fontSize:'13px',color:'#ffe3b0',stroke:'#17222a',strokeThickness:4}).setOrigin(.5),hit=scene.add.zone(0,-30,180,200).setInteractive({useHandCursor:true});hit.on('pointerdown',()=>{if(Math.hypot(scene.hero.x-p.x,scene.hero.y-p.y)<=180&&Nav.clear(rooms[state.place],scene.hero,{x:p.x,y:p.y}))revealEncounter(e);else toast('Acércate al enemigo visible para enfrentarlo.');});if(booksPixel){
 const texture='pixel-enemy-'+(e.variant||e.kind);
 if(scene.textures.exists(texture))sprite.setTexture(texture,0).setOrigin(.5,60/64).setDisplaySize(124,124);
 if(rosterMode&&sprite.texture.key===texture)window.CenizasAtelier.creature(sprite);
 halo.setPosition(0,0).setScale(.68,.53);
 badge.setVisible(false);
 label.setY(-120);
}group.add([halo,sprite,badge,label,hit]);group.setDepth(p.y+30);scene.tweens.add({targets:[halo,badge],alpha:.55,duration:850,yoyo:true,repeat:-1});scene.enemyPreviews.push(group);}}
function checkForestEncounter(sc){if(sample)return false;if(state.place==='montana'&&!state.flags.bellCinemaSeen&&!bellApproachOffered&&Math.hypot(sc.hero.x-690,sc.hero.y-535)<155){bellApproachOffered=true;mountainVoice();return true;}const e=forestEncounters.find(e=>(!booksEdition||e.id!=='roots')&&e.place===state.place&&!state.flags[e.flag]&&Math.hypot(sc.hero.x-e.x,sc.hero.y-e.y)<e.radius);if(!e)return false;revealEncounter(e);return true;}
function revealEncounter(e){if(encounterBusy||battle||modal()||state.flags[e.flag])return;
 if(advancedForest&&e.id==='bosque-willow-spirit'){
  say(e.title,e.text,[['Enfrentar al Espíritu del sauce',()=>startBattle(e.kind,e)],['Retroceder',()=>{state.position=Nav.safe(rooms.bosque,{x:1490,y:535});scene.enter();save();}]]);return;
 }stop();encounterBusy=true;clearEnemyPreviews();const p=Nav.safe(rooms[state.place],{x:e.x,y:e.y});scene.encounterSprite?.destroy();const sprite=scene.encounterSprite=scene.add.image(p.x,p.y+24,['sentinel','ash'].includes(e.kind)?'forest-sentinel':'forest-echo').setFrame(['sentinel','ash'].includes(e.kind)?'__BASE':'idle').setOrigin(.5,.95).setDisplaySize(125,125).setAlpha(.05).setDepth(p.y+1);
 if(rosterMode){
  const key='pixel-enemy-'+(e.variant||e.kind||'whisper');
  if(scene.textures.exists(key))window.CenizasAtelier.creature(sprite.setTexture(key,0));
 }
 scene.tweens.add({targets:sprite,alpha:1,y:p.y,duration:consolidated?440:2600,repeat:0});scene.cameras.main.shake(180,.002);scene.time.delayedCall(consolidated?600:5200,()=>{encounterBusy=false;const fightLabel=e.enemyName?'Enfrentar a '+e.enemyName:e.kind==='ash'?'Enfrentar al Guardián':['sentinel','ash'].includes(e.kind)?'Enfrentar al centinela':'Enfrentar al eco';say(e.title,e.text+'\n\n'+(e.detail||'E02 · Eco del murmullo: 12 PG, CA 13. Puedes combatir o aislar su foco con el paño disponible.'),[[fightLabel,()=>{sprite.destroy();startBattle(e.kind||'whisper',e);}],['Retroceder',()=>{sprite.destroy();const back=state.place==='montana'?{x:690,y:715}:state.place==='capilla'?{x:770,y:760}:state.place==='enfermeria'?{x:760,y:700}:state.place==='molino'?{x:e.x-160,y:e.y+120}:['sentinel','ash'].includes(e.kind)?{x:980,y:440}:state.place==='lindero'?{x:e.x-140,y:e.y+85}:{x:610,y:580};state.position=Nav.safe(rooms[state.place],back);scene.enter();}] ]);});}
function prepareSideBattle(b,{restoring=false}={}){if(!b?.s)return;/* state.experimentalArena is the one source of truth for a new encounter; a restored combat keeps its serialized mode. */const tactical=restoring?b.s.experimentalArena===true:state.experimentalArena===true;b.setArenaMode?.(tactical);if(!restoring)b.setExperimentalTactics?.(tactical);state.experimentalArena=tactical;if(restoring)return;if(!tactical){b.s.noBoard=true;if(b.s.kind==='coro')return;const hero=b.s.units.find(u=>u.id==='hero');if(!hero)return;hero.x=1;hero.y=2;b.s.units.filter(u=>u.team==='party'&&u.id!=='hero').forEach((ally,i)=>{ally.x=1;ally.y=3+i;});b.s.units.filter(u=>u.team==='enemy').forEach((u,i)=>{u.x=2+Math.min(i,2);u.y=2+(i%2);});return;}b.s.noBoard=false;const party=b.s.units.filter(u=>u.team==='party');const foes=b.s.units.filter(u=>u.team!=='party');party.forEach((unit,i)=>{const zone=['rear','middle','front'][Math.min(i,2)],z=Tactical?.ZONES?.[zone];if(z){unit.x=z.x;unit.y=2+i;}});foes.forEach((unit,i)=>{const zone=['front','middle','rear'][Math.min(i,2)],z=Tactical?.ZONES?.[zone];if(z){unit.x=z.x;unit.y=1+i;}});}
function syncTechLearning(){const learned=new Set(Array.isArray(state.techsLearned)?state.techsLearned:["provocar"]);if(state.flags.iriaJoined||state.flags.forest)learned.add("filoUmbrio");if(state.flags.workshop||state.flags.ordanMet)learned.add("llamaArcana");if(state.flags.darienMet&&state.flags.iriaJoined)learned.add("sombraDoble");if(state.flags.elara)learned.add("elaraCombo");state.techsLearned=[...learned];}
 function startBattle(kind,encounter=null,chosen=false,practice=false){if(battle)return;syncTechLearning();if(state.flags.elara&&['whisper','sentinel','ash','coro','j04'].includes(kind)&&!chosen){say('¿Cómo peleará Elara?',`Elara seguirá acompañándote. ${state.experimentalArena?'Arena táctica experimental activa.':'Arena publicada activa.'} Elige si actuará por su cuenta o si darás sus órdenes durante este combate. Puedes cambiarlo en su turno.`,[['Elara actúa automáticamente',()=>{state.elaraMode='auto';save();startBattle(kind,encounter,true);}],['Yo controlo a Elara',()=>{state.elaraMode='manual';save();startBattle(kind,encounter,true);}] ]);return;}if(!practice&&consolidated){
 const definition=sceneEncounters.definition(state.place,kind,encounter);
 if(definition){
  const spot=rooms[state.place].spots.find(entry=>entry[0]===definition.spot);
  const placements=kind==='j04'?null:sceneEncounters.formation(Nav,rooms[state.place],scene.hero,definition.anchor||(spot?{x:spot[2],y:spot[3]}:null));
  if(kind==='j04'||placements){startJ04Pilot(kind,encounter,{...definition,placements});return;}
 }
}
if(!practice&&(kind==='j04'&&canPilotJ04()||advancedForest&&state.place==='bosque'&&encounter?.id==='bosque-willow-spirit')){
 startJ04Pilot(kind,encounter);return;
}autoOnce=false;const checkpoint=JSON.parse(JSON.stringify(state));delete checkpoint.checkpoint;checkpoint.combat=null;state.checkpoint=checkpoint;battle=kind==='coro'?new window.CenizasUmbralBattle(heroProfile,state):new R.Battle(kind,heroProfile,state);battle.hero.playableId=character?.playableId||null;if(encounter){battle.s.encounter=encounter;battle.setVariant?.(encounter.variant,encounter);}prepareSideBattle(battle);battle.s.practice=!!practice;battle.s.targetId ||= battle.enemy.id;state.combat=battle.s;stop();$('battle').hidden=false;document.body.classList.add('fighting');autoAt=performance.now()+1000;window.CenizasBattleVisuals.reset();renderBattle();save();showCombatRolls('Iniciativa');}
 function canPilotJ04(){
 return pilotJ04&&J04&&(!booksEdition||state.flags.supplies&&!state.book2.c03)&&state.place==='bosque'&&!state.book2?.j04Closure;
}
function drawJ04Preview(){
 scene.j04Preview?.destroy();
 scene.j04Preview=null;
 $('scene').dataset.j04='none';
 scene.willowPreview?.destroy();scene.willowPreview=null;
 if(advancedForest&&state.place==='bosque'&&!state.flags.willowSpirit&&!battle){
  const encounter=forestEncounters.find(e=>e.id==='bosque-willow-spirit');
  const sprite=scene.willowPreview=J04.visibleEnemy(scene,Nav,rooms.bosque,{x:encounter.x,y:encounter.y},booksPixel?'pixel-enemy-willow-spirit':'forest-willow');
  if(rosterMode)window.CenizasAtelier.creature(sprite);
  sprite.setInteractive({useHandCursor:true}).on('pointerdown',()=>{
   if(Math.hypot(scene.hero.x-sprite.x,scene.hero.y-sprite.y)<=145&&Nav.clear(rooms.bosque,scene.hero,sprite))revealEncounter(encounter);
   else toast('Acércate al sauce para enfrentarlo.');
  });
 }
 if(!canPilotJ04()||!state.flags.forest||battle)return;
 $('scene').dataset.j04='visible';
 const sprite=scene.j04Preview=J04.visibleEnemy(scene,Nav,rooms.bosque,J04.anchor,booksPixel?'pixel-enemy-j04':'forest-echo');
 sprite.setInteractive({useHandCursor:true});
 if(rosterMode){
  // Keep the previous tap target even with the wider silhouette.
  window.CenizasAtelier.root(sprite,scene.hero.x>sprite.x,0);
  sprite.input.hitArea.setTo(40,8,160,160);
 }
 sprite.on('pointerdown',()=>{
  if(Math.hypot(scene.hero.x-J04.anchor.x,scene.hero.y-J04.anchor.y)>155||
     !Nav.clear(rooms.bosque,scene.hero,J04.anchor)){toast('Acércate al Nudo para iniciar el encuentro.');return;}
  interact('j04');
 });
}
function startJ04Pilot(kind,encounter,profile){
 const checkpoint=JSON.parse(JSON.stringify(state));
 delete checkpoint.checkpoint;
 checkpoint.combat=null;
 state.checkpoint=checkpoint;
 let randomState=J04.seed();
 const rng=n=>{randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState%n+1;};
 battle=new R.Battle(kind,heroProfile,{...state,atbMode:'turn',experimentalArena:false,experimentalTactics:false},rng);
 if(encounter){battle.s.encounter=encounter;battle.setVariant(encounter.variant,encounter);}
 if(profile){
  battle.s.sceneProfile='campaign';
  battle.s.encounterPolicy=profile.policy;
  battle.s.scenePlacement=profile.placements;
 }
 if(advancedForest){
  battle.s.forestAdvanced=true;
  if(!profile||profile.policy==='forest'){
  battle.enemy.weak=kind==='j04'?'fire':'arcane';
  battle.enemy.resist=kind==='j04'?'slash':'piercing';
  }
  if(state.flags.elara){
   const combo={Guerrero:'elaraCombo',Mago:'convergenciaCeniza',Pícaro:'caceriaSincronizada'}[battle.hero.class];
   if(combo&&!battle.s.techsLearned.includes(combo))battle.s.techsLearned.push(combo);
  }
 }
 battle.hero.playableId=character?.playableId||null;
 battle.s.noBoard=true;
 battle.s.targetId=battle.enemy.id;
 mountJ04Pilot(null,randomState);
}
function mountJ04Pilot(saved,randomState){
 stop();
 scene.missionMarker?.setVisible(false);
 clearEnemyPreviews();
 const willow=battle.s.encounter?.id==='bosque-willow-spirit';
 const onTrail=battle.s.kind==='j04';
 const place=state.place,map=rooms[place];
 const variant=battle.s.encounter?.variant;
 const texture=variant&&scene.textures.exists('scene-enemy-'+variant)?'scene-enemy-'+variant:null;
 const placement=battle.s.scenePlacement;
 const preview=willow?scene.willowPreview:onTrail?scene.j04Preview:null;
 const other=willow?scene.j04Preview:scene.willowPreview;
 if(!onTrail&&!willow)scene.j04Preview?.destroy();
 preview?.disableInteractive();
 other?.destroy();
 scene.j04Preview=null;scene.willowPreview=null;
 $('scene').dataset.j04='active';
 document.body.classList.add('fighting','j04-in-scene');
 $('battle').hidden=true;
 sceneFight=J04.mount({scene,battle,nav:Nav,room:map,motion:Motion,allies:NPCs,sfx:Sfx,
  auto:elaraAutomatic,tactic:()=>state.tactic,timing:()=>state.timingMode!=='off',
  enemySprite:preview,saved,returning:Boolean(saved),returnPoint:onTrail?C03_RETURN:Nav.safe(map,state.position||scene.hero),randomState,
  center:placement?{x:(placement.hero.x+placement.enemy.x)/2,y:(placement.hero.y+placement.enemy.y)/2-44}:willow?{x:1441,y:479}:undefined,
  placements:placement||(willow?{hero:{x:1454,y:485},elara:{x:1469,y:500},enemy:{x:1417,y:453}}:undefined),
  enemyTexture:rosterMode?'pixel-enemy-'+(variant||battle.s.kind):willow?'forest-willow':texture||(['custodian','ash','sentinel'].includes(battle.s.kind)?'forest-sentinel':undefined),
  store:record=>{battle.s.j04Scene=record;save();},
  finish:async()=>{sceneFight=null;document.body.classList.remove('j04-in-scene');await finishBattle();if(!onTrail&&state.place===place)scene.enter();}
 });
 hud();
}
function bindBattleTargets(s,a){const stage=$('battle-stage'),playable=!!a&&a.team==='party'&&!(a.id==='elara'&&elaraAutomatic())&&!s.result&&!elaraBusy,prompt=$('battle-prompt');if(prompt)prompt.textContent=s.result?'Elige Continuar para volver a la historia.':a.team==='enemy'?'El enemigo prepara su ataque…':a.id==='elara'&&elaraAutomatic()?'Elara sigue su táctica automática.':s.action?'Elige un objetivo y una orden. Los dados del cielo resolverán el ataque.':'Acción utilizada. Termina el turno cuando estés listo.';stage?.querySelectorAll('.battle-actor').forEach(n=>{const u=s.units.find(v=>v.id===n.dataset.unit);n.onclick=e=>{e.stopPropagation();if(!u||u.hp<=0||!playable)return;if(u.team!=='party'){s.targetId=u.id;if(s.kind==='coro')battle.select(u.id);toast(`Objetivo fijado: ${u.name}`);renderBattle();save();}};n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.click();}};});}
  function toggleArenaMode(){if(!battle||battle.s.result)return;if(battle.s.round>1||battle.s.history?.length>battle.s.units.length||battle.s.action!==true||battle.s.block?.status==='pending'||enemyBusy||modal()||elaraBusy||performance.now()<moveAt){toast('La arena se elige antes de iniciar el encuentro.');return;}state.experimentalArena=!state.experimentalArena;prepareSideBattle(battle);state.combat=battle.s;save();renderBattle();toast(state.experimentalArena?'Arena táctica experimental activada.':'Arena publicada activada.');}
  function renderBattle(){if(!battle)return;const s=battle.s,a=battle.actor;s.targetId ||= battle.enemy.id;hud();let stateLabel=$('turn-state');if(!stateLabel){stateLabel=document.createElement('span');stateLabel.id='turn-state';stateLabel.className='turn-state';stateLabel.setAttribute('aria-live','polite');const turn=$('turn');turn?.parentNode?.insertBefore(stateLabel,turn);}stateLabel.textContent=s.result?'FIN DEL ENCUENTRO':a.team==='enemy'?'ENEMIGO':(a.id==='elara'&&elaraAutomatic())?'ALIADA (IA)':'TU TURNO';$('turn').textContent=s.result==='victory'?'Encuentro resuelto':s.result==='defeat'?'El viaje se interrumpe':`${a.name} · ronda ${s.round}`;$('economy').textContent=s.result?'':`${s.action?'1 acción disponible':'Acción utilizada'} · ${s.experimentalArena?'arena táctica experimental':'arena publicada'}`;
  const warning=s.warning;$('warning').textContent=warning?(warning.type==='radius'?'El enemigo prepara un pulso de ceniza.':warning.type==='j04-sweep'?'El Nudo prepara un barrido de raíces.':warning.type==='pulse'?'El enemigo anuncia una descarga.':'El enemigo prepara un golpe.'):(s.kind==='ash'?'Desactiva los dos soportes y acciona la palanca. También puedes atacar al Guardián.':s.kind==='echo'?'Cierra la válvula para disipar al Eco.':s.kind==='sentinel'?'Derrota al Centinela; sus golpes se anuncian antes de caer.':s.kind==='custodian'?'Cierra las dos ruedas o derrota al Custodio.':s.kind==='j04'?'Aísla los focos de cerámica y pizarra, o golpea al Nudo.':'Resuelve el encuentro o activa el mecanismo disponible.');
  if(s.kind==='coro')$('warning').textContent=(warning?'El Coro prepara una descarga. ':'')+(s.units.some(u=>u.warning)?'La armadura prepara un golpe. ':'')+(battle.powered?'Desactiva los conductores.':s.names<2?'Libera los nombres.':'El ancla está expuesta: atácala o fractura sus abrazaderas.')+(s.serethRescued?' Sereth está a salvo.':'');
 window.CenizasBattleVisuals.render(s,state.place);bindBattleTargets(s,a);
 const elaraTurn=a.id==='elara'&&!s.result;$('elara-controls').hidden=!elaraTurn;$('control-mode').textContent=elaraAutomatic()?'Tomar control manual':'Modo automático';$('tactic').value=state.tactic;
   const pref=document.querySelector('.battle-preference');if(pref&&!$('atb-mode')){const label=document.createElement('label');label.className='battle-mode';label.textContent='Ritmo ';const mode=document.createElement('select');mode.id='atb-mode';mode.setAttribute('aria-label','Ritmo del combate');mode.innerHTML='<option value="turn">Turnos</option><option value="active">Activo</option>';mode.value=state.atbMode==='active'?'active':'turn';mode.onchange=()=>{state.atbMode=mode.value;save();toast(mode.value==='active'?'Ritmo activo: las decisiones se encadenan más rápido.':'Ritmo por turnos: pausa entre acciones.');};label.append(mode);pref.append(label);const timingLabel=document.createElement("label");timingLabel.className="battle-mode";timingLabel.textContent="Timing ";const timing=document.createElement("select");timing.id="timing-mode";timing.setAttribute("aria-label","Ayuda de timing de ataques");timing.innerHTML="<option value=\"standard\">Pulso activo</option><option value=\"off\">Sin timing</option>";timing.value=state.timingMode==="off"?"off":"standard";timing.onchange=()=>{state.timingMode=timing.value;save();toast(timing.value==="off"?"Timing desactivado: las animaciones se resuelven solas.":"Timing activo: pulsa en el pulso para ganar precisión.")};timingLabel.append(timing);pref.append(timingLabel);const arena=document.createElement('button');arena.type='button';arena.className='battle-mode arena-toggle';arena.id='arena-toggle';arena.textContent='Arena: '+(state.experimentalArena?'táctica (prueba)':'publicada');arena.onclick=toggleArenaMode;pref.append(arena);}const arenaToggle=$('arena-toggle');if(arenaToggle)arenaToggle.textContent='Arena: '+(state.experimentalArena?'táctica (prueba)':'publicada');const controls=$('combat-actions');controls.replaceChildren();function button(label,fn,disabled=false,reason=''){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;if(reason){b.title=reason;b.setAttribute('aria-label',`${label}. ${reason}`);const hint=document.createElement('small');hint.className='action-reason';hint.textContent=reason;b.append(hint);}controls.append(b);}
 if(s.result){button(s.result==='victory'?'Continuar':'Volver al punto seguro',finishBattle);return;}
 const playable=a.team==='party'&&!(a.id==='elara'&&elaraAutomatic());
  const livingTargets=s.units.filter(u=>u.team!=='party'&&u.hp>0);
  if(livingTargets.length){
   const targetLabel=document.createElement('label');targetLabel.className='battle-target-picker';targetLabel.textContent='Objetivo';
   const select=document.createElement('select');select.id='battle-target';select.setAttribute('aria-label','Objetivo de ataque');
   for(const u of livingTargets){const o=document.createElement('option');o.value=u.id;o.textContent=`${u.name} · ${Math.max(0,u.hp)}/${u.max} PG`+(u.id==='enemy'&&s.names<2?' · protegido':'');o.selected=s.targetId===u.id;select.append(o);}
   select.value=s.targetId;select.disabled=!playable;select.onchange=()=>{s.targetId=select.value;if(s.kind==='coro')battle.select(select.value);renderBattle();save();};targetLabel.append(select);controls.append(targetLabel);
   const targetStatus=document.createElement('small');targetStatus.id='battle-target-status';targetStatus.textContent=`Objetivo fijado: ${livingTargets.find(u=>u.id===s.targetId)?.name||livingTargets[0].name} · ${Math.max(0,livingTargets.find(u=>u.id===s.targetId)?.hp??livingTargets[0].hp)}/${livingTargets.find(u=>u.id===s.targetId)?.max??livingTargets[0].max} PG`;controls.append(targetStatus);
  }
  if(s.kind==='coro'){
   button('Apagar conductor',()=>act('mechanism'),!playable||!s.action||!battle.powered);
  button('Liberar nombres '+s.names+'/2',()=>act('names'),!playable||!s.action||battle.powered||s.names>=2);
  button('Soltar ancla '+s.fracture+'/2',()=>act('fracture'),!playable||!s.action||s.names<2);
  button(s.serethRescued?'Sereth a salvo':'Rescatar a Sereth',()=>act('rescue'),!playable||!s.action||battle.powered||s.serethRescued);
 }

   if(s.experimentalArena&&playable){const positions=battle.availablePositions(a).filter(position=>!position.current);for(const position of positions)button(`Mover a ${position.label}`,()=>{if(battle.moveZone(position.id)){after();}},!s.action||s.movement<1,'Moverse consume 1 punto de movimiento; las zonas no contiguas requieren pasos intermedios.');}
   const target=s.units.find(u=>u.id===s.targetId)||battle.enemy,attackInRange=s.experimentalArena?battle.canTarget(target,a.range??1):s.noBoard||R.distance(a,target)<=(a.range??1),missileInRange=s.experimentalArena?battle.canTarget(target,a.missileRange??4):s.noBoard||R.distance(a,target)<=(a.missileRange??4);
  button('Atacar',()=>act('attack'),!playable||!s.action||!attackInRange);
  if(a.power)button('Ataque poderoso',()=>act('power'),!playable||!s.action||!attackInRange);
 const rule=CD?.subclassRules?.[a.subclass]||{};
 const reason=(cost=0,extra='')=>!playable?'Disponible en tu turno.':!s.action?'Ya usaste tu acción.':cost&&(s.pi||0)<cost?`Necesitas ${cost} PI.`:extra;
 if(rule.action==='provocar')button(rule.combatName||'Provocar',()=>act('tech',{techId:'provocar'}),!playable||!s.action||(s.pi||0)<(rule.combatCost||1),reason(rule.combatCost||1));
 if(rule.action==='furia')button(rule.combatName||'Furia de ceniza',()=>act('furia'),!playable||!s.action||(s.pi||0)<(rule.combatCost||1),reason(rule.combatCost||1));
 if(rule.action==='finta')button(rule.combatName||'Finta de sombra',()=>act('finta'),!playable||!s.action,reason(0));
 if(rule.action==='marcar')button(rule.combatName||'Marcar objetivo',()=>act('marcar'),!playable||!s.action||s.markedTarget===target.id,reason(0,s.markedTarget===target.id?'El objetivo ya está marcado.':''));
 if(a.class==='Mago'){if(rule.action==='canalizar')button(rule.combatName||'Canalizar',()=>act('canalizar'),!playable||!s.action||(s.pi||0)<(rule.combatCost||1),reason(rule.combatCost||1));if(rule.action!=='missile')button(`Proyectil (${s.spells})`,()=>act('missile'),!playable||!s.action||s.spells<1||!missileInRange,reason(0,s.spells<1?'No quedan espacios de conjuro.':!missileInRange?'Fuera de alcance.':''));if(rule.action==='missile')button(rule.combatName||'Proyectil de ceniza',()=>act('missile'),!playable||!s.action||s.spells<1||!missileInRange,reason(0,s.spells<1?'No quedan espacios de conjuro.':!missileInRange?'Fuera de alcance.':''));button('Armadura mágica',()=>act('armor'),!playable||!s.action||!s.spells||s.spellArmor,reason(0,!s.spells?'No quedan espacios de conjuro.':s.spellArmor?'Ya está activa.':''));}
 if(s.kind==='ash'){button('Apagar soporte',()=>act('mechanism'),!playable||!s.action);button('Accionar palanca',()=>act('lever'),!playable||!s.action||s.wheels.length<2);}
 if(s.kind==='whisper')button('Aislar foco',()=>act('mechanism'),!playable||!s.action);
 if(s.kind==='j04')button(s.j04Foci.length?'Aislar foco de pizarra':'Aislar foco de cerámica',()=>act('mechanism'),!playable||!s.action);
 if(['echo','custodian'].includes(s.kind))button(s.kind==='echo'?'Cerrar válvula':'Cerrar rueda',()=>act('mechanism'),!playable||!s.action);
  if(s.kind==='custodian'&&!s.exposed)button('Golpear conducto',()=>act('conduit'),!playable||!s.action);
 button(`Poción (${s.potions})`,()=>act('potion'),!playable||!s.action||s.potions<1||a.hp>=a.max);button('Defender',()=>act('guard'),!playable||!s.action);button('Terminar turno',()=>{battle.end();after();},!playable);
}
 async function cinematicAction(title,defense,resolve,optional=true,automatic=false,action='attack'){stop();const current=battle,attacker=current.actor.id,target=defense?(current.s.units.find(u=>u.team==='party'&&u.hp>0)?.id||'hero'):(current.s.targetId||current.enemy.id),name=current.actor.name;const q=await Cinema.show({attacker,target,action,timing:state.timingMode==="off"?"off":"standard",resolve:options=>{const before=Object.fromEntries(current.s.units.map(u=>[u.id,u.hp]));current.rolls.length=0;current.events.length=0;resolve({...options,precision:!!options?.timed});save();return {changes:Object.fromEntries(current.s.units.map(u=>[u.id,u.hp-before[u.id]])),dice:current.rolls.splice(0),summary:current.events.splice(0).join('\n')};}});if(q){renderBattle();await Dice.show({title:`${name} · ataque`,detail:'Los dados del cielo determinan si el golpe supera la defensa.',combat:true,attack:true,previewDice:q.dice,resolve:()=>q});after();}}
function elaraAutomatic(){return state.elaraMode==='auto'||autoOnce;}
async function autoElara(){
 if(elaraBusy||!battle||modal()||battle.actor.id!=='elara')return;
 const current=battle;autoAt=Infinity;
 if(!current.s.action){autoOnce=false;current.end();after();return;}
 const plan=current.autoPlan(state.tactic);
  if(plan.zone){current.moveZone(plan.zone);renderBattle();save();autoAt=performance.now()+700;return;}
  if(plan.move){current.move(...plan.move);renderBattle();save();autoAt=performance.now()+700;return;}
 elaraBusy=true;
 try{
  if(plan.action==='attack')await cinematicAction('Elara · ataque automático',false,()=>current.act('attack'),false,true);
  else{await Dice.show({title:({potion:'Elara bebe una poción',mechanism:'Elara apaga un conductor',names:'Elara libera los nombres',fracture:'Elara suelta el ancla'})[plan.action]||'Elara adopta defensa total',auto:true,combat:true,resolve:()=>{current.rolls.length=0;current.events.length=0;current.act(plan.action);save();return {dice:current.rolls.splice(0),summary:current.events.splice(0).join('\n')};}});after();}
 }finally{elaraBusy=false;autoAt=performance.now()+2800;}
}
function ensureBattleOverlay(){const stage=$('battle-stage'),header=document.querySelector('.battle-header');if(!stage||!header)return;let meter=$('pi-meter');if(!meter){meter=document.createElement('div');meter.id='pi-meter';meter.className='pi-meter';meter.setAttribute('aria-label','Puntos de impulso del equipo');meter.innerHTML='<span>PI</span><strong id="pi-value">0 / 5</strong><i id="pi-fill"></i>';header.insertBefore(meter,$('turn-order'));}let block=$('block-timing');if(!block){block=document.createElement('div');block.id='block-timing';block.className='block-timing';block.hidden=true;block.innerHTML='<b>¡BLOQUEA!</b><span class="block-track"><i id="block-progress"></i><em id="block-window"></em></span><button id="block-button" type="button">Bloquear ahora <kbd>Espacio</kbd></button><small id="block-status" role="status" aria-live="polite"></small>';stage.append(block);$('block-button').onclick=resolveActiveBlock;}}
 function resolveActiveBlock(){if(!battle?.s.block||battle.s.block.status!=='pending')return null;const now=performance.now(),result=battle.resolveBlock(now-battle.s.block.startedAt),status=$('block-status');if(status)status.textContent=result.quality==='perfect'?'¡Perfecto! −60% daño · +1 PI · +1 al próximo ataque':result.quality==='normal'?'Bloqueo normal · −50% daño · +1 PI':'Fuera de ventana · daño completo';renderBattle();return result;}
 function renderBlockTiming(s){ensureBattleOverlay();const block=$('block-timing');if(!block)return;const pending=!!s.block&&s.block.status==='pending';if(!pending){if(blockTimer){clearInterval(blockTimer);blockTimer=null;}block.hidden=true;return;}block.hidden=false;const started=s.block.startedAt,duration=s.block.duration,clock=performance;const paint=()=>{const current=battle?.s.block;if(!current||current.status!=='pending'){if(blockTimer){clearInterval(blockTimer);blockTimer=null;}return;}const progress=Math.min(1,(clock.now()-started)/duration),fill=$('block-progress'),windowEl=$('block-window');if(fill)fill.style.width=(progress*100)+'%';if(windowEl){windowEl.style.left=(current.windowStart*100)+'%';windowEl.style.width=((current.windowEnd-current.windowStart)*100)+'%';}if(progress>=1)resolveActiveBlock();};paint();if(!blockTimer)blockTimer=setInterval(paint,40);}
function waitForBlock(){return new Promise(resolve=>{const poll=()=>{if(!battle?.s.block||battle.s.block.status!=='pending'){resolve();return;}setTimeout(poll,25);};poll();});}
function refreshCombatHud(){if(!battle)return;ensureBattleOverlay();const s=battle.s,pi=$('pi-value'),fill=$('pi-fill');if(pi)pi.textContent=`${s.pi||0} / ${s.piMax||5}`;if(fill)fill.style.width=((s.pi||0)/(s.piMax||5)*100)+'%';renderBlockTiming(s);const controls=$('combat-actions');if(controls&&battle.actor?.team==='party'&&!controls.querySelector('[data-tech]'))for(const tech of battle.availableTechs?.()||[]){if(tech.id==='provocar'&&battle.actor?.action==='provocar')continue;const b=document.createElement('button');b.type='button';b.dataset.tech=tech.id;b.innerHTML=`<strong>${esc(tech.name)} · ${tech.cost} PI</strong><small>${esc(tech.description||'')}</small>`;b.title=tech.description||'';b.setAttribute("aria-label",`${tech.name}, ${tech.cost} puntos de impulso. ${tech.description||''}`);b.onclick=()=>act('tech',{techId:tech.id});controls.append(b);}}
 async function enemyAction(){if(!battle||modal()||enemyBusy)return;enemyBusy=true;try{const s=battle.s;const threat=s.kind==='coro'?!!s.warning||s.units.some(u=>u.warning):s.experimentalTactics?!!s.warning&&s.warning.type==='behavior':['custodian','sentinel','ash','j04'].includes(s.kind)?!!s.warning&&!s.cancelNext:!s.opening;if(threat){battle.prepareBlock((s.units.find(u=>u.team==='party'&&u.hp>0)||battle.hero).id,{startedAt:performance.now(),clock:'monotonic'});renderBlockTiming(s);await waitForBlock();if(!battle)return;await cinematicAction('Defensa activa',true,o=>battle.enemyTurn(o),false);}else{battle.enemyTurn();after();}}finally{enemyBusy=false;autoAt=performance.now()+2800;}}
 async function act(kind,options={}){if(!battle||modal()||performance.now()<moveAt)return;const target=battle.s.units.find(u=>u.id===battle.s.targetId)||battle.enemy;const attackInRange=battle.s.experimentalArena?battle.canTarget(target,battle.actor.range??1):battle.s.noBoard||R.distance(battle.actor,target)<=(battle.actor.range??1);const missileInRange=battle.s.experimentalArena?battle.canTarget(target,battle.actor.missileRange??4):battle.s.noBoard||R.distance(battle.actor,target)<=(battle.actor.missileRange??4);if((kind==='attack'||kind==='power')&&!attackInRange){toast('El objetivo está fuera de alcance; acércate o cambia de zona.');return;}if(kind==='missile'&&!missileInRange){toast('El objetivo está fuera del alcance del proyectil mágico.');return;}if(kind==='tech'){const tech=CS?.TECHS?.[options.techId];if(!tech)return;await cinematicAction(tech.name,false,o=>battle.act('tech',{techId:options.techId}),true,false,'tech');return;}if(['attack','power','missile'].includes(kind)){await cinematicAction(kind==='missile'?(battle.actor.actionLabel||'Proyectil mágico'):'Ataque de '+battle.actor.name,false,o=>battle.act(kind,o),true,false,kind);return;}const names={attack:'Ataque',power:'Ataque poderoso',missile:'Proyectil mágico',potion:'Poción de curación',conduit:'Golpear el conducto',canalizar:battle.actor.actionLabel||'Canalizar',furia:battle.actor.actionLabel||'Furia de ceniza',guard:'Postura de Guardia'};if(!names[kind]){battle.act(kind,options);after();return;}stop();const result=await Dice.show({title:names[kind],combat:true,detail:'Confirma la acción para tirar. Puedes salir ahora sin gastar tu acción ni recursos.',optional:true,resolve:()=>{battle.rolls.length=0;battle.events.length=0;battle.act(kind,options);save();return {dice:battle.rolls.splice(0),summary:battle.events.splice(0).join('\n')};}});if(result)after();}
function after(){renderBattle();save();autoAt=performance.now()+2800;const last=battle?.s.history.at(-1);if(last)toast(last);showCombatRolls();}
const battleLoot={whisper:5,echo:7,sentinel:10,custodian:15,ash:20,j04:12,coro:30};
 function awardBattleLoot(s){const amount=battleLoot[s.kind]||3;state.gold+=amount;const text=`Botín del encuentro: +${amount} ${CURRENCY}.`;state.log.push(text);state.log=state.log.slice(-100);return text;}
 function knownAllies(){const roster=[['Elara','Guardia de Valdara · compañera de ruta',true,'Acompaña al protagonista y protege a los testigos.'],['Ordan','Campanero · guía del Umbral',state.flags.ordanMet||state.flags.workshop||state.flags.mountainStarted,'Reconstruye el mecanismo y asume su responsabilidad.'],['Iria','Guardabosques · guía de los senderos',state.flags.iriaMet,'Conoce las rutas del bosque y puede unirse al cruce.'],['Darien','Archivista · voz de los cautivos',state.flags.darienMet,'Mantiene unidos a los cautivos y conserva la prueba escrita.'],['Liora','Sanadora de la Vigilia',state.flags.lioraMet||state.flags.captivesFreed,'Acompaña la evacuación y cuida a quienes regresan.'],['Tovin','Barquero del embarcadero',state.flags.tovinMet||state.flags.dockVisited,'Conoce las entregas de la Orden y abastece al grupo.'],['Maela','Testigo y organizadora de Valdara',state.flags.maelaMet||state.flags.branchDone,'Protege los nombres en la plaza y guarda copias del registro.']].filter(x=>x[2]);return `<section class="ally-roster"><h3>Círculo de aliados</h3><p class="muted">La historia se abre según a quién escuchas y quién decide caminar contigo.</p>${roster.map(([name,role,,detail])=>`<article><b>${esc(name)}</b><small>${esc(role)}</small><p>${esc(detail)}</p></article>`).join('')}</section>`;}
function partyCandidates(){return [['elara','Elara','Guerrero · Guardia de Valdara',true],['ordan','Ordan','Guerrero · Campanero del taller',state.flags.ordanMet||state.flags.workshop||state.flags.mountainStarted],['iria','Iria','Pícaro · Guardabosques',state.flags.iriaJoined],['darien','Darien','Mago · Archivista',state.flags.darienMet]].filter(x=>x[3]);}
function partyMenu(){const selected=Array.isArray(state.party)?state.party:['elara'];paper('Compañeros activos',`<p class="muted">Elige hasta dos aliados para el próximo combate. Las técnicas combinadas solo se muestran cuando sus clases están presentes.</p><div class="party-picker">${partyCandidates().map(([id,name,role])=>`<label><input type="checkbox" data-party-id="${id}" ${selected.includes(id)?'checked':''} ${selected.includes(id)&&selected.length===1?'disabled':''}><b>${name}</b><small>${role}</small></label>`).join('')}</div><button id="party-confirm" class="primary">Confirmar grupo</button>`);document.querySelectorAll('[data-party-id]').forEach(input=>input.onchange=()=>{const ids=[...document.querySelectorAll('[data-party-id]:checked')].map(x=>x.dataset.partyId);if(ids.length>2){input.checked=false;toast('Puedes llevar como máximo a dos aliados.');}});$('party-confirm').onclick=()=>{const ids=[...document.querySelectorAll('[data-party-id]:checked')].map(x=>x.dataset.partyId);state.party=ids.length?ids.slice(0,2):['elara'];state.allyHP=state.allyHP||{};save();close('paper');toast(`Grupo activo: ${state.party.map(id=>partyCandidates().find(x=>x[0]===id)?.[1]||id).join(', ')}`);};}
function loseBattleMoney(){if(state.gold<=0)return 0;const amount=Math.min(state.gold,Math.max(1,Math.ceil(state.gold*.25)));state.gold-=amount;state.log.push(`Derrota: pierdes ${amount} ${CURRENCY} en el regreso.`);state.log=state.log.slice(-100);return amount;}
async function forestBell(){if(state.flags.bellForest)return;state.flags.bellSounds=(state.flags.bellSounds||0)+1;state.flags.bellForest=true;await runStage([{text:'La campana del bosque dobla sola cuando el eco se disipa.',focus:[690,535]}]);}
async function finishBattle(){if(!battle?.s.result)return;const s=battle.s;if(s.practice){const checkpoint=state.checkpoint;if(checkpoint&&R.valid(checkpoint))state=checkpoint;state.combat=null;delete state.checkpoint;battle=null;$('battle').hidden=true;document.body.classList.remove('fighting');scene.enter();hud();save();toast('Combate de prueba terminado: no se modificó la campaña.');return;}state.log.push(...s.history);state.log=state.log.slice(-100);
 if(s.result==='defeat'){const checkpoint=state.checkpoint;state=checkpoint&&R.valid(checkpoint)?checkpoint:R.fresh();const lost=loseBattleMoney();battle=null;state.combat=null;heroProfile=window.CenizasEquipment.profile(R,character,state);$('battle').hidden=true;document.body.classList.remove('fighting');scene.enter();save();hud();toast(lost?`Regresas al inicio del encuentro. Pierdes ${lost} ${CURRENCY}.`:'Regresas al inicio del encuentro.');return;}
 const lootText=s.kind==='j04'&&state.book2?.j04Closure?null:awardBattleLoot(s);
 state.hp=battle.hero.hp;state.spells=s.spells;state.potions=s.potions;state.pi=s.pi??state.pi;state.blockStreak=s.blockStreak??state.blockStreak;state.techsUsed=s.techsUsed??state.techsUsed;state.elaraHP=s.units.find(u=>u.id==='elara')?.hp??state.elaraHP;state.allyHP=Object.fromEntries(s.units.filter(u=>u.team==='party'&&u.id!=='hero').map(u=>[u.id,u.hp]));state.allyHP.elara=state.elaraHP;state.combat=null;delete state.checkpoint;battle=null;$('battle').hidden=true;document.body.classList.remove('fighting');
 if(s.kind==='j04'&&!state.book2?.j04Closure){
  const foci=s.j04Foci;
  state.book2={...state.book2,j04Closure:{version:1,victory:foci.length===2?'foci':'damage',foci:{ceramica:foci.includes('ceramica')?'isolated':'open',pizarra:foci.includes('pizarra')?'isolated':'open'},artStatus:'provisional'},...(!booksEdition?{c03:{version:1,status:'pending',beat:null}}:{})};
  state.position={...C03_RETURN};
  item('Amuleto del foco');note('J04: el Nudo se deshizo y dejó un amuleto de foco.');
  scene.enter();
  offerC03();
 }
 if(s.kind==='coro'){state.flags.umbralClosed=true;state.flags.serethSaved=!!s.serethRescued;state.flags.lastName=s.lastName||state.flags.lastName||'Mara';state.flags.umbralWallNames=s.wallNames||state.flags.umbralWallNames||[];state.elaraHP=Math.max(1,state.elaraHP);item('Fragmento del ancla');item('Registro íntegro de los nombres');note(`El Coro fue silenciado. El último nombre que quedó en la pared fue ${state.flags.lastName}.`);scene.enter();journeyEnding();}
 if(s.kind==='ash'){await runStage([{text:'El guardián pierde su último pulso. Sereth recoge la piedra de mando y huye por el patio. Ordan se queda junto al núcleo, mientras Darien comprueba que Elara sigue en pie.',focus:[900,600],moves:[['serethChapel',[[970,410],[1000,640],[850,800],[770,885]]]]}]);state.flags.chapelWon=true;state.elaraHP=Math.max(1,state.elaraHP);note('El Guardián de ceniza quedó apagado. Los soportes ya no responden.');scene.enter();chapelAfter();}
 if(s.kind==='sentinel'){state.flags.chestDefeated=true;state.elaraHP=Math.max(1,state.elaraHP);note('El Centinela del claro fue derrotado. El cofre está accesible.');say('El sello se apaga','El guardián queda inmóvil. Ya puedes abrir el cofre y recoger sus provisiones.',[['Abrir el cofre',()=>openChest()],['Continuar explorando',()=>{}]]);}
 if(s.kind==='echo'){state.flags.workshop=true;item('Residuo de ceniza fría');note('El taller quedó seguro. Ordan abrió el paso a las criptas.');say('Ordan','Eso no era una persona. Solo repetía lo que había oído. La fuente está bajo el río. Descansa aquí y revisa el registro de la compuerta.',[...(sample?[['Volver al taller · Fin de la muestra',()=>hud()]]:[['Descansar',rest],['Bajar a las criptas',()=>travel('criptas')]])]);}
 if(s.kind==='custodian'){state.flags.custodian=true;if(!state.flags.c02Seen){state.flags.c02Pending=true;state.flags.forestUnlocked=false;}syncValdaraEvidence(state);item('Abrazadera de compuerta');state.level=2;heroProfile=window.CenizasEquipment.profile(R,character,state);state.hp=heroProfile.max;state.spells=heroProfile.spells;state.potions++;note('Nivel 2. Recuperaste el registro, 15 Brasas y una poción.');say('La guardia elige','La compuerta se detiene. El registro nombra a Darien y al Monasterio de Ceniza. Alcanzas nivel 2: aumentan tus PG y capacidades. Puedes repartir los nuevos puntos en la hoja de personaje.',[['Volver con Elara',()=>travel('plaza')],['Revisar nivel 2',()=>sheet()]]);}
 if(s.kind==='whisper'&&s.encounter&&s.encounter.flag!=='forest'&&s.encounter.flag!=='infirmaryEcho'){state.flags[s.encounter.flag]=true;state.elaraHP=Math.max(1,state.elaraHP);item('Residuo frío · '+s.encounter.id);note('Foco apagado: '+s.encounter.title+'. No reaparecerá al regresar.');say('Elara','El eco dependía de ese fragmento. Ya no resuena: podemos seguir. Conservas un residuo frío.',[['Continuar por el sendero',()=>{}]]);}
 if(s.kind==='whisper'&&s.encounter?.flag==='infirmaryEcho'){state.flags.infirmaryEcho=true;state.elaraHP=Math.max(1,state.elaraHP);note('Aislaste el eco de la enfermería. El conducto de la campana ya está accesible.');say('Darien','La voz se ha callado. Ahora desconecten la campana: Avisaré a Ordan para que traiga el plano.',[['Volver al mecanismo',()=>{}]]);}
 if(s.kind==='whisper'&&(!s.encounter||s.encounter.flag==='forest')){state.flags.forest=true;
 if(booksEdition&&s.encounter?.id==='fresno'){
  state.elaraHP=Math.max(1,state.elaraHP);
  state.book2.ash='combat';item('Residuo frío');note('El foco del fresno queda aislado. Revisa el carro.');hud();say('Elara','Ya no sube harina. Podemos abrir la caja.');return;
 }
 state.elaraHP=Math.max(1,state.elaraHP);await forestBell();item('Residuo del bosque');note('Elara y el protagonista despejaron juntos el primer sendero. La campana dobló sola en el bosque.');say('Elara','Cuando intentó repetir mi voz, ya estabas a mi lado. Esa cosa no puede inventar un recuerdo. Pero no lo está. Y yo sigo aquí. La campana dobla sola… esa no es la campana del monasterio. Es más vieja. El monasterio está al otro lado del bosque.',[['Ver el camino',()=>{}],['Revisar el diario',journal]]);}
 hud();save();if(lootText)toast(lootText);}
function c03Pending(){
 const record=state.book2?.c03;
 return state.place==='bosque'&&!state.flags.monasteryEntered&&(state.book2?.j04Closure||(booksEdition&&record?.exterior))&&record?.version===1&&record.status==='pending';
}
function finishC03(watched){
 if(!c03Pending())return;
 const exterior=state.book2.c03.exterior;
 state.book2.c03={version:1,status:watched?'completed':'skipped',exterior};
 if(exterior){
  note('Las voces quedaron atrás. '+riverStory().summary());
  if(!encounterBusy)travel('explanada');
  return;
 }
 state.position={...C03_RETURN};
 scene.enter();
 note('C03: el eco se apagó al dejar el claro. Elara preguntará quién dio la orden de entrega.');
 hud();
}
async function playC03(replay=false){
 if(encounterBusy||battle||(!replay&&!c03Pending()))return;
 stop();encounterBusy=true;
 try{
  await window.CenizasPrologue.playC03({
   character,withIria:state.flags.iriaJoined===true,
   exterior:!!state.book2.c03.exterior,defeated:!!state.book2.j04Closure,
   outcome:booksEdition?riverStory().summary():'',
   hasOrder:state.items.includes('Orden de entrega al monasterio'),
   startAt:replay?0:state.book2.c03.beat,
   onBeat:beat=>{if(!replay&&c03Pending()){state.book2.c03.beat=beat;save();}},
   onComplete:watched=>{if(!replay)finishC03(watched);}
  });
 }catch(error){console.error('C03',error);toast('No se pudo reproducir la escena. Puedes reintentar u omitirla.');}
 finally{encounterBusy=false;if(!replay&&state.book2?.c03?.exterior&&!c03Pending())travel('explanada');else if(!replay&&c03Pending())offerC03();else (replay||$('interact').disabled?$('journal'):$('interact')).focus();}
}
function offerC03(){
 if(!c03Pending()||battle||encounterBusy||modal()||!characterReady())return;
 const resume=Number.isInteger(state.book2.c03.beat);
 if(state.book2.c03.exterior){
  say('Las voces no saben responder',riverStory().summary()+' Elara despliega la orden frente a la tapia.',[
   [resume?'Reanudar C03':'Ver C03 · Las voces no saben responder',()=>playC03()],
   ['Omitir C03 y bajar a las huertas',()=>finishC03(false)]
  ]);return;
 }
 say(resume?'Las voces no saben responder':'El Nudo se deshace',
  resume?'El grupo espera en el sendero firme. Puedes retomar la escena o seguir hacia el mirador.':
   'Los focos dejan de vibrar. Entre las raíces queda un amuleto tibio; el sendero al monasterio sigue abierto.',
  [[resume?'Reanudar C03':'Ver C03 · Las voces no saben responder',()=>playC03()],
   ['Omitir C03 y continuar al mirador',()=>finishC03(false)]]);
}
function bookNotes(){
 if(!booksEdition)return '';
 const b=state.book2,f=state.flags;
 const lines=[
  f.escort==='safe'?'La vecina llegó a la botica sin firmar.':null,
  f.courtyard==='out'?'Salida de servicio comprobada en el patio.':null,
  f.statement==='private'?'Maela custodia la declaración firmada.':f.statement==='oral'?'El segundo vecino declaró sin firmar.':f.statement==='partial'?'Solo quedó el primer testimonio.':null,
  f.document==='original'?'La oficina busca el original que conservas.':f.document==='copy'?'La oficina no detectó la copia del sello.':null,
  f.valdaraCopyDeposited?'Maela custodia la copia del registro.':null,
  b.brooch?'La bisagra de la réplica estaba incompleta. La voz no supo decir qué rompió Darien.':null,
  f.supplies?(reviewBooks?'Orden del Monasterio · raciones por celda. Dibujo del camino: horqueta. Sello del margen: arco con tres rayas.':'Orden de entrega · raciones por celda. Destino señalado con un arco y tres rayas.'):null,
  b.route||b.errand?riverStory().summary():null,
  b.water==='high'?'Carril alto de grava. El agua cubre las losas.':b.water==='low'?'Desagüe despejado. Las losas quedan al aire.':null,
  b.ending?'La marca de las huertas coincide con la orden.':null
 ].filter(Boolean);
 return lines.length?'<section class="proofs"><h3>Pruebas y decisiones</h3><ul>'+lines.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>':'';
}
function journal(){const discoveries=Object.values(Investigation.documents).filter(d=>state.flags[d.flag]);paper('Diario del viajero',`<p><b>${esc(objective())}</b></p>${bookNotes()}${state.flags.archiveOpen?`<h3>Notas del archivo</h3>${discoveries.length?discoveries.map(d=>`<p><b>${esc(d.title)}</b><br>${esc(d.text)}</p>`).join(''):'<p>Aún no he anotado nada del archivo.</p>'}${state.flags.archiveCompared?'<p>La explicación de la Vigilia no justifica las sustituciones. Debo hablar con el novicio del ala oeste.</p>':''}`:''}${state.flags.millAccepted?`<h3>La carga de la garganta</h3><p>${state.flags.millReward?'Carga entregada.':state.flags.millRecovered?'Volver con Tovin.':'Recuperar los suministros junto al molino.'}</p>`:''}${state.flags.darienMet?`<h3>Darien</h3><p>${state.flags.captivesFreed?'Los cautivos están a salvo en el patio. Sereth espera en la capilla del lado derecho.':'La campana mantiene vinculados a los cautivos. Hay que desconectarla antes de evacuarlos.'}</p>`:''}<h3>Lo ocurrido</h3><div class="logs">${state.log.slice(-8).map(t=>`<p>${esc(Investigation.displayEntry(t))}</p>`).join('')}</div>`);const b=document.createElement('button');b.textContent='Volver al último punto de descanso';b.onclick=restoreRest;let entry;try{entry=JSON.parse(localStorage.getItem(REST_KEY));}catch{/* optional storage/API unavailable; safe fallback */}b.disabled=!entry;const info=document.createElement('p');info.textContent=entry?'Último punto: '+entry.name+' · '+new Date(entry.at).toLocaleString('es-CL'):'Los puntos de guardado están en el taller y el embarcadero.';$('paper-content').append(info,b);if((booksEdition?['completed','skipped'].includes(state.book2?.c03?.status):state.book2?.j04Closure)&&!c03Pending()&&!battle){const replay=document.createElement('button');replay.textContent='Volver a ver C03 · Las voces no saben responder';replay.onclick=()=>{close('paper');playC03(true);};$('paper-content').append(replay);}if(state.flags.mountainStarted){const memory=document.createElement('button');memory.textContent='Ver la historia de la campana del paso';memory.onclick=()=>{close('paper');bellMemory();};$('paper-content').append(memory);}}
function elaraSheet(){
 const e=battle?.s.units.find(u=>u.id==='elara')||R.elara,hp=e.hp??state.elaraHP;
 paper('Elara · compañera',`<p>Guardia de Valdara. Busca a Darien y acompaña al protagonista.</p><p class="muted">Personaje establecido: su identidad y sus características no se editan.</p><div class="stats"><div><b>${hp}/${e.max}</b><small>PG</small></div><div><b>${e.ac}</b><small>CA</small></div><div><b>+${e.attack}</b><small>Ataque</small></div></div><p>Daño: 1d${e.damage}+${e.bonus} · Crítico: ${e.threat}–20 · Iniciativa: +${e.init} · Reflejos: +${e.ref} · Una orden por turno.</p><p>Puedes decidir cómo actúa en combate.</p><label for="elara-mode-sheet">Control</label> <select id="elara-mode-sheet"><option value="manual">Manual</option><option value="auto">Automático</option></select><p><label for="elara-tactic-sheet">Táctica automática</label> <select id="elara-tactic-sheet"><option value="protect">Proteger</option><option value="attack">Atacar</option><option value="distance">Mantener distancia</option></select></p><button id="elara-sheet-close">Volver al juego</button>`);
 $('elara-mode-sheet').value=state.elaraMode;$('elara-tactic-sheet').value=state.tactic;
 $('elara-mode-sheet').onchange=e=>{state.elaraMode=e.target.value;save();if(battle)renderBattle();};$('elara-tactic-sheet').onchange=e=>{state.tactic=e.target.value;save();};$('elara-sheet-close').onclick=()=>close('paper');
}
function inventory(){paper('Personaje y mochila',`<p><b>${esc(heroProfile.name)}</b> · ${esc(heroProfile.class)} · Nivel ${state.level}</p><div class="stats"><div><b>${state.hp}/${heroProfile.max}</b><small>PG</small></div><div><b>${heroProfile.ac}</b><small>CA</small></div><div><b>${state.gold}</b><small>${CURRENCY}</small></div></div><p>Pociones: ${state.potions} · Cura 1d8+1 PG.</p>${heroProfile.class==='Mago'?`<p>Preparación arcana disponible: ${state.spells}/${heroProfile.spells}. En este tramo puedes usar Proyectil mágico y Armadura de mago.</p>`:''}<ul>${state.items.map(x=>`<li>${esc(Investigation.displayEntry(x))}</li>`).join('')||'<li>Carta sellada y equipo inicial.</li>'}</ul>${state.flags.elara?`<p><b>Elara</b> · ${state.elaraHP}/16 PG · CA 16. Control combinado: al llegar su turno puedes dar órdenes, activar una táctica o cambiar a automático. Si cae, queda fuera del encuentro; al vencer se recupera con 1 PG.</p>`:''}<button id="drink" ${state.potions<1||state.hp>=heroProfile.max?'disabled':''}>Beber una poción</button> <button id="edit-character">Abrir mi hoja de personaje</button><p class="muted">La capa se cambia fuera del combate. Otorga +1 CA de desvío y modifica tu aspecto al explorar y combatir.</p>`);const gear=document.createElement('div');gear.className='equipment';gear.innerHTML='<div class="equipment-preview hero-sprite" role="img" aria-label="Aspecto del equipo actual"></div><p>'+ (window.CenizasEquipment.wearing(state)?'Equipada: Capa de la Vigilia · +1 CA':'Equipo inicial')+'</p>';if(state.items.includes('Capa de la Vigilia')){const b=document.createElement('button');b.textContent=window.CenizasEquipment.wearing(state)?'Quitar capa':'Equipar Capa de la Vigilia';b.onclick=equipCape;gear.append(b);}$('paper-content').prepend(gear);$('drink').onclick=async()=>{stop();const q=await Dice.show({title:'Beber una poción',detail:'Cura 1d8+1 PG. Puedes salir antes de tirar sin consumir la poción.',optional:true,resolve:()=>{const d=roll(8),n=d+1;state.hp=Math.min(heroProfile.max,state.hp+n);state.potions--;const summary=`Poción: ${d} +1 = ${n} PG de curación. Salud: ${state.hp}/${heroProfile.max}.`;note(summary);return {dice:[{sides:8,value:d}],summary};}});if(q){close('paper');inventory();hud();}};$('edit-character').onclick=()=>{close('paper');sheet();};}
function map(){
 if(sample)return toast(state.place==='plaza'?'Maela está al oeste de la fuente. Las escaleras del suroeste llevan al taller.':'Ordan está arriba, al noroeste.');
 const available={explanada:booksEdition&&state.flags.forest,montana:state.flags.mountainStarted,antesala:state.flags.mountainEcho,umbral:state.flags.namesUnbound,capilla:state.flags.captivesFreed,enfermeria:state.flags.archiveCompared,monasterio:state.flags.monasteryEntered,archivo:state.flags.archiveOpen,molino:state.flags.millAccepted,plaza:true,taller:state.flags.branchDone,criptas:state.flags.workshop,lindero:forestRouteUnlocked(),bosque:forestRouteUnlocked(),embarcadero:forestRouteUnlocked()&&state.flags.dockVisited};
 const destination=booksEdition&&(state.place==='explanada'||(state.place==='bosque'&&state.flags.forest))?'explanada':state.flags.campaignComplete?'plaza':state.flags.umbralClosed?'umbral':state.flags.namesUnbound?'umbral':state.flags.mountainEcho?'antesala':state.flags.mountainStarted?'montana':!['archivo','monasterio','enfermeria','capilla'].includes(state.place)&&state.flags.millAccepted&&!state.flags.millReward?(state.flags.millRecovered?'embarcadero':'molino'):state.flags.captivesFreed?'capilla':state.flags.archiveCompared?'enfermeria':state.flags.archiveOpen?'archivo':state.flags.forest?'monasterio':forestRouteUnlocked()?'bosque':state.flags.custodian?'plaza':state.flags.workshop?'criptas':state.flags.branchDone?'taller':'plaza';
 const points={explanada:[70,21],montana:[81,12],antesala:[87,9],umbral:[92,7],capilla:[79,17],enfermeria:[76,19],archivo:[74,18],molino:[34,57],embarcadero:[40,47],lindero:[43,40],plaza:[65,50],taller:[65,50],criptas:[65,50],bosque:[27,30],monasterio:[74,18]},here=points[state.place],there=points[destination],same=here[0]===there[0]&&here[1]===there[1];
 const destinationName=destination==='monasterio'?'Monasterio de Ceniza':rooms[destination].name;
 const instruction=destination==='explanada'?(state.place==='explanada'?'Sube por los peldaños y compara el dibujo de la orden con la marca de la tapia.':'Revisa el carro, cruza el puente y elige «Bajar a las huertas» en el mirador.'):state.flags.campaignComplete?'Habla con Maela si quieres recordar el desenlace. Puedes terminar los encargos pendientes.':state.flags.mountainStarted?'Desde el monasterio, Ordan te guía al Paso de las voces. Sigue el sendero hasta la entrada en la montaña. En la antesala, examina el atril de la izquierda antes de cruzar la puerta del fondo.':state.flags.chapelWon?'Habla con Ordan en la capilla y elige partir con él y Elara.':state.flags.captivesFreed?'La capilla está en el extremo derecho del claustro: busca la puerta abierta, el vitral y la campana sobre el arco. Los cautivos descansan junto al claustro izquierdo.':state.flags.archiveCompared?(state.place==='archivo'?'Sal por el umbral de la derecha. En el patio, rodea la fuente por la izquierda y toma el arco señalado «Enfermería · Darien».':state.place==='enfermeria'?'Darien está junto a las camas. Habla con él y luego acércate a la campana.':'En el patio del monasterio, toma el arco del claustro izquierdo señalado «Enfermería · Darien».'):['monasterio','archivo','enfermeria','capilla'].includes(state.place)?'Habla con el novicio del patio para abrir el archivo. Investiga lo que el archivo puede revelar sobre la Vigilia. Puedes pedir una pista a Elara si la necesitas. Puedes regresar al bosque por la salida del patio.':destination==='molino'?'Desde el embarcadero, toma el sendero de abajo hacia la garganta. El molino está al otro extremo del desfiladero.':state.place==='molino'?'Regresa por el extremo inferior izquierdo para volver con Tovin.':state.place==='embarcadero'?'Habla con Tovin, revisa el cargamento o descansa. La subida vuelve a la orilla del bosque, junto al puente.':destination==='monasterio'?'Cruza el puente, pasa junto a Bren y sigue la curva hasta la hornacina. En el mirador elige «Continuar al monasterio».':state.place!==destination?`Sigue las señales del camino hacia ${destinationName}. Desde Valdara debes atravesar el lindero antes de llegar al claro de Iria.`:state.place==='bosque'?'Ya estás en el bosque. Acércate a «La voz entre las raíces» por el sendero de piedra junto a Iria.':`Ya estás en el lugar del objetivo: ${objective()}. Acércate al personaje o acceso señalado.`;
 const marker=(point,label,kind)=>`<span class="map-marker ${kind}" role="img" aria-label="${esc(label)}" title="${esc(label)}" style="left:${point[0]}%;top:${point[1]}%">${kind==='current'?'<span class="map-avatar" aria-hidden="true"></span>':'<span class="quest-glyph" aria-hidden="true">!</span>'}</span>`;
 paper('Mapa de la región',`<p class="map-summary"><b>Estás aquí:</b> ${esc(rooms[state.place].name)}<br><b>Destino:</b> ${esc(destinationName)}</p><div class="quest-map"><img class="region-picture" src="region-map.webp" alt="Mapa regional. Estás en ${esc(rooms[state.place].name)}. Tu destino es ${esc(destinationName)}.">${!same?`<svg class="map-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="${here[0]}" y1="${here[1]}" x2="${there[0]}" y2="${there[1]}"/></svg>`:''}${marker(here,heroProfile.name+' · '+rooms[state.place].name,'current')}${marker(same?[there[0]+7,there[1]]:there,'Objetivo: '+destinationName,'destination')}</div><p class="map-legend"><span class="legend-avatar" aria-hidden="true"></span> ${esc(heroProfile.name)} · <span class="legend-quest" aria-hidden="true">!</span> Objetivo</p><p>${esc(instruction)}</p>${state.place==='bosque'?`<p><b>Abajo a la izquierda:</b> lindero y Valdara.<br><b>Abajo a la derecha, pasando el puente:</b> embarcadero, Tovin y cargamento.<br><b>Arriba a la izquierda:</b> voz entre raíces, carro y huellas.<br><b>Arriba a la derecha, cruzando el puente:</b> mirador y camino del monasterio. Desde el mirador puedes ${booksEdition?'bajar a las huertas':'entrar al patio del monasterio'}.</p>`:''}<div class="travel">${Object.entries(rooms).filter(([id])=>available[id]).map(([id,r])=>`<span>${id===state.place?'Estás aquí: ':''}${esc(r.name)}</span>`).join(' · ')}</div><p class="muted">Mapa regional: la línea une ubicación y destino; no representa un sendero exacto. La plaza, el taller y las criptas están dentro de Valdara.</p>`);
 $('paper').classList.add('map-paper');
}
function sheet(){if(battle)return;$('sheet-frame').src='character.html?campaign=1&mode=view';open('sheet');}
class CampaignScene extends Phaser.Scene{
 constructor(){super('Campaign');}
 prepareHeroTexture(key,explicitGrid){const texture=this.textures.get(key);if(!texture||texture.__heroFrames)return;const source=texture.getSourceImage(),grid=explicitGrid||texture.__heroGrid||HV?.approvedWalkGrid?.(key)||{},columns=grid.columns||(source.width<1400?2:4),rows=grid.rows||(source.height<1300?2:4);texture.__heroFrames={columns,rows};for(let r=0;r<rows;r++)for(let c=0;c<columns;c++){const x=Math.round(c*source.width/columns),y=Math.round(r*source.height/rows);texture.add(r*columns+c,0,x,y,Math.round((c+1)*source.width/columns)-x,Math.round((r+1)*source.height/rows)-y)}}
 ensureHeroVariant(v){const key=v.textureKey||v.baseTextureKey||'hero-warrior';if(this.textures.exists(key)){this.prepareHeroTexture(key);return key;}const base=this.textures.get(v.baseTextureKey||'hero-warrior');if(!base)return v.baseTextureKey||'hero-warrior';const source=base.getSourceImage(),columns=source.width<1400?2:4,rows=source.height<1300?2:4,variant=this.textures.createCanvas(key,source.width,source.height);HV?.render?.(v,{source,frame:0,size:Math.floor(source.width/columns),columns,rows});HV?.paintVariantCanvas?.(variant.context,source,v,columns,rows);variant.refresh();this.prepareHeroTexture(key,{columns,rows});return key}
 ensureHeroWalkVariant(v){
  const approvedKey=v.walkTextureKey;
  if(approvedKey&&this.textures.exists(approvedKey)){const texture=this.textures.get(approvedKey),grid={columns:v.walkGrid?.[0]||6,rows:v.walkGrid?.[1]||4};texture.__heroGrid=grid;this.prepareHeroTexture(approvedKey,grid);return approvedKey;}
  const key=(v.textureKey||v.baseTextureKey||'hero-warrior')+'-walk';
  if(this.textures.exists(key)){this.prepareHeroTexture(key);return key;}
  /* Exploration uses an actual four-direction source (front, left, right,
     back) with five safe walk frames. Class/race/subclass equipment is painted
     onto that same silhouette; combat keeps the fixed side-view sheet. */
  const base=this.textures.get('hero-vigilia');
  if(base&&HV?.paintWalkCanvas){
   const canvas=HV.paintWalkCanvas(base.getSourceImage(),v,{columns:5,rows:4,sourceColumns:4,sourceRows:4});
   if(canvas){
    const variant=this.textures.createCanvas(key,canvas.width,canvas.height);
    variant.__heroGrid={columns:5,rows:4};variant.__heroFrames={columns:5,rows:4};variant.__heroWalkDirectional=true;variant.context.imageSmoothingEnabled=false;variant.context.drawImage(canvas,0,0);
    for(let r=0;r<4;r++)for(let c=0;c<5;c++){const x=Math.round(c*canvas.width/5),y=Math.round(r*canvas.height/4);variant.add(r*5+c,0,x,y,Math.round((c+1)*canvas.width/5)-x,Math.round((r+1)*canvas.height/4)-y);}
    variant.refresh();return key;
   }
  }
  return this.ensureHeroVariant(v);
 }
  applyHeroSprite(c=character){if(!this.hero)return;const v=HV?.profile?.(c||{})||{textureKey:'hero-warrior',baseTextureKey:'hero-warrior',scale:1,silhouette:[1,1],accent:'#d9b56c',raceAccent:'#d9b56c',genderAccent:'#b9aaf4',raceFeature:'round',genderFeature:'sash',mark:'shield'};const key=this.ensureHeroWalkVariant(v);this.prepareHeroTexture(key);const texture=this.textures.get(key),meta=texture?.__heroFrames||{columns:5,rows:4};if(this.textures.exists(key)&&this.hero.texture.key!==key){this.hero.setTexture(key,0);this.hero.walkFrame=0;this.hero.walkDistance=0;this.hero.walkIdle=0;}this.hero.walkColumns=meta.columns;this.hero.walkRows=meta.rows;this.hero.walkStride=14;this.hero.walkCycle=v.walkLoop||[1,2,3,4];this.hero.walkRest=v.walkRest??0;this.hero.walkDirections=v.walkDirections||null;this.hero.walkContacts=v.walkContacts||[1,3];this.hero.walkMirroredDirections=v.mirroredDirections||[];this.hero.walkSynthetic=Boolean(texture?.__heroWalkSynthetic);this.hero.walkDirectional=true;this.hero.heroProfile=v;const silhouette=v.silhouette||[1,1];this.hero.setDisplaySize(110*silhouette[0],110*silhouette[1]);this.hero.walkBaseScaleX=this.hero.scaleX;this.hero.walkBaseScaleY=this.hero.scaleY;this.hero.setRotation(0);this.hero.setFlipX(false);this.hero.clearTint?.();this.heroAura??=this.add.graphics();this.heroFeatures??=this.add.graphics();this.heroMark??=this.add.graphics();const x=this.hero.x,y=this.hero.y,hex=h=>Phaser.Display.Color.HexStringToColor(h||'#d9b56c').color,raceAccent=hex(v.raceAccent||v.accent);this.heroAura.clear().lineStyle(2,raceAccent,.28).strokeEllipse(0,-54,62*silhouette[0],80*silhouette[1]).setPosition(x,y).setDepth(y-.25);this.heroFeatures.clear().setVisible(false);this.heroMark.clear().setVisible(false);}
 preload(){
  if(booksPixel){
   this.roster=rosterMode;if(rosterMode)this.dressCompanion=useBooksWalk;this.painted=painted;this.pixelCast=pixelCast;this.vertical=vertical;
   if(rosterMode)this.load.spritesheet('books-pixel-ranger-poses','roster/rangerFight.webp',{frameWidth:192,frameHeight:144});
   if(rosterMode)for(const id of window.CenizasAtelier.residents)
    this.load.spritesheet('books-pixel-'+id,'roster/'+id+'.webp',{frameWidth:128,frameHeight:128});
   for(const id of [...Object.values(pixelCast),'elara','maela','ordan','nilo']){
    for(const suffix of ['','-poses']){
     if(rosterMode){
      if(['maela','nilo'].includes(id)){
       if(id==='maela'&&!suffix)this.load.spritesheet('books-pixel-town','atelier/town.webp',{frameWidth:128,frameHeight:128});
      }else if(id!=='ordan'||suffix){
       this.load.spritesheet('books-pixel-'+id+suffix,'roster/'+id+(suffix?'Fight':'')+'.webp',suffix?{frameWidth:192,frameHeight:144}:{frameWidth:128,frameHeight:128});
      }
      continue;
     }
     if(painted&&['cael','elara','maela','nilo'].includes(id)&&(!suffix||['cael','elara'].includes(id))){
      const key=['nilo','maela'].includes(id)?'town':id+(suffix?'Fight':'');
      if(id!=='nilo')this.load.spritesheet('books-pixel-'+(key==='town'?'town':id+suffix),'atelier/'+key+'.webp',suffix?{frameWidth:192,frameHeight:144}:{frameWidth:128,frameHeight:128});
      continue;
     }
     const sample=vertical&&(id==='cael'||id==='elara'||(id==='maela'&&!suffix));
     this.load.spritesheet('books-pixel-'+id+suffix,(sample?'vertical/':'../pixel/')+id+suffix+'.png',sample?{frameWidth:160,frameHeight:112}:{frameWidth:48,frameHeight:56});
    }
   }
   for(const id of ['j04','custodian','sentinel','echo','whisper',...forestEncounters.filter(e=>['lindero','bosque','molino','embarcadero','taller','criptas'].includes(e.place)).map(e=>e.variant)]){
    if(rosterMode&&id!=='j04'){
     if(id==='bell-moth')continue;
     this.load.spritesheet('pixel-enemy-'+id,'roster/'+id+'.webp',{frameWidth:176,frameHeight:152});continue;
    }
    if(painted&&id==='j04'){this.load.spritesheet('pixel-enemy-j04','atelier/nudo.webp',{frameWidth:240,frameHeight:180});continue;}
    const sample=vertical&&(id==='custodian'||id==='j04'),size=sample?160:64;
    this.load.spritesheet('pixel-enemy-'+id,(sample?'vertical/':'../pixel/enemy-')+id+'.png',{frameWidth:size,frameHeight:size});
   }
  }
  if(!rosterMode&&(pilotJ04||state.combat?.j04Scene))this.load.image('j04-elara-combat','elara-combat.webp');
  if(!rosterMode&&(advancedForest||state.combat?.forestAdvanced))this.load.image('forest-willow','enemies/willow-spirit.png');
  if(!rosterMode&&(consolidated||state.combat?.sceneProfile==='campaign')){
   for(const encounter of forestEncounters){
    if(sceneEncounters.definition(encounter.place,encounter.kind,encounter))
     this.load.image('scene-enemy-'+encounter.variant,'enemies/'+encounter.variant+'.png');
   }
  }
  const fixedCombatFiles={guardia:'combat-heroes/guardia.png',explorador:'combat-heroes/explorador.png',tejedor:'combat-heroes/tejedor.png',berserker:'combat-heroes/berserker.png',sombra:'combat-heroes/sombra.png',arcanista:'combat-heroes/arcanista.png'};
  if(!rosterMode)Object.entries(fixedCombatFiles).forEach(([id,file])=>this.load.image('hero-combat-'+id,file));
  const current=rooms[state.place],nextPlace=(current?.spots||[]).map(x=>x[0]).find(key=>rooms[key]),preloadPlaces=new Set([state.place,...(nextPlace?[nextPlace]:[])]);
  for(const key of preloadPlaces)this.load.image(key,sceneAsset(rooms[key].img));
  const heroAssets=HV?.assets?.()||{'hero-warrior':'identity-warrior-pixel.webp','hero-rogue':'identity-rogue-pixel.webp','hero-mage':'identity-mage-pixel.webp','hero-mage-ash':'identity-mage-ash-pixel.webp'};Object.entries(heroAssets).forEach(([key,file])=>this.load.image(key,file));Object.entries(HV?.approvedWalkAssets?.()||{}).forEach(([key,file])=>this.load.image(key,file));this.load.image('hero-vigilia','hero-vigilia.webp');this.load.image('elara-walk','elara-walk.webp');this.load.image('elara','guard.webp');this.load.image('residents','npc-atlas.webp');this.load.image('npc-citizens','npc-citizens.webp');this.load.image('npc-clergy','npc-clergy.webp');this.load.image('trail-sign','trail-sign.webp');this.load.image('forest-echo','combat-echo.webp');this.load.image('forest-sentinel','custodian.webp');this.load.image('chest','chest.webp');this.failed=false;
  this.load.on('loaderror',()=>{this.failed=true;$('loading').textContent='No se pudo cargar un paisaje. Recarga para intentarlo nuevamente.';});
 }
 create(){if(this.failed)return;scene=this;const echoAtlas=this.textures.get('forest-echo');echoAtlas.add('idle',0,88,16,490,627);this.layer=this.add.container(0,0);const heroAssets=HV?.assets?.()||{'hero-warrior':'identity-warrior-pixel.webp','hero-rogue':'identity-rogue-pixel.webp','hero-mage':'identity-mage-pixel.webp','hero-mage-ash':'identity-mage-ash-pixel.webp'};Object.keys(heroAssets).forEach(key=>this.prepareHeroTexture(key));Object.keys(HV?.approvedWalkAssets?.()||{}).forEach(key=>this.prepareHeroTexture(key));const initial=HV?.profile?.(character||{})||{textureKey:'hero-warrior',baseTextureKey:'hero-warrior',scale:1,silhouette:[1,1]},heroKey=this.ensureHeroWalkVariant(initial),heroMeta=this.textures.get(heroKey)?.__heroFrames||{columns:5,rows:4},directionNames=['down','left','right','up'];for(let y=0;y<heroMeta.rows;y++){const frames=[0,1,2,3,4].slice(0,heroMeta.columns).map(x=>({key:heroKey,frame:y*heroMeta.columns+x}));this.anims.create({key:'walk'+y,frames,frameRate:8,repeat:-1});if(heroMeta.columns>=4)this.anims.create({key:'walk-'+directionNames[y]||'walk-'+y,frames,frameRate:8,repeat:-1});}this.bg=this.add.image(0,0,state.place).setOrigin(0).setDisplaySize(1536,1024);const atlas=this.textures.get('residents'),atlasImage=atlas.getSourceImage();for(let i=0;i<4;i++)atlas.add(i,0,(i%2)*atlasImage.width/2,Math.floor(i/2)*atlasImage.height/2,atlasImage.width/2,atlasImage.height/2);NPCs.register(this);this.npcs=[];const silhouette=initial.silhouette||[1,1];this.hero=this.add.sprite(0,0,heroKey,0).setOrigin(.5,.96).setDisplaySize(110*silhouette[0],110*silhouette[1]);this.hero.walkColumns=heroMeta.columns;this.hero.walkRows=heroMeta.rows;this.hero.walkStride=14;this.hero.walkCycle=initial.walkLoop||[1,2,3,4];this.hero.walkRest=initial.walkRest??0;this.hero.walkMirroredDirections=initial.mirroredDirections||[];this.hero.walkDirectional=true;this.hero.heroProfile=initial;const et=this.textures.get('elara-walk'),es=et.getSourceImage();for(let i=0;i<16;i++)et.add(i,0,(i%4)*es.width/4,Math.floor(i/4)*es.height/4,es.width/4,es.height/4);this.ally=this.add.sprite(0,0,'elara-walk',1).setOrigin(.5,.98).setDisplaySize(93,93);this.labels=[];this.cameras.main.setBounds(0,0,1536,1024);this.cameras.main.startFollow(this.hero,true,.12,.12);this.scale.on('resize',()=>this.resize());this.resize();ready=true;if(c03Pending()&&!state.combat)state.position={...C03_RETURN};this.enter();$('loading').hidden=true;
 if(state.combat){try{if(!Array.isArray(state.combat.units)||!Array.isArray(state.combat.order)||!state.combat.units.some(u=>u.id==='hero'))throw Error();battle=state.combat.kind==='coro'?new window.CenizasUmbralBattle(heroProfile,state):new R.Battle(state.combat.kind,heroProfile,state);battle.hero.playableId=character?.playableId||battle.hero.playableId||null;if(!battle.s.j04Scene)prepareSideBattle(battle,{restoring:true});if(!battle.actor)throw Error();if(battle.s.j04Scene&&J04&&(state.place==='bosque'||battle.s.sceneProfile==='campaign')){mountJ04Pilot(battle.s.j04Scene);}else{$('battle').hidden=false;document.body.classList.add('fighting');renderBattle();autoAt=performance.now()+2800;}}catch{state.combat=null;battle=null;save();}}
 if(c03Pending()&&!battle){save();offerC03();}
 if(!state.flags.intro&&!battle&&state.place==='plaza'){state.flags.intro=true;save();plazaArrival().catch(error=>{console.error('plazaArrival',error);encounterBusy=false;});}}
  resize(){this.cameras.main.setZoom(Math.max(.82,Math.min(1.3,Math.max(this.scale.width/1536,this.scale.height/1024))));stop();}
 enter(){
   drawCrossing(this);const key=state.place,r=rooms[key];if(!r)return;
   if(!this.textures.exists(key)){if(this._loadingPlace===key)return;this._loadingPlace=key;this.load.image(key,sceneAsset(r.img));this.load.once('complete',()=>{this._loadingPlace=null;this.enter();});this.load.start();return;}
   stop();dressHero();this.bg.setTexture(state.place);const safe=Nav.safe(r,state.position),p=[safe.x,safe.y];state.position=safe;this.follower=new Motion.Follower(safe.x,safe.y);this.ally.setPosition(safe.x,safe.y);this.hero.setPosition(...p).setDepth(safe.y);publishFoot(safe);this.cameras.main.centerOn(...p);this.chestProp?.destroy();this.signProp?.destroy();this.encounterSprite?.destroy();clearEnemyPreviews();this.labels.forEach(x=>x.destroy());this.cues?.destroy();this.cues=window.CenizasInteractionCues.create(this);this.npcs.forEach(x=>x.destroy());this.bellQuiet=!!state.flags.captivesFreed;this.npcs=stagedCast().map(([id,frame,x,y])=>{const n=NPCs.create(this,id,x,y,frame).setInteractive({useHandCursor:true});if(id==='mara')n.setTint(0xaddcff).setAlpha(state.flags.chapelRevealed?.18:.48);if(id==='attendant'&&state.place==='enfermeria'){n.route=[[720,350],[850,390],[920,335]];n.waypoint=1;n.pause=1200;}n.npcId=id;n.baseScaleX=n.scaleX;n.baseScaleY=n.scaleY;n.on('pointerdown',()=>{if(Math.hypot(this.hero.x-n.x,this.hero.y-n.y)<=115&&Nav.clear(r,this.hero,n))interact(id);else toast('Acércate por el sendero para conversar.');});return n;});for(const [id,v]of Object.entries(villagers)){if(v.place!==state.place)continue;const [x,y]=v.route[0],n=NPCs.create(this,id,x,y).setInteractive({useHandCursor:true});n.npcId=id;n.waypoint=1;n.pause=1000;n.route=v.route;n.baseScaleX=n.scaleX;n.baseScaleY=n.scaleY;n.on('pointerdown',()=>{if(Math.hypot(this.hero.x-n.x,this.hero.y-n.y)<115&&Nav.clear(r,this.hero,n))interact(id);else toast('Acércate para conversar.');});this.npcs.push(n);}this.labels=spots().filter(p=>p[0]==='elara'||exitSpots.has(p[0])||this.npcs.some(n=>n.npcId===p[0])).map(([id,label,x,y])=>{const t=this.add.text(x,y-40,label,{fontFamily:'Georgia',fontSize:'14px',color:'#eee8d5',stroke:'#203329',strokeThickness:3}).setOrigin(.5).setDepth(2000).setAlpha(.85).setVisible(false).setInteractive({useHandCursor:true});t.npcId=id;t.on('pointerdown',()=>{const target=this.npcs.find(n=>n.npcId===id)||{x,y};if(Math.hypot(this.hero.x-target.x,this.hero.y-target.y)<=130&&Nav.clear(r,this.hero,target))interact(id);});return t;});if(state.place==='molino'){const cp=rooms.molino.spots.find(x=>x[0]==='millCargo');this.chestProp=this.add.image(cp[2],cp[3],'chest').setOrigin(.5,.84).setDisplaySize(125,105).setDepth(cp[3]).setInteractive({useHandCursor:true});this.chestProp.on('pointerdown',()=>interact('millCargo'));if(state.flags.millRecovered)this.chestProp.setTint(0x888888);}if(state.place==='embarcadero'){this.chestProp=this.add.image(1230,505,'chest').setOrigin(.5,.84).setDisplaySize(135,115).setDepth(505).setInteractive({useHandCursor:true});this.chestProp.on('pointerdown',()=>interact('cargo'));}if(state.place==='lindero'){this.chestProp=this.add.image(800,340,'chest').setOrigin(.5,.84).setDisplaySize(160,135).setDepth(340).setInteractive({useHandCursor:true});if(state.flags.chestOpened)this.chestProp.setTint(0x858575);this.chestProp.on('pointerdown',()=>interact('chest'));const label=this.labels.find(t=>t.npcId==='chest');if(label&&state.flags.chestOpened)label.setText('✓ Cofre vacío');}const sign=waySigns[state.place];this.signProp=this.add.image(...sign.at,'trail-sign').setOrigin(.5,.94).setDisplaySize(104,126).setDepth(sign.at[1]).setInteractive({useHandCursor:true});this.layoutLabels();this.signProp.on('pointerdown',()=>{if(Math.hypot(this.hero.x-sign.at[0],this.hero.y-sign.at[1])<=135)interact('signpost');else toast('Acércate al poste para leer las direcciones.');});this.ally.setVisible(!!state.flags.elara).setInteractive({useHandCursor:true});this.ally.removeAllListeners('pointerdown');this.ally.on('pointerdown',()=>{if(Math.hypot(this.hero.x-this.ally.x, this.hero.y-this.ally.y)<115)interact('elara');});drawEnemyPreviews();hud();save();}
 layoutLabels(){
 const entries=spots(),used=[];
 for(const t of this.labels){const p=entries.find(p=>p[0]===t.npcId);if(!p)continue;const npc=t.npcId==='elara'?this.ally:this.npcs.find(n=>n.npcId===t.npcId),near=!!npc||(Math.hypot(p[2]-this.hero.x,p[3]-this.hero.y)<190&&Nav.clear(rooms[state.place],this.hero,{x:p[2],y:p[3]}));t.setVisible(near);if(!near)continue;t.setText(t.npcId==='elara'?'Elara':p[1]);let x=p[2],y=p[3]-(npc?110:38);for(let i=0;i<8&&used.some(b=>Math.abs(x-b.x)<(t.width+b.w)/2+8&&Math.abs(y-b.y)<(t.height+b.h)/2+6);i++)y-=t.height+8;t.setPosition(x,y);used.push({x,y,w:t.width,h:t.height});}
 const glints=entries.filter(p=>!exitSpots.has(p[0])&&!['elara','signpost','evidence'].includes(p[0])&&!this.npcs.some(n=>n.npcId===p[0])&&!state.flags[cueDone[p[0]]]&&!(p[0]==='bell'&&this.bellQuiet)&&Math.hypot(p[2]-this.hero.x,p[3]-this.hero.y)<650).map(p=>{const at=cueAnchors[state.place]?.[p[0]]||[p[2],p[3]-28];return {id:p[0],x:at[0],y:at[1]};});
 if(state.place==='enfermeria'&&!state.flags.captivesFreed&&!this.bellQuiet)glints.push({id:'bell-conduit',x:1240,y:230,strong:true},{id:'bell',x:1305,y:118,strong:true});this.cues?.draw(this.time.now,glints);
 }

 animateResidents(dt){for(const n of this.npcs){if(n.route){const target=n.route[n.waypoint],dx=target[0]-n.x,dy=target[1]-n.y,d=Math.hypot(dx,dy);n.pause-=dt;if(n.pause>0||Math.hypot(n.x-this.hero.x,n.y-this.hero.y)<85){NPCs.step(n,0,0,dt);continue;}if(d<3){n.waypoint=(n.waypoint+1)%n.route.length;n.pause=1800;NPCs.step(n,0,0,dt);continue;}const speed=n.npcSpeed||52,step=Math.min(d,Motion?.stepDistance?Motion.stepDistance(speed,dt):speed*Math.min(dt,32)/1000),x=n.x+dx/d*step,y=n.y+dy/d*step;if(Nav.clear(rooms[state.place],n,{x,y})){n.setPosition(x,y).setDepth(y);NPCs.step(n,dx/d*step,dy/d*step,dt);}}else{n.idleTime=(n.idleTime||0)+dt;n.setScale(n.baseScaleX,n.baseScaleY*(1+Math.sin(n.idleTime/550)*.012));n.setAngle(n.npcId==='ordan'?Math.sin(n.idleTime/320)*2:Math.sin(n.idleTime/950)*.7);}const label=this.labels.find(t=>t.npcId===n.npcId);if(label)label.setPosition(n.x,n.y-103);}}
  update(_t,dt){const pad=window.CenizasChapterPad(ready&&!battle&&!encounterBusy&&!document.hidden&&focused);if(document.hidden)visibility?.pause(this);const resumed=!document.hidden&&visibility&&!visibility.canUpdate(this);if(battle||encounterBusy||modal()||document.hidden||!focused||resumed){this.cues?.hide();this.labels.forEach(t=>t.setVisible(false));}if(!ready||encounterBusy||modal()||document.hidden||((!focused||resumed)&&!(sample&&sceneFight)))return;let dx=(held.has('ArrowRight')||held.has('d')?1:0)-(held.has('ArrowLeft')||held.has('a')?1:0),dy=(held.has('ArrowDown')||held.has('s')?1:0)-(held.has('ArrowUp')||held.has('w')?1:0);if(!battle&&!dx&&!dy){dx=stick.state.x||pad.x;dy=stick.state.y||pad.y;}const input=Motion?.normalize?Motion.normalize(dx,dy):(()=>{const length=Math.hypot(dx,dy);return length>1?{x:dx/length,y:dy/length}:{x:dx,y:dy};})();dx=input.x;dy=input.y;const now=performance.now();
 if(sceneFight){sceneFight.update();return;}
 if(battle){const a=battle.actor;if(battle.s.result)return;if(a.team==='enemy'&&now>=autoAt){enemyAction();return;}if(a.id==='elara'&&elaraAutomatic()&&now>=autoAt){autoElara();return;}return;}
 this.animateResidents(dt);this.layoutLabels();
 const beforeX=this.hero.x,beforeY=this.hero.y;let moving=false;const length=Math.hypot(dx,dy);if(length){const speed=Motion?.stepDistance?Motion.stepDistance(112,dt):112*Math.min(dt,32)/1000;dx*=speed;dy*=speed;const room=rooms[state.place],p={x:this.hero.x,y:this.hero.y},next=Nav.move(room,p,dx,dy,(x,y)=>this.npcs.some(n=>!n.route&&Math.hypot(x-n.x,y-n.y)<12&&Math.hypot(x-n.x,y-n.y)<=Math.hypot(p.x-n.x,p.y-n.y)));this.hero.setPosition(next.x,next.y);moving=Math.hypot(next.x-p.x,next.y-p.y)>.001;}

 if(sample&&moving)this.approachTarget=null;if(moving){const stepped=Motion.frame(this.hero,this.hero.x-beforeX,this.hero.y-beforeY,dt);if(stepped&&this.hero.walkContact){
 Sfx?.step(window.LivingSound?.step(state.place,this.hero)??(state.place==='bosque'?'grass':['molino','embarcadero'].includes(state.place)?'wood':'stone'));
 if(booksEdition)this.riverLayers?.listen(state.place,this.hero);
}state.position={x:this.hero.x,y:this.hero.y};publishFoot(state.position);}else Motion.frame(this.hero,0,0,dt);this.hero.setDepth(this.hero.y);if(moving&&checkForestEncounter(this))return;this.follower.record(this.hero.x,this.hero.y);const ax=this.ally.x,ay=this.ally.y;this.follower.update(dt,booksPixel?62:48);this.ally.setPosition(this.follower.x,this.follower.y).setDepth(this.follower.y);const allyStepped=Motion.frame(this.ally,this.ally.x-ax,this.ally.y-ay,dt);if(this.ally.visible&&allyStepped&&this.ally.walkContact)Sfx?.step(window.LivingSound?.step(state.place,this.ally)??(state.place==='bosque'?'grass':['molino','embarcadero'].includes(state.place)?'wood':'stone'));const goal=bookSpot();const near=spots().map(p=>({id:p[0],label:p[1],d:Nav.clear(rooms[state.place],this.hero,{x:p[2],y:p[3]})?Math.hypot(this.hero.x-p[2],this.hero.y-p[3]):Infinity})).filter(p=>p.d<=(sample?72:p.id===goal?.[0]?65:p.id==='chapelDoor'?80:130)).sort((a,b)=>a.id===goal?.[0]?-1:b.id===goal?.[0]?1:(a.d+(a.id==='elara'?90:0))-(b.d+(b.id==='elara'?90:0)))[0];this.nearest=near?.d<=130?near:null;$('interact').textContent=this.nearest?.label||'Acércate a un lugar';$('interact').disabled=!this.nearest;}
}
const originalHeroSprite=CampaignScene.prototype.applyHeroSprite;CampaignScene.prototype.applyHeroSprite=function(c){originalHeroSprite.call(this,c);this.heroFeatures?.clear().setVisible(false);this.heroMark?.clear().setVisible(false);};
function useBooksWalk(sprite,id,height){
 sprite.atelierId=rosterMode?id:painted&&['cael','elara','maela','nilo'].includes(id)?id:null;
 const key=painted&&['nilo','maela'].includes(id)?'town':id;
 sprite.setTexture('books-pixel-'+key,0).setOrigin(.5,52/56).setDisplaySize(height*sprite.frame.width/sprite.frame.height,height);
 sprite.walkColumns=8;
 sprite.walkRows=4;
 sprite.walkCycle=[2,3,4,5,6,7];
 sprite.walkBreath=matchMedia('(prefers-reduced-motion: reduce)');
 sprite.walkRest=0;
 sprite.walkStride=vertical&&sprite.frame.width===160?8:12;
 sprite.walkDirections=null;
 sprite.walkMirroredDirections=[];
 sprite.walkSynthetic=false;
 sprite.heroProfile=null;
 sprite.walkFrame=null;
 if(sprite.atelierId){
  sprite.setOrigin(.5,119/128);
  sprite.walkStride=rosterMode?(id==='nilo'?10:id==='cael'?15:13):id==='nilo'?10:id==='elara'?13:12;
  if(key==='town'||(rosterMode&&window.CenizasAtelier.residents.includes(id)))sprite.walkDirection=0;
  else if(rosterMode&&state.place==='bosque')sprite.walkDirection=sprite.x>J04.anchor.x?1:2;
  Motion.frame(sprite,0,0,0);
 }
}
const heroSpriteBeforeBooks=CampaignScene.prototype.applyHeroSprite;
CampaignScene.prototype.applyHeroSprite=function(c=character){
 if(this.hero)this.hero.atelierId=null;
 heroSpriteBeforeBooks.call(this,c);
 if(this.hero&&booksPixel&&pixelCast[c?.playableId]&&(rosterMode||!window.CenizasEquipment.wearing(state)))
  useBooksWalk(this.hero,pixelCast[c.playableId],110);
};
const originalSceneCreate=CampaignScene.prototype.create,originalSceneEnter=CampaignScene.prototype.enter,originalSceneUpdate=CampaignScene.prototype.update;
CampaignScene.prototype.create=function(){originalSceneCreate.call(this);if(booksEdition&&!this.failed){this.riverLayers=(window.LivingWorld||window.CenizasRiverLayers).create(this);this.bookProps=window.CenizasBookProps(this,Motion);}this.environment=!window.LivingWorld&&window.CenizasEnvironmentFX?.create?.(this);this.events.once('shutdown',()=>this.environment?.destroy?.());applyHeroVisual(this);};
CampaignScene.prototype.enter=function(){originalSceneEnter.call(this);applyHeroVisual(this);if(booksPixel&&this.ally){
  useBooksWalk(this.ally,'elara',110);
  if(state.flags.elara&&!battle){
   const room=rooms[state.place];
   const side=[[-60,12],[60,12],[-54,-23],[54,-23],[-44,0],[44,0]]
    .map(([dx,dy])=>({x:this.hero.x+dx,y:this.hero.y+dy}))
    .find(p=>Nav.clear(room,this.hero,p)&&!this.npcs?.some(n=>Math.hypot(n.x-p.x,n.y-p.y)<38));
   if(side){
    this.ally.setPosition(side.x,side.y).setDepth(side.y);
    this.follower=new Motion.Follower(side.x,side.y);
    this.follower.record(this.hero.x,this.hero.y);
   }
  }
  for(const npc of this.npcs||[]){
   const spriteId=npc.npcId==='courier'?'nilo':npc.npcId;
   if((['maela','ordan','nilo'].includes(spriteId)||(rosterMode&&window.CenizasAtelier.residents.includes(spriteId)))&&npc.setTexture){useBooksWalk(npc,spriteId,110);npc.baseScaleX=npc.scaleX;npc.baseScaleY=npc.scaleY;}
  }
 }if(this.painted)window.CenizasAtelier.foreground(this,state.place);drawJ04Preview();};
CampaignScene.prototype.update=function(t,dt){originalSceneUpdate.call(this,t,dt);
 if(this.painted&&this.j04Preview?.active)window.CenizasAtelier.root(this.j04Preview,this.hero.x>this.j04Preview.x,this.hero.walkBreath.matches?0:t);
 if(battle?.s.atbMode==='active'){const atb=battle.tick(dt);if(atb.changed){renderBattle();save();}}this.environment?.update?.(state.place,t,dt);this.riverLayers?.update(state.place,t,state,battle);this.bookProps?.update(state,t,dt,bookSpot(),battle);const depth=this.hero?.y||0;[this.heroAura,this.heroFeatures,this.heroMark].forEach((node,index)=>node?.setPosition(this.hero.x,this.hero.y).setDepth(depth-.25+index*.5));};
$('interact').onclick=()=>scene?.nearest&&interact(scene.nearest.id);$('journal').onclick=journal;$('bag').onclick=inventory;$('quest').onclick=map;$('character').onclick=inventory;
$('battle-log').onclick=()=>paper('Tiradas del encuentro','<div class="logs">'+battle.s.history.slice(-30).map(t=>`<p>${esc(t)}</p>`).join('')+'</div>');
$('control-mode').onclick=()=>{state.elaraMode=elaraAutomatic()?'manual':'auto';autoOnce=false;stop();autoAt=performance.now()+2000;renderBattle();save();};$('tactic').onchange=e=>{state.tactic=e.target.value;save();};$('auto').onclick=()=>{if(battle?.actor.id==='elara'&&!elaraBusy){autoOnce=true;renderBattle();autoAt=performance.now()+1800;}};
 $('help').onclick=()=>paper('Cómo jugar',`<p><b>Explorar:</b> joystick, flechas, WASD o stick izquierdo. Mando estándar · A interactúa, X abre la mochila, Y abre el diario. Usa la cruceta para elegir respuestas. Acércate a un nombre y pulsa Interactuar.</p><p><b>Combate por turnos:</b> el grupo y los enemigos se enfrentan en una arena lateral, sin tablero. Selecciona un objetivo y elige una acción; cada turno permite una orden. «Terminar turno» pasa el control al siguiente combatiente.</p><p><b>Dados del cielo:</b> cada ataque muestra sus dados en pantalla. Pulsa «Tirar dados» para revelar el d20 y los dados de daño; el resultado indica claramente si el golpe supera la defensa.</p><p><b>Elara:</b> puedes cambiar entre control manual y automático. «Resolver automático» aplica la táctica elegida durante su turno.</p><p><b>Encuentros:</b> algunos enemigos se muestran en el escenario antes del choque; otros aparecen como sorpresa.</p><p><b>Brasas:</b> recibes Brasas como botín, las gastas con Tovin, Maela u Ordan y pierdes una parte si caes en combate.</p><p><b>Pausa y guardado:</b> abrir un menú o salir de la app pausa la acción. El progreso se guarda en este navegador, incluso durante un encuentro.</p>`);
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('Puedes girar el celular para ver más paisaje.');}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>close(b.dataset.close));document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>{stop();if(d.id==='sheet')refreshCharacter();autoAt=performance.now()+2800;}));window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==$('sheet-frame').contentWindow)return;if(e.data?.type==='return-to-valdara')close('sheet');if(e.data?.type==='practice-combat'){close('sheet');startBattle('echo',null,true,true);}});
$('sheet').addEventListener('close',()=>{if(characterReady()){applyHeroVisual();hud();}});
window.addEventListener('keydown',e=>{if(modal()||e.ctrlKey||e.metaKey||e.altKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;const key=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(key)){e.preventDefault();held.add(key);}if(key==='e'&&!e.repeat&&!battle&&scene?.nearest)interact(scene.nearest.id);});window.addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));if(sample){
 const resumeVisible=()=>{if(!document.hidden&&!focused){focused=true;visibility?.resume(scene);}};
 window.addEventListener('pageshow',resumeVisible);
 document.addEventListener('pointerdown',resumeVisible,true);
 document.addEventListener('keydown',resumeVisible,true);
}
window.addEventListener('blur',()=>{if(sample)sceneFight?.pause?.();focused=false;visibility?.pause(scene);stop();save();});window.addEventListener('focus',()=>{focused=true;visibility?.resume(scene);autoAt=performance.now()+2800;});document.addEventListener('visibilitychange',()=>{focused=!document.hidden;if(document.hidden)visibility?.pause(scene);else visibility?.resume(scene);stop();save();autoAt=performance.now()+2800;});window.addEventListener('pagehide',save);setInterval(()=>{if(!document.hidden)save();},3000);
window.addEventListener('keydown',e=>{if((e.code==='Space'||e.key==='Enter')&&battle?.s.block?.status==='pending'&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();resolveActiveBlock();}});setInterval(()=>{if(battle)refreshCombatHud();},80);
document.addEventListener('change',event=>{if(event.target?.id==='atb-mode'){state.atbMode=event.target.value;battle?.setAtbMode?.(event.target.value);save();}});
hud();if(migrationNotice)setTimeout(()=>toast(migrationNotice),0);if(!characterReady()){ensureCreatorStyles();openCharacterCreator();}if(typeof Phaser==='undefined'){$('loading').textContent='No se pudo iniciar el juego. Recarga para intentarlo nuevamente.';return;}
new Phaser.Game({type:Phaser.AUTO,parent:'scene',backgroundColor:'#173329',scale:{mode:Phaser.Scale.RESIZE,width:innerWidth,height:innerHeight},render:{antialias:true},input:{activePointers:2},scene:CampaignScene,audio:{noAudio:true}});
const sayBase=say;say=(who,text,...rest)=>sayBase(who,String(text).replace('Puedes repartir los nuevos puntos en la hoja de personaje.','Los puntos de habilidades, dotes y la mejora de nivel se aplican automáticamente al abrir la hoja.'),...rest);
function syncTimingWindow(){document.body.dataset.timingWindow=state.timingWindow||'standard';const pref=document.querySelector('.battle-preference');if(!pref||!$('timing-mode')||$('timing-window'))return;const label=document.createElement('label');label.className='battle-mode';label.textContent='Ventana ';const select=document.createElement('select');select.id='timing-window';select.setAttribute('aria-label','Duración de la ventana de timing');select.innerHTML='<option value="short">Corta · 0,9 s</option><option value="standard">Normal · 1,35 s</option><option value="wide">Amplia · 1,8 s</option>';select.value=state.timingWindow||'standard';select.onchange=()=>{state.timingWindow=select.value;document.body.dataset.timingWindow=select.value;save();toast('Ventana de timing actualizada.');};label.append(select);pref.append(label);}
const renderBattleBase=renderBattle;renderBattle=function(){renderBattleBase();syncTimingWindow();};
/* UX pass: keep the authored story intact while making the first minutes and
 * the turn loop easier to read on touch screens. These small adapters live at
 * the end of the static module so old saves and the existing story functions
 * keep their original contracts. */
const legacyRunStage=runStage;
runStage=async function(steps){
 if(encounterBusy||battle)return;
 if($('story').open)close('story');
 stop();encounterBusy=true;const cam=scene.cameras.main;cam.stopFollow();
 const box=document.createElement('section');box.className='story-stage';box.setAttribute('aria-live','polite');
 const text=document.createElement('p'),next=document.createElement('button'),skip=document.createElement('button');
 next.type='button';next.textContent='Continuar';skip.type='button';skip.textContent='Saltar';skip.className='story-skip';box.append(text,next,skip);document.body.append(box);
 let skipped=false,advance=null;
 const onKey=e=>{if((e.key==='Enter'||e.key===' '||e.key==='ArrowRight')&&document.body.contains(box)){e.preventDefault();if(!next.disabled)next.click();}};
 window.addEventListener('keydown',onKey);skip.onclick=()=>{skipped=true;advance?.()};
 const walk=async(id,path)=>{let actor=id==='hero'?scene.hero:id==='ally'?scene.ally:scene.npcs.find(n=>n.npcId===id);if(!actor){console.warn('Escena omitida: no existe el NPC '+id);return;}
   for(const [x,y]of path){const sx=actor.x,sy=actor.y,d=Math.hypot(x-sx,y-sy);let lastX=sx,lastY=sy;await new Promise(done=>scene.tweens.add({targets:actor,x,y,duration:Math.max(250,d/140*1000),ease:'Sine.easeInOut',onUpdate:()=>{const dx=actor.x-lastX,dy=actor.y-lastY,dt=scene.game?.loop?.delta||16;actor.setDepth(actor.y);if(actor===scene.hero||actor===scene.ally)Motion.frame(actor,dx,dy,dt);else NPCs.step(actor,dx,dy,dt);lastX=actor.x;lastY=actor.y;},onComplete:done}));}
  if(actor===scene.hero||actor===scene.ally)Motion.frame(actor,0,0,scene.game?.loop?.delta||16);else NPCs.step(actor,0,0,scene.game?.loop?.delta||16);
 };
 try{for(const step of steps){if(skipped)break;step.enter?.();text.textContent=step.text;next.disabled=true;if(step.focus)cam.pan(...step.focus,650,'Sine.easeInOut');if(step.quietBell)scene.bellQuiet=true;await Promise.all((step.moves||[]).map(([id,path])=>walk(id,path)));await new Promise(done=>scene.time.delayedCall(500,done));if(skipped)break;next.disabled=false;next.focus({preventScroll:true});await new Promise(done=>{advance=()=>{advance=null;next.disabled=true;done();};next.onclick=advance;});}}
 finally{skip.onclick=null;advance=null;window.removeEventListener('keydown',onKey);box.remove();encounterBusy=false;cam.startFollow(scene.hero,true,.12,.12);scene.follower=new Motion.Follower(scene.hero.x,scene.hero.y);state.position={x:scene.hero.x,y:scene.hero.y};stop();}
 skip.onclick=()=>{skipped=true;advance?.();};
};
const legacyPlazaArrival=plazaArrival;
let plazaArrivalRetries=0;
plazaArrival=async function(){
 if(state.place!=='plaza')return;
 if(encounterBusy||battle){
  if(plazaArrivalRetries++<12)setTimeout(()=>{if(state.place==='plaza'&&!battle)plazaArrival();},250);
  return;
 }
 plazaArrivalRetries=0;
 try{
  if(!state.flags.bellPlaza){state.flags.bellPlaza=true;state.flags.bellSounds=(state.flags.bellSounds||0)+1;note('Una campana breve responde desde la plaza: el Umbral ha reconocido tu llegada.');}
  await runStage([
   {text:'Una campana suena sobre Valdara. Los avisos de búsqueda se agitan y la cera de tu carta sigue caliente.',focus:[770,640],moves:[['depot',[[1040,760],[960,800]]],['maela',[[535,760],[650,825],[900,820]]]]},
   {text:'El escriba admite que el nombre no figura en sus listas. Maela conserva una copia y te señala el taller de Ordan.',focus:[900,820]},
   {text:'La plaza vuelve a respirar. El camino hacia el taller queda abierto.',focus:[620,770],moves:[['depot',[[1040,760],[1100,650]]],['maela',[[650,825],[535,760],[520,610]]]]}
  ]);
  /* Skipping a staged arrival should never strand the player halfway through
   * a camera path. Return the hero to the authored plaza entry point. */
  if(sample)for(const [id,,x,y] of residents.plaza){const n=scene.npcs.find(actor=>actor.npcId===id);n?.setPosition(x,y).setDepth(y);}
  const plazaStart=Nav.safe(rooms.plaza,{x:770,y:770});scene.hero.setPosition(plazaStart.x,plazaStart.y).setDepth(plazaStart.y);state.position={x:plazaStart.x,y:plazaStart.y};scene.follower=new Motion.Follower(plazaStart.x,plazaStart.y);
  say('Valdara abre sus puertas','Habla con Maela junto a la fuente.',[['Explorar la plaza',()=>{}],['Revisar mi personaje',sheet]]);
 }catch(error){console.error('plazaArrival',error);encounterBusy=false;toast('La llegada a la plaza continúa sin la cinemática visual.');}
};
function missionTargetId(){
 if(riverTarget())return riverTarget()[0];
 if(booksEdition&&state.place==='bosque'&&!state.flags.supplies)return state.book2.brooch||state.flags.forest?'supplies':'echo';
 if(booksEdition&&state.place==='plaza'&&!state.flags.branchDone&&!bookSpot())return state.branch==='depot'?'depot':'maela';
 if(state.place==='plaza'&&(needsValdaraCopy()||(reviewBooks&&state.flags.elara&&c02Pending())))return 'maela';
 if(state.place==='plaza'&&!state.flags.maelaMet&&!state.flags.branchDone)return 'maela';
 if(state.place==='plaza'&&state.flags.custodian&&!state.flags.elara)return 'elara';
 if(state.place==='taller'&&state.flags.branchDone&&!state.flags.workshop)return 'ordan';
 if(state.place==='embarcadero'&&state.flags.millRecovered&&!state.flags.millReward)return 'boatman';
 if(state.place==='monasterio'&&!state.flags.archiveOpen)return 'novice';
 if(state.place==='enfermeria'&&state.flags.archiveCompared&&!state.flags.captivesFreed)return state.flags.darienMet?'bell':'darien';
 if(state.place==='capilla'&&state.flags.chapelWon)return 'ordanChapel';
 if(state.place==='monasterio'&&state.flags.mountainStarted)return 'ordanChapel';
 return null;
}
function approachNpc(target,id){if(sample&&scene&&!Nav.clear(rooms[state.place],scene.hero,target))return;if(!scene||battle||encounterBusy||modal())return;scene.approachTarget={target,id};toast('Te acercas a '+(target.npcId?castNames[target.npcId]||target.npcId:'ese personaje')+'…');}
function inReach(p){return scene?.hero&&Math.hypot(scene.hero.x-p.x,scene.hero.y-p.y)<=72&&Nav.clear(rooms[state.place],scene.hero,p);}
const legacyInteract=interact;
interact=async function(id){
 const target=scene?.npcs?.find(n=>n.npcId===id)||spots().find(p=>p[0]===id);if(sample&&target&&!inReach(target.x!==undefined?target:{x:target[2],y:target[3]}))return toast('Acércate por el camino.');if(target&&target.x!==undefined&&Math.hypot(scene.hero.x-target.x,scene.hero.y-target.y)>130){approachNpc(target,id);return;}
 return legacyInteract(id);
};
const legacyVillagers=Object.fromEntries(Object.keys(villagers).map(id=>[id,villagers[id]]));
/* Replace the one-line recurring villager branch with a finite, varied exchange. */
const legacyVillagerInteract=interact;
interact=async function(id){
 if(legacyVillagers[id]&&scene?.npcs?.some(n=>n.npcId===id)){
  const v=legacyVillagers[id],n=scene.npcs.find(x=>x.npcId===id);if(sample&&!inReach(n))return toast('Acércate por el camino.');if(Math.hypot(scene.hero.x-n.x,scene.hero.y-n.y)>130){approachNpc(n,id);return;}
  state.flags.villagerTalks=state.flags.villagerTalks||{};const count=Number(state.flags.villagerTalks[id]||0);state.flags.villagerTalks[id]=count+1;save();
  const follow=count?[["Hasta luego",()=>{}]]:[["Conversar un poco más",()=>{state.flags.villagerTalks[id]=2;save();say(v.name,v.after,[["Hasta luego",()=>{}]]);}],['Hasta luego',()=>{}]];
  say(v.name,count?v.after:(v.text),follow);return;
 }
 return legacyVillagerInteract(id);
};
const priorSay=say;
say=function(who,text,options=[['Continuar',()=>{}]]){
 let enriched=String(text);
  const speaker=String(who).split(' · ')[0],contextualSpeakers=new Set(['Elara','Maela','Ordan','Iria','Darien','Sereth','Tovin']);
  state.flags.identityGreetings=state.flags.identityGreetings||{};
  const alreadyGreeted=state.flags.identityGreetings[speaker]||speaker==='Elara'&&state.flags.identityGreeting;
  if(contextualSpeakers.has(speaker)&&!alreadyGreeted){const rv=CD.raceVerbs?.[character?.race]||{},cv=CD.classVerbs?.[character?.class]||{};if(rv.dialogue||cv.example){enriched+='\n\n'+`${rv.dialogue||''} ${cv.example||''}`.trim();state.flags.identityGreetings[speaker]=true;if(speaker==='Elara')state.flags.identityGreeting=true;save();}}
 priorSay(who,enriched,options);
 const dialog=$('story');
 if(booksEdition && enriched!==String(text)){
  const aside=document.createElement('small');
  aside.textContent=enriched.slice(String(text).length).trim();
  aside.style.cssText='display:block;margin-top:.55em;color:#e8cc98;line-height:1.35';
  $('speech').replaceChildren(String(text),aside);
 }
 if(booksEdition&&speaker==='Elara'&&!battle&&window.CenizasMusic?.getPreviewMode?.()==='symphony'){
  window.CenizasMusic.set(state.place,false,'elara');
  dialog.addEventListener('close',()=>{if(!dialog.open&&!encounterBusy)score();},{once:true});
 }
 const advance=options.length===1?()=>dialog.querySelector('#choices button')?.click():null;
 // Multiple choices must only activate the actual focused or clicked button.
 dialog.onkeydown=advance?e=>{
  if((e.key==='Enter'||e.key===' ')&&!e.defaultPrevented&&!e.repeat&&!e.target.closest('button,a,input,select,textarea,[contenteditable]')){
   e.preventDefault();advance();
  }
 }:null;
 dialog.onclick=advance?e=>{if(e.target===dialog)advance();}:null;
};
const oldApplyHeroSprite=CampaignScene.prototype.applyHeroSprite;
CampaignScene.prototype.applyHeroSprite=function(c){oldApplyHeroSprite.call(this,c);/* Traits are baked into the same variant texture used by the creator. Keep exploration free of detached geometry. */this.heroFeatures?.clear().setVisible(false);this.heroMark?.clear().setVisible(false);};
const pacingUpdate=CampaignScene.prototype.update;
CampaignScene.prototype.update=function(t,dt){const safeDt=Motion?.clampDelta?Motion.clampDelta(dt):Math.min(Math.max(dt,0),32);pacingUpdate.call(this,t,safeDt);if(!this.approachTarget||battle||encounterBusy||modal()||!this.hero)return;const target=this.approachTarget.target,id=this.approachTarget.id,d=Math.hypot(this.hero.x-target.x,this.hero.y-target.y);if(sample&&!Nav.clear(rooms[state.place],this.hero,target)){this.approachTarget=null;return;}if(d<=(sample?68:104)){this.approachTarget=null;if(sample)interact(id);else legacyInteract(id);return;}const room=rooms[state.place],step=Motion?.stepDistance?Motion.stepDistance(180,safeDt):180*Math.min(safeDt,32)/1000,dx=(target.x-this.hero.x)/Math.max(1,d)*step,dy=(target.y-this.hero.y)/Math.max(1,d)*step,beforeX=this.hero.x,beforeY=this.hero.y,next=Nav.move(room,{x:beforeX,y:beforeY},dx,dy);this.hero.setPosition(next.x,next.y);state.position={x:next.x,y:next.y};publishFoot(state.position);this.hero.setDepth(next.y);Motion.frame(this.hero,next.x-beforeX,next.y-beforeY,safeDt);};
/* Mission-aware interaction: when the active objective is a nearby NPC it
 * wins over a wandering villager, while still using the same approach motion
 * for a tap/click from farther away. */
const pacedUpdateWithApproach=CampaignScene.prototype.update;
CampaignScene.prototype.update=function(t,dt){pacedUpdateWithApproach.call(this,t,dt);if(battle||encounterBusy||modal()||!this.hero)return;const id=missionTargetId?.(),target=id&&this.npcs?.find(n=>n.npcId===id);if(!target||(sample&&!inReach(target))||!Nav.clear(rooms[state.place],this.hero,target))return;const d=Math.hypot(this.hero.x-target.x,this.hero.y-target.y),entry=spots().find(p=>p[0]===id);this.nearest={id,label:castNames[id]||villagers[id]?.name||entry?.[1]||id,d};$('interact').textContent=this.nearest.label;$('interact').disabled=false;};
const bindNpcTapApproach=scope=>{scope.npcs?.forEach(n=>{n.removeAllListeners('pointerdown');n.on('pointerdown',()=>{const room=rooms[state.place],d=Math.hypot(scope.hero.x-n.x,scope.hero.y-n.y);if(d<=(sample?72:115)&&Nav.clear(room,scope.hero,n))interact(n.npcId);else if(Nav.clear(room,scope.hero,n))approachNpc(n,n.npcId);});});scope.labels?.forEach(label=>{label.removeAllListeners('pointerdown');label.on('pointerdown',()=>{const target=scope.npcs?.find(n=>n.npcId===label.npcId);if(target&&Nav.clear(rooms[state.place],scope.hero,target))approachNpc(target,label.npcId);});});};
const enterWithTapApproach=CampaignScene.prototype.enter;
CampaignScene.prototype.enter=function(){enterWithTapApproach.call(this);bindNpcTapApproach(this);};
const legacyHud=hud;
hud=function(){legacyHud();const targetId=missionTargetId(),target=targetId&&spots().find(p=>p[0]===targetId);if(target)$('quest').dataset.target=targetId;else delete $('quest').dataset.target;};
const legacyLayoutLabels=CampaignScene.prototype.layoutLabels;
CampaignScene.prototype.layoutLabels=function(){legacyLayoutLabels.call(this);const id=missionTargetId(),p=id&&spots().find(x=>x[0]===id),marker=this.missionMarker??=this.add.graphics().setDepth(1901);marker.clear();if(!p||battle||encounterBusy){marker.setVisible(false);return;}marker.setVisible(true).setPosition(p[2],p[3]-42).lineStyle(2,0xffe7a1,.9).strokeCircle(0,0,10).lineBetween(-4,0,4,0).lineBetween(0,-4,0,4);};
const priorBattleRender=renderBattle;
renderBattle=function(){priorBattleRender();if(!battle)return;const target=battle.s.units.find(u=>u.id===battle.s.targetId)||battle.enemy,prompt=$('battle-prompt');if(prompt&&!battle.s.result)prompt.textContent=`Objetivo: ${target?.name||'enemigo'} · ${Math.max(0,target?.hp||0)}/${target?.max||0} PG. ${prompt.textContent||''}`;const quick=$('quick-resolve');if(quick){quick.textContent=state.quickCombat?'Resolver rápido: activo':'Resolver rápido';quick.setAttribute('aria-pressed',String(Boolean(state.quickCombat)));}}
const realDiceShow=Dice.show;
Dice.show=function(options){if(options?.title==='Iniciativa'&&!state.flags.combatTutorialSeen)return Promise.resolve(null);if(state.quickCombat&&options?.combat){try{return Promise.resolve(options.resolve?.())}catch{return Promise.resolve(null)}}return realDiceShow({...options,auto:options?.auto||Boolean(options?.combat&&window.CenizasPreferences?.auto)});};
const realShowCombatRolls=showCombatRolls;
showCombatRolls=function(title='Tirada de combate'){if(state.quickCombat){const summary=battle?.events?.splice(0).join('\n');const dice=battle?.rolls?.splice(0)||[];if(summary||dice.length)toast(summary||'Tirada resuelta. Consulta «Ver tiradas» para el detalle.');return;}return realShowCombatRolls(title);};
function showCombatTutorial(){if(state.flags.combatTutorialSeen)return;state.flags.combatTutorialSeen=true;save();let dialog=$('battle-tutorial');if(!dialog){dialog=document.createElement('dialog');dialog.id='battle-tutorial';dialog.innerHTML='<h2>Defensa y ritmo del combate</h2><p><b>¡BLOQUEA!</b> aparece antes de un golpe anunciado: pulsa en la ventana para recibir menos daño y ganar PI.</p><p><b>Aislar foco</b> corta los mecanismos de los ecos. Los <b>PI</b> alimentan tus técnicas especiales.</p><p>El objetivo y sus PG quedan visibles junto al registro. Puedes saltar este aviso; volverá a estar disponible en Ayuda.</p><button type="button">Entendido</button>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();}dialog.showModal();}
const oldStartBattle=startBattle;
startBattle=function(kind,encounter=null,chosen=false,practice=false){const first=!state.flags.combatTutorialSeen;oldStartBattle(kind,encounter,chosen,practice);if(first&&battle&&!sceneFight){showCombatTutorial();}};
forestEncounters.forEach(e=>{if(typeof e.detail==='string'&&/E02|PG|CA/.test(e.detail))e.detail='Un enemigo visible te espera. Puedes combatir o buscar el mecanismo del lugar.';});
const battleRenderControls=renderBattle;
renderBattle=function(){battleRenderControls();const pref=document.querySelector('.battle-preference');if(!pref)return;let quick=$('quick-resolve');if(!quick){quick=document.createElement('button');quick.id='quick-resolve';quick.type='button';quick.onclick=()=>{state.quickCombat=!state.quickCombat;save();toast(state.quickCombat?'Resolución rápida activada: las tiradas quedan en el registro.':'Resolución rápida desactivada: verás cada tirada.');renderBattle();};pref.prepend(quick);}let settings=$('combat-settings-toggle');if(!settings){settings=document.createElement('button');settings.id='combat-settings-toggle';settings.type='button';settings.textContent='Ajustes';settings.onclick=()=>document.body.classList.toggle('show-combat-settings');pref.append(settings);}quick.textContent=state.quickCombat?'Resolver rápido: activo':'Resolver rápido';quick.setAttribute('aria-pressed',String(Boolean(state.quickCombat)));};
const renderBattleLabels=renderBattle;
renderBattle=function(){renderBattleLabels();const controls=$('combat-actions');controls?.setAttribute('role','toolbar');controls?.setAttribute('aria-label','Acciones de combate');if(battle&&!battle.s.result){const w=$('warning');if(w&&!w.textContent.includes('prepara'))w.textContent=battle.s.kind==='ash'?'Apaga los dos soportes y acciona la palanca para exponer al Guardián; después puedes derrotarlo a golpes.':battle.s.kind==='echo'?'Ataca al Eco o cierra la válvula para dejarlo expuesto.':w.textContent;}};
const renderBattleAtb=renderBattle;
renderBattle=function(){renderBattleAtb();if(!battle)return;const s=battle.s,waiting=s.atbMode==='active'&&!s.atb?.currentId,controls=$('combat-actions');document.body.dataset.atbMode=s.atbMode||'turn';document.body.dataset.atbWaiting=String(waiting);if(waiting){$('turn-state')?.replaceChildren(document.createTextNode('CARGANDO ATB'));const prompt=$('battle-prompt');if(prompt&&!s.result)prompt.textContent='La barra de tiempo se llena; el siguiente listo actuará.';controls?.querySelectorAll('button,select').forEach(control=>{control.disabled=true;});}}
/* J01 arms C02 only in the real campaign victory branch. Keep the pending
 * save flag until the player completes or explicitly skips the scene.
 * J05–J07 remain catalog-only. */
let c02Playing=false;
function offerC02(){
 if(state.place!=='plaza'||!state.flags.elara||!c02Pending()||c02Playing)return;
 if(needsValdaraCopy()){
  say('Elara','Te devuelvo mi broche. Guarda el registro y el folio. Antes de partir, dejemos a Maela una copia cotejada.',[['Buscar a Maela',()=>{}]]);
  return;
 }
 const complete=()=>{
  if(!c02Pending())return;
  state.flags.c02Seen=true;state.flags.c02Pending=false;state.flags.forestUnlocked=true;save();hud();
  window.CenizasTelemetry?.missionComplete?.('V-05');
  if(needsValdaraCopy()){
   say('Elara','Antes de partir, dejemos a Maela una copia cotejada.',[['Buscar a Maela',()=>{}]]);
   return;
  }
  say('Elara',reviewBooks?'Yo llevaré la lista de firmantes. Ordan irá por el paso de servicio. Sigamos el rastro de Darien.':'Conserva tu copia. Yo llevaré la mía. Si el bosque oculta el siguiente nombre, iremos a buscarlo juntas.',[['Partir al bosque',()=>travel('bosque')],['Quedarme en Valdara',()=>{}]]);
 };
 const play=async()=>{
  if(c02Playing||!c02Pending())return;
  c02Playing=true;
  try{await window.CenizasPrologue.playC02({character,onComplete:complete,secured:reviewBooks});}
  catch(error){console.error('C02',error);toast('No se pudo reproducir la secuencia. Puedes reintentar u omitirla.');}
  finally{c02Playing=false;if(c02Pending())offerC02();}
 };
 const options=[];
 if(window.CenizasPrologue?.playC02)options.push(['Ver la secuencia de la plaza',play]);
 options.push(['Omitir la secuencia',complete],['Quedarme en Valdara',()=>{}]);
 say('Elara',reviewBooks?'Maela tiene el duplicado. Nos han relevado en la puerta.':'Antes de partir, dejemos constancia de lo que encontramos.',options);
}
const finishBattleBeforeC02=finishBattle;
finishBattle=async function(){
  const kind=battle?.s?.kind,result=battle?.s?.result,practice=battle?.s?.practice===true;
 await finishBattleBeforeC02();
  if(kind==='custodian'&&result==='victory'&&!practice&&!state.flags.c02Seen){
  state.flags.c02Pending=true;state.flags.forestUnlocked=false;save();
  toast('Registro recuperado. Vuelve a la plaza y habla con Elara para continuar.');
 }
};
const startBattleBeforeTelemetry=startBattle;
startBattle=function(kind,encounter=null,chosen=false,practice=false){
 startBattleBeforeTelemetry(kind,encounter,chosen,practice);
 if(battle)window.CenizasTelemetry?.combat?.(kind,'start');
};
const finishBattleBeforeTelemetry=finishBattle;
finishBattle=async function(){
 const kind=battle?.s?.kind,result=battle?.s?.result;
 await finishBattleBeforeTelemetry();
 if(result)window.CenizasTelemetry?.combat?.(kind,result);
};
const sceneEnterBeforeTelemetry=CampaignScene.prototype.enter;
CampaignScene.prototype.enter=function(){sceneEnterBeforeTelemetry.call(this);window.CenizasTelemetry?.scene?.(state.place);};
const originalSaveForTelemetry=save;
save=function(){originalSaveForTelemetry();if(state?.flags?.custodian&&!state.flags?.telemetryCustodian){state.flags.telemetryCustodian=true;window.CenizasTelemetry?.missionComplete?.('V-04');originalSaveForTelemetry();}};
 /* Book II B01 integration is appended at runtime so the public chapter code
  * remains the source of truth for existing rooms and saves. */
 const B01=window.CenizasBook2Crossing,ECHO=window.CenizasBook2Echo,TRAIL=window.CenizasBook2Trail;
 const b01Anchors={b01Marker:['Mojón de crecida',280,827],b01Rope:['Cabo en el saliente',330,792],b01Tie:['Extremo del cabo',330,792],b01Bank:['Orilla firme',397,755],b01Echo:['Muesca seca',390,730],b01Trail:['Entrada de la senda alta',393,738]};
 for(const id of Object.keys(b01Anchors))exitSpots.add(id);
 const priorBook2Spots=spots;
 spots=function(){const entries=priorBook2Spots();if(state.place!=='lindero'||!B01)return entries;const step=B01.read(state);if(step&&step.phase!=='complete'){const next={marker:'b01Marker',marked:'b01Rope',hooked:'b01Tie',secured:'b01Bank'}[step.phase];if(next)entries.push([next,...b01Anchors[next]]);}else if(step?.phase==='complete'&&ECHO){const phase=ECHO.inspect(state);if(phase==='ready'||phase==='heard')entries.push(['b01Echo',...b01Anchors.b01Echo]);else if(phase==='complete'&&TRAIL?.inspect(state))entries.push(['b01Trail',...b01Anchors.b01Trail]);}return entries;};
 const priorBook2Objective=objective;
 objective=function(){const step=B01?.read(state);if(state.place==='lindero'&&step&&step.phase!=='complete')return ({marker:'Marca el mojón de crecida',marked:'Recupera el cabo o pide ayuda a Elara',hooked:'Asegura el cabo en el saliente',secured:'Cruza por la orilla firme'}[step.phase]||'Completa el cruce del Lindero');if(state.place==='lindero'&&step?.phase==='complete'&&ECHO){const phase=ECHO.inspect(state);if(phase==='ready'||phase==='heard')return phase==='heard'?'Sal de la muesca seca para cerrar el eco':'Examina la muesca seca junto a la orilla';if(phase==='complete'&&TRAIL?.inspect(state)==='ready')return 'Decide si tomar la senda alta';}return priorBook2Objective();};
 const priorBook2MissionTarget=missionTargetId;
 missionTargetId=function(){const step=B01?.read(state);if(state.place==='lindero'&&step&&step.phase!=='complete')return ({marker:'b01Marker',marked:'b01Rope',hooked:'b01Tie',secured:'b01Bank'}[step.phase]||null);if(state.place==='lindero'&&step?.phase==='complete'&&ECHO){const phase=ECHO.inspect(state);if(phase==='ready'||phase==='heard')return 'b01Echo';if(phase==='complete'&&TRAIL?.inspect(state)==='ready')return 'b01Trail';}return priorBook2MissionTarget();};
 function b01Refresh(){save();hud();scene?.enter?.();}
 function b01Interact(id){if(state.place!=='lindero'||!B01)return false;const step=B01.read(state),echoPhase=ECHO?.inspect(state),trailPhase=TRAIL?.inspect(state);if(id==='b01Marker'&&step?.phase==='marker'){say('Mojón de crecida','Una marca de crecida queda seca sobre la piedra. El cruce no está cerrado: solo espera que alguien deje constancia del nivel.',[['Marcar el nivel',()=>{B01.advance(state,'mark');note('B01: dejaste una marca de crecida en el Lindero.');b01Refresh();}],['Seguir al claro',()=>{}]]);return true;}if(id==='b01Rope'&&step?.phase==='marked'){say('Cabo en el saliente','El cabo está enganchado en la otra orilla. Puedes recuperar el gancho o pedir a Elara que mantenga la tensión.',[['Recuperar el gancho',()=>{B01.advance(state,'hook');note('B01: recuperaste el gancho del cabo.');b01Refresh();}],['Pedir ayuda a Elara',()=>{B01.advance(state,'elara');note('B01: Elara sostuvo el cabo mientras asegurabas la orilla.');b01Refresh();}],['Volver al camino',()=>{}]]);return true;}if(id==='b01Tie'&&step?.phase==='hooked'){say('El cabo y la piedra','El gancho aguanta. Aseguras el cabo contra el saliente para que el paso no dependa de un solo tirón.',[['Asegurar el cabo',()=>{B01.advance(state,'tie');note('B01: aseguraste el cabo en el saliente.');b01Refresh();}],['Dejarlo por ahora',()=>{}]]);return true;}if(id==='b01Bank'&&step?.phase==='secured'){say('Orilla firme','La orilla firme queda al otro lado. Solo falta cruzar sin soltar el cabo.',[['Cruzar el Lindero',()=>{B01.advance(state,'cross');note('B01: cruzaste el Lindero sin soltar el cabo.');b01Refresh();}],['Volver al sendero',()=>{}]]);return true;}if(id==='b01Echo'&&echoPhase==='ready'){say('La muesca seca',`${ECHO.phrase}. El diapasón vibra al borde del agua; la respuesta no viene del claro, sino de una marca vieja en la piedra.`,[['Escuchar con el diapasón',()=>{ECHO.advance(state,'hear');note('B01: escuchaste el eco local de la muesca seca.');b01Refresh();}],['Alejarme',()=>{}]]);return true;}if(id==='b01Echo'&&echoPhase==='heard'){say('La muesca seca','La vibración continúa mientras permaneces dentro de la marca. Da unos pasos hacia la orilla firme para cerrar el eco.',[['Salir de la muesca',()=>{}]]);return true;}if(id==='b01Echo'&&echoPhase==='complete'){say('La muesca seca','El eco ya no repite la frase. La senda alta queda libre para quien prefiera evitar el barro.',[['Seguir al claro',()=>{}]]);return true;}if(id==='b01Trail'&&trailPhase==='ready'){say('La senda alta','Una ruta estrecha bordea el lindero y protege de los ecos que buscan el camino bajo.',[['Tomar la senda alta',()=>{TRAIL.choose(state,true);note('B01: elegiste la senda alta del Lindero.');b01Refresh();}],['Mantener el camino bajo',()=>{}]]);return true;}if(id==='b01Trail'&&trailPhase==='active'){say('La senda alta','La ruta alta queda marcada. Puedes volver al sendero bajo cuando quieras.',[['Continuar',()=>{}]]);return true;}return false;}
 const priorBook2Interact=interact;
 interact=async function(id){if(b01Interact(id))return;return priorBook2Interact(id);};
 const priorBook2Update=CampaignScene.prototype.update;
 CampaignScene.prototype.update=function(t,dt){priorBook2Update.call(this,t,dt);if(!battle&&!encounterBusy&&!modal()&&state.place==='lindero'&&ECHO?.inspect(state)==='heard'&&!ECHO.inField(state.position)){ECHO.advance(state,'retreat');note('B01: el eco se apagó al volver a la orilla firme.');hud();this.layoutLabels();}};
 /* Book II J04 candidate route: optional, additive, and explicitly provisional.
  * It reuses the published forest room and existing willow art until final
  * boss art/canon are approved; it never gates the Book I route. */
 const j04Anchor=['j04','El Nudo de los Susurros · opcional',C03_RETURN.x,C03_RETURN.y];
 exitSpots.add('j04');
 const priorJ04Spots=spots;
 spots=function(){const entries=priorJ04Spots();if(state.place==='bosque'&&state.flags.forest&&(!booksEdition||state.flags.supplies&&!state.book2.c03)&&!state.book2?.j04Closure)entries.push(j04Anchor.slice());
  if(advancedForest&&state.place==='bosque')entries.push(['forestRoots','Raíces del puente',1040,667]);return entries;};
 const priorJ04Objective=objective;
 objective=function(){if(riverTarget())return riverTarget()[1];if(state.place==='bosque'&&state.flags.forest&&(!booksEdition||state.flags.supplies&&!state.book2.c03)&&!state.book2?.j04Closure)return reviewBooks?(state.book2.water==='high'?'Seguir la grava hasta el mirador · Nudo opcional':'Seguir las losas hasta el mirador · Nudo opcional'):'Bosque: escucha el Nudo o continúa al monasterio';return priorJ04Objective();};
 const priorJ04MissionTarget=missionTargetId;
 missionTargetId=function(){if(riverTarget())return riverTarget()[0];if(state.place==='bosque'&&state.flags.forest&&(!booksEdition||state.flags.supplies&&!state.book2.c03)&&!state.book2?.j04Closure)return reviewBooks?'trail':'j04';return priorJ04MissionTarget();};
 const priorJ04Interact=interact;
 interact=async function(id){
  if(id==='j04'&&state.place==='bosque'&&state.flags.forest&&(!booksEdition||state.flags.supplies&&!state.book2.c03)&&!state.book2?.j04Closure){
   say('El Nudo de los Susurros','Dos focos sostienen una maraña de raíces: cerámica y pizarra. El Nudo anuncia sus barridos antes de atacar. Puedes aislar ambos focos o vencerlo con tus golpes.',[['Enfrentar al Nudo',()=>startBattle('j04')],['Continuar al mirador',()=>{}]]);return;
  }
  if(advancedForest&&id==='forestRoots'&&state.place==='bosque'){
   say('Raíces del puente','Las raíces sujetan la piedra. El fuego las debilita; conserva impulso si el Nudo anuncia un barrido.',[['Seguir por el sendero',()=>{}]]);return;
  }
  return priorJ04Interact(id);
 };
})();
