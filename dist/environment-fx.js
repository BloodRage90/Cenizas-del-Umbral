window.CenizasEnvironmentFX=(()=>{
 'use strict';
 const palettes={
  plaza:{tint:0x183d34,glow:0xf6d18a,particle:0xffe4a3},
  bosque:{tint:0x16372f,glow:0xa8d98f,particle:0xc9ef9d},
  monasterio:{tint:0x25273d,glow:0xf0c879,particle:0xd8c9ff},
  capilla:{tint:0x2b2448,glow:0xf3d590,particle:0xffe9b2},
  umbral:{tint:0x1d2c4c,glow:0x9fbaff,particle:0xc9d8ff},
  default:{tint:0x173329,glow:0xe5c77e,particle:0xcbe8d7}
 };
 const prefersReduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Keep authored landmarks and collisions aligned with the 48 × 56 walk sheets.
 function pixelLandscape(scene,place){
  const key='landscape-'+place;
  if(!scene.textures.exists(key)){
   const source=scene.textures.get(place).getSourceImage();
   const texture=scene.textures.createCanvas(key,768,512);
   const ctx=texture.context;
   ctx.drawImage(source,0,0,768,512);
   const image=ctx.getImageData(0,0,768,512);
   for(let i=0;i<image.data.length;i+=4){
    for(let channel=i;channel<i+3;channel++){
     image.data[channel]=Math.round(image.data[channel]/12)*12;
    }
   }
   ctx.putImageData(image,0,0);
   texture.refresh();
   texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  scene.bg.setTexture(key).setDisplaySize(1536,1024);
 }

 const perches={plaza:[632,772],bosque:[543,665],lindero:[718,587],explanada:[796,660]};
 function scenery(scene){
  const water=scene.add.graphics().setDepth(1);
  const birds=scene.add.graphics().setDepth(1150);
  let previous,flight=null;
  function update(place,time){
   water.clear();
   birds.clear();
   if(previous!==place){previous=place;flight=null;}
   if(place==='plaza'){
    for(let i=0;i<8;i++){
     const side=i%2?1:-1;
     const t=(time*1.5+i*.137)%1;
     water.fillStyle(0xc7f5ff,.85).fillRect(730+side*70*t,560+49*t-26*Math.sin(Math.PI*t),3,5);
     water.lineStyle(2,0xb1eeed,1-t).strokeEllipse(730+side*67,608+(i%3)*5,7+24*t,3+7*t);
    }
   }
   if(place==='bosque'){
    for(const [x,y] of [[957,770],[885,843],[1090,495],[1041,521]]){
     for(let i=0;i<10;i++){
      const t=(time*.8+i*.31)%1;
      water.fillStyle(0xcdfff4,.65*Math.sin(Math.PI*t)).fillRect(x+i%4*13-t*16,y+t*30+i%3*4,5+i,2);
     }
    }
   }
   if(!perches[place]||!scene.hero)return;
   const [x,y]=perches[place];
   if(flight===null&&Math.hypot(scene.hero.x-x,scene.hero.y-y)<95)flight=time;
   for(let i=0;i<3;i++){
    const t=flight===null?0:Math.max(0,time-flight-i*.13);
    if(t>2.5)continue;
    const bx=Math.round(x+i*31+(i===1?-1:1)*t*140);
    const by=Math.round(y+i%2*20-t*172);
    const wing=t?Math.round(Math.sin(t*23)*7):0;
    if(t<.4)water.fillStyle(0x162b2b,.35).fillEllipse(bx,y+i%2*20+3,17,5);
    birds.fillStyle(0x182e38,1).fillRect(bx-7,by-7,13,8).fillRect(bx+2,by-12,7,7);
    birds.fillStyle(0xe4ae5e,1).fillRect(bx+9,by-9,4,2).fillRect(bx+2,by-5,4,4);
    birds.fillStyle(0x577883,1).fillRect(bx-8,by-7+wing,9,4).fillRect(bx-12,by-7+wing*1.4,5,3);
   }
  }
  return {update,destroy(){water.destroy();birds.destroy();}};
 }

 function create(scene){
  if(!scene?.add?.graphics)return {update(){},destroy(){}};
  const landscape=scenery(scene);
  const layer=scene.add.graphics().setScrollFactor(0).setDepth(1900);
  const dots=Array.from({length:14},(_,i)=>({seed:i*17.7,x:(i*.173)%1,y:(i*.317)%1,r:1+(i%3)*.45}));let elapsed=0,lastPlace='';
  function update(place='default',time=0,dt=16){if(document.hidden)return;elapsed+=Math.min(100,Math.max(0,dt));if(elapsed<80&&place===lastPlace)return;elapsed=0;lastPlace=place;const p=palettes[place]||palettes.default,w=scene.scale?.width||innerWidth,h=scene.scale?.height||innerHeight,phase=time/1000;layer.clear();if(prefersReduced()){landscape.update(place,0);return;}landscape.update(place,phase);
   layer.fillStyle(p.tint,.075);layer.fillRect(0,0,w,h);
   const lights=place==='bosque'?[[.17,.25,130],[.78,.3,95],[.52,.72,80]]:place==='umbral'?[[.5,.35,160],[.28,.78,90],[.74,.78,90]]:[[.16,.17,85],[.84,.2,85],[.5,.9,70]];
   for(const [x,y,r] of lights){const pulse=1+Math.sin(phase*1.6+x*8)*.08;layer.fillStyle(p.glow,.035);layer.fillCircle(w*x,h*y,r*pulse);layer.fillStyle(p.glow,.06);layer.fillCircle(w*x,h*y,r*.32*pulse);}
   for(const d of dots){const x=((d.x+Math.sin(phase*.16+d.seed)*.018+1)%1)*w,y=((d.y+phase*.012*(d.seed%2?1:-1)+1)%1)*h,a=.18+.16*(.5+.5*Math.sin(phase*1.8+d.seed));layer.fillStyle(p.particle,a);layer.fillCircle(x,y,d.r);}
  }
  function destroy(){layer.destroy();landscape.destroy();}
  return {update,destroy};
 }
 return {create,palettes,pixelLandscape};
})();
