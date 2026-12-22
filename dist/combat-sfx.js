// Short, locally synthesized transients. The game clock owns cue timing.
window.CenizasSfx = (() => {
  let volume = 0.42,
    ctx = null;
  try {
    const stored = Number(localStorage.getItem('cenizas-effects-volume') ?? volume);
    if (Number.isFinite(stored)) volume = Math.max(0, Math.min(1, stored));
  } catch {
    /* optional storage/API unavailable; safe fallback */
  }
  let gate;
  function refreshMix() {
    if (gate)
      gate.gain.setTargetAtTime(
        window.LivingSound?.effectsMuted || !volume ? 0 : 1,
        ctx.currentTime,
        0.008,
      );
  }
  const ensure = () => {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) ctx = new AudioContext();
      if (ctx && window.LivingMaterials) {
        gate = ctx.createGain();
        gate.connect(ctx.destination);
        refreshMix();
      }
    }
    if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  let noise,
    lastStep = -1,
    strike = 0;
  function play(kind = 'hit') {
    if (!volume || document.hidden || window.LivingSound?.effectsMuted) return;
    const audio = ensure();
    if (!audio) return;
    const now = audio.currentTime;
    const foot = kind.startsWith('step');
    if (foot && now - lastStep < 0.115) return;
    if (foot) lastStep = now;
    const drift = [1, 0.962, 1.028, 0.986, 1.04][strike++ % 5];
    function layer(hz, level, time, delay = 0, band = false, attack = 0.006, end = 1) {
      const at = now + delay,
        env = audio.createGain();
      let src;
      if (band) {
        if (!noise) {
          noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
          const data = noise.getChannelData(0);
          let seed = 351;
          for (let i = 0; i < data.length; i++) {
            seed = (seed * 16807) % 2147483647;
            data[i] = seed / 1073741824 - 1;
          }
        }
        src = audio.createBufferSource();
        src.buffer = noise;
        const filter = audio.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = hz * drift;
        filter.Q.value = 0.72;
        src.connect(filter).connect(env);
        src.start(at, (strike % 7) * 0.06);
      } else {
        src = audio.createOscillator();
        src.frequency.setValueAtTime(hz * drift, at);
        src.frequency.exponentialRampToValueAtTime(hz * end * drift, at + time);
        src.connect(env);
        src.start(at);
      }
      env.gain.setValueAtTime(0.00001, at);
      env.gain.linearRampToValueAtTime(volume * level * (foot ? 0.54 : 1), at + attack);
      env.gain.exponentialRampToValueAtTime(0.00001, at + time);
      env.connect(gate || audio.destination);
      src.stop(at + time + 0.01);
    }
    const air = (hz, gain, length, offset = 0, rise) => layer(hz, gain, length, offset, true, rise);
    const knock = (hz, gain, length, offset = 0) =>
      layer(hz, gain, length, offset, false, 0.004, 0.46);
    switch (kind) {
      case 'stepGrass':
        air(3200, 0.115, 0.21, 0, 0.021);
        air(1210, 0.12, 0.18, 0.045);
        break;
      case 'stepWood':
        knock(188, 0.075, 0.139);
        air(720, 0.18, 0.13);
        break;
      case 'stepStone':
        air(1390, 0.16, 0.105);
        knock(151, 0.068, 0.092);
        air(2680, 0.07, 0.08, 0.04);
        break;
      case 'water':
        air(660, 0.095, 1.32, 0, 0.36);
        air(2210, 0.052, 1.1, 0.32, 0.23);
        break;
      case 'page':
        air(2500, 0.1, 0.21, 0, 0.05);
        air(1520, 0.125, 0.2, 0.087);
        break;
      case 'mechanism':
        for (let i = 0; i < 3; i++) {
          knock(167 - i * 14, 0.13, 0.26, i * 0.115);
          air(1100, 0.28, 0.21, i * 0.115);
        }
        layer(625, 0.047, 0.48, 0.24);
        break;
      case 'telegraph':
        knock(112, 0.16, 0.6);
        air(480, 0.18, 0.52, 0, 0.15);
        break;
      case 'miss':
        air(1170, 0.25, 0.31, 0, 0.074);
        break;
      case 'interrupt':
      case 'block':
      case 'timing':
        air(3780, 0.38, 0.19);
        knock(220, 0.17, 0.2);
        layer(837, 0.09, 0.41);
        layer(1331, 0.047, 0.33);
        if (kind !== 'block') layer(1674, 0.048, 0.59, 0.065);
        break;
      case 'tech':
      case 'focus':
        air(2280, 0.19, 0.61, 0, 0.07);
        [392, 587, 784, 1176].forEach((f, i) =>
          layer(f, 0.075 - i * 0.011, 0.62, i * 0.043, false, 0.025, kind === 'focus' ? 0.67 : 1),
        );
        break;
      default:
        knock(178, 0.24, 0.27);
        air(1120, 0.36, 0.22);
        air(3210, 0.17, 0.13, 0.014);
        if (kind === 'critical') {
          air(4500, 0.25, 0.19, 0.059);
          knock(95, 0.18, 0.44, 0.055);
        }
    }
  }
  function step(surface = 'stone') {
    const key = surface === 'grass' ? 'stepGrass' : surface === 'wood' ? 'stepWood' : 'stepStone';
    play(key);
  }
  const setVolume = (value) => {
    volume = Math.max(0, Math.min(1, Number(value) || 0));
    try {
      refreshMix();
      localStorage.setItem('cenizas-effects-volume', String(volume));
    } catch {
      /* optional storage/API unavailable; safe fallback */
    }
  };
  const dialog = document.getElementById('music-dialog');
  if (dialog && !dialog.querySelector('#effects-volume')) {
    const label = document.createElement('label');
    label.textContent = 'Volumen de efectos';
    const input = document.createElement('input');
    input.id = 'effects-volume';
    input.type = 'range';
    input.min = '0';
    input.max = '100';
    input.value = String(Math.round(volume * 100));
    input.setAttribute('aria-label', 'Volumen de efectos');
    input.oninput = () => setVolume(Number(input.value) / 100);
    label.append(input);
    dialog.querySelector('#music-close')?.before(label);
  }
  return {
    play,
    step,
    setVolume,
    refreshMix,
    get volume() {
      return volume;
    },
  };
})();
