(() => {
 const art=window.LivingArt;
 if(!art)return;
 const {places,scale,reduced,plates,sample}=art;
 function shadowMap(sc){
   const key='contact-shadow';
   if(!sc.textures.exists(key)){
     const texture=sc.textures.createCanvas(key,104,44);
     const c=texture.context;
     for(const [x,y,w,h,strength] of [[52,22,48,18,.38],[44,22,16,10,.55],[61,22,13,9,.58]]){
       c.save();c.translate(x,y);c.scale(w,h);
       const grad=c.createRadialGradient(0,0,0,0,0,1);
       grad.addColorStop(0,'rgba(22,14,15,'+strength+')');grad.addColorStop(1,'rgba(25,13,13,0)');
       c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore();
     }
     texture.refresh();
   }
   return key;
 }
 function create(sc){
   let map,parts=[],pool=[],next=0,quality,shadows=0;
   const shadow=shadowMap(sc);
   const sound=window.LivingSound;
   function clear(){
     for(const p of parts){p.node.destroy();sc.textures.remove(p.key);}
     parts=[];
   }
   function mount(place){
     clear();map=place;
     const image=sc.textures.get(place).getSourceImage();
     for(const p of plates(place,image)){
       const key='living-'+parts.length;
       sc.textures.addCanvas(key,p.surface);
       const node=sc.add.image(p.x+p.w/2,p.y+p.h/2,key);
       node.setDepth(p.type==='cover'?p.y+p.h:p.type==='wind'?p.y+p.h*.84:p.type==='distance'?.1:2);
       parts.push({...p,key,node});
     }
     next=0;
   }
   function contact(actor,x,y,size=1,flight=0){
     if(!actor?.active||!actor.visible)return;
     const node=pool[shadows]??=sc.add.image(0,0,shadow).setDepth(3);
     shadows++;
     let dx=5,length=1;
     for(const [lx,ly] of places[map]?.lamp||[]){
       const dist=Math.hypot(lx*scale-x,ly*scale-y);
       if(dist>215)continue;
       const k=1-dist/215;
       dx+=(x-lx*scale)*k*.16;length+=k*.22;
     }
     const width=Math.min(143,Math.max(34,actor.displayHeight*.65))*size;
     node.setVisible(true).setPosition(x+dx,y+1).setDisplaySize(width*length,width*.21)
       .setRotation(dx*.014).setAlpha((flight?.45:.92)*actor.alpha);
   }
   function update(place,time,state,fight){
     if(document.hidden||document.querySelector('.c01-scene[data-paused]')?.closest('dialog[open]'))return;
     if(map!==place)mount(place);
     const low=reduced(),cam=sc.cameras.main,view=cam.worldView;
     const battle=sc.livingActors;
     shadows=0;
     if(battle){
       for(const [id,actor] of Object.entries(battle.actors)){
         const body=battle.poses[id]?.visible?battle.poses[id]:actor;
         contact(body,actor.x,battle.feet[id]??actor.y,id==='enemy'?1.32:1,actor.y+3<battle.feet[id]);
       }
     }else{
       for(const s of [sc.hero,sc.ally,sc.j04Preview,...sc.npcs,sc.livingResident]){
         if(s)contact(s,s.x,s.y+(s.airHeight||0),s===sc.j04Preview?1.32:1,s.airHeight);
       }
     }
     for(let i=shadows;i<pool.length;i++)pool[i].setVisible(false);
     if(time<next&&quality===low)return;
     quality=low;next=time+(low?150:1000/30);
     sound?.update(map,sc.hero,!!battle,state,fight);
     const camera=view.centerX-768;
     for(const p of parts){
       const {type,x,y,w,h,node}=p;
       const still=type==='cover';
       const shown=(!low||still)&&x+w+30>view.left&&y+h+45>view.top&&x<view.right+30&&y<view.bottom+30;
       node.setVisible(shown);
       if(!shown)continue;
       let {alpha,dx,dy,angle}=sample(p,time/1000,camera);
       if(type==='wheel'&&(place==='taller'&&fight?.s?.valveClosed||place==='molino'&&state.flags.millRecovered))angle=0;
       if(type==='fall'&&place==='criptas'&&y<390&&(state.flags.custodian||fight?.s?.wheels?.length===2))alpha*=.23;
       if(still||type==='wind'){
         const hiding=[sc.hero,sc.ally].some(s=>s.visible&&s.x>x-10&&s.x<x+w+10&&s.y<node.depth&&s.y>y+36);
         if(hiding||battle)alpha*=.32;
       }
       node.setAlpha(alpha).setPosition(x+w/2+dx,y+h/2+dy).setRotation(angle);
     }
     for(const prop of [sc.chestProp,sc.signProp,...(sc.posts||[])]){
        if(!prop?.active)continue;
        const behind=sc.hero.y<prop.depth&&sc.hero.y>prop.y-prop.displayHeight&&Math.abs(sc.hero.x-prop.x)<prop.displayWidth*.43;
        prop.setAlpha(battle?.actors? .27:behind?.55:1);
     }
   }
   sc.events.once('shutdown',()=>{clear();pool.forEach(n=>n.destroy());sound?.stop();});
   return {update,listen(){}};
 }
 // Copy the actual millrace and dressed stone inside the authorized ford polygons.
 function crossing(sc,room){
   const key='high-ford';
   if(!sc.textures.exists(key)){
     const tex=sc.textures.createCanvas(key,212,154),ctx=tex.context;
     const source=sc.textures.get('bosque').getSourceImage();
     ctx.translate(-882,-550);
     function fill(points,sx,sy,w,h,x,y,dw,dh){
       ctx.save();ctx.beginPath();
       for(const [px,py] of points)ctx.lineTo(px,py);
       ctx.closePath();ctx.clip();ctx.drawImage(source,sx,sy,w,h,x,y,dw,dh);ctx.restore();
     }
     fill(room.blockedPolys.at(-1),877,757,55,100,957,600,56,101);
     fill(room.polys.at(-1),782,599,123,38,882,550,212,150);
     tex.refresh();
   }
   sc.crossing=sc.add.image(882,550,key).setOrigin(0).setDepth(2.5);
 }
 window.LivingWorld={create,crossing};
})();
