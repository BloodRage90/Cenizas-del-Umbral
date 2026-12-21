// Coordinates in the 576 × 384 contact print. No independent map or camera space.
(() => {
  if(!window.CenizasWebDev?.isLiving?.()) return;
  const places={
    plaza:{
      current:[[275,231,72,15],[275,209,22,6]],
      fall:[[274,198,6,18],[266,217,9,16],[284,217,8,16],[298,237,14,8],[255,237,12,8]],
      flag:[[171,239,13,35],[392,270,16,39],[377,173,12,31],[364,81,17,37],[271,151,11,28],[457,129,15,49]],
      wind:[[223,244,42,32],[271,255,68,23],[322,243,35,38],[380,287,53,36],[102,209,35,36],[147,189,42,33],[255,340,65,52],[213,40,103,78],[443,267,52,38],[141,286,40,38],[53,119,60,58]],
      lamp:[[169,209,33],[394,236,35],[223,310,28],[378,141,23],[508,203,28]],
      smoke:[[18,268,26,50]],distance:[[307,30,72,40]],
      cover:[[268,208,280,208,280,221,313,229,307,244,333,249,317,264,270,270,221,265,207,252,224,242,239,227,269,222],[412,169,438,155,464,170,459,209,418,205],[0,265,49,244,112,287,145,318,107,340,61,330,0,366]],
      sound:[['spring',274,224],['square',415,172],['leaves',160,119]]
    },
    bosque:{
      current:[[421,164,61,17],[395,192,56,22],[433,226,56,17],[344,296,58,26],[352,321,64,39],[390,367,100,32]],
      fall:[[437,146,31,25],[397,201,27,19],[336,281,35,16],[362,351,34,23],[390,374,53,23]],
      wind:[[75,171,67,42],[106,297,76,46],[186,245,61,38],[212,306,84,42],[240,173,66,35],[277,193,53,27],[342,152,50,52],[472,176,40,51],[501,319,76,45],[525,95,68,55],[117,36,141,70],[303,54,55,60],[31,258,52,74]],
      flag:[[291,227,12,22],[403,247,13,26]],lamp:[[288,211,22],[406,223,25],[424,212,24],[325,194,21]],
      haze:[[368,114,178,62],[436,152,76,30]],distance:[[401,41,134,75]],
      cover:[[288,237,325,239,355,245,400,265,402,281,364,263,333,255,290,267],[101,171,116,165,145,175,153,201,177,213,159,223,112,213],[504,296,556,314,576,324,576,342,526,325,503,316]],
      sound:[['river',352,274],['leaves',170,128],['breeze',429,106]]
    }
  };
  const scale=1536/576;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const reduced=()=>reduce.matches||localStorage.getItem('cenizas-living-reduced')==='true';
  // Feather in source space and select the highlights of wet stone, leaves and cloth.
  // The edge of every moving sample fades into the untouched oil painting.
  function plate(image,type,region){
    const [cx,cy,width,height=width]=region;
    const mist=type==='haze'||type==='smoke',polygon=type==='cover';
    const axis=i=>region.filter((_,j)=>j%2===i);
    const left=polygon?Math.min(...axis(0)):cx-width/2;
    const top=polygon?Math.min(...axis(1)):cy-height*(type==='smoke'?1:.5);
    const x=Math.floor(left*scale),y=Math.floor(top*scale);
    const surface=document.createElement('canvas');
    const w=surface.width=Math.ceil(scale*(polygon?Math.max(...axis(0))-left:width));
    const h=surface.height=Math.ceil(scale*(polygon?Math.max(...axis(1))-top:height));
    const ctx=surface.getContext('2d',{willReadFrequently:true});
    if(polygon){
      ctx.beginPath();
      for(let i=0;i<region.length;i+=2)ctx.lineTo(region[i]*scale-x,region[i+1]*scale-y);
      ctx.closePath();ctx.clip();
    }
    ctx.drawImage(image,-x,-y,1536,1024);
    const pixels=ctx.getImageData(0,0,w,h),a=pixels.data;
    for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
      const u=2*i/w-1,v=2*j/h-1,r=u*u+v*v;
      const red=a[k],green=a[k+1],blue=a[k+2];
      let opacity=clamp((1-r)*2.1);
      if(mist){
        const cloud=Math.sin(7*u+Math.sin(5*v))+Math.cos(10*v+u*5)+.5*Math.sin(17*u-15*v);
        a[k]=215;a[k+1]=219;a[k+2]=210;
        opacity=clamp(1-r)**2*(.56+.14*cloud);
      } else if(polygon) opacity=clamp(Math.min(i,j,w-1-i,h-1-j)/3);
      else if(type==='current'||type==='fall')opacity*=clamp((green-red+12)/35+(blue-137)/95)*.93;
      else if(type==='wind')opacity*=clamp((green-blue)/27)*clamp((green-red+44)/48);
      else if(type==='lamp'||type==='sun'||type==='fire'){
        const light=type==='sun'?[34,31,8]:[83,47,6];
        for(let d=0;d<3;d++)a[k+d]+=light[d]*(.42+green/255);
        opacity*=clamp(1-r)*(.45+red/470);
      }else if(type==='flag')opacity=clamp((1-Math.abs(u))*5)*clamp((1-Math.abs(v))*8);
      a[k+3]*=opacity;
    }
    ctx.putImageData(pixels,0,0);
    return {surface,x,y,w,h,type,phase:cx*.38+cy*.15};
  }
  function sample(p,t,camera=0){
    const {phase:f,type}=p;
    const wave=Math.sin(t*1.68+f),gust=Math.sin(t*.93)+.45*wave+.24*Math.cos(t*3.7+f);
    let dx=0,dy=0,angle=0,alpha=1;
    if(type==='fall'||type==='current'||type==='smoke'||type==='fire'){
      const speed={fall:1.44,current:.59,smoke:.34,fire:1.68}[type];
      const z=(t*speed+f)%1;
      alpha=Math.sin(Math.PI*z)**2;
      if(type==='current'){dy=(z-.5)*6;dx=(z-.5)*9+wave*1.6;alpha*=.78;}
      if(type==='fall'){dy=(z-.5)*Math.min(16,p.h*.48);dx=wave*1.1;}
      if(type==='smoke'){dy=-z*p.h*.62;dx=z*(13*gust-13);alpha*=.62;}
      if(type==='fire'){dy=-z*9;dx=wave*2.6;alpha*=.92;}
    }else if(type==='wind'||type==='flag'){
      angle=gust*(type==='flag'?.052:.017);dx=angle*p.h*(type==='flag'?-.4:.47);dy=.42*wave;
    }else if(type==='lamp'||type==='sun')alpha=type==='sun'?.4+.25*gust:.6+.21*wave+.14*Math.sin(9*t+f)+.05*Math.sin(23*t);
    else if(type==='distance')dx=Math.max(-5,Math.min(5,camera*.009));
    else if(type==='haze'){dx=16*Math.sin(.31*t+f)-camera*.012;dy=3*wave;alpha=.18+.11*Math.sin(.52*t+f);}
    else if(type==='boat'){angle=.012*wave;dy=2*Math.sin(t*1.47);dx=wave;}
    else if(type==='wheel')angle=.08*Math.sin(t*1.9+f);
    return {dx,dy,angle,alpha};
  }
  function plates(place,image,screen=false){
    const list=[];
    for(const [kind,regions] of Object.entries(places[place]||{})){
      if(kind==='sound'||(screen&&['cover','distance'].includes(kind)))continue;
      for(const r of regions)list.push(plate(image,kind,r));
    }
    return list;
  }
  window.LivingArt={places,scale,reduced,plates,sample};
})();
