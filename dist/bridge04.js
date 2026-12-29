// Private vertical edition. Rendering never owns the simulation clock or the RNG.
(() => {
  if (!window.CenizasWebDev?.isRebuilt?.()) return;
  document.documentElement.classList.add('passage');
  const dot = (p, q) => p.reduce((a, x, i) => a + x * q[i], 0);
  const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
  const unit = (p) => p.map((x) => x / Math.hypot(...p));
  const sub = (a, b, k = 1) => a.map((x, i) => x - b[i] * k);
  const phi = (1 + Math.sqrt(5)) / 2;
  const ico = [],
    cube = [],
    oct = [];
  for (const x of [-1, 1]) {
    oct.push([x, 0, 0], [0, x, 0], [0, 0, x]);
    for (const y of [-1, 1]) {
      ico.push([0, x, y * phi], [x, y * phi, 0], [y * phi, 0, x]);
      for (const z of [-1, 1]) cube.push([x, y, z]);
    }
  }
  // Build the convex hull once. Opposite faces carry complementary values.
  function hull(vertices) {
    const v = vertices.map(unit),
      seen = new Set(),
      faces = [];
    for (let i = 0; i < v.length; i++)
      for (let j = i + 1; j < v.length; j++)
        for (let k = j + 1; k < v.length; k++) {
          const a = v[i],
            n = unit(cross(sub(v[j], a), sub(v[k], a)));
          const normal = dot(n, a) < 0 ? n.map((x) => -x) : n;
          if (v.some((p) => dot(normal, sub(p, a)) > 1e-6)) continue;
          const ids = v
            .map((p, l) => (Math.abs(dot(normal, sub(p, a))) < 1e-6 ? l : -1))
            .filter((x) => x >= 0);
          const key = ids.join(',');
          if (seen.has(key)) continue;
          seen.add(key);
          const up = unit(sub(a, normal, dot(a, normal))),
            right = cross(up, normal);
          const angle = (p) => Math.atan2(dot(p, up), dot(p, right));
          const points = ids.map((l) => v[l]).sort((p, q) => angle(p) - angle(q));
          faces.push({ points, normal, up, right });
        }
    let value = 1;
    for (const f of faces) {
      if (f.value) continue;
      f.value = value++;
      const opposite = faces.find((o) => dot(f.normal, o.normal) < -0.99999);
      if (opposite) opposite.value = faces.length + 1 - f.value;
    }
    return faces;
  }
  const solids = {
    4: hull(cube.filter(([x, y, z]) => x * y * z > 0)),
    6: hull(cube),
    8: hull(oct),
    20: hull(ico),
  };
  solids[12] = hull(solids[20].map((f) => f.normal));
  const ten = [
    [0, 0, 1],
    [0, 0, -1],
  ];
  for (let i = 0; i < 10; i++)
    ten.push([Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5), 0]);
  solids[10] = hull(ten.slice(0, 2).concat(ten.slice(2).filter((_, i) => !(i % 2))));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function die(d, duration = 0) {
    const el = document.createElement('canvas'),
      ctx = el.getContext('2d');
    el.width = el.height = 300;
    el.className = 'cut-gem';
    const faces = solids[d.sides],
      face = faces?.find((f) => f.value === Number(d.value)) || faces?.[0];
    el.dataset.value = d.value;
    el.dataset.sides = d.sides;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'D' + d.sides + ' · ' + d.value);
    const start = performance.now();
    function paint(t) {
      const u = duration && !reduced.matches ? Math.min(1, (t - start) / duration) : 1;
      const spin = (1 - u) ** 2,
        bounce = Math.abs(Math.sin(u * Math.PI * 3)) * (1 - u);
      ctx.clearRect(0, 0, 300, 300);
      ctx.fillStyle = '#01091190';
      ctx.beginPath();
      ctx.ellipse(150, 270, 93 - bounce * 28, 13, 0, 0, 7);
      ctx.fill();
      ctx.save();
      ctx.translate(150 + Math.sin(spin * 7) * 22, 147 - 42 * bounce);
      if (!face) {
        ctx.fillStyle = 'white';
        ctx.font = 'bold 65px Georgia';
        ctx.fillText(String(d.value), 120, 150);
        ctx.restore();
        return;
      }
      const rot = (x, y, a) => [
        x * Math.cos(a) - y * Math.sin(a),
        x * Math.sin(a) + y * Math.cos(a),
      ];
      function turn(p) {
        let x = dot(p, face.right),
          y = dot(p, face.up),
          z = dot(p, face.normal);
        [x, z] = rot(x, z, spin * 10);
        [y, z] = rot(y, z, spin * 6 + bounce * 0.56);
        [x, y] = rot(x, y, spin * 4);
        return [x, y, z];
      }
      const project = ([x, y, z]) => [(x * 112) / (1 - z * 0.22), (-y * 112) / (1 - z * 0.22)];
      for (const f of faces) {
        const n = turn(f.normal);
        if (n[2] < dot(f.normal, f.points[0]) * 0.22) continue;
        const p = f.points.map((v) => project(turn(v)));
        const light = Math.max(0, dot(n, [-0.36, 0.52, 0.77]));
        ctx.beginPath();
        p.forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        ctx.fillStyle = 'hsl(' + (189 + light * 9) + ' 53% ' + (9 + light * 28) + '%)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ebc884';
        ctx.stroke();
        // Local plane basis projects the inscription onto its own facet.
        const c = f.normal.map((x) => x * dot(f.normal, f.points[0]));
        const pos = project(turn(c));
        const axis = (v) => sub(project(turn(sub(c, v, -0.05))), pos).map((x) => x / 0.05);
        const a = axis(f.right),
          b = axis(f.up);
        ctx.save();
        ctx.clip();
        ctx.transform(...a, -b[0], -b[1], ...pos);
        ctx.scale(0.01, 0.01);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold ' + (faces.length === 20 ? 44 : 54) + 'px Georgia';
        ctx.fillStyle = '#fff1c5';
        ctx.fillText(d.value === '?' ? '?' : f.value, 0, 0);
        ctx.restore();
      }
      ctx.restore();
      if (u < 1) {
        if (el.isConnected || t === start) requestAnimationFrame(paint);
      } else el.dataset.front = d.value === '?' ? '?' : face.value;
    }
    paint(start);
    return el;
  }
  function receipt(report) {
    if (!report?.dice?.length) return;
    document.querySelector('.cast04')?.remove();
    const row = document.createElement('div');
    row.className = 'cast04';
    row.setAttribute('role', 'status');
    row.append(...report.dice.map((d) => die(d, 370)));
    document.body.append(row);
    setTimeout(() => row.remove(), 1120);
  }
  window.Bridge04 = { die, receipt };
})();

