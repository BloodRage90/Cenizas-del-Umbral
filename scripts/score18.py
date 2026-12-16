"""Run from repo root. Python 3, mido 1.3.3, pyFluidSynth 1.4, numpy, scipy and FFmpeg.
TimGM6mb by Tim Brechbill and David Bolton (GPL-2), installed separately.
"""
from pathlib import Path
import os, subprocess, sys
import fluidsynth, mido
import numpy as np
from scipy.io import wavfile

out=Path(sys.argv[1])
web=Path('dist/music/river')
web.mkdir(exist_ok=True)
rate=44100
# tonic, tempo, meter, lead, modal intervals, bass plan, melodic cells by degree and length
minor=[0,2,3,5,7,8,10]
dorian=[0,2,3,5,7,9,10]
major=[0,2,4,5,7,9,11]
scores={
'intro':(62,78,4,68,minor,[0,5,2,6,3,0,5,4],[[0,4,2,1],[2,3,5,4],[7,6,4,2],[3,1,0]],48),
'plaza':(65,94,3,71,major,[0,3,0,4,5,1,4,0],[[2,4,5,4,2],[1,3,2],[0,2,1,0],[-1,1,0]],48),
'elara':(57,74,4,42,dorian,[0,3,6,0,2,3,1,4],[[4,2,1,0],[1,2,4,5,4],[7,5,4],[3,2,1,0]],32),
'bosque':(64,68,4,73,dorian,[0,1,0,6,3,2,1,0],[[7,4,1],[2,1,4,3],[5,4,2,1,2],[4,1,0]],40),
'battle':(62,144,4,60,minor,[0,6,5,4,0,2,3,4],[[0,4,2,1,0,1],[2,4,5,4],[7,6,5,4,2],[1,3,2,1]],56),
'custodian':(60,108,3,57,minor,[0,0,1,4,5,3,1,4],[[0,0,4],[1,0,-1],[4,3,1,0],[5,4,1]],56),
'j04':(61,126,5,69,[0,1,3,5,7,8,10],[0,1,3,1,5,4,1,0],[[0,1,4,3,1],[4,1,0,4],[5,4,1,0,-1],[1,3,4,1,0,1]],40)
}
def produce(name,root,bpm,meter,solo,mode,bass,cells,bars):
    dest=out/name
    dest.mkdir(parents=True,exist_ok=True)
    strong=bpm>100
    midi=mido.MidiFile(ticks_per_beat=480)
    parts=[('voz',solo,52),('respuesta',40 if solo!=42 else 68,89),('arpa',46,38),('cuerdas',48,74),('bajos',43,58),('timbal',47,67)]
    events=[[] for _ in parts]
    def pitch(d):return root+12*(d//7)+mode[d%7]
    def note(part,t,duration,d,velocity):
        start=round(t*480)
        end=min(round((t+duration)*480),bars*meter*480-10)
        if end<=start:return
        n=pitch(d)
        events[part].extend([(start,n,int(velocity)),(end,n,0)])
    for bar in range(bars):
        section=bar//8
        t=bar*meter
        chord=bass[bar%8]
        if section%3==1:chord=[5,2,3,0,1,5,3,4][bar%8]
        if bar==bars-1:chord=0
        v=[63,76,53,85,69,81,74][section]+(bar%4)*3
        cell=cells[bar%4]
        if section==1:cell=[4-i for i in cell]
        if section==2:cell=cell[::-1]
        if section==3:cell=[i+2 for i in cell]
        if section==4:cell=cell[1:]+cell[:1]
        if bar==bars-1:cell=[2,1,0]
        weights=[2,1,1,2,1,1] if strong else [3,1,2,2,1,3]
        unit=meter/sum(weights[:len(cell)])
        tick=0
        for j,d in enumerate(cell):
            width=unit*weights[j]
            if bar%8!=7 or j<2:
                note(1 if section==2 else 0,t+tick,width*(.77 if strong else .98),d,v+10-j*3)
            tick+=width
        if bar%2 or section>=3:
            note(0 if section==2 else 1,t+meter*.5,meter*.24,chord+4,v-8)
            note(0 if section==2 else 1,t+meter*.75,meter*.24,chord+2,v-16)
        for k in range(meter*2):
            if section==2 and k%2:continue
            note(2,t+k*.5+.015*(k%2),.73,chord+[-7,-3,-1,2,4,2,-1,-3][k%8],v-12+(k%3)*5)
        for i in (0,2,4):
            note(3,t+i*.011,meter-.05,chord+i-7,v-29)
        note(4,t,meter*.67,chord-14,v+4)
        note(4,t+meter*.75,meter*.22,chord-10,v-8)
        if strong or (bar%8==0 and name=='intro'):
            for beat in ({3:[0,1.5,2],4:[0,1.5,3],5:[0,2,3,4.5]}[meter] if strong else [0]):
                note(5,t+beat,.43,-14 if beat==0 else -10,v+(12 if beat==0 else -8))
    frames=round(bars*meter*rate*60/bpm)
    fs=fluidsynth.Synth(samplerate=float(rate),gain=.55)
    bank=fs.sfload(os.getenv('SOUNDFONT','/usr/share/sounds/sf2/TimGM6mb.sf2'))
    if bank<0:raise RuntimeError('SoundFont')
    for channel,(label,instrument,pan) in enumerate(parts):
        tr=midi.add_track(label)
        if channel==0:
            tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
            tr.append(mido.MetaMessage('time_signature',numerator=meter,denominator=4))
        tr.append(mido.Message('program_change',channel=channel,program=instrument))
        tr.append(mido.Message('control_change',channel=channel,control=10,value=pan))
        fs.program_select(channel,bank,0,instrument)
        fs.cc(channel,10,pan)
        cursor=last=0
        stem=np.empty((frames,2),dtype=np.float32)
        for tick,key,vol in sorted(events[channel],key=lambda x:(x[0],x[2])):
            tr.append(mido.Message('note_on' if vol else 'note_off',channel=channel,note=key,velocity=vol,time=tick-last))
            last=tick
            end=round(tick*rate*60/bpm/480)
            if end>cursor:stem[cursor:end]=fs.get_samples(end-cursor).reshape(-1,2)
            cursor=end
            if vol:fs.noteon(channel,key,vol)
            else:fs.noteoff(channel,key)
        tr.append(mido.MetaMessage('end_of_track',time=bars*meter*480-last))
        stem[cursor:]=fs.get_samples(frames-cursor).reshape(-1,2)
        tail=fs.get_samples(3*rate).reshape(-1,2)
        stem[:len(tail)]+=tail
        fs.system_reset()
        if events[channel]:
            wavfile.write(dest/(label+'.wav'),rate,np.clip(stem,-32767,32767).astype(np.int16))
    fs.delete()
    midi.save(dest/'partitura.mid')
    master_from_parts(dest,name)

def master_from_parts(dest,name):
    mix=None
    for part in sorted(dest.glob('*.wav')):
        if part.name=='master.wav':continue
        sr,samples=wavfile.read(part)
        assert sr==rate
        if mix is None:mix=np.zeros(samples.shape,dtype=np.float32)
        mix+=samples
    # Join the wrapped reverb tail at the sample boundary over the last 5 ms.
    length=round(rate*.005)
    weight=(1-np.cos(np.linspace(0,np.pi,length)))/2
    mix[-length:]+=weight[:,None]*(mix[0]-mix[-1])
    mix*=27000/max(1,np.max(np.abs(mix)))
    wavfile.write(dest/'master.wav',rate,mix.astype(np.int16))
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',dest/'master.wav','-b:a','160k',web/(name+'.mp3')],check=True)
    print(name,len(mix)/rate,flush=True)
for name,params in scores.items():
    if '--remix' in sys.argv:master_from_parts(out/name,name)
    else:produce(name,*params)
