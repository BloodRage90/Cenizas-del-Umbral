"""Run from root with Python, mido, scipy, numpy, sfizz_render 1.2.3 and FFmpeg.
Usage: chamber.py CACHE fetch|test|elara|battle|j04|intro|plaza|bosque|custodian. Only the mix ships.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
from urllib.request import urlopen
import hashlib, json, math, random, subprocess, sys, tempfile
import mido
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, oaconvolve

REV = '440300901dfe9275fd84e0b7763af1f8443ae62e'
REPO = 'sgossner/VSCO-2-CE'
BANK = {
 'harp':('Strings/Harp/KSHarp_{}_mf','D2 F2 A2 C3 E3 G3 B3 D4 F4 A4 C5','1'),
 'flute':('Woodwinds/Flute/susvib/LDFlute_susvib_{}_v{}_1','C3 E3 A3 C4 E4 A4','1'),
 'trombone':('Brass/Tenor Trombone/sus/tenortbn_sus_{}_v{}_1','F1 A#1 D2 F2 C3 D#3 F3','23'),
 'cello':('Strings/Cello Section/susvib/susvib_{}_v{}_1','F2 A2 C3 E3 G3 B3 D4','13'),
 'violins':('Strings/Violin Section/susVib/VlnEns_susVib_{}_v{}','A2 D3 F#3 A3 C4 E4 G4','12'),
 'viola':('Strings/Viola Section/susvib/ViolaEns_susvib_{}_v{}_1','C2 E2 G2 B2 D3 F3 A3','2'),
 'bass':('Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_{}_v{}_rr1','A#0 D1 F#1 A1 C#2 E2','3'),
 'pizz':('Strings/Cello Section/pizzT/pizzT_{}_v{}_RR1','E1 G1 B1 D2 F2 A2 C3 E3','2'),
 'spic':('Strings/Cello Section/spic/spic_{}_v{}_RR1','E1 G1 B1 D2 F2 A2 C3 E3','2'),
 'short':('Strings/Violin Section/Spic/VlnEns_Spic_{}_v{}_rr1','A2 D3 F#3 A3 C4 E4 G4','2'),
 'horn':('Brass/F Horn/sus/MOHorn_sus_{}_v{}_1','F2 A2 C3 D4 F4','23'),
 'marc':('Brass/F Horn/stac/MOHorn_stac_{}_v{}_rr1','F2 A2 C3 D4 F4','3'),
 'oboe':('Woodwinds/Oboe/Vib/Oboe_Vib_{}_v{}_Main','A#2 D3 F3 A#3 D4 F4','1'),
 'reed':('Woodwinds/Clarinet/susLong/DCClar_susLong_{}_v{}_rr1_sum','D2 F2 A#2 D3 F3 A#3 D4','2'),
 'drum':('VSCO 1 Percussion/drums/bass/bdrum_f_1','C1','1'),
 'timp':('Percussion/Timpani/Timpani{}_Hit_v{}_rr1_Sum','1 2 3 4 5','3')
}
cache=Path(sys.argv[1]).resolve()
cache.mkdir(parents=True,exist_ok=True)
def files(name):
    pattern,notes,levels=BANK[name]
    for n in notes.split():
        for v in ("1" if name=="horn" and n in ("D4","F4") else levels):
            yield n,v,pattern.format(n,v)+'.wav',cache/f'{name}-{n}-{v}.wav'

def fetch():
    tree=cache/'tree.json'
    if not tree.exists():
        tree.write_bytes(urlopen(f'https://api.github.com/repos/{REPO}/git/trees/{REV}?recursive=1').read())
    index={i['path']:i['sha'] for i in json.loads(tree.read_bytes())['tree']}
    def get(args):
        _,_,path,out=args
        if path not in index:
            print('Missing:',path,flush=True)
            return False
        data=out.read_bytes() if out.exists() else urlopen(
            f'https://raw.githubusercontent.com/{REPO}/{REV}/'+quote(path),timeout=45).read()
        assert hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()==index[path]
        if not out.exists():out.write_bytes(data)
        return True
    with ThreadPoolExecutor(4) as pool:
        result=list(pool.map(get,[item for k in BANK for item in files(k)]))
        print(sum(result),'verified samples')
        assert all(result)

if sys.argv[2]=='fetch':
    fetch()
    sys.exit()

RATE=44100
# VSCO's ensemble and wind labels use C3 for middle C.
def key(label):
    if label.isdigit():
        return [38,41,45,48,52][int(label)-1]
    return 12*(int(label[-1])+2)+'C D EF G A B'.index(label[0])+int('#' in label)

def sfz(name):
    regions=[]
    # The harp labels middle C as C4, unlike the ensemble patches.
    def midi(n):return key(n)-(12 if name=='harp' else 0)
    notes=sorted(set(midi(n) for n,*_ in files(name)))
    for n,v,_,path in files(name):
        root=midi(n)
        i=notes.index(root)
        lo=(notes[i-1]+root)//2+1 if i else 0
        hi=(notes[i+1]+root)//2 if i<len(notes)-1 else 127
        dyn=BANK[name][2]
        gate=''
        if len(dyn)>1 and v in dyn:
            gate='hivel=76' if v==dyn[0] else 'lovel=77'
        rate,a=wavfile.read(path)
        # Match the body of each recording and leave room for transients.
        peak=np.max(abs(a.astype(float)))/2**(8*a.itemsize-1)
        gain=-13-20*math.log10(peak)
        short=name in ('short','spic','marc','pizz','timp','drum','harp')
        regions.append(f'<region> lokey={lo} hikey={hi} pitch_keycenter={root} {gate} '
                       f'volume={gain:.2f} ampeg_attack={.001 if short else .016} '
                       f'ampeg_release={.24 if short else .19} sample={path.name}')
    return '\n'.join(regions)

def arrange(song):
    src=mido.MidiFile('art/audio-18/'+song+'.mid')
    bpm,beats={'intro':(78,4),'plaza':(94,3),'bosque':(68,4),'custodian':(108,3),'battle':(144,4),'elara':(74,4),'j04':(126,5)}[song]
    beat=60/bpm
    bar=beats*beat
    rng=random.Random(song)
    stems={k:[] for k in BANK}
    def play(part,start,dur,pitch,vel):
        start=max(0,start+rng.uniform(-.011,.012))
        stems[part].append((start,dur,pitch,min(116,max(27,round(vel)+rng.randint(-4,4)))))
    for ch,track in enumerate(src.tracks):
        tick=0
        active={}
        for m in track:
            tick+=m.time
            if m.type=='note_on' and m.velocity:
                active.setdefault(m.note,[]).append((tick,m.velocity))
                continue
            if m.type not in ('note_off','note_on'):continue
            n=m.note
            begin,v=active[n].pop(0)
            b,off=divmod(begin,beats*480)
            e=round(off/240)
            t=begin*beat/480
            d=(tick-begin)*beat/480
            section=b//8
            cadence=b%4==3
            quiet=section==2
            if song in ('intro','plaza','bosque','custodian'):
                # Keep the written voice. Answer only at a phrase boundary or in the middle section.
                walk=song in ('plaza','bosque')
                sentinel=song=='custodian'
                lift=(0,6,-8,9,0,-3,7)[section]
                accent=lift+(4 if not off else -2)
                if ch==0:
                    lead={'intro':'oboe','plaza':'reed','bosque':'flute','custodian':'trombone'}[song]
                    if quiet:lead='cello' if song=='intro' else 'viola' if walk else 'horn'
                    if song=='bosque' and n<60:lead='reed'
                    octave=-12 if lead=='trombone' else 0
                    play(lead,t,d*(.92 if cadence else 1.04),n+octave,v+accent+3)
                    if sentinel and (not off or section in (3,6)):
                        play('marc' if d<beat*.55 else 'horn',t+.014,d*.91,n,v+accent-4)
                    if song=='intro' and section in (1,3):
                        play('violins',t+.057,d*.97,n,v-16)
                elif ch==1:
                    if cadence or quiet or (section==3 and b%2):
                        play('oboe' if walk else 'violins',t+.043,d*.95,n,v-12+lift)
                elif ch==2:
                    if sentinel:
                        if e in (0,2,3,5) and not quiet:play('spic',t,d*.93,n-12,v+12)
                    elif not cadence and not quiet:
                        beats_to_keep={'intro':(0,2,3,5,7),'plaza':(0,2,4),'bosque':(1,5)}
                        if e in beats_to_keep[song]:
                            pluck=song=='plaza' and e in (2,4)
                            play('pizz' if pluck else 'harp',t+.02,beat*.68 if pluck else beat*1.9,n-12 if pluck else n,v+lift)
                elif ch==3:
                    if not (walk and b%4 in (1,3)):
                        if off==0:play('cello',t,d*.97,n-12 if sentinel else n,v+accent-5)
                        elif off<9:play('viola',t+.042,d*.94,n,v+lift-5)
                        elif not quiet and (not walk or section in (1,3)):
                            play('violins',t+.084,d*.89,n,v+lift-10)
                elif ch==4:
                    if off==0 and not (quiet and b%2):
                        play('bass',t,d*(.75 if walk else 1.12),n,v+lift-7)
                    elif sentinel and not quiet:play('spic',t,d,n,v+2)
                elif sentinel:
                    if not off or cadence:play('timp',t,.55,n,v+accent)
                    if not off and b%2==0:play('drum',t,1.06,36,v-7)
                    if not off and b%8==7:
                        for j in range(3):play('timp',t+bar-beat+j*beat/3,.15,n,48+j*12)
                elif not quiet:play('timp',t,.76,n,v-15)
                continue
            if ch<2:
                melody=(ch==1)==quiet
                if not melody and not (cadence or section in (2,3,5)):continue
                if not melody:
                    if song=='elara':part='oboe'
                    else:part='violins' if song=='battle' else 'reed'
                    play(part,t+.029,d*.96,n,v-14)
                elif song=='elara':
                    play('oboe' if quiet else 'cello',t,d*(.91 if cadence else 1.035),n,v+4)
                    if section==3 and not off:play('violins',t+.065,d*1.45,n+12,v-25)
                elif song=='battle':
                    play('violins' if quiet else 'marc' if d<.26 else 'horn',
                         t,d*(1.14 if d>.26 else .97),n,v+7)
                    if quiet:play('reed',t,d*1.13,n,v-1)
                    if not quiet and (section in (1,3,5) or off==0):
                        play('short',t+.006,d*.93,n,v-6)
                else:
                    play('oboe' if section in (1,3) else 'reed',t,d*1.09,n,v+2)
                    if not off and not quiet:play('horn',t+.033,beat*1.4,n-12,v-14)
            elif ch==2:
                if song=='elara':
                    if e in (0,5) and not cadence:play('pizz',t,d,n,v-6)
                elif song=='battle':
                    if e in (0,3,4,6,7) and not quiet:
                        play('spic',t,beat*.49,n-12 if n>62 else n,v+9)
                elif e in (0,2,5,6,9) and not cadence:
                    play('pizz' if quiet else 'spic',t,d,n-12 if n>63 else n,v+1)
            elif ch==3:
                if song=='elara' and b<8 and b%4==0:continue
                if off==0:
                    play('viola',t,d*.98,n,v+13)
                elif off<9:
                    if section or cadence:play('violins',t+.035,d*.93,n+12,v+4)
                else:
                    play('viola',t+.05,d*.95,n,v+8)
                    if cadence and not quiet:
                        play('cello',t+bar*.5,bar*.46,n,v+23)
            elif ch==4:
                if not off:play('bass',t,d*1.16,n,v-9)
                elif song!='elara' and not quiet:play('spic',t,d*1.07,n,v-1)
            elif not quiet:
                if e==0 or (not cadence and e in (3,6,9)):play('timp',t,.59,n,v+4)
                if e==0 and b%2==0:play('drum',t,1.22,36,v-9)
                if e==0 and b%8==6:
                    for j in range(4):play('timp',t+bar-beat+j*beat/4,.11,n,51+j*13)
    return stems,bar,src.length

def render(song,test):
    stems,bar,length=arrange(song)
    duration=34 if test else length
    frames=round(duration*RATE)
    mix=np.zeros((frames,2),np.float32)
    # Timbre, seating, and room depth are independent.
    seats={'harp':(.66,-.48),'flute':(.87,.05),'trombone':(.85,.28),
           'cello':(.93,.24),'viola':(.43,.12),'violins':(.91,-.42),
           'bass':(.95,.15),'pizz':(.63,-.26),'spic':(.82,.31),
           'short':(.69,-.39),'horn':(.59,-.15),'marc':(.39,-.17),
           'oboe':(.74,.24),'reed':(.86,-.08),'timp':(1.25,.23),'drum':(1.32,-.09)}
    with tempfile.TemporaryDirectory(dir=cache) as tmp:
        midi,sound=[Path(tmp)/s for s in ('part.mid','part.wav')]
        for name,events in stems.items():
            events=[e for e in events if e[0]<duration]
            if not events:continue
            patch=cache/(name+'.sfz')
            patch.write_text(sfz(name))
            part=mido.MidiFile(ticks_per_beat=500)
            track=part.add_track(name)
            seq=[]
            for t,d,n,v in events:
                seq.extend([(round(t*1000),1,n,v),(round((t+d)*1000),0,n,0)])
            prev=0
            for tick,on,n,v in sorted(seq):
                track.append(mido.Message('note_on' if on else 'note_off',note=n,velocity=v,time=tick-prev))
                prev=tick
            track.append(mido.Message('control_change',control=123,value=0,time=max(0,round(duration*1000)+2500-prev)))
            part.save(midi)
            subprocess.run(['sfizz_render','--sfz',patch,'--midi',midi,'--wav',sound,
                            '--use-eot','-q','5','-s',str(RATE)],check=True)
            rate,x=wavfile.read(sound)
            print(name, rate, len(x),frames,np.max(abs(x.astype(float))),flush=True)
            assert rate==RATE and len(x)>=frames and 0<np.max(abs(x.astype(float)))<32767,name
            volume,pan=seats[name]
            x=x.astype('f')/32768
            # Long bows swell across the bar. Short gestures retain their attacks.
            if name in ('cello','violins','viola','bass','horn','oboe','reed','trombone','flute'):
                phase=np.arange(len(x),dtype='f')/(RATE*bar)
                x*=(.83-.13*np.cos(2*np.pi*phase)-.07*np.cos(np.pi*.5*phase))[:,None]
            if not test:x[:len(x)-frames]+=x[frames:]
            mix+=x[:frames]*volume*[math.sqrt(1-pan),math.sqrt(1+pan)]
    rng=np.random.default_rng(721)
    for side in range(2):
        ir=rng.standard_normal(2*RATE).astype('f')*np.exp(-np.arange(2*RATE)/(RATE*.36))
        ir[:1500]=0
        ir*=.35/np.linalg.norm(ir)
        wet=oaconvolve(mix[:,side],ir)
        mix[:,side]+=wet[:frames]
        if not test:mix[:len(wet)-frames,side]+=wet[frames:]
    mix=sosfilt(butter(2,34,fs=RATE,btype='highpass',output='sos'),mix,axis=0)
    mix=np.tanh(mix/np.max(abs(mix))*1.13)
    if not test:mix[-128:]+=np.linspace(0,1,128)[:,None]*(mix[0]-mix[-1])
    out=cache/'trial.mp3' if test else Path('dist/music/symphony')/(song+'.mp3')
    target={'plaza':-17,'bosque':-18,'intro':-16}.get(song,-15)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(RATE),'-ac','2','-i','-',
                    '-af',f'loudnorm=I={target}:TP=-2.5:LRA=13','-ar',str(RATE),'-b:a','160k',out],
                   input=mix.astype('<f4').tobytes(),check=True)
    print(out,duration)

render('battle' if sys.argv[2]=='test' else sys.argv[2],sys.argv[2]=='test')
