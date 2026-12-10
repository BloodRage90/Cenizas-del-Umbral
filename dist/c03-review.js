'use strict';
(() => {
 const form=document.getElementById('c03-review');
 const selection=document.getElementById('c03-protagonist');
 const status=document.getElementById('c03-review-status');
 const characters=window.CenizasCharacterData.playableCharacters;
 selection.replaceChildren(...characters.map(({id,name})=>new Option(name,id)));
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const character=characters.find(({id})=>id===selection.value);
  if(!character)return;
  status.textContent='';
  const play=form.querySelector('button');
  play.disabled=true;
  try{
   await window.CenizasPrologue.playC03({character:{...character,playableId:character.id},withIria:true,hasOrder:true});
  }catch{
   status.textContent='No se pudo cargar la escena. Vuelve a intentarlo.';
  }finally{
   play.disabled=false;
   play.focus();
  }
 });
})();
