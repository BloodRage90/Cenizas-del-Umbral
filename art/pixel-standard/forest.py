"""64 px cells. Each row illustrates a separate reaction to the combat clock."""
from pathlib import Path
from math import sin, cos, pi
from PIL import Image, ImageDraw

profiles = {
 'j04':('roots','#824132','#d58742','#ffe3a6'),
 'custodian':('gate','#506369','#bb8657','#94f8eb'),
 'sentinel':('gate','#635342','#aca68d','#ffd155'),
 'echo':('spirit','#414057','#8d85a0','#ffe9b9'),
 'whisper':('spirit','#414057','#6f9398','#b4ffe8'),
 'river-wisp':('water','#234354','#449ba2','#bcfff5'),
 'candle-imp':('imp','#883633','#de7850','#fff099'),
 'thorn-goblin':('thorn','#49553b','#819556','#faa966'),
 'mirror-shade':('mirror','#344e59','#78a1ba','#e0feff'),
 'bell-moth':('moth','#6e4b42','#c0a058','#fde5ae'),
 'ember-wolf':('wolf','#6d3134','#c95022','#ffcd62'),
 'marsh-hag':('hag','#4f4858','#98816b','#c1ef73'),
 'willow-spirit':('willow','#36493a','#679756','#f9e48c'),
 'redcap-miner':('miner','#87423e','#a28d71','#f5b461'),
 'drowned-knight':('knight','#3f5367','#70908b','#99e0ce'),
 'fungal-brute':('fungus','#65464d','#b7614a','#fad19e'),
 'clockwork-raven':('bird','#343247','#93704e','#ffc76e'),
 'glass-serpent':('snake','#344a66','#67afae','#ecfff9')
}
ink='#191e2a'
def draw(name,row,f):
 kind,dark,mid,hot=profiles[name]
 im=Image.new('RGBA',(64,64))
 d=ImageDraw.Draw(im)
 def line(points,color,w):
  d.line(points,fill=ink,width=w+2,joint='curve')
  d.line(points,fill=color,width=w,joint='curve')
 def orb(x,y,w,h,c,border=ink):
  d.ellipse((x-w,y-h,x+w,y+h),fill=c,outline=border)
 def poly(points,c):d.polygon(points,fill=c,outline=ink)
 phase=f*pi/4
 u=[0,1,3,6,7,4,2,0][f]
 if row==5:u=min(7,f+1)
 reach=u if row==1 else 0
 drop=u*3 if row==5 else 0
 x=32-reach+(u if row==4 else 0)
 y=31+round(2*sin(phase))+drop
 if row==3:y+=u
 if kind in ('gate','roots','willow'):y-=4
 if kind=='gate':
  for s in (-1,1):
   line([(x+s*7,y+9),(32+s*10,52),(29+s*10,56)],dark,9)
   orb(31+s*10,55,7,4,mid)
  if name=='custodian':
   for i in range(8):
    a=i*pi/4+phase/8
    line([(x,y),(x+round(21*cos(a)),y+round(21*sin(a)))],mid,6)
   orb(x,y,17,17,mid)
   orb(x,y,14,14,dark)
  else:
   poly([(x-16,y),(x,y-19),(x+16,y),(x,y+13)],mid)
  poly([(x-15,y-6),(x+11,y-7),(x+10,y+11),(x,y+18),(x-12,y+11)],dark)
  for s in (-1,1):
   ax=x+16*s-(reach if s<0 else 0)
   ay=y+13-2*reach if s<0 else y+10+round(2*cos(phase))
   line([(x+11*s,y),(ax,ay)],mid,7)
   orb(ax,ay,6,7,dark)
   d.line((ax-4,ay-2,ax+4,ay-2),fill=mid,width=2)
  orb(x-2,y+3,7,7,mid)
  orb(x-2,y+3,4,4,hot)
  d.rectangle((x-10,y-11,x+6,y-4),fill=dark,outline=ink)
  d.line((x-8,y-7,x-1,y-7),fill=hot,width=2)
 elif kind in ('roots','willow'):
  for i in range(9):
   s=(-1)**i
   a=round(4*sin(phase+i))
   tip=(32+s*(7+2*i),57-i%3) if i<5 else (x+s*(8+2*i),y-10+a-2*(i-5))
   line([(x,y+9),(x+s*9+a,y+3),(tip[0]-s*4,tip[1]-s*a),tip],mid if i%3==0 else dark,4)
   if kind=='willow' and i>=5:orb(tip[0],tip[1]+7,4,10,mid)
  for s in (-1,1):
   line([(x,y),(x+s*13,y+12),(x+s*18,y+5-reach),(x+s*12,y-8)],dark,5)
  orb(x,y,12,14,dark)
  for i in range(3):
   d.arc((x-11+i*2,y-12,x+10,y+9+i),15+i*69,196+i*57,fill=mid,width=2)
  for s in (-1,1):
   orb(x+5*s,y+2*s,4,6,'#c56f3f' if s<0 else '#698596')
   orb(x+5*s,y+2*s,1+(f%3==1),3,hot,None)
 elif kind in ('bird','moth'):
  for s in (-1,1):
   h=round(13*cos(phase))
   poly([(x,y),(x+s*25,y-12+h),(x+s*21,y+3+h),(x+s*10,y+9)],mid)
   if kind=='moth':
    orb(x+s*12,y+10+h//3,9,7,dark)
    orb(x+s*14,y-2+h,4,4,hot)
   else:
    for i in range(3):line([(x+s*7,y+i*2),(x+s*(22-i*2),y+h+i*4)],dark,3)
  orb(x,y+3,5,11,dark)
  orb(x-2,y-6,6,6,mid)
  if kind=='bird':poly([(x-6,y-8),(x-15,y-5),(x-5,y-4)],mid)
  orb(x-4,y-7,2,2,hot)
 elif kind=='wolf':
  for i in range(4):
   a=round(4*sin(phase+i*pi/2))
   line([(x-9+6*i,y+8),(x-7+6*i,y+16),(x-9+6*i+a,56)],dark,4)
  line([(x+8,y+9),(x+23,y+1),(x+22,y-7)],mid,5)
  orb(x,y+5,15,9,dark)
  for i in range(5):poly([(x-14+i*5,y+3),(x-8+i*5,y-10+i%2*4),(x-7+i*5,y+2)],mid)
  poly([(x-17,y-10),(x-9,y-2),(x-8,y+7),(x-22,y+8),(x-21,y+4),(x-17,y+1)],dark)
  d.point((x-16,y+3),fill=hot)
 elif kind in ('water','snake','spirit','mirror'):
  for i in range(10):
   r=3+i//2
   orb(x+round((10 if kind=='snake' else 5)*sin(phase+i*.6)),55-round((55-y+5)*i/9),r,r,mid if i%2 else dark)
  if kind=='mirror':poly([(x-12,y),(x,y-22),(x+12,y),(x,y+12)],mid)
  if kind=='water':poly([(x-10,y),(x+4,y-22),(x+11,y)],mid)
  if kind=='snake':poly([(x-15,y-6),(x+4,y-14),(x,y+3)],mid)
  orb(x-2,y-4,8,7,dark)
  for k in (-6,1):orb(x+k,y-5,1,2,hot,None)
 else:
  for s in (-1,1):
   line([(x+s*4,y+9),(31+s*6,56)],dark,6)
   line([(x+s*5,y+3),(x+s*14,y+11),(x+s*14-reach,y+16-2*reach)],mid,4)
  orb(x,y+7,12 if kind=='fungus' else 9,12,dark)
  orb(x,y-5,9,10,mid)
  if kind in ('fungus','miner'):
   w=18 if kind=='fungus' else 12
   orb(x,y-12,w,8,mid if kind=='fungus' else '#ae453c')
   for i in (-1,0,1):orb(x+i*7,y-15+i,2,1,hot)
  if kind in ('imp','thorn'):
   for s in (-1,1):poly([(x+s*6,y-7),(x+s*13,y-19),(x+s*10,y-3)],mid)
   if kind=='imp':orb(x,y-17,3,6,hot)
  if kind=='knight':
   d.rectangle((x-10,y-15,x+10,y),fill=mid,outline=ink)
   orb(x+10,y+11,8,11,mid)
  if kind=='hag':poly([(x-13,y-8),(x+4,y-23),(x+14,y-6)],dark)
  d.rectangle((x-8,y-7,x+6,y-3),fill=ink)
  for i in (-5,2):d.line((x+i,y-6,x+i+1,y-5),fill=hot,width=2)
 if row in (2,3) and u>0:
  d.arc((x-u*3,y-u*3,x+u*3,y+u*3),90,270,fill=hot,width=2)
 if row==4 and u>2:d.line((x-12,y-8,x+7,y+9),fill='#fff3db',width=2)
 if row==5:im.paste((0,0,0,0),(0,60,64,64))
 return im
for key in profiles:
 image=Image.new('RGBA',(512,384))
 for row in range(6):
  for frame in range(8):image.paste(draw(key,row,frame),(frame*64,row*64))
 image.save(Path(__file__).resolve().parents[2]/'web-dev'/'pixel'/('enemy-'+key+'.png'),optimize=True)
