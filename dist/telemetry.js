/* Local-only, privacy-preserving playtest telemetry. It never sends data. */
(function(root){
  'use strict';
  const KEY='cenizas-telemetry-v1',CONSENT_KEY='cenizas-telemetry-consent-v1',MAX=3000,now=()=>Date.now();
  let memory=null,activeTiming=null;
  function consent(){try{const value=localStorage.getItem(CONSENT_KEY);return value===null?true:value==='on';}catch{return true;}}
  function setConsent(enabled){try{localStorage.setItem(CONSENT_KEY,enabled?'on':'off');}catch{/* storage unavailable */}if(!enabled){memory=null;try{localStorage.removeItem(KEY);}catch{/* storage unavailable */}}return enabled;}
  function read(){if(memory)return memory;try{const parsed=JSON.parse(localStorage.getItem(KEY)||'null');if(parsed&&Array.isArray(parsed.events))return memory=parsed;}catch{/* storage unavailable */}return memory={version:1,sessionId:'local-'+Math.random().toString(36).slice(2,10),startedAt:now(),events:[]};}
  function persist(){try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{/* quota/private mode: memory remains usable */}}
  function event(type,data={}){
    if(!consent())return null;
    const safe={};Object.entries(data||{}).forEach(([key,value])=>{if(['string','number','boolean'].includes(typeof value))safe[key]=String(value).slice(0,160);});
    const store=read();store.events.push({at:now(),type,data:safe});if(store.events.length>MAX)store.events.splice(0,store.events.length-MAX);persist();return store.events.at(-1);
  }
  function startSession(){return event('session.start',{viewport:typeof innerWidth==='number'?innerWidth+'x'+innerHeight:'unknown'});}
  function summary(){const store=read(),counts={};for(const item of store.events)counts[item.type]=(counts[item.type]||0)+1;return {version:store.version,sessionId:store.sessionId,startedAt:store.startedAt,eventCount:store.events.length,counts};}
  function exportJSON(){return JSON.stringify(read());}
  function clear(){memory=null;try{localStorage.removeItem(KEY);}catch{/* storage unavailable */}}
  function forget(){clear();try{localStorage.removeItem(CONSENT_KEY);}catch{/* storage unavailable */}}
  function timing(category,duration,meta={}){const details=duration&&typeof duration==='object'?duration:meta,elapsed=duration&&typeof duration==='object'?duration.duration:duration;return event('timing',{category,duration:Math.max(0,Number(elapsed)||0),...details});}
  function beginTiming(category,meta={}){if(!consent())return null;if(activeTiming)endTiming();activeTiming={category,at:now(),meta:{...meta}};return activeTiming;}
  function endTiming(category,meta={}){if(!activeTiming||category&&activeTiming.category!==category)return null;const current=activeTiming;activeTiming=null;return timing(current.category,now()-current.at,{...current.meta,...meta,origin:current.meta.origin||'human'});}
  const api={key:KEY,consentKey:CONSENT_KEY,read,event,startSession,summary,exportJSON,clear,forget,consent,setConsent,timing,beginTiming,endTiming,missionStart:id=>event('mission.start',{id}),missionComplete:id=>event('mission.complete',{id}),scene:id=>event('scene.enter',{id}),dialogue:id=>event('dialogue',{id}),cinematic:(id,phase)=>event('cinematic',{id,phase}),combat:(id,result)=>event('combat',{id,result}),inventory:id=>event('inventory',{id}),pause:reason=>event('pause',{reason}),idle:seconds=>event('idle',{seconds}),retry:id=>event('retry',{id})};
  root.CenizasTelemetry=api;
})(typeof window!=='undefined'?window:globalThis);
