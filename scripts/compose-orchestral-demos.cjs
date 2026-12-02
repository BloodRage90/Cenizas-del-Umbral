'use strict';

// Reproducible, sample-based demo renderer. It intentionally writes only to
// artifacts/audio-demos and never replaces dist/music production tracks.
// Required environment: SOUNDFONT_PATH (SF2/SF3) and FLUIDSYNTH_BIN.
// Example (PowerShell):
// $env:SOUNDFONT_PATH='.../FluidR3Mono_GM.sf3';
// $env:FLUIDSYNTH_BIN='.../fluidsynth.exe';
// node scripts/compose-orchestral-demos.cjs

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'artifacts', 'audio-demos');
const midiOut = path.join(out, 'midi');
const sourceOut = path.join(out, 'source');
const stemOut = path.join(out, 'stems');
const masterOut = path.join(out, 'masters');
const compressedOut = path.join(out, 'compressed');
for (const dir of [midiOut, sourceOut, stemOut, masterOut, compressedOut])
  fs.mkdirSync(dir, { recursive: true });

const soundfont = process.env.SOUNDFONT_PATH;
const fluidsynth = process.env.FLUIDSYNTH_BIN;
if (!soundfont || !fluidsynth || !fs.existsSync(soundfont) || !fs.existsSync(fluidsynth)) {
  throw new Error(
    'Faltan SOUNDFONT_PATH y FLUIDSYNTH_BIN apuntando a un SoundFont y FluidSynth existentes.',
  );
}

const PPQ = 480;
const TICKS_PER_BAR = PPQ * 4;

const DEMOS = [
  {
    id: 'valdara-new',
    title: 'Valdara · Los nombres al sol',
    bpm: 96,
    bars: 64,
    key: 62,
    scale: [0, 2, 4, 5, 7, 9, 11],
    sectionLabels: ['Umbral de mañana', 'Mercado de nombres', 'La carta', 'Regreso a la plaza'],
    progression: [0, 4, 5, 3, 0, 2, 4, 5],
    motifs: [
      [0, 2, 4, 5, 4, 2, 1, 0],
      [4, 5, 7, 9, 7, 5, 4, 2],
      [2, 4, 5, 7, 6, 4, 2, 1],
      [0, 2, 4, 7, 6, 4, 2, 4],
    ],
    programs: { harmony: 48, melody: 73, counter: 46, bass: 42 },
    layers: ['harmony', 'melody', 'counter', 'bass', 'percussion'],
    mood: 'medieval, acogedor, misterioso y aventurero',
  },
  {
    id: 'combat-new',
    title: 'Combate · Acero y voluntad',
    bpm: 108,
    bars: 64,
    key: 50,
    scale: [0, 2, 3, 5, 7, 8, 10],
    sectionLabels: ['Pulso', 'Respuesta', 'Riesgo', 'Voluntad'],
    progression: [0, 5, 3, 6, 0, 4, 5, 3],
    motifs: [
      [0, 0, 4, 3, 2, 4, 5, 4],
      [5, 4, 2, 1, 2, 3, 5, 7],
      [7, 6, 4, 2, 4, 5, 7, 9],
      [0, 2, 4, 7, 6, 4, 2, 0],
    ],
    programs: { harmony: 48, melody: 60, counter: 40, bass: 43 },
    layers: ['harmony', 'melody', 'counter', 'bass', 'percussion'],
    mood: 'épico, tenso, heroico y cinematográfico',
  },
  {
    id: 'monastery-new',
    title: 'Monasterio · La memoria de la ceniza',
    bpm: 76,
    bars: 48,
    key: 57,
    scale: [0, 2, 3, 5, 7, 8, 10],
    sectionLabels: ['Piedra', 'La inscripción', 'La ceniza', 'Silencio'],
    progression: [0, 5, 3, 4, 0, 6, 5, 3],
    motifs: [
      [0, 2, 3, 5, 3, 2, 0, -2],
      [5, 7, 8, 7, 5, 3, 2, 0],
      [0, 3, 5, 7, 5, 3, 2, -1],
      [7, 5, 3, 2, 0, -1, -2, null],
    ],
    programs: { harmony: 48, melody: 42, counter: 46, bass: 0 },
    layers: ['harmony', 'melody', 'counter', 'bass', 'percussion'],
    mood: 'solemne, melancólico, espiritual e inquietante',
  },
];