if (window.Bridge04) {
  const cast = {
    guardia: 'cael',
    explorador: 'eiren',
    tejedor: 'soren',
    berserker: 'kaira',
    sombra: 'vesper',
    arcanista: 'nimra',
  };
  const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  window.Bridge04.load = (scene) => {
    for (const id of [...Object.values(cast), 'elara'])
      scene.load.spritesheet('road-' + id, 'roster/' + id + '.webp', {
        frameWidth: 128,
        frameHeight: 128,
      });
  };
  window.Bridge04.dress = ({ hero }, c) => {
    const id = cast[c?.playableId] || 'cael';
    hero.setTexture('road-' + id, 0).setOrigin(0.5, 119 / 128);
    Object.assign(hero, {
      atelierId: id,
      walkDistance: 0,
      walkStride: 13,
      walkFrame: null,
      walkDirection: 2,
    });
    window.CenizasAtelier.walk(hero, 0, 0, 2, 0);
  };
  window.Bridge04.bridge = (scene, c) => {
    window.Bridge04.dress(scene, c);
    scene.guard.setTexture('road-elara', 12).setOrigin(0.5, 119 / 128);
    const portrait = document.querySelector('.speaker-portrait img');
    if (portrait) portrait.src = 'roster/elara.webp';
    // Foreground sections of the original painted parapet, anchored at their feet.
    for (const [x, y, w, h] of [
      [578, 464, 33, 105],
      [757, 463, 45, 107],
      [612, 539, 146, 49],
      [197, 316, 32, 62],
    ]) {
      scene.add
        .image(0, 0, 'world')
        .setOrigin(0)
        .setCrop(x, y, w, h)
        .setDepth(y + h);
    }
    const ripple = scene.add.graphics().setDepth(1);
    scene.rapids = ripple;
    const hint = scene.add
      .text(183, 326, '↑ Camino alto', {
        fontFamily: 'Georgia',
        fontSize: '16px',
        color: '#fff1c5',
        stroke: '#172321',
        strokeThickness: 4,
      })
      .setDepth(700)
      .setOrigin(0.5);
    hint.setVisible(false);
    scene.lookout = hint;
  };
  window.Bridge04.stride = ({ hero, guard, rapids, lookout, playerShadow }, t) => {
    const high = hero.y < 427;
    lookout.setVisible(hero.x < 330 && hero.y > 342);
    const size = window.CenizasAtelier ? Math.max(0.8, Math.min(1, (hero.y + 413) / 900)) : 1;
    playerShadow.setScale(size);
    guard
      .setFrame(hero.x > guard.x ? 4 : 12)
      .setDisplaySize(105, 105 + (quiet.matches ? 0 : Math.sin(t / 440)));
    if (quiet.matches) return;
    if (high) hero.setAngle(Math.sin(hero.walkDistance / 9) * 1.7);
    else hero.setAngle(0);
    if (hero.x < 315 || hero.x > 1090) return;
    rapids.clear();
    for (let i = 0; i < 52; i++) {
      const p = (i * 0.618 + t * 0.00023) % 1;
      const x = 689 + Math.sin(i * 38) * 68 + Math.sin(p * 19 + i) * 6;
      rapids
        .lineStyle(1.4, 0xc3ffef, 0.43 * Math.sin(p * Math.PI))
        .lineBetween(x, 202 + p * 210, x + 5 + 8 * p, 201 + p * 210);
    }
  };
}

