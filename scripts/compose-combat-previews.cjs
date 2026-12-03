'use strict';

// Small deterministic preview renderer for the experimental combat lab.
// It uses synthesized, original motifs so no production track is replaced.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts', 'audio-demos', 'combat-tactical');
const tmp = path.join(out, '.work');
const SR = 22050;
const TAU = Math.PI * 2;
fs.mkdirSync(tmp, { recursive: true });

const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const env = (t, attack, release, duration) => Math.min(1, t / attack) * Math.max(0, 1 - Math.max(0, t - duration) / release);

function render(spec) {
  const frames = Math.round(spec.seconds * SR);
  const left = new Float32Array(frames);
  const right = new Float32Array(frames);
  const beat = 60 / spec.bpm;
  let peak = 0;
  let energy = 0;
  const motif = spec.motif;
  const chords = spec.chords;
  for (let i = 0; i < frames; i += 1) {
    const t = i / SR;
    const beats = t / beat;
    const bar = Math.floor(beats / 4);
    const inBar = beats % 4;
    const section = Math.floor((bar % 32) / 8);
    const step = Math.floor(beats * 2) % motif.length;
    const note = motif[(step + section) % motif.length];
    const chord = chords[bar % chords.length];
    const fLead = midi(spec.root + note + (section === 2 ? 12 : 0));
    const fBass = midi(spec.root - 24 + chord);
    const fPad = midi(spec.root - 12 + chord);
    const leadGate = Math.max(0, 1 - ((beats * 2) % 1) * 0.05);
    const pulse = Math.sin(TAU * fLead * t) * 0.34 + Math.sin(TAU * fLead * 2 * t) * 0.1;
    const brass = Math.sin(TAU * (fLead / 2) * t) * 0.16 + Math.sin(TAU * (fLead / 2) * 3 * t) * 0.06;
    const strings = Math.sin(TAU * fPad * t) * 0.12 + Math.sin(TAU * fPad * 1.002 * t) * 0.08;
    const bass = Math.sin(TAU * fBass * t) * 0.2 + Math.sin(TAU * fBass * 2 * t) * 0.05;
    const attack = env((beats % 0.5) * beat, 0.012, 0.22, 0.31);
    const sustain = 0.65 + 0.35 * Math.sin(TAU * beats / 16) ** 2;
    const kickPhase = inBar % 1;
    const kick = Math.sin(TAU * (48 - 22 * Math.min(1, kickPhase / 0.18)) * t) * Math.exp(-kickPhase * 13);
    const snarePhase = (inBar + 0.0001) % 2;
    const noise = Math.sin(i * 12.9898) * 0.5 + Math.sin(i * 78.233) * 0.25;
    const snare = noise * Math.exp(-snarePhase * 22);
    let mono;
    if (spec.kind === 'boss') {
      mono = (pulse * attack * leadGate + brass * (0.55 + section * 0.1) + strings * sustain + bass + kick * 0.22 + snare * 0.11) * 0.82;
    } else {
      const flourish = Math.sin(TAU * midi(spec.root + note + 12) * t) * env((beats % 1) * beat, 0.008, 0.28, 0.45);
      const fade = Math.min(1, t / 0.4) * Math.min(1, (spec.seconds - t) / 0.8);
      mono = (flourish * 0.34 + strings * 0.28 + bass * 0.18 + kick * 0.08) * fade;
      if (t > 5) mono += Math.sin(TAU * midi(spec.root + 7) * t) * 0.04 * fade;
    }
    const pan = Math.sin(TAU * beats / (spec.kind === 'boss' ? 32 : 4)) * 0.16;
    left[i] = mono * (0.9 - pan);
    right[i] = mono * (0.9 + pan);
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
    energy += left[i] ** 2 + right[i] ** 2;
  }
  const gain = Math.min(0.78 / Math.max(peak, 0.001), 0.96);
  const wav = Buffer.alloc(44 + frames * 4);
  wav.write('RIFF');
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(SR, 24);
  wav.writeUInt32LE(SR * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i += 1) {
    wav.writeInt16LE(Math.round(Math.tanh(left[i] * gain) * 32767), 44 + i * 4);
    wav.writeInt16LE(Math.round(Math.tanh(right[i] * gain) * 32767), 46 + i * 4);
  }
  const wavPath = path.join(tmp, `${spec.id}.wav`);
  fs.writeFileSync(wavPath, wav);
  const mp3Path = path.join(out, `${spec.id}.mp3`);
  const oggPath = path.join(out, `${spec.id}.ogg`);
  const title = `Cenizas del Umbral · ${spec.title}`;
  for (const [codec, target] of [['libmp3lame', mp3Path], ['libvorbis', oggPath]]) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wavPath, '-ar', '44100', '-c:a', codec, ...(codec === 'libmp3lame' ? ['-b:a', '160k'] : ['-q:a', '5']), '-metadata', `title=${title}`, '-metadata', 'artist=Cenizas del Umbral · composición original', target]);
  }
  fs.unlinkSync(wavPath);
  const metrics = {
    id: spec.id,
    title: spec.title,
    seconds: spec.seconds,
    bpm: spec.bpm,
    root: spec.root,
    kind: spec.kind,
    motif: spec.motif,
    chords: spec.chords,
    generator: 'scripts/compose-combat-previews.cjs',
    rmsDb: 10 * Math.log10((energy / (frames * 2)) * gain * gain),
    peakDb: 20 * Math.log10(Math.min(peak * gain, 0.999))
  };
  fs.writeFileSync(path.join(out, `${spec.id}.json`), `${JSON.stringify(metrics, null, 2)}\n`);
  return metrics;
}

const tracks = [
  render({ id: 'boss-preview', title: 'El ancla despierta', seconds: 150, bpm: 96, root: 50, kind: 'boss', motif: [0, 0, 3, 5, 7, 5, 3, 2, 0, 3, 7, 10, 9, 7, 5, 3], chords: [0, 3, 5, 2, 0, 7, 5, 3] }),
  render({ id: 'victory-preview', title: 'Un nombre permanece', seconds: 11, bpm: 92, root: 62, kind: 'victory', motif: [0, 2, 4, 7, 9, 7, 4, 2], chords: [0, 5, 3, 4] })
];
fs.writeFileSync(path.join(out, 'README.md'), '# Demos audiovisuales de la arena táctica\n\nGeneradas de forma determinista con `scripts/compose-combat-previews.cjs`. Son previews experimentales y no sustituyen las pistas de `dist/music/`.\n\n- `boss-preview`: 2:30, tema de jefe con cuerdas graves, metales y percusión.\n- `victory-preview`: 0:11, cola de victoria para transición a exploración.\n');
fs.writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify({ generator: 'scripts/compose-combat-previews.cjs', tracks }, null, 2)}\n`);
console.log(JSON.stringify(tracks, null, 2));