function vlq(value) {
  let buffer = value & 0x7f;
  const bytes = [];
  while ((value >>= 7)) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

function chunk(tag, body) {
  const header = Buffer.alloc(8);
  header.write(tag, 0, 4, 'ascii');
  header.writeUInt32BE(body.length, 4);
  return Buffer.concat([header, Buffer.from(body)]);
}

function meta(type, bytes) {
  return [0xff, type, ...vlq(bytes.length), ...bytes];
}

function trackBytes(events) {
  const sorted = [...events].sort((a, b) => a.tick - b.tick || a.order - b.order);
  const data = [];
  let cursor = 0;
  for (const event of sorted) {
    data.push(...vlq(Math.max(0, event.tick - cursor)), ...event.data);
    cursor = event.tick;
  }
  data.push(0, 0xff, 0x2f, 0);
  return chunk('MTrk', data);
}

function midiFile(tracks, bpm, markers) {
  const tempo = Math.round(60_000_000 / bpm);
  const metaTrack = [];
  metaTrack.push({
    tick: 0,
    order: 0,
    data: meta(0x51, [(tempo >> 16) & 0xff, (tempo >> 8) & 0xff, tempo & 0xff]),
  });
  metaTrack.push({ tick: 0, order: 0, data: meta(0x58, [4, 2, 24, 8]) });
  for (const marker of markers)
    metaTrack.push({
      tick: marker.tick,
      order: 0,
      data: meta(0x06, [...Buffer.from(marker.text, 'utf8')]),
    });
  const header = Buffer.alloc(14);
  header.write('MThd', 0, 4, 'ascii');
  header.writeUInt32BE(6, 4);
  header.writeUInt16BE(1, 8);
  header.writeUInt16BE(tracks.length + 1, 10);
  header.writeUInt16BE(PPQ, 12);
  return Buffer.concat([header, trackBytes(metaTrack), ...tracks.map(trackBytes)]);
}

function rng(seed) {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x1_0000_0000;
  };
}

function pitch(spec, degree, octave = 0) {
  if (degree === null || degree === undefined) return null;
  const scaleIndex = ((degree % spec.scale.length) + spec.scale.length) % spec.scale.length;
  const octaves = Math.floor(degree / spec.scale.length) + octave;
  return spec.key + octaves * 12 + spec.scale[scaleIndex];
}

