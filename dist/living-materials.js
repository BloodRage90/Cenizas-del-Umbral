// Local masks use the original 1536 × 1024 background coordinates.
(() => {
  if (!window.CenizasWebDev?.isPolished?.()) return;
  function canvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  // The fixed plate only has to restore the narrow strip exposed during motion.
  function cut(image, p) {
    const { w, h, x, y, shape, type } = p;
    const layer = canvas(w, h),
      c = layer.getContext('2d');
    const mask = new Path2D(shape);
    c.clip(mask);
    c.drawImage(image, -x, -y);
    const base = canvas(w, h),
      g = base.getContext('2d');
    g.clip(mask);
    const boat = type === 'hull';
    if (boat) {
      // Water at the keel, wood and water above the gunwale.
      g.drawImage(image, -x, -y - 9);
      g.beginPath();
      g.moveTo(0, 48);
      g.lineTo(222, 102);
      g.lineTo(w, 0);
      g.lineTo(0, 0);
      g.clip();
      g.drawImage(image, -x, 10 - y);
    } else {
      for (let j = 0; j < h; j++) {
        const k = j > h - 28 ? Math.round((j - h + 28) * 0.7) : 0;
        g.drawImage(image, x + 3 + k, y + j, 1, 1, 0, j, w / 2, 1);
        g.drawImage(image, x + w - 4 - k, y + j, 1, 1, w / 2, j, w / 2, 1);
      }
    }
    const out = p.surface.getContext('2d');
    return (t) => {
      out.clearRect(0, 0, w, h);
      out.drawImage(base, 0, 0);
      if (boat) {
        const a = t * 1.46;
        out.save();
        out.translate(201, 92 + Math.sin(a) * 2.4);
        out.rotate(0.016 * Math.sin(a + 0.7) + 0.004 * Math.cos(a * 2.8));
        out.drawImage(layer, -201, -92);
        out.restore();
      } else {
        const sway = Math.sin(1.64 * t + p.phase) * 3.6 + 1.8 * Math.sin(2.4 * t);
        for (let j = 0; j < h; j += 3) {
          const z = j / h;
          const dx = z * (sway + 3.8 * Math.sin(4.6 * z - 3.7 * t + p.phase));
          out.drawImage(layer, 0, j, w, 3, dx, j, w, 3);
        }
      }
    };
  }
  function rotor(image, p) {
    const ctx = p.surface.getContext('2d');
    // Oblique axle and inner rim. Leave the frame, bearing and oil pot fixed.
    const opening = new Path2D('M43 31 Q94 30 111 100 Q125 170 71 192 L68 171 Q72 112 44 88 Z');
    ctx.clip(opening);
    return (t) => {
      ctx.save();
      ctx.translate(49, 114);
      ctx.transform(0.69, 0.14, 0.08, 1, 0, 0);
      const angle = 0.145 * Math.sin(1.55 * t) + 0.04 * Math.sin(3.1 * t);
      ctx.rotate(angle);
      ctx.transform(1 / 0.6788, -0.14 / 0.6788, -0.08 / 0.6788, 0.69 / 0.6788, 0, 0);
      ctx.drawImage(image, -p.x - 49, -p.y - 114);
      ctx.restore();
    };
  }
  function stream(image, p) {
    const { x, y, w, h, type, phase } = p;
    const rapid = type === 'fall',
      heat = type === 'fire';
    const mask = p.surface,
      c = mask.getContext('2d');
    // The mask stays in world space. Two staggered samples advect painted
    // details through it, with zero contribution at either end of the cycle.
    const source = canvas(w, h);
    source.getContext('2d').drawImage(mask, 0, 0);
    const distance = rapid ? Math.min(23, h * 0.49) : heat ? 13 : Math.min(14, w * 0.2);
    const speed = rapid ? 1.45 : heat ? 1.8 : 0.51;
    const drift = p.area === 'bosque' && y < 600 ? -1 : 1;
    return (t) => {
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.clearRect(0, 0, w, h);
      c.drawImage(source, 0, 0);
      c.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 2; i++) {
        const z = (phase + t * speed + i * 0.5) % 1;
        const d = (0.5 - z) * distance;
        const sx = rapid || heat ? Math.sin(t * 3 + phase) * 1.5 : d * drift;
        const sy = heat ? -d : rapid ? d : d * 0.53;
        c.globalAlpha = Math.sin(Math.PI * z) ** 2 * 0.94;
        c.drawImage(image, x + sx, y + sy, w, h, 0, 0, w, h);
      }
      c.globalCompositeOperation = 'source-atop';
      c.globalAlpha = heat ? 0.48 : rapid ? 0.34 : 0.21;
      c.drawImage(source, 0, 0);
    };
  }
  function fountain(p) {
    const c = p.surface.getContext('2d');
    // Use the basin's elliptical perspective for the two rings of spray.
    return (t) => {
      c.clearRect(0, 0, p.w, p.h);
      for (const x of [34, 97]) {
        for (let i = 0; i < 21; i++) {
          const u = (t * (1.2 + (i % 4) * 0.21) + i * 0.618) % 1;
          const y = 10 + 47 * u * u;
          c.fillStyle = 'rgba(245,254,255,' + 0.82 * Math.sin(Math.PI * u) + ')';
          c.beginPath();
          c.ellipse(x + Math.sin(i * 19) * (3 + 5 * u), y, 0.85, 1 + 2.4 * u, 0, 0, Math.PI * 2);
          c.fill();
        }
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.79 + i / 3) % 1;
          c.strokeStyle = 'rgba(215,252,255,' + 0.7 * (1 - u) + ')';
          c.lineWidth = 1.25;
          c.beginPath();
          c.ellipse(x, 57, 4 + u * 22, 2 + u * 6, 0, 0.24, 5.8);
          c.stroke();
        }
      }
    };
  }
  function extras(area) {
    if (area === 'plaza')
      return [
        ['spray', 665, 550, 136, 72],
        ['silk', 426, 593, 58, 109, 'M9 9 L46 9 L46 84 L31 99 L9 84 Z'],
        ['silk', 1011, 663, 60, 130, 'M9 8 L50 11 L50 99 L30 121 L9 100 Z'],
      ];
    if (area === 'embarcadero')
      return [
        [
          'hull',
          274,
          566,
          222,
          166,
          'M13 55 Q24 46 84 60 Q165 68 201 96 L205 91 L211 93 L208 107 L193 150 Q119 149 54 110 Q24 90 13 55Z',
        ],
      ];
    if (area === 'taller') return [['rotor', 1254, 393, 130, 211]];
    return [];
  }
  function attach(image, p) {
    const draw = { silk: cut, hull: cut, rotor, fire: stream, fall: stream, current: stream }[
      p.type
    ];
    if (p.custom) p.surface = canvas(p.w, p.h);
    if (p.type === 'spray') return fountain(p);
    if (draw) return draw(image, p);
  }
  // Restore visual separation by reducing only the high-frequency background
  // behind the formation. The floor and the actors remain at native resolution.
  function focus(scene, bases, state) {
    if (
      state.kind !== 'j04' &&
      !['bosque-willow-spirit', 'fresno', 'taller-clockwork-raven'].includes(state.encounter?.id)
    )
      return;
    const points = Object.values(bases),
      xs = points.map((p) => p.x),
      ys = points.map((p) => p.y);
    const x = Math.floor(Math.min(...xs) - 130),
      y = Math.floor(Math.min(...ys) - 186);
    const w = Math.ceil(Math.max(...xs) + 130 - x),
      h = Math.ceil(Math.max(...ys) + 30 - y);
    const key = 'battle-focus';
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const layer = canvas(w, h),
      c = layer.getContext('2d');
    const preview = canvas(Math.round(w / 6), Math.round(h / 6));
    preview
      .getContext('2d')
      .drawImage(
        scene.bg.texture.getSourceImage(),
        x,
        y,
        w,
        h,
        0,
        0,
        preview.width,
        preview.height,
      );
    c.drawImage(preview, 0, 0, w, h);
    c.fillStyle = state.encounter?.id === 'fresno' ? 'rgba(34,55,60,.27)' : 'rgba(249,221,169,.17)';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'destination-in';
    c.translate(w / 2, h / 2);
    c.scale(w / 2, h / 2);
    const g = c.createRadialGradient(0, 0, 0.26, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,.56)');
    g.addColorStop(0.52, 'rgba(0,0,0,.42)');
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    scene.textures.addImage(key, layer);
    const shade = scene.add.image(x, y, key).setOrigin(0).setDepth(2.8);
    const release = () => {
      scene.events.off('shutdown', release);
      shade.destroy();
      if (scene.textures.exists(key)) scene.textures.remove(key);
    };
    scene.events.once('shutdown', release);
    return release;
  }
  window.LivingMaterials = { extras, attach, focus };
})();
