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
      '@media(prefers-reduced-motion:reduce){.c01-scene-bg{transition:none!important;transform:none!important}}'
    ].join('');document.head.append(css);
  }
  const sourceForActor=(kind,character)=>kind==='elara'?'guard.webp':kind==='hero'?(window.CenizasHeroVisuals?.profile?.(character||{class:'Guerrero'})?.textureKey==='hero-mage'?'identity-mage-pixel.webp':'hero-vigilia.webp'):kind==='letter'?'scenes/intro-pixel-umbral.webp':null;
  function actorImg(kind,character){const src=sourceForActor(kind,character);if(!src)return '';return '<img class="c01-actor '+kind+'" src="'+src+'" alt="'+(kind==='elara'?'Elara':kind==='hero'?'Protagonista':'Registro de nombres')+'">';}
  async function c02Frames(character){
    const visuals=window.CenizasHeroVisuals;
    await visuals.atlasReady;
    const profile=visuals.profile(character||{});
    const hero=visuals.approvedAtlas.heroes[profile.fixedId||visuals.slug(profile.subclass)];
    const sources={
      hero:{file:hero.walkFile,grid:hero.walkGrid,row:hero.directions.down.row,column:hero.walkRest},
      elara:{file:'elara-walk.webp',grid:[4,4],row:0,column:1}
    };
    return Object.fromEntries(await Promise.all(Object.entries(sources).map(async ([kind,{file,grid,row,column}])=>{
      const image=new Image();
      image.src=file;
      await image.decode();
      const width=image.naturalWidth/grid[0],height=image.naturalHeight/grid[1];
      const frame=document.createElement('canvas');
      frame.width=width;frame.height=height;
      frame.className='c01-actor '+kind;
      frame.setAttribute('aria-hidden','true');
      frame.getContext('2d').drawImage(image,column*width,row*height,width,height,0,0,width,height);
      return [kind,frame];
    })));
  }
  function createDialog(id){
    style();const dialog=document.createElement('dialog');dialog.id='cinematic-'+id.toLowerCase();dialog.className='c01-dialog';dialog.setAttribute('aria-labelledby',id+'-title');
    dialog.innerHTML='<button type="button" class="close-c01" data-close-c01 aria-label="Cerrar cinemática">×</button><div class="c01-layout"><div class="c01-scene" data-beat="0"><img class="c01-scene-bg" alt="" width="1280" height="720"><div class="c01-actors"></div><div class="c01-vignette"></div><div class="c01-captions" aria-live="polite"></div><div class="c01-progress"><i></i></div></div><div class="c01-copy"><small class="c01-eyebrow"></small><h2 id="'+id+'-title"></h2><p class="c01-text"></p><div class="c01-controls"><button type="button" class="primary" data-next-c01>Continuar</button><button type="button" data-pause-c01>Pausar</button><button type="button" data-skip-c01>Saltar prólogo</button><label><input type="range" min="0" max="1" step=".05" value=".7" data-volume-c01> Música</label></div></div></div>';
    if(id==='C02'){
      dialog.querySelector('.c01-captions').remove();
      dialog.querySelector('.c01-text').setAttribute('aria-live','polite');
    }
    document.body.append(dialog);return dialog;
  }
  async function play(id,{character=null,onComplete=()=>{},root=null}={}){
    if(active)return false;
    active=true;
    let frames={};
    try{if(id==='C02')frames=await c02Frames(character);}
    catch(error){active=false;throw error;}
    const list=beats[id]||beats.C01,dialog=createDialog(id),scene=dialog.querySelector('.c01-scene'),bg=dialog.querySelector('.c01-scene-bg'),actors=dialog.querySelector('.c01-actors'),caption=dialog.querySelector('.c01-captions'),eyebrow=dialog.querySelector('.c01-eyebrow'),title=dialog.querySelector('h2'),text=dialog.querySelector('.c01-text'),next=dialog.querySelector('[data-next-c01]'),pause=dialog.querySelector('[data-pause-c01]'),skip=dialog.querySelector('[data-skip-c01]'),bar=dialog.querySelector('.c01-progress i'),volume=dialog.querySelector('[data-volume-c01]');
    let index=0,paused=false,finished=false,video=null,timer=0,beatStarted=performance.now(),settle,reject;
    const completion=new Promise((resolve,fail)=>{settle=resolve;reject=fail;});const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const legacySkip=root?.querySelector?.('#skip-intro');if(legacySkip)legacySkip.hidden=true;
    if(root){root.hidden=false;root.setAttribute('aria-hidden','false');root.dataset.cinematic=id;}
    const finish=async(value)=>{if(finished)return;finished=true;clearInterval(timer);video?.pause();window.CenizasTelemetry?.cinematic(id,'complete');if(dialog.open)dialog.close();dialog.remove();if(legacySkip)legacySkip.hidden=false;if(root){root.hidden=true;root.setAttribute('aria-hidden','true');delete root.dataset.cinematic;}active=false;try{await onComplete(value);settle(value);}catch(error){reject(error);}};
    const render=()=>{beatStarted=performance.now();const beat=list[index];scene.dataset.beat=String(index);eyebrow.textContent=beat.eyebrow;title.textContent=beat.title;text.textContent=beat.text;if(caption)caption.textContent=beat.text;bar.style.width='0%';actors.innerHTML=(beat.actors||[]).filter(kind=>!frames[kind]).map(kind=>actorImg(kind,character)).join('');for(const kind of beat.actors||[]){if(frames[kind])actors.append(frames[kind]);}if(video){video.pause();video.remove();video=null;}if(beat.kind==='video'){video=document.createElement('video');video.className='c01-scene-bg';video.setAttribute('playsinline','');video.muted=true;video.preload='metadata';video.width=1280;video.height=720;video.poster='scenes/intro-pixel-plaza.webp';video.innerHTML='<source src="intro.mp4" type="video/mp4"><track kind="captions" srclang="es" src="prologue-captions.vtt" default>';scene.insertBefore(video,scene.firstChild);bg.hidden=true;video.onended=()=>{next.disabled=false;next.textContent='Continuar';};video.play().catch(()=>{});}else{bg.hidden=false;bg.src=beat.asset;bg.alt=id==='C02'?'':beat.title;next.disabled=false;next.textContent=index===list.length-1?(id==='C01'?'Continuar al creador':'Continuar'):'Continuar';}paused=false;pause.textContent='Pausar';window.CenizasTelemetry?.cinematic(id,'beat-'+(index+1));};
    const nextBeat=()=>{if(video&&!video.ended&&!reduced)return;if(index>=list.length-1){finish(true);return;}index++;render();};
    next.onclick=nextBeat;skip.textContent=id==='C01'?'Continuar al creador':'Saltar escena';skip.onclick=()=>finish(false);pause.onclick=()=>{paused=!paused;if(video)paused?video.pause():video.play().catch(()=>{});pause.textContent=paused?'Reanudar':'Pausar';};volume.oninput=()=>{const level=Number(volume.value);window.CenizasMusic?.volume?.(level);};dialog.querySelector('[data-close-c01]').onclick=()=>finish(false);
    const onKey=e=>{if((e.key==='Enter'||e.key===' '||e.key==='ArrowRight')&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&!(id==='C02'&&e.key!=='ArrowRight'&&e.target.tagName==='BUTTON')){e.preventDefault();if(!next.disabled)nextBeat();}};window.addEventListener('keydown',onKey);
    const finishCleanup=finish;dialog.addEventListener('close',()=>{window.removeEventListener('keydown',onKey);if(!finished)finishCleanup(false);});dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
    dialog.showModal();(id==='C02'?next:skip).focus();window.CenizasTelemetry?.cinematic(id,'start');if(id==='C01')window.CenizasMusic?.enable?.();window.CenizasMusic?.set(id==='C01'?'intro':'plaza',false);render();
    /* Non-video beats use authored camera motion only; actor sprites stay still
     * until approved animation assets exist. A click/keyboard still advances. */
    timer=setInterval(()=>{if(finished||paused)return;const beat=list[index],elapsed=performance.now()-beatStarted;const duration=Math.max(3500,(beat.seconds||8)*1000);bar.style.width=Math.min(100,elapsed/duration*100)+'%';if(beat.kind!=='video'&&elapsed>duration&&!reduced){next.disabled=false;}},120);
    return completion;
  }
  function playC01(options={}){const root=$('intro-cinema');return play('C01',{...options,root});}
  root.CenizasPrologue={beats,play,playC01,playC02:options=>play('C02',options)};
})(typeof window!=='undefined'?window:globalThis);
