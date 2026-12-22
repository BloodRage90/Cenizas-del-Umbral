(() => {
  const art = window.LivingArt;
  if (!art) return;
  const materials = window.LivingMaterials;
  const { places, scale, reduced, plates, sample } = art;
  function shadowMap(sc) {
    const key = 'contact-shadow';
    if (!sc.textures.exists(key)) {
      const texture = sc.textures.createCanvas(key, 104, 44);
      const c = texture.context;
      for (const [x, y, w, h, strength] of [
        [52, 22, 48, 18, 0.38],
        [44, 22, 16, 10, 0.55],
        [61, 22, 13, 9, 0.58],
      ]) {
        c.save();
        c.translate(x, y);
        c.scale(w, h);
        const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        grad.addColorStop(0, 'rgba(22,14,15,' + strength + ')');
        grad.addColorStop(1, 'rgba(25,13,13,0)');
        c.fillStyle = grad;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      texture.refresh();
    }
    return key;
  }
  function create(sc) {
    let bellCount,
      bellUntil = 0;
    let map,
      parts = [],
      pool = [],
      next = 0,
      quality,
      shadows = 0;
    const shadow = shadowMap(sc);
    const sound = window.LivingSound;
    let image;
    function release(p) {
      if (!p.node) return;
      p.node.destroy();
      sc.textures.remove(p.key);
      p.surface = p.draw = p.node = null;
    }
    function clear() {
      for (const p of parts) release(p);
      parts = [];
    }
    function show(p) {
      if (materials) {
        if (!p.custom) Object.assign(p, art.plate(image, p.type, p.region));
        p.area = map;
        if (p.animate || p.custom) p.draw = materials.attach(image, p);
        sc.textures.addImage(p.key, p.surface);
      } else sc.textures.addCanvas(p.key, p.surface);
      p.node = sc.add.image(p.x + p.w / 2, p.y + p.h / 2, p.key);
      p.node.setDepth(
        p.type === 'cover'
          ? p.y + p.h
          : p.type === 'wind'
            ? p.y + p.h * 0.84
            : p.type === 'distance'
              ? 0.1
              : 2,
      );
    }
    function mount(place) {
      clear();
      map = place;
      image = sc.textures.get(place).getSourceImage();
      const animate = !!materials && ['plaza', 'bosque', 'taller', 'embarcadero'].includes(map);
      for (const p of plates(place, image, false, !!materials)) {
        p.key = 'living-' + parts.length;
        p.animate = animate;
        parts.push(p);
        if (!materials) show(p);
      }
      next = 0;
    }
    function contact(actor, x, y, size = 1, flight = 0) {
      if (!actor?.active || !actor.visible) return;
      const node = (pool[shadows] ??= sc.add.image(0, 0, shadow).setDepth(3));
      shadows++;
      let dx = 5,
        length = 1;
      for (const [lx, ly] of places[map]?.lamp || []) {
        const dist = Math.hypot(lx * scale - x, ly * scale - y);
        if (dist > 215) continue;
        const k = 1 - dist / 215;
        dx += (x - lx * scale) * k * 0.16;
        length += k * 0.22;
      }
      const width = Math.min(143, Math.max(34, actor.displayHeight * 0.65)) * size;
      node
        .setVisible(true)
        .setPosition(x + dx, y + 1)
        .setDisplaySize(width * length, width * 0.21)
        .setRotation(dx * 0.014)
        .setAlpha((flight ? 0.45 : 0.92) * actor.alpha);
    }
    function overlaps(actor, x, y, w, h) {
      return (
        actor?.visible && actor.x > x - 30 && actor.x < x + w + 30 && actor.y > y && actor.y < y + h
      );
    }
    function update(place, time, state, fight) {
      if (document.hidden || document.querySelector('dialog.c01-dialog[open]')) return;
      sound?.pause(!!sc.livingActors?.paused());
      if (sc.livingActors?.paused() && map === place) return;
      if (map !== place) mount(place);
      const low = reduced(),
        cam = sc.cameras.main,
        view = cam.worldView;
      const battle = sc.livingActors;
      shadows = 0;
      if ((state.flags.bellSounds ?? 0) !== bellCount) {
        if (bellCount !== undefined && state.flags.bellPlaza && map === 'plaza')
          bellUntil = time + 1400;
        bellCount = state.flags.bellSounds ?? 0;
      }
      if (battle) {
        for (const [id, actor] of Object.entries(battle.actors)) {
          const body = battle.poses[id]?.visible ? battle.poses[id] : actor;
          contact(
            body,
            actor.x,
            battle.feet[id] ?? actor.y,
            id === 'enemy' ? 1.32 : 1,
            actor.y + 3 < battle.feet[id],
          );
        }
      } else {
        for (const s of [sc.hero, sc.ally, sc.j04Preview, ...sc.npcs, sc.livingResident]) {
          if (s)
            contact(s, s.x, s.y + (s.airHeight || 0), s === sc.j04Preview ? 1.32 : 1, s.airHeight);
        }
      }
      for (let i = shadows; i < pool.length; i++) pool[i].setVisible(false);
      if (time < next && quality === low) return;
      quality = low;
      next = time + (low ? 150 : 1000 / 30);
      sound?.update(map, sc.hero, !!battle, state, fight);
      const camera = view.centerX - 768;
      for (const p of parts) {
        const { type, x, y, w, h } = p;
        const still = type === 'cover';
        const shown =
          (!low || still) &&
          x + w + 30 > view.left &&
          y + h + 45 > view.top &&
          x < view.right + 30 &&
          y < view.bottom + 30;
        if (materials) {
          const idleWheel =
            place === 'taller' &&
            (type === 'rotor' || type === 'wheel') &&
            (fight?.s?.valve || state.flags.workshop);

          if (
            !shown ||
            idleWheel ||
            (type === 'bell' && time >= bellUntil) ||
            (still && (battle || !(overlaps(sc.hero, x, y, w, h) || overlaps(sc.ally, x, y, w, h))))
          ) {
            if (p.node) {
              p.node.setVisible(false);
              if ((low && !still) || idleWheel || time - p.visibleAt > 1100) release(p);
            }
            continue;
          }
          if (!p.node) show(p);
          p.visibleAt = time;
          if (p.draw) {
            p.draw(time / 1000);
            if (sc.game.renderer.gl) p.node.texture.source[0].update();
          }
        }
        const node = p.node;
        node.setVisible(shown);
        if (!shown) continue;
        let { alpha, dx, dy, angle } = sample(p, time / 1000, camera);
        if (type === 'bell' && time >= bellUntil) alpha = 0;
        if (battle && ['spark', 'leaf', 'haze'].includes(type)) alpha *= 0.24;
        if (type === 'wheel' && place === 'taller' && (fight?.s?.valve || state.flags.workshop))
          angle = 0;
        if (
          type === 'fall' &&
          place === 'criptas' &&
          y < 390 &&
          (state.flags.custodian || fight?.s?.wheels?.length === 2)
        )
          alpha *= 0.23;
        if (still || type === 'wind') {
          const hiding = [sc.hero, sc.ally].some(
            (s) =>
              s.visible && s.x > x - 10 && s.x < x + w + 10 && s.y < node.depth && s.y > y + 36,
          );
          if (hiding || battle) alpha *= 0.32;
        }
        node
          .setAlpha(alpha)
          .setPosition(x + w / 2 + dx, y + h / 2 + dy)
          .setRotation(angle);
      }
      for (const prop of [sc.chestProp, sc.signProp, ...(sc.posts || [])]) {
        if (!prop?.active) continue;
        const behind =
          sc.hero.y < prop.depth &&
          sc.hero.y > prop.y - prop.displayHeight &&
          Math.abs(sc.hero.x - prop.x) < prop.displayWidth * 0.43;
        const covered =
          materials &&
          battle &&
          prop === sc.chestProp &&
          Object.values(battle.actors).some(
            (a) => Math.abs(a.x - prop.x) < 55 && Math.abs(a.y - prop.y) < 105,
          );
        prop.setAlpha(covered ? 0 : battle?.actors ? 0.27 : behind ? 0.55 : 1);
      }
    }
    sc.events.once('shutdown', () => {
      clear();
      pool.forEach((n) => n.destroy());
      sound?.stop();
    });
    return { update, listen() {} };
  }
  // Copy the actual millrace and dressed stone inside the authorized ford polygons.
  function crossing(sc, room) {
    const key = 'high-ford';
    if (!sc.textures.exists(key)) {
      const tex = sc.textures.createCanvas(key, 212, 154),
        ctx = tex.context;
      const source = sc.textures.get('bosque').getSourceImage();
      ctx.translate(-882, -550);
      function fill(points, sx, sy, w, h, x, y, dw, dh) {
        ctx.save();
        ctx.beginPath();
        for (const [px, py] of points) ctx.lineTo(px, py);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(source, sx, sy, w, h, x, y, dw, dh);
        ctx.restore();
      }
      fill(room.blockedPolys.at(-1), 877, 757, 55, 100, 957, 600, 56, 101);
      fill(room.polys.at(-1), 782, 599, 123, 38, 882, 550, 212, 150);
      tex.refresh();
    }
    sc.crossing = sc.add.image(882, 550, key).setOrigin(0).setDepth(2.5);
  }
  function space(bases, actors, nav, room, state) {
    // Only the visual marks are involved. Combat uses the original turn state.
    const encounter = state.kind === 'j04' ? 'j04' : state.encounter?.id;
    if (materials) {
      // Stage only within a clear segment of the actual ground plane. The Nudo
      // keeps its anchor and both heroes stay on the narrow bridge.
      const marks = {
        'bosque-willow-spirit': { hero: [1409, 445], enemy: [1351, 425], elara: [1462, 490] },
        'taller-clockwork-raven': { hero: [756, 589], enemy: [857, 563], elara: [688, 615] },
        fresno: {
          hero: [639, 619],
          enemy: [726, 626],
          elara: [554, 647],
          ordan: [606, 557],
          iria: [486, 693],
        },
        'chest-guardian': { hero: [809, 351], enemy: [911, 328], elara: [738, 321] },
        j04: { hero: [860, 628], elara: [790, 630] },
      }[encounter];
      for (const [id, [x, y]] of Object.entries(marks || {})) {
        if (!actors[id]) continue;
        const q = { x, y };
        if (nav.clear(room, actors[id], q) && (id === 'hero' || nav.clear(room, bases.hero, q)))
          bases[id] = q;
      }
    }
    const taken = [bases.hero];
    for (const id of ['enemy', 'elara', 'ordan', 'iria']) {
      const mark = bases[id];
      if (!mark) continue;
      const from = actors[id];
      const close = (p) => taken.some((q) => Math.abs(p.x - q.x) < 52 && Math.abs(p.y - q.y) < 90);
      const edge = !materials && state.encounter?.id === 'bosque-willow-spirit' && id === 'enemy';
      if ((close(mark) || edge) && state.kind !== 'j04') {
        const valid = [];
        for (let r = 12; r <= 112; r += 10)
          for (let i = 0; i < 24; i++) {
            const a = (i * Math.PI) / 12,
              p = { x: mark.x + Math.cos(a) * r, y: mark.y + Math.sin(a) * r };
            if (
              !close(p) &&
              p.x > 65 &&
              p.x < 1468 &&
              nav.clear(room, from, p) &&
              nav.clear(room, bases.hero, p)
            )
              valid.push(p);
          }
        if (valid.length) bases[id] = valid[0];
      }
      taken.push(bases[id]);
    }
  }
  function strike(g, target, u, color, block, hit, magic) {
    const count = block ? 11 : hit ? 8 : 4;
    const x = target.x,
      y = target.y - target.displayHeight * 0.38;
    for (let i = 0; i < count; i++) {
      const a = block ? Math.PI * 0.64 + i * 0.22 : i * 2.4;
      const r = 12 + u * (19 + (i % 4) * 8),
        fall = magic ? -13 * u : 18 * u * u;
      const px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r + fall;
      if (!hit && !block && !magic) {
        g.lineStyle(1, 0xd5e0da, 0.54 * (1 - u)).lineBetween(px - 7, py, px + 6, py - 5);
      } else {
        g.lineStyle(1.6, color, 0.91 * (1 - u)).lineBetween(
          px,
          py,
          px + Math.cos(a) * 6,
          py + Math.sin(a) * 6,
        );
        g.fillStyle(color, 0.13 * (1 - u)).fillCircle(px, py, 3 + (i % 3));
        g.fillStyle(0xfff6ce, 0.85 * (1 - u)).fillCircle(px, py, 1);
        if (hit && !magic && !block)
          g.fillStyle(0xc4a078, 0.12 * (1 - u)).fillCircle(px, target.y - 8 * u, 2 + u * 7);
      }
    }
  }
  // The DOM shot and this transparent detail pass share object-fit and the camera transform.
  places['intro-pixel-plaza'] = {
    current: [[277, 258, 76, 18]],
    fall: [
      [276, 231, 7, 25],
      [273, 245, 23, 14],
    ],
    flag: [
      [177, 267, 14, 45],
      [395, 290, 15, 54],
      [382, 184, 13, 38],
    ],
    wind: [
      [236, 275, 54, 32],
      [321, 276, 45, 31],
      [342, 179, 54, 45],
      [94, 178, 60, 51],
    ],
    lamp: [
      [176, 231, 26],
      [396, 250, 28],
    ],
    smoke: [[21, 274, 26, 44]],
  };
  places['intro-pixel-umbral'] = {
    lamp: [
      [289, 51, 112],
      [102, 60, 48],
      [467, 62, 44],
      [214, 303, 43],
      [364, 308, 43],
    ],
    haze: [[268, 85, 390, 71]],
  };
  places['intro-pixel-montana'] = {
    haze: [
      [246, 111, 209, 73],
      [395, 59, 158, 47],
    ],
    lamp: [[523, 33, 51]],
    fall: [
      [552, 220, 17, 36],
      [97, 142, 42, 71],
    ],
  };
  function cinema(bg) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      pointerEvents: 'none',
    });
    bg.after(canvas);
    const ctx = canvas.getContext('2d');
    let key, details;
    return {
      draw(ms) {
        if (bg.hidden || !bg.complete || !bg.naturalWidth) {
          canvas.hidden = true;
          return;
        }
        const name = bg.src.split('/').pop().split('.')[0].replace('plaza-forest', 'plaza');
        const area = name.startsWith('intro') ? 'plaza' : name;
        window.LivingSound.update(area, { x: 765, y: 565 }, false);
        canvas.hidden = reduced() || !places[name];
        if (canvas.hidden && materials) {
          key = details = null;
          canvas.width = 1;
        }
        if (canvas.hidden) return;
        if (key !== name) {
          key = name;
          canvas.width = bg.naturalWidth;
          canvas.height = bg.naturalHeight;
          details = plates(name, bg, true);
          ctx.scale(canvas.width / 1536, canvas.height / 1024);
        }
        const style = getComputedStyle(bg);
        for (const attr of ['transform', 'transformOrigin', 'objectPosition', 'filter', 'opacity'])
          canvas.style[attr] = style[attr];
        ctx.clearRect(0, 0, 1536, 1024);
        for (const p of details) {
          if (p.type === 'bell') continue;
          const { dx, dy, angle, alpha } = sample(p, ms / 1000);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x + p.w / 2 + dx, p.y + p.h / 2 + dy);
          ctx.rotate(angle);
          ctx.drawImage(p.surface, -p.w / 2, -p.h / 2);
          ctx.restore();
        }
      },
      clear() {
        if (materials) {
          key = details = null;
          canvas.width = 1;
        }
        canvas.hidden = true;
      },
      destroy() {
        canvas.remove();
        window.LivingSound.stop();
        window.LivingSound.pause(false);
      },
    };
  }
  window.LivingWorld = { create, crossing, space, strike, cinema };
})();
