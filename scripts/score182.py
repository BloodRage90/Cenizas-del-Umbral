"""Orchestrate the seven existing scores. Run from repo root with the dependencies
of score18.py. TimGM6mb (GPL-2) remains an external system package."""
from pathlib import Path
import math
import random
import subprocess
import sys
import fluidsynth
import mido
import numpy as np
from scipy.signal import butter, sosfilt

RATE = 44100
PPQ = 480
# lead, answer, bass, countermelody, harp strokes in eighths, register of lead
COLORS = {
    'intro': (68, 71, 43, 60, [0, 2, 3, 6], 0),
    'plaza': (71, 73, 45, 41, [0, 3, 4], 0),
    'elara': (42, 68, 43, 41, [0, 5], 0),
    'bosque': (73, 69, 42, 71, [1, 4, 7], 0),
    'battle': (60, 41, 43, 57, [0, 3, 6], 0),
    'custodian': (57, 60, 43, 42, [0, 4], -12),
    'j04': (69, 71, 42, 60, [0, 2, 5, 8], 0),
}


def arrange(name):
    source = mido.MidiFile('art/audio-18/' + name + '.mid')
    assert source.ticks_per_beat == PPQ
    seed = random.Random(name)
    lead, answer, bass, counter, harp, shift = COLORS[name]
    programs = [lead, answer, 46, 48, bass, 47, counter, 45, 49]
    roles = ['Canto', 'Respuesta', 'Arpa', 'Cuerdas', 'Bajo', 'Timbal',
             'Contracanto', 'Pizzicato', 'Cuerdas graves']
    pan = [55, 79, 34, 86, 59, 69, 42, 91, 45]
    score = mido.MidiFile(ticks_per_beat=PPQ)
    events = [[] for _ in programs]
    busy = name in ('battle', 'custodian', 'j04')
    notes = []
    for channel, track in enumerate(source.tracks):
        active = {}
        tick = 0
        for msg in track:
            tick += msg.time
            if msg.type == 'set_tempo':
                tempo = msg.tempo
            elif msg.type == 'time_signature':
                beats = msg.numerator
            elif msg.type == 'note_on' and msg.velocity:
                active.setdefault(msg.note, []).append((tick, msg.velocity))
            elif msg.type in ('note_off', 'note_on'):
                start, velocity = active[msg.note].pop(0)
                notes.append((start, channel, tick-start, msg.note, velocity))
    bar = PPQ * beats
    length = max(sum(m.time for m in t)
                 for t in source.tracks)
    bars = length // bar

    def play(ch, start, dur, pitch, vel):
        onset = max(0, round(start) + seed.randint(-6, 7))
        end = min(length-1, onset + round(dur))
        if end <= onset:
            return
        v = max(8, min(111, round(vel) + seed.randint(-3, 3)))
        events[ch].append((onset, 2, mido.Message('note_on', channel=ch, note=pitch, velocity=v)))
        events[ch].append((end, 1, mido.Message('note_off', channel=ch, note=pitch, velocity=0)))

    for start, ch, dur, key, vel in sorted(notes):
        b, beat = divmod(start, bar)
        sec = b // 8
        eighth = round(beat * 2 / PPQ)
        cadence = b % 8 == 7
        breath = b % 4 == 3
        if ch == 0:
            # Retain the written contours. At cadences leave space for the answer.
            articulation = .84 if breath else (1.10 if busy else .99)
            play(0, start, dur * articulation, key+shift, vel-6)
            if sec == 3 and beat == 0 and name in ('battle', 'intro', 'custodian'):
                play(6, start+18, bar*.55, key-12 if name!='custodian' else key, vel-24)
        elif ch == 1:
            if sec == 2 or breath or cadence or (b % 2 and name == 'plaza'):
                play(1, start+12, dur*.94, key, vel-(4 if sec == 2 else 10))
        elif ch == 2:
            if eighth in harp and not cadence and (not busy or sec in (1, 2, 4)):
                play(2, start, dur*1.16, key, vel-10)
            if name == 'plaza' and eighth in (2, 4):
                play(7, start+14, 132, key-12, vel-7)
            if name == 'battle' and eighth in (0, 3, 4, 6, 7) and sec != 2:
                play(7, start, 158, key-12, vel+6)
            if name == 'j04' and eighth in (0, 6) and sec != 2:
                play(7, start, 198, key-12, vel+4)
        elif ch == 3:
            if not (name == 'elara' and sec == 0 and b % 4 < 2):
                play(3, start, dur*.99, key, vel+7)
            if beat == 0 and (sec in (1, 3, 5) or name in ('custodian', 'bosque')):
                play(8, start+22, bar*.92, key-12, vel+1)
            # Staggered suspension and release between the third and fifth.
            if 0 < beat < 9 and b % 4 == 2 and sec not in (0, 2):
                play(6, start+bar*.52, bar*.66, key, vel+3)
            if beat >= 9 and breath:
                play(6, start+bar*.22, bar*.54, key, vel+5)
        elif ch == 4:
            if beat == 0:
                play(4, start, bar*(.58 if busy else .89), key, vel-4)
            elif name != 'elara' and not breath and (busy or b % 2):
                play(4, start, dur*.85, key, vel-11)
        elif ch == 5:
            if sec != 2 and (beat == 0 or (not cadence and
                    (name == 'battle' or (name == 'j04' and eighth == 6) or b % 2))):
                play(5, start, dur, key, vel-8)
            if beat == 0 and busy and b % 8 == 6:
                for i in range(4):
                    play(5, start+bar-PPQ+i*120, 103, key, 43+9*i)

    for ch, row in enumerate(events):
        track = score.add_track(roles[ch])
        if ch == 0:
            track.append(mido.MetaMessage('set_tempo', tempo=tempo))
            track.append(mido.MetaMessage('time_signature', numerator=beats, denominator=4))
        track.append(mido.Message('program_change', channel=ch, program=programs[ch]))
        track.append(mido.Message('control_change', channel=ch, control=10, value=pan[ch]))
        # Long bows swell across the bar, winds breathe across four-bar phrases.
        for i in range(bars*8):
            bow = math.sin(math.pi*(i%8)/8)
            phrase = math.sin(math.pi*(i%32)/32)
            level = 70+24*bow+14*phrase if ch in (3,8) else 86+20*phrase+5*bow
            row.append((i*bar//8, 0, mido.Message('control_change', channel=ch,
                                                 control=11, value=round(level))))
        last = 0
        for tick, _, msg in sorted(row,key=lambda e:e[:2]):
            track.append(msg.copy(time=tick-last))
            last = tick
        track.append(mido.MetaMessage('end_of_track', time=length-last))
    return score