function makeTrack(spec, layer, trackIndex) {
  const channel = layer === 'percussion' ? 9 : trackIndex;
  const events = [];
  const random = rng(0x9e3779b9 + trackIndex * 97 + spec.key);
  const pan = { harmony: 34, melody: 78, counter: 100, bass: 64, percussion: 64 }[layer];
  const program = spec.programs[layer];
  if (layer !== 'percussion') events.push({ tick: 0, order: 1, data: [0xc0 | channel, program] });
  events.push({ tick: 0, order: 1, data: [0xb0 | channel, 7, layer === 'bass' ? 88 : 102] });
  events.push({ tick: 0, order: 1, data: [0xb0 | channel, 10, pan] });
  events.push({ tick: 0, order: 1, data: [0xb0 | channel, 91, layer === 'percussion' ? 35 : 64] });
  const sectionSize = spec.bars / 4;
  const dynamic = [54, 76, 94, 68];
  for (let section = 0; section < 4; section += 1) {
    const tick = Math.round(section * sectionSize * TICKS_PER_BAR);
    events.push({ tick, order: 1, data: [0xb0 | channel, 11, dynamic[section]] });
    if (section === 2)
      events.push({
        tick: tick + Math.round(TICKS_PER_BAR * 0.5),
        order: 1,
        data: [0xb0 | channel, 11, 105],
      });
  }
  const humanTick = () => Math.round((random() - 0.5) * 0.024 * PPQ);
  const humanVelocity = (velocity) =>
    Math.max(28, Math.min(118, velocity + Math.round((random() - 0.5) * 8)));
  const add = (beat, duration, midi, velocity, options = {}) => {
    if (midi === null || midi < 0 || midi > 127) return;
    const start = Math.max(0, Math.round(beat * PPQ + (options.human === false ? 0 : humanTick())));
    const length = Math.max(24, Math.round(duration * PPQ));
    const end = start + length;
    const vel = humanVelocity(options.velocity ?? velocity);
    events.push({ tick: start, order: 2, data: [0x90 | channel, midi, vel] });
    events.push({ tick: end, order: 0, data: [0x80 | channel, midi, 0] });
  };

  for (let bar = 0; bar < spec.bars; bar += 1) {
    const section = Math.min(3, Math.floor(bar / sectionSize));
    const beat = bar * 4;
    const chord = spec.progression[bar % spec.progression.length];
    const energy = [0.62, 0.84, 1, 0.72][section];
    if (layer === 'harmony') {
      const tones =
        section === 2 ? [chord + 7, chord + 9, chord + 11] : [chord, chord + 2, chord + 4];
      for (const [index, tone] of tones.entries())
        add(
          beat,
          section === 3 ? 2.8 : 3.7,
          pitch(spec, tone, section === 2 ? 1 : 1),
          38 + index * 4,
          { velocity: 44 * energy, human: false },
        );
      const pattern = section === 1 ? [0, 2, 4, 2, 1, 3, 5, 3] : [0, 4, 2, 4, 1, 3, 5, 3];
      for (let step = 0; step < 8; step += 1)
        add(
          beat + step * 0.5,
          section === 2 ? 0.28 : 0.42,
          pitch(spec, chord + pattern[step], 1),
          26 + energy * 20,
        );
    } else if (layer === 'melody') {
      const motif = spec.motifs[(bar + section) % spec.motifs.length];
      const transposition = section === 2 ? 2 : section === 3 ? -1 : 0;
      let cursor = beat;
      for (let index = 0; index < motif.length; index += 1) {
        const degree = motif[index];
        const duration = index % 3 === 0 ? 0.75 : index === motif.length - 1 ? 1.25 : 0.5;
        if (degree !== null)
          add(
            cursor,
            duration * (section === 2 ? 0.88 : 0.96),
            pitch(spec, degree + transposition + 7, section === 2 ? 1 : 0),
            (58 + section * 8) * energy,
          );
        cursor += duration;
      }
    } else if (layer === 'counter') {
      const motif = spec.motifs[(bar + 2) % spec.motifs.length];
      if (section === 0 && spec.id === 'monastery-new' && bar % 2) continue;
      for (let index = 0; index < 4; index += 1) {
        const degree = motif[(index * 2 + section) % motif.length];
        add(
          beat + index,
          section === 2 ? 0.7 : 1.4,
          pitch(spec, degree + (spec.id === 'combat-new' ? 4 : 9), 0),
          34 * energy,
        );
      }
    } else if (layer === 'bass') {
      const pattern = spec.id === 'combat-new' ? [0, 0, 4, 0, 0, 2, 4, 0] : [0, 4, 0, 2];
      for (let index = 0; index < pattern.length; index += 1) {
        const start = beat + (index * 4) / pattern.length;
        add(
          start,
          spec.id === 'monastery-new' ? 1.9 : 0.85,
          pitch(spec, chord + pattern[index], -1),
          48 * energy,
        );
      }
    } else if (layer === 'percussion') {
      if (section === 0 && spec.id !== 'combat-new') continue;
      const dense = spec.id === 'combat-new' || section >= 1;
      for (let step = 0; step < 8; step += 1) {
        const at = beat + step * 0.5;
        if (dense && step % 4 === 0) add(at, 0.12, 36, 48 * energy, { human: false });
        if (dense && step % 4 === 2) add(at, 0.12, 38, 40 * energy, { human: false });
        if (dense || step % 2 === 1)
          add(at, 0.06, spec.id === 'monastery-new' ? 54 : 42, 18 * energy);
      }
      if (bar % 8 === 7 && section > 0)
        add(beat + 3.5, 0.18, spec.id === 'combat-new' ? 49 : 45, 52 * energy, { human: false });
    }
  }
  return events;
}

function renderMidi(input, output, sampleRate, mono = false) {
  const args = ['-ni', '-F', output, '-r', String(sampleRate), soundfont, input];
  execFileSync(fluidsynth, args, { stdio: 'ignore' });
  if (mono) {
    const temp = `${output}.mono.wav`;
    execFileSync(
      'ffmpeg',
      ['-v', 'error', '-y', '-i', output, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le', temp],
      { stdio: 'ignore' },
    );
    fs.renameSync(temp, output);
  }
}

function measure(file) {
  const probe = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
    { encoding: 'utf8' },
  ).trim();
  const detail = spawnSync(
    'ffmpeg',
    ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', 'NUL'],
    { encoding: 'utf8' },
  );
  const text = `${detail.stdout || ''}\n${detail.stderr || ''}`;
  const integrated = text
    .match(/I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)
    ?.at(-1)
    ?.match(/-?\d+(?:\.\d+)?/);
  const peak = text
    .match(/Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)
    ?.at(-1)
    ?.match(/-?\d+(?:\.\d+)?/);
  return {
    durationSeconds: Number(Number(probe).toFixed(3)),
    integratedLufs: integrated ? Number(integrated[0]) : null,
    truePeakDbfs: peak ? Number(peak[0]) : null,
  };
}

