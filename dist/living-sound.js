// Original Web Audio synthesis for 18.A.2.4. No recordings or third-party samples.
(() => {
  const art = window.LivingArt;
  if (!art) return;
  const polished = !!window.LivingMaterials;
  const preference = (id, fallback) =>
    (localStorage.getItem('cenizas-' + id) ?? String(fallback)) === 'true';
  let muted = polished && preference('all-muted', false);
  let effects = !polished || preference('effects-enabled', true);
  let ambient = !polished || preference('ambient-enabled', preference('music-enabled', false));
  const storage = 'cenizas-ambient-volume',
    check = 'cenizas-living-reduced';
  const byId = (id) => document.getElementById(id);
  let level = Number(localStorage.getItem(storage) ?? 0.44);
  if (!Number.isFinite(level) || level < 0 || level > 1) level = 0.44;
  let ctx,
    bus,
    map,
    tracks = [],
    last = -1,
    enabled = false,
    hold = false,
    duck = 1;
  const cache = new Map();
  const colors = {
    spring: [1280, 0.58, 0.13],
    river: [530, 0.72, 0.19],
    cascade: [850, 0.48, 0.2],
    square: [385, 2.7, 0.09],
    leaves: [2800, 0.66, 0.076],
    breeze: [236, 0.91, 0.16],
    fire: [785, 0.56, 0.14],
    gears: [194, 3, 0.13],
    wood: [150, 4, 0.13],
  };
  // A low-pass noise bed and independent, irregular short transients. Mixed
  // directly into the loop buffer so no per-drop audio nodes are needed.
  function natural(kind, rate, n, fade, noise) {
    const buffer = ctx.createBuffer(1, n, rate),
      song = buffer.getChannelData(0);
    const water = ['spring', 'river', 'cascade'].includes(kind);
    const wood = kind === 'wood' || kind === 'gears';
    const air = kind === 'leaves' || kind === 'breeze';
    const ember = kind === 'fire';
    const length = n + fade;
    let slow = 0,
      fast = 0,
      flux = 0,
      attack = 0,
      phase = 0,
      hz = 0,
      decay = 0,
      remaining = 0,
      target = 0.55;
    // Render the tail first, then fold it into the first 300 ms.
    for (let i = 0; i < length; i++) {
      if (i % 3901 === 0) target = 0.53 + 0.22 * noise();
      flux += (target - flux) * 0.00031;
      const v = noise();
      fast += 0.39 * (v - fast);
      slow += 0.042 * (v - slow);
      if (--remaining <= 0) {
        const u = (noise() + 1) * 0.5;
        remaining =
          rate *
          (wood
            ? 0.68 + u * 1.21
            : water
              ? 0.03 + u * 0.19
              : ember
                ? 0.02 + u * u * 0.5
                : 0.15 + u * 0.57);
        hz = (wood ? 151 : water ? 760 : ember ? 1480 : 280) * (1.34 + 0.47 * noise());
        phase = 0;
        attack = 0;
        decay = wood ? 0.99945 : water ? 0.9979 : ember ? 0.991 : 0.9997;
      }
      attack = attack * decay + (phase < 1 ? 0.2 : 0);
      phase += (6.283185 * hz) / rate;
      const pulse = attack * Math.sin(phase + Math.sin(phase * 0.072) * 1.7);
      let sample = flux * (v * 0.28 + fast * 0.46 + slow * 1.27);
      if (water) sample += 0.16 * pulse + 0.2 * fast * attack;
      else if (air) sample = (v - fast * 0.7) * flux * 0.72 + slow * 0.16;
      else if (wood) sample = 0.32 * sample + 0.16 * pulse + 0.19 * fast * attack;
      else if (ember) sample += 0.56 * attack * v;
      else sample = flux * (0.52 * fast + slow * 1.34) + 0.04 * pulse;
      if (i < n) song[i] = sample;
      else {
        const j = i - n;
        const u = 0.5 - 0.5 * Math.cos((Math.PI * j) / fade);
        song[j] = sample * (1 - u) + song[j] * u;
      }
    }
    return buffer;
  }
  // Generate colored beds with periodic envelopes, then overlap 300 ms of handles.
  function texture(kind) {
    if (cache.has(kind)) return cache.get(kind);
    const rate = 22050,
      n = rate * 6,
      fade = Math.round(rate * 0.3),
      data = polished ? null : new Float32Array(n + fade);

    let seed = 1127 + colors[kind][0],
      deep = 0;
    function noise() {
      seed = (seed * 16807) % 2147483647;
      return seed / 1073741824 - 1;
    }
    if (polished) return natural(kind, rate, n, fade, noise);
    const buffer = ctx.createBuffer(1, n, rate);
    const song = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate,
        v = noise(),
        swirl = 0.64 + 0.18 * Math.sin(t * 2.7) + 0.15 * Math.sin(t * 5.9 + 1);
      deep += 0.021 * (v - deep);
      data[i] = (v * 0.58 + deep * 1.3) * swirl;
      if (kind === 'leaves') data[i] *= 0.43 + 0.47 * Math.cos(t * 3.9 + Math.sin(t * 9));
      if (kind === 'fire' && noise() > 0.996) data[i] += 0.78;
      if (kind === 'gears' || kind === 'wood') {
        const cycle = t % (kind === 'wood' ? 2.78 : 1.31);
        const hz = kind === 'wood' ? 182 : 215;
        data[i] =
          data[i] * 0.28 +
          Math.sin(2 * Math.PI * cycle * hz + Math.sin(53 * cycle) * 4) *
            0.34 *
            Math.exp(-cycle * 6) *
            Math.min(cycle * 90, 1);
      }
      if (kind === 'spring' || kind === 'square') {
        const span = kind === 'spring' ? 0.18 : 0.47,
          u = t % span;
        const f = (kind === 'spring' ? 1500 : 307) + Math.sin(Math.floor(t / span) * 4) * 129;
        data[i] =
          0.6 * data[i] +
          Math.sin(2 * Math.PI * f * u * (1 + 0.44 * u)) *
            0.19 *
            Math.sin((Math.PI * u) / span) ** 6;
      }
    }
    for (let i = 0; i < n; i++) {
      const weight = i < fade ? 0.5 - 0.5 * Math.cos((i * Math.PI) / fade) : 1;
      song[i] = i < fade ? data[n + i] * (1 - weight) + data[i] * weight : data[i];
    }
    cache.set(kind, buffer);
    return buffer;
  }
  function unmuted() {
    if (polished) return !hold && !document.hidden && enabled && ambient && !muted && level > 0;
    return (
      !hold &&
      !document.hidden &&
      enabled &&
      byId('music-enabled')?.checked &&
      Number(byId('music-volume')?.value) > 0
    );
  }
  function adjust() {
    if (!bus) return;
    const target = unmuted()
      ? level * duck * (polished ? 1.24 : Math.min(1, Number(byId('music-volume').value) / 25))
      : 0;
    if (polished && !target && tracks.length && (!ambient || !level || muted)) stop();
    if (bus.target === target) return;
    bus.target = target;
    bus.gain.setTargetAtTime(target, ctx.currentTime, 0.045);
  }
  function unlock() {
    if (!window.AudioContext) return;
    enabled = true;
    if (polished && !unmuted()) return;
    if (!ctx) {
      ctx = new AudioContext();
      bus = ctx.createGain();
      bus.gain.value = 0;
      bus.connect(ctx.destination);
    }
    if (ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {});
    adjust();
  }
  function stop() {
    for (const { src, gain } of tracks) {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
      src.stop(ctx.currentTime + (polished && !unmuted() ? 0.085 : 0.85));
    }
    tracks = [];
    cache.clear();
    map = null;
  }
  let quietGears = false;
  function update(place, listener, battle, state, fight) {
    if (!ctx) return;
    duck = battle
      ? 0.38
      : document.querySelector('#story:not([hidden])')?.getClientRects().length
        ? 0.59
        : 1;
    adjust();
    if (!unmuted() || !level || (ctx.currentTime - last < 0.085 && map === place)) return;
    last = ctx.currentTime;
    const quiet = !!(
      fight?.s?.valve ||
      fight?.s?.wheels?.length === 2 ||
      (state?.flags?.custodian && place === 'criptas') ||
      (state?.flags?.workshop && place === 'taller')
    );
    if (map !== place || (polished && quiet !== quietGears)) {
      quietGears = quiet;
      stop();
      map = place;
      cache.clear();
      for (const [kind, x, y] of art.places[place]?.sound || []) {
        if (polished && quiet && kind === 'gears') continue;
        const [freq, q, volume] = colors[kind];
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain();
        const pan = ctx.createStereoPanner?.() || ctx.createGain();
        src.buffer = texture(kind);
        src.loop = true;
        filter.type = 'bandpass';
        filter.frequency.value = freq;
        filter.Q.value = q;
        gain.gain.value = 0;
        src.connect(filter).connect(pan).connect(gain).connect(bus);
        src.onended = () => {
          for (const node of [src, filter, gain, pan]) node.disconnect();
        };
        src.start(0, (x % 53) / 12);
        tracks.push({ kind, src, filter, gain, pan, x: x * art.scale, y: y * art.scale, volume });
      }
    }
    for (const voice of tracks) {
      const dx = voice.x - listener.x,
        d = Math.hypot(dx, voice.y - listener.y);
      const damp =
        voice.kind === 'gears' &&
        (fight?.s?.valve ||
          fight?.s?.wheels?.length === 2 ||
          (state?.flags?.custodian && place === 'criptas') ||
          (state?.flags?.workshop && place === 'taller'));
      const distance = 1 / (1 + (d / 490) ** 2);
      if (polished && voice.dx === dx && voice.d === d && voice.damp === damp) continue;
      voice.dx = dx;
      voice.d = d;
      voice.damp = damp;
      voice.gain.gain.setTargetAtTime(voice.volume * distance * (damp ? 0.08 : 1), last, 0.21);
      voice.pan.pan?.setTargetAtTime(Math.max(-0.85, Math.min(0.85, dx / 625)), last, 0.11);
    }
  }
  function pause(value) {
    hold = value;
    adjust();
  }
  function step(place, { x, y }) {
    if (place === 'embarcadero' && x < 762 && y > 540 && y < 678) return 'wood';
    if (place === 'bosque' && x > 750 && x < 1100 && y > 535 && y < 718) return 'stone';
    if (['lindero', 'explanada', 'bosque', 'molino', 'embarcadero'].includes(place)) return 'grass';
    return 'stone';
  }
  document.addEventListener('DOMContentLoaded', () => {
    const close = byId('music-close');
    if (!close) return;
    for (const [id, label, type] of [
      ['ambient-volume', 'Ambiente', 'range'],
      ['living-reduce', 'Reducir efectos ambientales', 'checkbox'],
    ]) {
      const text = document.createElement('label'),
        input = document.createElement('input');
      input.type = type;
      input.id = id;
      input.setAttribute('aria-label', label);
      if (type === 'range') {
        input.value = Math.round(level * 100);
        input.min = 0;
        input.max = 100;
        input.oninput = () => {
          level = input.value / 100;
          localStorage.setItem(storage, String(level));
          adjust();
        };
      } else {
        input.checked = art.reduced();
        input.disabled = matchMedia('(prefers-reduced-motion: reduce)').matches;
        input.onchange = () => localStorage.setItem(check, String(input.checked));
      }
      text.append(label, input);
      close.before(text);
    }
    const dialog = byId('music-dialog');
    if (polished) {
      function toggle(id, caption, initial, apply, before) {
        const label = document.createElement('label');
        const control = document.createElement('input');
        control.type = 'checkbox';
        control.id = id;
        control.checked = initial;
        control.onchange = () => {
          localStorage.setItem('cenizas-' + id, String(control.checked));
          apply(control.checked);
          unlock();
          adjust();
          window.CenizasSfx?.refreshMix?.();
          if (id === 'all-muted') window.CenizasMusic?.refreshMix?.();
        };
        label.append(control, document.createTextNode(' ' + caption));
        before.before(label);
      }
      const music = byId('music-enabled');
      toggle('all-muted', 'Silencio general', muted, (v) => (muted = v), music.closest('label'));
      toggle(
        'ambient-enabled',
        'Activar ambiente',
        ambient,
        (v) => (ambient = v),
        byId('ambient-volume').closest('label'),
      );
      const fx = byId('effects-volume');
      if (fx)
        toggle(
          'effects-enabled',
          'Activar efectos',
          effects,
          (v) => (effects = v),
          fx.closest('label') || fx,
        );
      byId('ambient-volume').addEventListener('input', unlock);
    }
    dialog.style.maxHeight = '88dvh';
    dialog.style.overflowY = 'auto';
    dialog.addEventListener('input', adjust);
  });
  for (const name of ['pointerdown', 'keydown']) document.addEventListener(name, unlock);
  document.addEventListener('visibilitychange', () => {
    adjust();
    if (document.hidden) ctx?.suspend().catch(() => {});
    else if (enabled) ctx?.resume().catch(() => {});
  });
  window.addEventListener('pagehide', stop);
  window.LivingSound = {
    update,
    stop,
    pause,
    step,
    get muted() {
      return muted;
    },
    get effectsMuted() {
      return !effects || muted;
    },
  };
  if (muted) window.CenizasMusic?.refreshMix?.();
})();