def render(name):
    score = arrange(name)
    folder = Path('dist/music/symphony')
    folder.mkdir(exist_ok=True)
    synth = fluidsynth.Synth(samplerate=float(RATE), gain=.35)
    bank = synth.sfload('/usr/share/sounds/sf2/TimGM6mb.sf2')
    if bank < 0:
        raise RuntimeError('TimGM6mb')
    synth.set_reverb(.68, .52, 52., .44)
    frames = round(score.length*RATE)
    mix = np.zeros((frames, 2), dtype=np.float32)
    seconds = 0
    cursor = 0
    for msg in score:
        seconds += msg.time
        end = round(seconds*RATE)
        if end > cursor:
            mix[cursor:end] = synth.get_samples(end-cursor).reshape(-1,2)
            cursor = end
        if msg.type == 'program_change':
            synth.program_select(msg.channel, bank, 0, msg.program)
        elif msg.type == 'control_change':
            synth.cc(msg.channel, msg.control, msg.value)
        elif msg.type == 'note_on':
            synth.noteon(msg.channel, msg.note, msg.velocity)
        elif msg.type == 'note_off':
            synth.noteoff(msg.channel, msg.note)
    mix[:RATE*4] += synth.get_samples(RATE*4).reshape(-1,2)
    synth.delete()
    # Prime the subsonic filter with the preceding second of the loop.
    filt = butter(2, 36, 'highpass', fs=RATE, output='sos')
    samples = sosfilt(filt, np.vstack((mix[-RATE:], mix)), axis=0)[RATE:]
    samples = np.tanh(samples/(np.max(np.abs(samples))*.79))
    samples *= 25700/np.max(np.abs(samples))
    samples[-180:] += np.linspace(0,1,180)[:,None]*(samples[0]-samples[-1])
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ac','2','-ar',str(RATE),
                    '-i','-','-b:a','160k',folder/(name+'.mp3')],
                   input=samples.astype('<i2').tobytes(),check=True)
    print(name, frames, flush=True)


if __name__ == '__main__':
    for piece in sys.argv[1:] or COLORS:
        render(piece)