function build(spec) {
  const markers = spec.sectionLabels.map((text, index) => ({
    text,
    tick: index * (spec.bars / 4) * TICKS_PER_BAR,
  }));
  const tracks = spec.layers.map((layer, index) => makeTrack(spec, layer, index));
  const fullMidi = midiFile(tracks, spec.bpm, markers);
  const midiPath = path.join(midiOut, `${spec.id}.mid`);
  fs.writeFileSync(midiPath, fullMidi);
  fs.writeFileSync(
    path.join(sourceOut, `${spec.id}.json`),
    `${JSON.stringify({ ...spec, ppq: PPQ, renderer: 'FluidSynth 2.6.3 + MuseScore FluidR3Mono_GM.sf3', source: 'scripts/compose-orchestral-demos.cjs', note: 'Original MIDI arrangement; production tracks remain unchanged.' }, null, 2)}\n`,
  );

  const stemPaths = [];
  for (const [index, layer] of spec.layers.entries()) {
    const stemMidi = midiFile([makeTrack(spec, layer, index)], spec.bpm, markers);
    const stemMidiPath = path.join(sourceOut, `${spec.id}-${layer}.mid`);
    fs.writeFileSync(stemMidiPath, stemMidi);
    const stemPath = path.join(stemOut, `${spec.id}-${layer}.wav`);
    renderMidi(stemMidiPath, stemPath, 24_000, true);
    stemPaths.push(stemPath);
  }
  const mixWav = path.join(out, `${spec.id}.render.wav`);
  renderMidi(midiPath, mixWav, 44_100, false);
  const master = path.join(masterOut, `${spec.id}.wav`);
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      mixWav,
      '-af',
      'loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.95:level=disabled',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-c:a',
      'pcm_s24le',
      master,
    ],
    { stdio: 'ignore' },
  );
  const mp3 = path.join(compressedOut, `${spec.id}.mp3`);
  const ogg = path.join(compressedOut, `${spec.id}.ogg`);
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-i',
      master,
      '-c:a',
      'libmp3lame',
      '-b:a',
      '192k',
      '-metadata',
      `title=${spec.title}`,
      '-metadata',
      'artist=Cenizas del Umbral · composición original',
      mp3,
    ],
    { stdio: 'ignore' },
  );
  execFileSync(
    'ffmpeg',
    ['-v', 'error', '-y', '-i', master, '-c:a', 'libvorbis', '-q:a', '6', ogg],
    { stdio: 'ignore' },
  );
  const metrics = {
    ...measure(master),
    sampleRate: 44_100,
    stems: stemPaths.map((file) => path.relative(root, file).replaceAll('\\', '/')),
    midi: path.relative(root, midiPath).replaceAll('\\', '/'),
    mp3: path.relative(root, mp3).replaceAll('\\', '/'),
    ogg: path.relative(root, ogg).replaceAll('\\', '/'),
  };
  fs.writeFileSync(
    path.join(sourceOut, `${spec.id}-metrics.json`),
    `${JSON.stringify(metrics, null, 2)}\n`,
  );
  fs.unlinkSync(mixWav);
  console.log(JSON.stringify({ id: spec.id, ...metrics }));
}

const selected = process.argv.slice(2);
for (const spec of DEMOS.filter((item) => !selected.length || selected.includes(item.id)))
  build(spec);
fs.writeFileSync(
  path.join(out, 'README.md'),
  '# Demos orquestales reproducibles\n\nGeneradas con scripts/compose-orchestral-demos.cjs usando MIDI original, FluidSynth y un SoundFont compatible SF3. Las pistas de dist/music/ no se reemplazan.\n\n- Fuente y MIDI: source/ y midi/\n- Masters WAV 44,1 kHz/24-bit: masters/\n- Copias de evaluación: compressed/\n- Stems WAV 24 kHz mono: stems/\n',
);
