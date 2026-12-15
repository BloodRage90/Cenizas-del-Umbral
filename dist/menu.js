'use strict';
(()=>{
const $=id=>document.getElementById(id),menu=$('main-menu'),intro=$('intro-cinema'),video=$('intro-video'),film=document.querySelector('.intro-film'),fallback=film?.querySelector?.('.intro-fallback'),status=$('menu-status');
if(!menu)return;
const introSlot=menu.querySelector('.menu-video-slot');if(introSlot)introSlot.innerHTML='<span>PRÓLOGO CINEMÁTICO · PIXEL-ART</span><b>Cuando las campanas callan</b><small>Una secuencia unificada narra la carta, la Vigilia y el Umbral antes de crear a tu personaje.</small>';
const introCopy=document.querySelector('.intro-copy');if(introCopy)introCopy.innerHTML='<span class="menu-kicker">PRÓLOGO CINEMÁTICO · VALDARA</span><h2 id="intro-title">La carta sellada</h2><p>La premisa completa vive dentro de la secuencia: las campanas, la carta de ceniza y el Umbral que vuelve a responder.</p><button id="skip-intro" class="menu-secondary" type="button">Continuar al creador</button>';
function hasSave(){try{const bridge=window.CenizasBridge;if(bridge?.hasSave)return bridge.hasSave();const c=JSON.parse(localStorage.getItem('cenizas-character-v1')||'null'),p=JSON.parse(localStorage.getItem('cenizas-valdara-v1')||'null');return Boolean(c?.name?.trim()&&c.race&&c.class&&c.subclass&&c.gender&&p&&Number.isInteger(p.stage));}catch{return false}}
function refresh(){const button=$('continue-game'),saved=hasSave();button.disabled=!saved;button.setAttribute('aria-disabled',String(!saved));if(!saved)status.textContent='No hay una partida guardada todavía.';else status.textContent='Partida encontrada en este dispositivo.';}
function closeMenu(){menu.dataset.active='false';menu.setAttribute('aria-hidden','true');}
function showIntro(done){
 if(window.CenizasPrologue?.playC01){
  intro.hidden=false;intro.setAttribute('aria-hidden','false');intro.dataset.stage='cinematic';
  window.CenizasPrologue.playC01({onComplete:()=>{intro.hidden=true;intro.setAttribute('aria-hidden','true');window.CenizasMusic?.set('exploration');done();}});
  return;
 }
 let finished=false;const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);video.onended=null;video.onerror=null;video.pause?.();intro.hidden=true;intro.setAttribute('aria-hidden','true');intro.dataset.stage='closed';film.hidden=false;intro.style.gridTemplateRows='';introCopy.style.alignSelf='';introCopy.style.padding='';film.classList.remove('video-ready');if(fallback){fallback.style.opacity='';fallback.style.pointerEvents='';}window.CenizasMusic?.set('exploration');done();};const timer=setTimeout(finish,60000);intro.hidden=false;intro.setAttribute('aria-hidden','false');intro.dataset.stage='video';film.hidden=false;intro.style.gridTemplateRows='';introCopy.style.alignSelf='';introCopy.style.padding='';film.classList.remove('video-ready');if(fallback){fallback.style.opacity='';fallback.style.pointerEvents='';}video.currentTime=0;video.load?.();const ready=()=>{film.classList.add('video-ready');if(fallback){fallback.style.opacity='0';fallback.style.pointerEvents='none';}};video.onloadeddata=ready;video.oncanplay=ready;video.onerror=()=>{film.classList.remove('video-ready');if(fallback){fallback.style.opacity='';fallback.style.pointerEvents='';}};video.onended=finish;video.play().catch(()=>{});window.CenizasMusic?.enable?.();window.CenizasMusic?.set('intro');const skip=$('skip-intro');if(skip)skip.onclick=finish;
}
function newGame(){closeMenu();showIntro(()=>window.CenizasBridge?.startNew?.());}
function continueGame(){closeMenu();window.CenizasBridge?.continueGame?.();}
$('new-game').onclick=newGame;$('continue-game').onclick=continueGame;$('exit-game').onclick=()=>{status.textContent='Puedes cerrar esta pestaña cuando quieras. Tu progreso guardado permanecerá en este dispositivo.';try{window.close();}catch{/* optional storage/API unavailable; safe fallback */}};
$('new-game').disabled=false;
window.CenizasTelemetry?.startSession?.();
refresh();window.CenizasMenu={refresh,showIntro};window.addEventListener('storage',refresh);window.addEventListener('pageshow',refresh);
const syncMenuLayer=()=>document.body?.classList.toggle('menu-active',menu?.dataset.active==='true');
const closeMenuBase=closeMenu;closeMenu=function(){closeMenuBase();syncMenuLayer();};
const refreshMenuBase=refresh;refresh=function(){refreshMenuBase();syncMenuLayer();};
syncMenuLayer();
})();