// Curved blade trails, slow axe follow-through, dual claw rakes and a ballistic bolt.
if (window.Bridge04)
  window.Bridge04.weapon = (g, a, b, t, action, magic, damage) => {
    const side = Math.sign(b.x - a.x) || 1;
    const foe = action.kind === 'enemy',
      heavy = action.value === 'power' || a.atelierId === 'kaira';
    const x = a.x + side * 12,
      y = a.y - 51;
    const u = Math.min(1, Math.max(0, (t - 420) / 240));
    if (magic && u > 0 && t < 660) {
      for (let i = 0; i < 11; i++) {
        const q = Math.max(0, u - i * 0.036);
        g.fillStyle(i < 2 ? 0xfffadc : 0x78d3ff, 1 - i / 12).fillCircle(
          x + (b.x - x) * q,
          y + (b.y - 43 - y) * q - 39 * Math.sin(Math.PI * q),
          9 - i * 0.72,
        );
      }
    } else if (!magic && t >= 445 && t <= 815) {
      const progress = (t - 445) / 370;
      const count = foe ? 3 : ['vesper', 'eiren'].includes(a.atelierId) ? 2 : 1;
      for (let j = 0; j < count; j++) {
        const radius = heavy ? 69 : 52 - j * 5;
        const path = (v) => {
          const theta = -2.14 + 3.65 * v;
          return [x + side * radius * Math.cos(theta), y + radius * Math.sin(theta) + j * 9];
        };
        let prev = path(progress);
        for (let i = 1; i <= 16; i++) {
          const pt = path(Math.max(0, progress - i * 0.016)),
            f = (1 - i / 17) * Math.sin(Math.PI * progress);
          g.lineStyle((heavy ? 12 : 6) * f, foe ? 0xffac78 : 0xffe9b7, 0.92 * f).lineBetween(
            ...prev,
            ...pt,
          );
          prev = pt;
        }
      }
    }
    if (action.input?.kind === 'block' && t >= 456 && t < 880) {
      g.lineStyle(4, 0xbceaff, 1 - Math.abs(t - 660) / 235);
      g.beginPath();
      g.arc(b.x, b.y - 44, 42, side > 0 ? 2.02 : -1.12, side > 0 ? 4.26 : 1.12);
      g.strokePath();
    }
    if (t >= 660 && t <= 846 && (damage || action.input?.kind === 'block')) {
      const v = (t - 660) / 186;
      for (let i = 0; i < 11; i++) {
        const speed = 22 + 12 * (i % 4);
        const x0 = b.x - 17 * side + v * speed * Math.cos(i * 4);
        const y0 = b.y - 47 - v * speed * (0.65 + Math.sin(i * 4)) + v * v * 24;
        g.lineStyle(2, 0xffdc90, 1 - v).lineBetween(
          x0,
          y0,
          x0 + Math.cos(i * 4) * 7,
          y0 - 7 * Math.sin(i * 4),
        );
      }
    }
  };
