"""Measure exported A/V clips and decoded boundaries without a listening judgement."""
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

def cmd(*args):
    return subprocess.check_output(args)

print('| Secuencia | Vídeo (s) | Audio (s) | Pico (dBFS) |')
print('|---|---:|---:|---:|')
for clip in sorted(Path(sys.argv[1]).glob('*.mp4')):
    streams=json.loads(cmd('ffprobe','-v','error','-show_streams','-of','json',clip))['streams']
    lengths={s['codec_type']:float(s['duration']) for s in streams}
    audio=np.frombuffer(cmd('ffmpeg','-loglevel','error','-i',clip,'-vn','-f','f32le','-'),np.float32)
    peak=np.max(np.abs(audio))
    assert 0.0001<peak<1 and abs(lengths['video']-lengths['audio'])<.2,clip
    print(f"| {clip.stem} | {lengths['video']:.2f} | {lengths['audio']:.2f} | {20*np.log10(peak):.2f} |")
print('\n| Pieza | Duración (s) | Salto de muestra en la unión (dBFS) | Canales con saturación |')
print('|---|---:|---:|---:|')
for master in sorted(Path(sys.argv[2]).glob('*/master.wav')):
    sr,raw=wavfile.read(master)
    audio=raw.astype('f')/32768
    assert master.with_name('partitura.mid').is_file()
    for stem in master.parent.glob('*.wav'):
        rate,samples=wavfile.read(stem,mmap=True)
        assert sr==rate and samples.shape==audio.shape and np.any(samples),stem
    delta=np.max(abs(audio[0]-audio[-1]))
    print(f'| {master.parent.name} | {len(raw)/sr:.2f} | {20*np.log10(max(delta,1e-8)):.1f} | {np.sum(np.max(abs(audio),axis=0)>=32767/32768)} |')
