/* C01/C02 runtime cinematics. They reuse approved media and remain skippable. */
(function(root){
  'use strict';
  const $=id=>document.getElementById(id);
  const beats={
    C01:[
      {title:'La carta sellada',eyebrow:'PRÓLOGO · VALDARA',text:'Una carta sin remitente conserva una ceniza que nunca se enfría. Tu nombre aparece donde no debería.',asset:'intro.mp4',kind:'video',seconds:28},
      {title:'El puente recuerda',eyebrow:'VALDARA · ATARDECER',text:'El río sigue su curso, pero el reflejo de una campana se queda inmóvil bajo el agua.',asset:'scenes/intro-pixel-plaza.webp',kind:'image',seconds:10,actors:['elara']},
      {title:'Una voz en la puerta',eyebrow:'ELARA · GUARDIA DEL PUENTE',text:'«Hace trece años que las campanas no suenan. Esta mañana oí una bajo la ciudad».',asset:'scenes/plaza.webp',kind:'image',actors:['elara']},
      {title:'Nombrar es resistir',eyebrow:'LA VIGILIA',text:'En un registro público falta un nombre. No se ha perdido solamente una persona: alguien está preparando una historia en la que nunca existió.',asset:'scenes/intro-pixel-umbral.webp',kind:'image',actors:['letter']},
      {title:'Antes de cruzar',eyebrow:'EL UMBRAL RESPONDE',text:'El sello se calienta en la mano de quien recibe la carta. Elara abre la reja y espera una decisión.',asset:'scenes/intro-pixel-montana.webp',kind:'image',actors:['elara','letter']},
      {title:'El viaje comienza',eyebrow:'VALDARA · PUENTE',text:'La carta ya forma parte del registro. Elige quién cruzará el Umbral cuando termine esta secuencia.',asset:'scenes/plaza-forest.webp',kind:'image',actors:['elara','letter'],seconds:8}
    ],
    C02:[
      {title:'Al otro lado de la puerta',eyebrow:'VALDARA · DESPUÉS DEL CUSTODIO',text:'La compuerta se detiene. En el registro aparecen nombres trasladados al monasterio.',asset:'scenes/plaza.webp',kind:'image',seconds:20,actors:['hero','elara']},
      {title:'Pruebas para los vivos',eyebrow:'MAELA · LA PLAZA',text:'Elara deja una copia con Maela. Las familias tendrán una prueba aunque nadie vuelva.',asset:'scenes/intro-pixel-plaza.webp',kind:'image',seconds:20,actors:['elara','letter']},
      {title:'Una copia más',eyebrow:'ELARA · PRIMERA PISTA',text:'Elara guarda una segunda copia de quienes autorizaron los traslados. Dice que es diligencia de guardia. La decisión parece razonable.',asset:'scenes/intro-pixel-umbral.webp',kind:'image',seconds:20,actors:['elara','letter']},
      {title:'El bosque espera',eyebrow:'SALIDA DE VALDARA',text:'La puerta al bosque queda abierta. Elara se une a tu camino y el siguiente nombre aparece en el diario.',asset:'scenes/bosque.webp',kind:'image',seconds:20,actors:['hero','elara']}
    ],
    C03:[
      {title:'Las voces no saben responder',eyebrow:'BOSQUE · DESPUÉS DEL NUDO',text:'El sendero firme se aleja de los dos focos. Entre las raíces queda ceniza inmóvil. El diapasón deja de vibrar.',asset:'scenes/bosque.webp',kind:'image',seconds:20,actors:['hero','elara'],shot:'roots'},
      {title:'Las palabras del claro',eyebrow:'ELARA · A ORILLAS DEL RÍO',text:'La voz repitió palabras que ya había oído. Cuando Elara se aparta del agua, espera un instante y sigue sin responderle.',asset:'scenes/bosque.webp',kind:'image',seconds:20,actors:['hero','elara'],shot:'river'},
      {title:'Una pregunta pendiente',eyebrow:'BOSQUE · SENDA AL MIRADOR',text:'Elara mira hacia el monasterio. Allí preguntará quién ordenó llevar la carga a sus puertas.',orderText:'Elara coteja las marcas del camino con la orden de entrega y guarda la prueba. Preguntará quién autorizó la carga al hablar con quien la recibió.',iriaText:' Iria anota dónde termina el eco.',asset:'scenes/bosque.webp',kind:'image',seconds:18,actors:['hero','elara','iria'],shot:'trail'},
      {title:'El camino al monasterio',eyebrow:'MIRADOR · MONASTERIO DE CENIZA',text:'Desde el mirador se distingue el monasterio. El agua queda atrás. Los sonidos que llegan del patio tienen una causa visible.',asset:'scenes/monasterio.webp',kind:'image',seconds:17,actors:[],shot:'patio'}
    ]
  };
  let active=false;
  function style(){
    if($('prologue-cinema-style'))return;
    const css=document.createElement('style');css.id='prologue-cinema-style';css.textContent=[
      '.c01-dialog{width:min(1120px,calc(100vw - 24px));height:min(700px,calc(100dvh - 24px));padding:0;border:1px solid #d8b86d;background:#071411;color:#f5ead4;border-radius:18px;overflow:hidden;box-shadow:0 30px 100px #000c}',
      '.c01-dialog::backdrop{background:#020806e8;backdrop-filter:blur(8px)}',
      '.c01-layout{display:grid;grid-template-rows:minmax(0,1fr) auto;height:100%}.c01-scene{position:relative;min-height:0;overflow:hidden;background:#0c2119}.c01-scene-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:auto;filter:saturate(.9) contrast(1.04);transition:opacity .45s,transform .7s}.c01-scene-bg[data-kind=image]{image-rendering:pixelated}.c01-vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 43%,transparent 18%,#010806aa 100%),linear-gradient(180deg,#0106041c 58%,#010604d9)}',
      '.c01-actors{position:absolute;inset:0;pointer-events:none}.c01-actor{position:absolute;bottom:15%;width:clamp(72px,13vw,150px);max-height:52%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 12px 10px #0009);image-rendering:auto}.c01-actor.hero{left:34%}.c01-actor.elara{right:29%}.c01-actor.letter{left:50%;bottom:29%;width:clamp(50px,8vw,100px);filter:drop-shadow(0 0 18px #e0bb6888)}',
      '.c01-scene[data-beat="0"] .c01-scene-bg{transform:scale(1.03)}.c01-scene[data-beat="1"] .c01-scene-bg{transform:scale(1.08)}.c01-scene[data-beat="2"] .c01-scene-bg{transform:scale(1.12)}.c01-scene[data-beat="3"] .c01-scene-bg{transform:scale(1.06)}.c01-scene[data-beat="4"] .c01-scene-bg{transform:scale(1.14)}',
      '.c01-copy{display:grid;gap:6px;padding:16px 20px 18px;background:linear-gradient(180deg,#0d261ef5,#071410fa);border-top:1px solid #c9a85d77}.c01-copy small{font:10px/1.3 system-ui,sans-serif;letter-spacing:.2em;color:#e2bd72}.c01-copy h2{margin:0;font:clamp(22px,3vw,34px) Georgia,serif;color:#f8edd4}.c01-copy p{margin:0;max-width:900px;color:#c5d2c5;font:15px/1.45 system-ui,sans-serif;min-height:2.9em}.c01-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.c01-controls button{min-height:44px;padding:9px 15px;border:1px solid #d6b56a;background:#173a2f;color:#f8e8bd;border-radius:9px;font-weight:600}.c01-controls button.primary{background:linear-gradient(180deg,#f4d581,#c18a41);color:#172b22;border-color:#ffe6a4}.c01-controls label{display:flex;align-items:center;gap:7px;color:#b7c9b9;font:12px system-ui,sans-serif;margin-left:auto}.c01-controls input{accent-color:#d8b568}.c01-progress{position:absolute;left:18px;right:18px;bottom:12px;height:3px;border-radius:4px;background:#ffffff26;overflow:hidden}.c01-progress i{display:block;height:100%;width:0;background:#e4c274;transition:width .2s}.c01-captions{position:absolute;left:7%;right:7%;bottom:7%;padding:8px 14px;border-radius:8px;background:#050b09b8;color:#fff6df;text-align:center;font:clamp(14px,2vw,19px)/1.35 Georgia,serif;text-shadow:0 2px 4px #000;min-height:1.4em}.c01-dialog video{width:100%;height:100%;object-fit:cover}.c01-dialog video::cue{background:#050b09dd;color:#fff6df}.c01-dialog .close-c01{position:absolute;right:12px;top:10px;z-index:4;min-width:40px;min-height:40px;border:1px solid #f8eac4aa;border-radius:50%;background:#0b2119cc;color:#fff2cc;font-size:22px}.c01-dialog [hidden]{display:none!important}@keyframes c01-breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
      '@media(max-width:650px){.c01-dialog{width:calc(100vw - 12px);height:calc(100dvh - 12px);border-radius:12px}.c01-copy{padding:11px 12px 13px}.c01-copy p{font-size:13px;min-height:3.3em}.c01-controls label{margin-left:0}.c01-captions{left:4%;right:4%;bottom:9%;font-size:14px}.c01-actor.hero{left:25%}.c01-actor.elara{right:18%}}',
      '#cinematic-c03 .c01-scene-bg{animation:c03-pan 8s ease-out both;transform-origin:var(--c03-focus,50% 58%)}#cinematic-c03 .c01-scene[data-shot=roots]{--c03-focus:49% 77%}#cinematic-c03 .c01-scene[data-shot=river]{--c03-focus:23% 60%}#cinematic-c03 .c01-scene[data-shot=trail]{--c03-focus:87% 49%}#cinematic-c03 .c01-scene[data-shot=patio]{--c03-focus:50% 21%}#cinematic-c03 .c01-scene[data-paused=true] .c01-scene-bg{animation-play-state:paused}#cinematic-c03 .c01-actor{bottom:28%}#cinematic-c03 .c01-actor.iria{right:13%;bottom:24%;width:clamp(65px,11vw,136px)}@media(max-width:650px) and (orientation:portrait){#cinematic-c03 .c01-actor{bottom:41%}#cinematic-c03 .c01-actor.iria{right:6%;bottom:39%}}#cinematic-c03 .close-c01{min-width:44px;min-height:44px}@keyframes c03-pan{from{transform:scale(1.19)}to{transform:scale(1.04)}}',
      '.c01-scene canvas.c01-actor{image-rendering:pixelated;filter:drop-shadow(0 5px 3px #060e12ac)}#cinematic-c01 .c01-actor.elara{bottom:33%;right:24%}#cinematic-c01 .c01-actor.letter{bottom:39%;transform:translateX(-50%)}#cinematic-c01 .c01-scene[data-beat="2"] .c01-scene-bg{transform-origin:68% 57%}#cinematic-c02 .c01-actor.letter{left:45%;bottom:24%}#cinematic-c02 .c01-scene[data-beat="2"] .c01-scene-bg{transform-origin:65% 62%}#cinematic-c03 .c01-scene[data-shot=river] .hero{left:22%;opacity:.85}#cinematic-c03 .c01-scene[data-shot=river] .elara{right:33%;bottom:21%}#cinematic-c03 .c01-scene[data-shot=trail] .hero{left:25%}#cinematic-c03 .c01-scene[data-shot=trail] .elara{right:39%}.c01-scene[data-shot=exterior] .c01-scene-bg{object-position:50% 22%}@media(max-width:650px){#cinematic-c03 .c01-scene[data-shot=river] .hero{left:12%}#cinematic-c03 .c01-scene[data-shot=river] .elara{right:22%;bottom:35%}#cinematic-c03 .c01-scene[data-shot=trail] .hero{left:9%}#cinematic-c01 .c01-actor.elara{bottom:45%}#cinematic-c01 .c01-actor.letter{bottom:53%}}',
      '@media(prefers-reduced-motion:reduce){.c01-scene-bg,#cinematic-c03 .c01-scene-bg{animation:none!important;transition:none!important;transform:none!important}}'
    ].join('');document.head.append(css);
  }
  const sourceForActor=(kind,character)=>kind==='elara'?'guard.webp':kind==='hero'?(window.CenizasHeroVisuals?.profile?.(character||{class:'Guerrero'})?.textureKey==='hero-mage'?'identity-mage-pixel.webp':'hero-vigilia.webp'):kind==='letter'?'scenes/intro-pixel-umbral.webp':null;
  function actorImg(kind,character){
    if(vertical&&kind==='letter')return `<svg class="c01-actor letter" role="img" aria-label="Carta sellada" viewBox="0 0 78 54">
      <path fill="#a36d43" stroke="#492f24" stroke-width="3" d="M3 4h72v46H3z"/>
      <path fill="#ecc48e" d="M5 7l34 19L73 7v40H5z"/>
      <path fill="#ffdea1" stroke="#895132" stroke-width="2" d="M4 6h70L39 32zM5 47l23-21m45 21L50 26"/>
      <circle cx="39" cy="30" r="9" fill="#8a251d" stroke="#60171b" stroke-width="2"/>
      <path fill="#e1a357" d="M39 23l3 7-3 6-3-6z"/>
    </svg>`;
    const src=sourceForActor(kind,character);if(!src)return '';return '<img class="c01-actor '+kind+'" src="'+src+'" alt="'+(kind==='elara'?'Elara':kind==='hero'?'Protagonista':'Registro de nombres')+'">';}
  const roster=window.CenizasWebDev?.isRoster?.()===true;
  const painted=window.CenizasWebDev?.isPainted?.()===true;
  const vertical=window.CenizasWebDev?.isVertical?.()===true;
  async function approvedFrames(character,withIria,prologue=false,copy=false){
    const visuals=window.CenizasHeroVisuals;
    let sources={};
    if(!prologue){
    await visuals.atlasReady;
    const profile=visuals.profile(character||{});
    const hero=visuals.approvedAtlas.heroes[profile.fixedId||visuals.slug(profile.subclass)];
    sources={
      hero:{file:hero.walkFile,grid:hero.walkGrid,row:hero.directions.down.row,column:hero.walkRest},
      elara:{file:'elara-walk.webp',grid:[4,4],row:0,column:1}
    };
    }
    if(window.CenizasWebDev?.isBooksPixel?.()){
      const actor={guardia:'cael',explorador:'eiren',tejedor:'soren',berserker:'kaira',sombra:'vesper',arcanista:'nimra'}[character?.playableId];
      if(actor)sources.hero={file:'../pixel/'+actor+'.png',grid:[8,4],row:0,column:0};
      sources.elara={file:'../pixel/elara.png',grid:[8,4],row:0,column:0};
    }
    if(vertical){
      if(character?.playableId==='guardia')sources.hero={file:'vertical/cael.png',grid:[8,4]};
      sources.elara={file:'vertical/elara.png',grid:[8,4]};
      if(copy)sources.maela={file:'vertical/maela.png',grid:[8,5]};
    }
    if(painted){
      if(character?.playableId==='guardia')sources.hero={file:'atelier/cael.webp',grid:[4,4]};
      sources.elara={file:'atelier/elara.webp',grid:[4,4]};
      if(copy)sources.maela={file:'atelier/town.webp',grid:[5,4]};
    }
    if(withIria)sources.iria={file:'npc-atlas.webp',grid:[2,2],row:1,column:1};
    const heroId=({guardia:'cael',explorador:'eiren',tejedor:'soren',berserker:'kaira',sombra:'vesper',arcanista:'nimra'})[character?.playableId]||'cael';
    if(roster){
      sources.hero={file:'roster/'+heroId+'.webp',grid:[4,4]};
      sources.elara={file:'roster/elara.webp',grid:[4,4]};
      if(withIria)sources.iria={file:'roster/ranger.webp',grid:[4,1]};
    }
    return Object.fromEntries(await Promise.all(Object.entries(sources).map(async ([kind,{file,grid,row,column}])=>{
      const image=new Image();
      image.src=file;
      await image.decode();
      const width=image.naturalWidth/grid[0],height=image.naturalHeight/grid[1];
      const frame=document.createElement('canvas');
      frame.width=width;frame.height=height;
      frame.className='c01-actor '+kind;
      frame.setAttribute('aria-hidden','true');
      const ctx=frame.getContext('2d');
      const illustrated=painted&&(file.startsWith('atelier/')||file.startsWith('roster/'));
      if(illustrated){
        const letters=new Image();
        if(kind==='elara'&&!prologue){
          letters.src='atelier/letter.webp';
          await letters.decode();
        }
        const name=kind==='hero'?heroId:kind==='iria'?'ranger':kind;
        frame.perform=(direction,step,pose)=>{
          const index=pose??window.CenizasAtelier.cell(name,direction,step);
          ctx.clearRect(0,0,width,height);
          ctx.save();
          if(direction===1&&(!roster||pose!==null||kind==='maela'||kind==='iria')){ctx.translate(width,0);ctx.scale(-1,1);}
          ctx.drawImage(kind==='elara'&&pose!==null?letters:image,index%grid[0]*width,Math.floor(index/grid[0])*height,width,height,0,0,width,height);
          ctx.restore();
        };
      }
      if(vertical&&grid[0]===8){
        const poses=new Image();
        if(kind==='elara'){
          poses.src='vertical/elara-poses.png';
          await poses.decode();
        }
        frame.perform=(direction,step,pose)=>{
          ctx.clearRect(0,0,width,height);
          ctx.save();
          if(pose!==null&&kind==='elara'){ctx.translate(width,0);ctx.scale(-1,1);}
          const sheet=pose!==null&&kind==='elara'?poses:image;
          const band=pose===null?direction:kind==='maela'?4:6;
          ctx.drawImage(sheet,(pose??step)*width,band*height,width,height,0,0,width,height);
          ctx.restore();
        };
      }
      frame.face=shot=>{
        if(illustrated)return frame.perform(0,0,null);
        const facing=grid[0]!==8 ? row : shot==='trail' ? 3 : kind==='hero' ? 2 : 1;
        ctx.clearRect(0,0,width,height);
        ctx.drawImage(image,column*width,facing*height,width,height,0,0,width,height);
      };
      return [kind,frame];
    })));
  }
  function createDialog(id){
    style();const dialog=document.createElement('dialog');dialog.id='cinematic-'+id.toLowerCase();dialog.className='c01-dialog';dialog.setAttribute('aria-labelledby',id+'-title');
    dialog.innerHTML='<button type="button" class="close-c01" data-close-c01 aria-label="Cerrar cinemática">×</button><div class="c01-layout"><div class="c01-scene" data-beat="0"><img class="c01-scene-bg" alt="" width="1280" height="720"><div class="c01-actors"></div><div class="c01-vignette"></div><div class="c01-captions" aria-live="polite"></div><div class="c01-progress"><i></i></div></div><div class="c01-copy"><small class="c01-eyebrow"></small><h2 id="'+id+'-title"></h2><p class="c01-text"></p><div class="c01-controls"><button type="button" class="primary" data-next-c01>Continuar</button><button type="button" data-pause-c01>Pausar</button><button type="button" data-skip-c01>Saltar prólogo</button><label><input type="range" min="0" max="1" step=".05" value=".7" data-volume-c01> Música</label></div></div></div>';
    if(id!=='C01'||painted){
      dialog.querySelector('.c01-captions').remove();
      dialog.querySelector('.c01-text').setAttribute('aria-live','polite');
      if(id==='C03'&&!window.CenizasMusic)dialog.querySelector('[data-volume-c01]').parentElement.hidden=true;
    }
    document.body.append(dialog);return dialog;
  }
  async function play(id,{character=null,onComplete=()=>{},onBeat=()=>{},startAt=0,withIria=false,secured=false,hasOrder=false,exterior=false,defeated=false,outcome="",root=null}={}){
    if(active)return false;
    active=true;
    const legacySkip=root?.querySelector?.('#skip-intro');if(legacySkip)legacySkip.hidden=true;
    let frames={};
    try{if(id!=='C01'||window.CenizasWebDev?.isBooksPixel?.())frames=await approvedFrames(character,id==='C03'&&withIria,id==='C01',id==='C02');}
    catch(error){if(legacySkip)legacySkip.hidden=false;active=false;throw error;}
    const list=id==='C02'&&secured?[
      beats.C02[0],
      {...beats.C02[1],text:'Maela guarda la copia cotejada con los originales de la plaza. Las familias conservan una prueba.'},
      {...beats.C02[2],title:'Los firmantes',eyebrow:'ELARA · LA GUARDIA',text:'Elara dobla la copia con los nombres de quienes autorizaron los traslados y la guarda.'},
      {...beats.C02[3],text:'Al amanecer, Ordan toma el paso de servicio. Elara cruza contigo la puerta de Valdara.'}
    ]:id==='C03'&&exterior?[
      {...beats.C03[0],eyebrow:'BOSQUE · MARGEN SEGURO',text:(defeated?'Entre las raíces queda ceniza inerte.':'Dejáis los focos atrás por el margen de piedra. El Nudo queda fuera de alcance.')+' La orden sigue seca.'},
      {...beats.C03[1],text:'Elara mira el agua y guarda silencio. «Esa voz conocía la promesa. A quien firmó la orden quiero preguntarle por qué la dio». ' + outcome},
      {...beats.C03[2],asset:'scenes/explanada.webp',title:'La losa',eyebrow:'HUERTAS · CAMINO DE CARGA',orderText:'El canto de la losa se alinea con el arco dibujado. El rumor del agua cede. Una pala golpea la tierra.'},
      {...beats.C03[3],asset:'scenes/explanada.webp',title:'Las huertas',eyebrow:'EXPLANADA EXTERIOR',text:'Elara recoge la orden. «Hay tres líneas en la tapia. Vamos a verlas de cerca».',shot:'exterior'}
    ]:beats[id]||beats.C01,dialog=createDialog(id),scene=dialog.querySelector('.c01-scene'),bg=dialog.querySelector('.c01-scene-bg'),actors=dialog.querySelector('.c01-actors'),caption=dialog.querySelector('.c01-captions'),eyebrow=dialog.querySelector('.c01-eyebrow'),title=dialog.querySelector('h2'),text=dialog.querySelector('.c01-text'),next=dialog.querySelector('[data-next-c01]'),pause=dialog.querySelector('[data-pause-c01]'),skip=dialog.querySelector('[data-skip-c01]'),bar=dialog.querySelector('.c01-progress i'),volume=dialog.querySelector('[data-volume-c01]');
    let index=Number.isInteger(startAt)&&startAt>=0&&startAt<list.length?startAt:0;
    // Decode the establishing shot before exposing either actor over an empty stage.
    if(list[index].kind!=='video'){
      bg.src=list[index].asset;
      try{await bg.decode();}catch{ /* retain the caption and skip controls on media failure */ }
    }
    const living=window.LivingWorld?.cinema(bg);
    const nextImage=new Image();
    let paused=false,suspendedAt=null,finished=false,video=null,timer=0,beatStarted=performance.now(),settle,reject;
    const completion=new Promise((resolve,fail)=>{settle=resolve;reject=fail;});const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(root){root.hidden=false;root.setAttribute('aria-hidden','false');root.dataset.cinematic=id;}
    const finish=async(value)=>{if(finished)return;finished=true;living?.destroy();clearInterval(timer);document.removeEventListener('visibilitychange',syncSuspension);video?.pause();window.CenizasTelemetry?.cinematic(id,'complete');if(dialog.open)dialog.close();dialog.remove();if(legacySkip)legacySkip.hidden=false;if(root){root.hidden=true;root.setAttribute('aria-hidden','true');delete root.dataset.cinematic;}active=false;try{await onComplete(value);settle(value);}catch(error){reject(error);}};
    // Movement and cues share the transport clock, including pause and resume.
    let lastCue=-1;
    function stage(ms){
      const exchange=id==='C02'&&index===1;
      const read=id==='C02'&&index===2||id==='C03'&&index===3&&exterior;
      const gate=id==='C01'&&index===4;
      // In the reviewed sequence Maela already holds the folder.
      const t=exchange&&secured?2500:reduced?1900:ms;
      const height=scene.clientHeight, width=scene.clientWidth;
      const path=roster&&id==='C02'&&index===3;
      const scale=roster&&exchange?Math.min(height*.76,width*.48,285):path?Math.min(height*.39,width*.24,146):Math.min(height*.45, width*.28,190);
      const center=width*.5;
      const plaza=id==='C02'&&index<2;
      const seal=actors.querySelector('.letter');
      if(seal){
        seal.style.left=(index===3?50:34)+'%';
        seal.style.filter='drop-shadow(0 0 '+(reduced?8:6+10*Math.sin(Math.min(t/850,Math.PI)))+'px #ffa849)';
      }
      for(const kind of ['hero','elara','maela']){
        const actor=frames[kind];
        if(!actor?.isConnected||!actor.perform)continue;
        const guard=kind==='elara',hero=kind==='hero';
        const size=scale*(roster&&hero?({sombra:.83,arcanista:.8,tejedor:1.08,berserker:1.06})[character?.playableId]||1:1);
        const entry=hero?380:0;
        let facing=guard?1:2;
        let x=center+(guard?1:-1)*size*.63, y=0;
        let pose=null, step=0;
        const travel=(start,direction,length=12)=>{
          const phase=Math.min(length,Math.max(0,(t-start)/106));
          step=!reduced&&phase>0&&phase<length?Math.floor(phase)%6+2:0;
          facing=direction;
          const remaining=(length-phase)*size*8/112;
          if(direction===3)y=-remaining*.42;
          else x+=direction===1?remaining:-remaining;
        };
        if(exchange){
          x=center+(guard?1:-1)*size*.247;
          if(guard&&t<1030)travel(0,1,9);
          else{
            // The document leaves one hand on the frame the other takes it.
            const f=Math.floor((t-1030)/160);
            pose=guard?Math.max(0,Math.min(7,f)):Math.max(0,Math.min(4,f-4));
          }
        }else if(read){
          if(guard)pose=Math.min(7,Math.floor(t/395));
        }else if(id==='C01'){
          x=center+size*(gate?-.5:index===1 ? .34 : .2);
          if(index===1)travel(120,1);
          if(index===2)facing=t<910?1:0;
          if(gate){
            if(t<1150)facing=3;
            else travel(1150,2,9);
          }
          if(index===5)facing=t<1650?0:3;
        }else if(id==='C03'&&index===1){
          if(guard){
            if(t<930)facing=3;
            else travel(930,1,8);
          }
        }else if(id==='C03'&&index===2||id==='C02'&&index===3){
          travel(460+entry,3);
          y+=size*.36;
        }else {travel(160+entry,1,9);if(hero&&t>1900)facing=2;}
        if(painted&&actor.width===128){
          step=step?[1,2,3,roster?2:0][(step-2)%4]:0;
          if(path){
            // Trace the southwest paving in the native 3:2 map, compensating object-fit:cover.
            const w=Math.max(width,height*1.5), h=w/1.5;
            const u=reduced?1:Math.min(1,Math.max(0,(t-entry-220)/2200));
            // Keep the head and both feet in shot even with a shallow letterbox.
            // Center the crop on the same point as the paving, not on the river.
            const span=Math.min(.206,.42*height/h,.60*width/w);
            const along=.281+span*((hero?0:.446)+u*.554-.5);
            const crop=Math.min(h-height,Math.max(0,.75*h-.67*height));
            const left=Math.max(0,w*.281-width*.5);
            bg.style.objectPosition=(w>width?100*left/(w-width):0)+'% '+(h>height?100*crop/(h-height):0)+'%';
            x=w*along-left;
            const foot=h*(.75-(along-.281)*1.02)-crop;
            y=height*.79-foot-size*9/128;
            facing=2;
            step=u===0||u===1?0:[1,2,3,2][Math.floor(u*w*span*.554/(size*.094))%4];
          }
          if(exchange){
            // The receiving palm is lower than the paper in the original drawings.
            x+=(guard?1:-1)*size*.056;
            y+=size*(guard?-.051:.034);
            if(!guard)pose=t<1350?4:t<(roster?2160:1890)?8:9;
            else if(t>=1030)pose=t<1290?0:t<1410?1:t<(roster?2160:1890)?2:t<(roster?2810:2460)?3:null;
          }else if(read){
            if(guard)pose=id==='C02'?(t<2100?0:1):t<560?4:t<980?5:t<1620?1:t<2220?6:7;
            if(hero&&t>1670)facing=3;
          }
          actor.perform(facing,step,pose);
        }
        const tall=actor.width===160;
        Object.assign(actor.style,{left:x+'px',right:'auto',transform:'translateX(-50%)',
          bottom:(height*(id==='C01'?(width<650 ? .46 : .32):plaza ? .135 : .21)+y)+'px',
          width:size*actor.width/actor.height+'px',height:size+'px'});
        if(!painted||actor.width!==128)actor.perform(facing,step||(!reduced&&t%3200>2400?1:0),tall?pose:null);
      }
      const cue=exchange?1890:read?840:gate?1180:520;
      if(!reduced&&!(id==='C01'&&[2,5].includes(index))&&lastCue!==index&&ms>=cue){
        lastCue=index;
        window.CenizasSfx?.play(exchange||read||index===3?'page':gate?'stepStone':id==='C03'?'stepGrass':'stepStone');
      }
    }
    const render=()=>{living?.clear();beatStarted=performance.now();const beat=list[index];if(list[index+1]?.kind!=='video'&&list[index+1]?.asset)nextImage.src=list[index+1].asset;scene.dataset.beat=String(index);scene.dataset.shot=beat.shot||'';if(id==='C03'&&exterior)window.CenizasSfx?.play(['water','page','stepStone','page'][index]);eyebrow.textContent=beat.eyebrow;title.textContent=beat.title;text.textContent=(hasOrder&&beat.orderText||beat.text)+(withIria&&beat.iriaText||'');if(caption)caption.textContent=text.textContent;bar.style.width='0%';lastCue=-1;
      const cast=vertical&&id==='C03'&&exterior&&index===3?['hero','elara']:vertical&&id==='C02'&&index===1?['maela','elara']:vertical&&id==='C02'&&index===2?['elara']:beat.actors||[];
      actors.innerHTML=cast.filter(kind=>!frames[kind]).map(kind=>actorImg(kind,character)).join('');for(const kind of cast){if(frames[kind]){frames[kind].face(beat.shot);actors.append(frames[kind]);}}if(vertical&&beat.kind!=='video')stage(0);
      if(video){video.pause();video.remove();video=null;}if(beat.kind==='video'){video=document.createElement('video');video.className='c01-scene-bg';video.setAttribute('playsinline','');video.muted=true;video.preload='metadata';video.width=1280;video.height=720;video.poster='scenes/intro-pixel-plaza.webp';video.innerHTML='<source src="intro.mp4" type="video/mp4"><track kind="captions" srclang="es" src="prologue-captions.vtt" default>';scene.insertBefore(video,scene.firstChild);bg.hidden=true;video.onended=()=>{next.disabled=false;next.textContent='Continuar';};video.play().catch(()=>{});}else{bg.hidden=false;bg.src=beat.asset;bg.alt=id==='C01'?beat.title:'';if(vertical&&id!=='C03'){
        bg.style.objectPosition=index===3&&id==='C01'?'center':'50% 100%';
        bg.style.transformOrigin='50% 75%';
      }
      if((vertical||id==='C03')&&!reduced){bg.style.animation='none';void bg.offsetWidth;bg.style.animation=vertical&&id!=='C03'?'c03-pan 7s ease-out both':'';}
      if(roster&&id==='C02'&&index===3){
        bg.style.animation='none';
      }
      next.disabled=false;next.textContent=index===list.length-1?(id==='C01'?'Continuar al creador':'Continuar'):'Continuar';}paused=false;suspendedAt=null;syncSuspension();pause.textContent='Pausar';window.CenizasTelemetry?.cinematic(id,'beat-'+(index+1));onBeat(index);};
    const nextBeat=()=>{if(video&&!video.ended&&!reduced)return;if(index>=list.length-1){finish(true);return;}index++;render();};
    function syncSuspension(){
      const suspended=paused||((vertical||id==='C03')&&document.hidden),now=performance.now();
      if(suspended&&suspendedAt===null)suspendedAt=now;
      if(!suspended&&suspendedAt!==null){beatStarted+=now-suspendedAt;suspendedAt=null;}
      if(living)window.LivingSound.pause(suspended);scene.dataset.paused=String(suspended);if(vertical)bg.style.animationPlayState=suspended?'paused':'running';
    }
    function togglePause(){
      paused=!paused;syncSuspension();
      if(video)paused?video.pause():video.play().catch(()=>{});
      pause.textContent=paused?'Reanudar':'Pausar';
    }
    function gamepadButtons(){
      try{
        const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard');
        return [0,1,9].map(i=>Boolean(pad?.buttons[i]?.pressed));
      }catch{return [false,false,false];}
    }
    let previousButtons=id==='C03'?gamepadButtons():[];
    if(vertical||id==='C03')document.addEventListener('visibilitychange',syncSuspension);
    volume.value=String(window.CenizasMusic?.getVolume?.()??.7);
    next.onclick=nextBeat;skip.textContent=id==='C01'?'Continuar al creador':'Saltar escena';skip.onclick=()=>finish(false);pause.onclick=togglePause;volume.oninput=()=>{const level=Number(volume.value);window.CenizasMusic?.volume?.(level);};dialog.querySelector('[data-close-c01]').onclick=()=>finish(false);
    const onKey=e=>{if((e.key==='Enter'||e.key===' '||e.key==='ArrowRight')&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&!(id!=='C01'&&e.key!=='ArrowRight'&&e.target.tagName==='BUTTON')){e.preventDefault();if(!next.disabled)nextBeat();}};window.addEventListener('keydown',onKey);
    const finishCleanup=finish;dialog.addEventListener('close',()=>{window.removeEventListener('keydown',onKey);if(!finished)finishCleanup(false);});dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
    dialog.showModal();(id==='C01'?skip:next).focus();window.CenizasTelemetry?.cinematic(id,'start');if(id==='C01')window.CenizasMusic?.enable?.();if(id!=='C03')window.CenizasMusic?.set(id==='C01'?'intro':'plaza',false,id==='C02'?'elara':undefined);render();
    timer=setInterval(()=>{
      if(finished)return;
      if(id==='C03'){
        const current=gamepadButtons();
        const [advance,omit,hold]=current.map((pressed,i)=>pressed&&!previousButtons[i]);
        previousButtons=current;
        if(document.hidden)return;
        if(omit){finish(false);return;}
        if(hold){togglePause();return;}
        if(advance){nextBeat();return;}
      }
      if(suspendedAt!==null)return;
      const beat=list[index],elapsed=performance.now()-beatStarted;
      if(vertical&&beat.kind!=='video'){stage(elapsed);living?.draw(elapsed);}
      const duration=Math.max(3500,(beat.seconds||8)*1000);
      bar.style.width=Math.min(100,elapsed/duration*100)+'%';
      if(beat.kind!=='video'&&elapsed>=duration&&!reduced){if(id==='C03')nextBeat();else next.disabled=false;}
    },vertical?50:120);
    return completion;
  }
  function playC01(options={}){const root=$('intro-cinema');return play('C01',{...options,root});}
  root.CenizasPrologue={beats,play,playC01,playC02:options=>play('C02',options),playC03:options=>play('C03',options)};
})(typeof window!=='undefined'?window:globalThis);
