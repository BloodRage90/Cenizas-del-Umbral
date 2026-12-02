(function (root) {
  'use strict';

  /*
   * Visual contract shared by the creator, exploration and combat.
   *
   * The four supplied pixel sheets remain the source art, but they are never
   * shown raw anymore. The browser builds a deterministic variant from class,
   * race, gender and subclass, so every playable combination has a distinct
   * sprite without adding 144 large binary files to the repository.
   */
  const classFiles = {
    Guerrero: 'identity-warrior-pixel.webp',
    Pícaro: 'identity-rogue-pixel.webp',
    Mago: 'identity-mage-pixel.webp'
  };
  const classKeys = { Guerrero: 'hero-warrior', Pícaro: 'hero-rogue', Mago: 'hero-mage' };

  const raceData = {
    Humano: { scale: 1, silhouette: [1, 1], filter: 'none', accent: '#d9b56c', feature: 'round', skin: '#c68b68' },
    Elfo: { scale: 1.03, silhouette: [.97, 1.04], filter: 'saturate(1.12) hue-rotate(8deg)', accent: '#a9d6b6', feature: 'ears', skin: '#d3a07f' },
    Enano: { scale: .91, silhouette: [1.08, .86], filter: 'sepia(.13) saturate(.92) contrast(1.06)', accent: '#c58d62', feature: 'beard', skin: '#b97b59' },
    Orco: { scale: 1.12, silhouette: [1.08, 1.1], filter: 'saturate(.72) sepia(.3) hue-rotate(26deg) contrast(1.08)', accent: '#92a85d', feature: 'tusks', skin: '#718a4e' },
    Mediano: { scale: .78, silhouette: [.8, .8], filter: 'saturate(1.08) brightness(1.04)', accent: '#e2bc7a', feature: 'small', skin: '#d39b70' },
    Gnomo: { scale: .83, silhouette: [.76, .76], filter: 'saturate(.98) hue-rotate(-7deg) brightness(1.04)', accent: '#d8a1d2', feature: 'cap', skin: '#d7a27d' },
    Semielfo: { scale: 1, silhouette: [1, 1], filter: 'saturate(1.04) hue-rotate(2deg)', accent: '#b9d0b2', feature: 'half-ears', skin: '#c99576' },
    Semiorco: { scale: 1.08, silhouette: [1.05, 1.06], filter: 'saturate(.82) sepia(.2) hue-rotate(25deg) contrast(1.08)', accent: '#a9a36b', feature: 'half-tusks', skin: '#8f8256' }
  };
  const genderData = {
    Mujer: { key: 'woman', accent: '#e6a3b8', feature: 'ribbon', hair: '#9a6044' },
    Hombre: { key: 'man', accent: '#9eb9d1', feature: 'braid', hair: '#4a3029' },
    'No binario': { key: 'nonbinary', accent: '#b9aaf4', feature: 'sash', hair: '#6f516d' }
  };
  const subclassData = {
    Guardia: { class: 'Guerrero', visual: 'guardian', accent: '#d9b56c', mark: 'shield', equipment: 'escudo-capa', filter: 'saturate(.88) contrast(1.08)' },
    Berserker: { class: 'Guerrero', visual: 'berserker', accent: '#e47f5f', mark: 'rage', equipment: 'hacha-furia', filter: 'saturate(1.24) sepia(.18) hue-rotate(-18deg) contrast(1.12)' },
    Sombra: { class: 'Pícaro', visual: 'shadow', accent: '#8fc8b1', mark: 'crescent', equipment: 'capucha-dagas', filter: 'brightness(.76) saturate(.78) contrast(1.22)' },
    Explorador: { class: 'Pícaro', visual: 'scout', accent: '#c7d98c', mark: 'compass', equipment: 'arco-rastreo', filter: 'saturate(1.26) hue-rotate(15deg) brightness(1.03)' },
    Arcanista: { class: 'Mago', visual: 'arcane', accent: '#b9aaf4', mark: 'rune', equipment: 'baston-runa', filter: 'saturate(1.12) hue-rotate(-14deg) brightness(1.04)' },
    Tejedor: { class: 'Mago', visual: 'ash-weaver', accent: '#d6a17c', mark: 'ember', equipment: 'manto-ceniza', filter: 'saturate(.7) sepia(.3) brightness(.9) contrast(1.12)' }
  };
  const defaults = { Guerrero: 'Guardia', Pícaro: 'Sombra', Mago: 'Arcanista' };
  const fixedCombatFiles = {
    guardia: 'combat-heroes/guardia.png', explorador: 'combat-heroes/explorador.png',
    tejedor: 'combat-heroes/tejedor.png', berserker: 'combat-heroes/berserker.png',
    sombra: 'combat-heroes/sombra.png', arcanista: 'combat-heroes/arcanista.png'
  };
  const fixedWalkFiles = {
    guardia: 'hero-walk/guardia.png', explorador: 'hero-walk/explorador.png',
    tejedor: 'hero-walk/tejedor.png', berserker: 'hero-walk/berserker.png',
    sombra: 'hero-walk/sombra.png', arcanista: 'hero-walk/arcanista.png'
  };
  /* The row labels in the source sheets are not reliable: four approved
   * sheets contain two right-facing side rows. Keep this physical mapping in
   * one place so the creator, map, combat and review tool cannot disagree. */
  const walkDirectionProfiles = {
    guardia: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'left', flipX: false },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    explorador: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'right', flipX: true },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    tejedor: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'right', flipX: true },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    berserker: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'right', flipX: true },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    sombra: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'left', flipX: false },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    arcanista: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'right', flipX: true },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    },
    elara: {
      down: { row: 0, physical: 'front', flipX: false },
      left: { row: 1, physical: 'left', flipX: false },
      right: { row: 2, physical: 'right', flipX: false },
      up: { row: 3, physical: 'back', flipX: false }
    }
  };
  const approvedAtlas = {
    status: 'APPROVED_ART_INTEGRATED',
    cell: [256, 256],
    pivot: [128, 236],
    heroes: Object.fromEntries(Object.keys(fixedCombatFiles).map(id => [id, {
      combatFile: fixedCombatFiles[id],
      walkFile: fixedWalkFiles[id],
      combatGrid: [6, 4],
      walkGrid: [6, 4],
      walkLoop: [1, 2, 3, 4],
      walkRest: 0,
      directions: walkDirectionProfiles[id],
      mirroredDirections: Object.entries(walkDirectionProfiles[id]).filter(([, value]) => value.flipX).map(([name]) => name),
      states: {
        idle: [0], prepare: [1], windup: [1], strike: [2], recover: [3], guard: [4],
        hurt: [5, 6, 7], critical: [12, 13, 14, 15], down: [16, 17],
        technique: [18, 19, 20, 21, 22, 23]
      },
      impactFrame: 2,
      render: 'linear',
      fxBaked: { combat: true, walk: false }
    }]))
  };
  /* The JSON manifest is the source of truth for tooling and captures. The
   * synchronous table above keeps the static game usable before fetch() has
   * completed; entries are replaced when the browser can read the manifest. */
  const atlasReady = typeof fetch === 'function'
    ? fetch('hero-atlas.json', { cache: 'no-cache' }).then(response => response.ok ? response.json() : null).then(manifest => {
      if (!manifest?.heroes) return manifest;
      for (const [id, entry] of Object.entries(manifest.heroes)) {
        const target = approvedAtlas.heroes[id];
        if (!target) continue;
        target.combatFile = entry.combat?.file || target.combatFile;
        target.walkFile = entry.walk?.file || target.walkFile;
        target.combatGrid = entry.combat?.grid || target.combatGrid;
        target.walkGrid = entry.walk?.grid || target.walkGrid;
        target.walkLoop = entry.walk?.loop || target.walkLoop;
        target.walkRest = entry.walk?.rest ?? target.walkRest;
        target.directions = entry.walk?.directions || target.directions;
        target.mirroredDirections = entry.walk?.mirroredDirections || target.mirroredDirections;
        target.states = entry.states || target.states;
        target.impactFrame = entry.impactFrame ?? target.impactFrame;
        target.render = entry.combat?.render || target.render;
        target.fxBaked = { ...target.fxBaked, combat: entry.combat?.fxBaked ?? target.fxBaked.combat, walk: entry.walk?.fxBaked ?? target.fxBaked.walk };
        target.combatScale = entry.combat?.scale || target.combatScale;
        target.walkScale = entry.walk?.scale || target.walkScale;
      }
      approvedAtlas.status = manifest.status || approvedAtlas.status;
      return manifest;
    }).catch(() => null)
    : Promise.resolve(null);
  // Anchors are expressed in pixels of one source frame. They keep race and
  // presentation details attached to the actual head/hands instead of
  // floating at percentages of the card. The four supplied sheets use the
  // same 2×2 pose layout; the mage sheet has a 627px frame and the warrior /
  // rogue sheets a 656px frame.
  const heroAnchors = {
    'identity-warrior-pixel.webp': { frame: 656, head: [330, 116], handR: [455, 320], handL: [245, 320], feet: [330, 560] },
    'identity-rogue-pixel.webp': { frame: 656, head: [330, 116], handR: [455, 320], handL: [245, 320], feet: [330, 560] },
    'identity-mage-pixel.webp': { frame: 627, head: [318, 116], handR: [456, 318], handL: [225, 320], feet: [318, 580] },
    'identity-mage-ash-pixel.webp': { frame: 627, head: [318, 116], handR: [456, 318], handL: [225, 320], feet: [318, 580] }
  };
  const slug = value => String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const valid = (table, value, fallback) => Object.prototype.hasOwnProperty.call(table, value) ? value : fallback;

  function variantKey({ className, race, gender, subclass }) {
    return `hero-${classKeys[className]}-${slug(race)}-${genderData[gender].key}-${slug(subclass)}`;
  }

  function profile(character = {}) {
    const className = valid(classFiles, character.class, 'Guerrero');
    const race = valid(raceData, character.race, 'Humano');
    const gender = valid(genderData, character.gender, 'No binario');
    const subclass = subclassData[character.subclass]?.class === className ? character.subclass : defaults[className];
    const classFile = className === 'Mago' && subclass === 'Tejedor' ? 'identity-mage-ash-pixel.webp' : classFiles[className];
    const baseTextureKey = className === 'Mago' && subclass === 'Tejedor' ? 'hero-mage-ash' : classKeys[className];
    const raceInfo = raceData[race], genderInfo = genderData[gender], subInfo = subclassData[subclass];
    const key = variantKey({ className, race, gender, subclass });
    const fixedId = Object.prototype.hasOwnProperty.call(fixedCombatFiles, character.playableId)
      ? character.playableId : null;
    const atlas = fixedId ? approvedAtlas.heroes[fixedId] : null;
    return {
      class: className, race, gender, subclass,
      classSlug: slug(className), raceSlug: slug(race), genderSlug: genderInfo.key,
      visual: subInfo.visual, mark: subInfo.mark, file: classFile, baseTextureKey,
      fixedId, combatFile: fixedId ? fixedCombatFiles[fixedId] : null,
      walkFile: atlas?.walkFile || null,
      walkTextureKey: fixedId ? `hero-approved-walk-${fixedId}` : null,
      combatGrid: atlas?.combatGrid || [6, 4],
      walkGrid: atlas?.walkGrid || [5, 4],
      walkLoop: atlas?.walkLoop || [1, 2, 3, 4],
      walkRest: atlas?.walkRest ?? 0,
      walkDirections: atlas?.directions || (fixedId ? walkDirectionProfiles[fixedId] : null),
      walkContacts: atlas?.contacts || [1, 3],
      mirroredDirections: atlas?.mirroredDirections || [],
      combatStates: atlas?.states || null,
      combatScale: atlas?.combatScale || 1,
      combatRender: atlas?.render || 'linear',
      walkScale: atlas?.walkScale || 1,
      fxBaked: atlas?.fxBaked || { combat: false, walk: false },
      textureKey: key, variantKey: key, scale: raceInfo.scale,
      filter: [raceInfo.filter, subInfo.filter].filter(value => value && value !== 'none').join(' ') || 'none',
      raceFeature: raceInfo.feature, raceAccent: raceInfo.accent, raceSkin: raceInfo.skin,
      genderFeature: genderInfo.feature, genderAccent: genderInfo.accent, genderHair: genderInfo.hair,
      accent: subInfo.accent, subclassEquipment: subInfo.equipment,
      silhouette: raceInfo.silhouette || [1, 1]
    };
  }

  function assets() {
    return {
      'hero-warrior': classFiles.Guerrero,
      'hero-rogue': classFiles.Pícaro,
      'hero-mage': classFiles.Mago,
      'hero-mage-ash': 'identity-mage-ash-pixel.webp'
    };
  }

  function approvedWalkAssets() {
    return Object.fromEntries(Object.entries(fixedWalkFiles).map(([id, file]) => [`hero-approved-walk-${id}`, file]));
  }

  function approvedWalkGrid(key) {
    const id = String(key || '').replace(/^hero-approved-walk-/, '');
    const grid = approvedAtlas.heroes[id]?.walkGrid;
    return Array.isArray(grid) ? { columns: grid[0], rows: grid[1] } : null;
  }

  function approvedCombatAssets() {
    return Object.fromEntries(Object.entries(fixedCombatFiles).map(([id, file]) => [`hero-approved-combat-${id}`, file]));
  }

  function polygon(ctx, points, fill, stroke = '#241a16', width = 4) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  function drawVariantFrame(ctx, x, y, width, height, spec) {
    const u = Math.min(width, height) / 100;
    const cx = x + width * .5;
    const headY = y + height * .255;
    const bodyY = y + height * .44;
    const skin = spec.raceSkin || '#c68b68';
    const dark = '#241a16';
    const race = spec.raceAccent || spec.accent;
    const sub = spec.accent || '#d9b56c';
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.lineJoin = 'miter';

    /* Race is carried by the silhouette, not just a hue filter. */
    if (spec.raceFeature === 'ears' || spec.raceFeature === 'half-ears') {
      const reach = spec.raceFeature === 'ears' ? 18 : 12;
      polygon(ctx, [[cx - 10 * u, headY], [cx - (32 + reach) * u, headY - 16 * u], [cx - 23 * u, headY + 9 * u]], skin, dark, 3);
      polygon(ctx, [[cx + 10 * u, headY], [cx + (32 + reach) * u, headY - 16 * u], [cx + 23 * u, headY + 9 * u]], skin, dark, 3);
    }
    if (spec.raceFeature === 'beard') {
      polygon(ctx, [[cx - 20 * u, headY + 13 * u], [cx + 20 * u, headY + 13 * u], [cx + 14 * u, headY + 34 * u], [cx, headY + 44 * u], [cx - 14 * u, headY + 34 * u]], '#6d4436', dark, 3);
      ctx.fillStyle = '#b2784e'; ctx.fillRect(cx - 9 * u, headY + 20 * u, 18 * u, 4 * u);
    }
    if (spec.raceFeature === 'tusks' || spec.raceFeature === 'half-tusks') {
      const amount = spec.raceFeature === 'tusks' ? 10 : 6;
      ctx.globalAlpha = spec.raceFeature === 'tusks' ? .3 : .2; ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(cx, headY + 9 * u, 21 * u, 22 * u, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      polygon(ctx, [[cx - 11 * u, headY + 18 * u], [cx - 3 * u, headY + 18 * u], [cx - 7 * u, headY + (18 + amount) * u]], '#f7e3b1', dark, 2);
      polygon(ctx, [[cx + 11 * u, headY + 18 * u], [cx + 3 * u, headY + 18 * u], [cx + 7 * u, headY + (18 + amount) * u]], '#f7e3b1', dark, 2);
    }
    if (spec.raceFeature === 'cap') {
      polygon(ctx, [[cx - 27 * u, headY - 11 * u], [cx + 27 * u, headY - 11 * u], [cx + 2 * u, headY - 37 * u], [cx - 7 * u, headY - 22 * u]], race, dark, 3);
      ctx.strokeStyle = '#f3d68f'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(cx - 20 * u, headY - 11 * u); ctx.lineTo(cx + 20 * u, headY - 11 * u); ctx.stroke();
    }
    if (spec.raceFeature === 'small') {
      ctx.fillStyle = race; ctx.globalAlpha = .9; ctx.fillRect(cx - 20 * u, bodyY + 34 * u, 40 * u, 4 * u); ctx.globalAlpha = 1;
    }

    /* Gender presentation is an actual accessory with a different shape. */
    ctx.lineWidth = 3 * u;
    if (spec.genderFeature === 'ribbon') {
      ctx.strokeStyle = spec.genderAccent; ctx.beginPath(); ctx.moveTo(cx + 20 * u, headY - 16 * u); ctx.lineTo(cx + 30 * u, headY + 19 * u); ctx.lineTo(cx + 22 * u, headY + 34 * u); ctx.stroke();
      ctx.fillStyle = spec.genderHair; ctx.fillRect(cx + 18 * u, headY - 18 * u, 7 * u, 24 * u);
    } else if (spec.genderFeature === 'braid') {
      ctx.strokeStyle = spec.genderAccent; ctx.beginPath(); ctx.moveTo(cx - 20 * u, headY - 15 * u); ctx.lineTo(cx - 30 * u, headY + 10 * u); ctx.lineTo(cx - 22 * u, headY + 29 * u); ctx.stroke();
      ctx.fillStyle = spec.genderHair; ctx.fillRect(cx - 26 * u, headY - 18 * u, 8 * u, 23 * u);
    } else {
      ctx.strokeStyle = spec.genderAccent; ctx.beginPath(); ctx.moveTo(cx - 29 * u, bodyY + 4 * u); ctx.lineTo(cx + 27 * u, bodyY + 30 * u); ctx.stroke();
      ctx.fillStyle = spec.genderAccent; ctx.fillRect(cx + 19 * u, bodyY + 24 * u, 10 * u, 7 * u);
    }

    /* Subclass equipment is a small physical cue, never a floating debug glyph. */
    const gearX = x + width * .78, gearY = y + height * .53;
    ctx.strokeStyle = sub; ctx.fillStyle = sub; ctx.lineWidth = 3 * u;
    if (spec.mark === 'shield') {
      polygon(ctx, [[gearX - 7 * u, gearY - 9 * u], [gearX + 7 * u, gearY - 9 * u], [gearX + 6 * u, gearY + 8 * u], [gearX, gearY + 13 * u], [gearX - 6 * u, gearY + 8 * u]], sub, dark, 2);
      ctx.strokeStyle = '#f9e6a9'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.moveTo(gearX, gearY - 5 * u); ctx.lineTo(gearX, gearY + 6 * u); ctx.stroke();
    } else if (spec.mark === 'rage') {
      ctx.strokeStyle = '#e47f5f'; ctx.lineWidth = 4 * u; ctx.beginPath(); ctx.moveTo(gearX - 5 * u, gearY + 10 * u); ctx.lineTo(gearX + 7 * u, gearY - 11 * u); ctx.stroke(); ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(gearX + 2 * u, gearY - 10 * u); ctx.lineTo(gearX + 11 * u, gearY - 4 * u); ctx.stroke();
    } else if (spec.mark === 'crescent') {
      ctx.strokeStyle = '#8fc8b1'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(gearX - 8 * u, gearY + 10 * u); ctx.lineTo(gearX + 9 * u, gearY - 12 * u); ctx.stroke();
    } else if (spec.mark === 'compass') {
      ctx.strokeStyle = '#c7d98c'; ctx.lineWidth = 2 * u; ctx.beginPath(); ctx.arc(gearX, gearY, 8 * u, 0, Math.PI * 2); ctx.moveTo(gearX - 10 * u, gearY); ctx.lineTo(gearX + 10 * u, gearY); ctx.stroke();
    } else if (spec.mark === 'rune') {
      ctx.strokeStyle = '#b9aaf4'; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(gearX, gearY + 12 * u); ctx.lineTo(gearX, gearY - 7 * u); ctx.stroke(); ctx.fillStyle = '#dcd3ff'; ctx.beginPath(); ctx.arc(gearX, gearY - 10 * u, 7 * u, 0, Math.PI * 2); ctx.fill();
    } else if (spec.mark === 'ember') {
      ctx.shadowColor = '#d6a17c'; ctx.shadowBlur = 8 * u; ctx.fillStyle = '#d6a17c'; ctx.beginPath(); ctx.arc(gearX, gearY - 3 * u, 8 * u, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  function anchorFor(spec) {
    return heroAnchors[spec.file] || heroAnchors['identity-warrior-pixel.webp'];
  }

  /* Details stay attached to the source pose. Subclass cues are equipment,
   * not floating UI geometry: a shield, axe, bow, twin daggers, a rune orb or
   * an ember staff is drawn beside the hand that holds it. This keeps the six
   * protagonists readable at the small exploration scale without coloured
   * rectangles over their bodies. */
  /* Clean, in-world equipment cues. The previous renderer drew race and
   * presentation geometry on top of every frame; at exploration scale those
   * strokes became detached triangles and coloured boxes. Keep the source art
   * intact and add only a few pixel-sized, silhouette-following props. */
  function drawCleanEquipment(ctx, x, y, width, height, spec) {
    if (!ctx || !spec) return;
    const u = Math.min(width, height) / 100;
    const bodyX = x + width * .56, bodyY = y + height * .52;
    const handX = x + width * .72, handY = y + height * .58;
    const accent = spec.accent || '#d9b56c';
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
    ctx.strokeStyle = '#241a16'; ctx.lineWidth = Math.max(2, 2.6 * u);
    if (spec.mark === 'shield') {
      const sx = x + width * .29, sy = y + height * .6;
      ctx.fillStyle = '#b8934b'; ctx.beginPath(); ctx.moveTo(sx - 11*u, sy - 15*u); ctx.lineTo(sx + 11*u, sy - 15*u); ctx.lineTo(sx + 10*u, sy + 10*u); ctx.lineTo(sx, sy + 19*u); ctx.lineTo(sx - 10*u, sy + 10*u); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f3d88d'; ctx.lineWidth = Math.max(1.5, 1.5*u); ctx.beginPath(); ctx.moveTo(sx, sy - 10*u); ctx.lineTo(sx, sy + 11*u); ctx.stroke();
    } else if (spec.mark === 'rage') {
      ctx.strokeStyle = '#d8c3a0'; ctx.lineWidth = Math.max(2, 3.5*u); ctx.beginPath(); ctx.moveTo(handX - 6*u, handY + 16*u); ctx.lineTo(handX + 14*u, handY - 24*u); ctx.stroke();
      ctx.fillStyle = '#d9674f'; ctx.beginPath(); ctx.moveTo(handX + 8*u, handY - 25*u); ctx.lineTo(handX + 26*u, handY - 31*u); ctx.lineTo(handX + 21*u, handY - 12*u); ctx.lineTo(handX + 9*u, handY - 9*u); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (spec.mark === 'crescent') {
      ctx.strokeStyle = '#e9e2ca'; ctx.lineWidth = Math.max(2, 2.5*u); ctx.beginPath(); ctx.moveTo(handX, handY + 10*u); ctx.lineTo(handX + 24*u, handY - 19*u); ctx.moveTo(x + width*.43, handY + 12*u); ctx.lineTo(x + width*.35, handY - 14*u); ctx.stroke();
    } else if (spec.mark === 'compass') {
      ctx.strokeStyle = '#c7d98c'; ctx.lineWidth = Math.max(2, 2.2*u); ctx.beginPath(); ctx.arc(x + width*.3, y + height*.56, 22*u, -1.15, 1.15); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + width*.3, y + height*.35); ctx.lineTo(x + width*.3, y + height*.78); ctx.stroke();
    } else if (spec.mark === 'rune' || spec.mark === 'ember') {
      ctx.strokeStyle = spec.mark === 'rune' ? '#e2d8ff' : '#e7c39d'; ctx.lineWidth = Math.max(2, 2.8*u); ctx.beginPath(); ctx.moveTo(handX, handY + 19*u); ctx.lineTo(handX + 3*u, handY - 35*u); ctx.stroke();
      ctx.fillStyle = spec.mark === 'rune' ? '#dcd3ff' : '#f2c779'; ctx.beginPath(); ctx.arc(handX + 3*u, handY - 40*u, 5*u, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      if (spec.mark === 'ember') { ctx.fillStyle = '#d76f4c'; for (const [dx,dy] of [[-10,-25],[12,-18],[3,-53]]) { ctx.fillRect(handX + dx*u, handY + dy*u, Math.max(2,3*u), Math.max(2,4*u)); } }
    }
    /* A thin cloak seam is the only subclass colour on the body. */
    ctx.strokeStyle = accent; ctx.lineWidth = Math.max(1.5, 1.8*u); ctx.beginPath(); ctx.moveTo(bodyX - 16*u, bodyY - 12*u); ctx.lineTo(bodyX - 7*u, y + height*.82); ctx.stroke();
    ctx.restore();
  }

  function drawAnchoredTraits(ctx, x, y, width, height, spec) {
    const anchor = anchorFor(spec), factor = width / anchor.frame;
    const [headX, headY] = anchor.head.map(value => value * factor);
    const [handX, handY] = anchor.handR.map(value => value * factor);
    const [leftX, leftY] = anchor.handL.map(value => value * factor);
    const skin = spec.raceSkin || '#c68b68';
    const accent = spec.raceAccent || spec.accent || '#d9b56c';
    const gender = spec.genderAccent || '#b9aaf4';
    const cx = x + headX, cy = y + headY;
    const bodyX = x + width * .5, shoulderY = y + height * .38, hipY = y + height * .72;
    const rightHand = [x + handX, y + handY], leftHand = [x + leftX, y + leftY];
    const line = Math.max(2, factor * 3);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* Race silhouettes: ears, beard, tusks and cap are physically attached to
     * the head and remain visible in the creator, map and combat. */
    if (spec.raceFeature === 'ears' || spec.raceFeature === 'half-ears') {
      const reach = spec.raceFeature === 'ears' ? 19 : 12;
      polygon(ctx, [[cx - 7 * factor, cy], [cx - (28 + reach) * factor, cy - 12 * factor], [cx - 19 * factor, cy + 8 * factor]], skin, '#241a16', 2 * factor);
      polygon(ctx, [[cx + 7 * factor, cy], [cx + (28 + reach) * factor, cy - 12 * factor], [cx + 19 * factor, cy + 8 * factor]], skin, '#241a16', 2 * factor);
    } else if (spec.raceFeature === 'beard') {
      polygon(ctx, [[cx - 16 * factor, cy + 9 * factor], [cx + 16 * factor, cy + 9 * factor], [cx, cy + 28 * factor]], '#6d4436', '#241a16', 2 * factor);
    } else if (spec.raceFeature === 'tusks' || spec.raceFeature === 'half-tusks') {
      const length = spec.raceFeature === 'tusks' ? 10 : 6;
      polygon(ctx, [[cx - 9 * factor, cy + 11 * factor], [cx - 3 * factor, cy + 11 * factor], [cx - 6 * factor, cy + (11 + length) * factor]], '#f7e3b1', '#241a16', factor);
      polygon(ctx, [[cx + 9 * factor, cy + 11 * factor], [cx + 3 * factor, cy + 11 * factor], [cx + 6 * factor, cy + (11 + length) * factor]], '#f7e3b1', '#241a16', factor);
    } else if (spec.raceFeature === 'cap') {
      polygon(ctx, [[cx - 20 * factor, cy - 8 * factor], [cx + 20 * factor, cy - 8 * factor], [cx + 2 * factor, cy - 27 * factor], [cx - 6 * factor, cy - 17 * factor]], accent, '#241a16', 2 * factor);
    }

    /* Presentation details are hair, ribbon or sash lines rather than UI
     * markers. */
    ctx.strokeStyle = gender; ctx.lineWidth = line;
    ctx.beginPath();
    if (spec.genderFeature === 'ribbon') { ctx.moveTo(cx + 16 * factor, cy - 12 * factor); ctx.lineTo(cx + 25 * factor, cy + 15 * factor); }
    else if (spec.genderFeature === 'braid') { ctx.moveTo(cx - 16 * factor, cy - 12 * factor); ctx.lineTo(cx - 25 * factor, cy + 15 * factor); }
    else { ctx.moveTo(leftHand[0], leftHand[1] + 22 * factor); ctx.lineTo(rightHand[0], rightHand[1] + 12 * factor); }
    ctx.stroke();

    /* Subclass equipment is deliberately outside the body silhouette so it
     * cannot read as a coloured box. */
    if (spec.mark === 'shield') {
      const shieldX = leftHand[0] - 8 * factor, shieldY = leftHand[1] + 3 * factor;
      polygon(ctx, [[shieldX - 30 * factor, shieldY - 26 * factor], [shieldX + 18 * factor, shieldY - 22 * factor], [shieldX + 23 * factor, shieldY + 18 * factor], [shieldX - 5 * factor, shieldY + 40 * factor], [shieldX - 31 * factor, shieldY + 17 * factor]], '#d9b56c', '#241a16', Math.max(3, factor * 3));
      ctx.strokeStyle = '#f9e6a9'; ctx.lineWidth = Math.max(3, factor * 3); ctx.beginPath(); ctx.moveTo(shieldX - 5 * factor, shieldY - 18 * factor); ctx.lineTo(shieldX - 5 * factor, shieldY + 27 * factor); ctx.stroke();
      ctx.strokeStyle = '#344c41'; ctx.lineWidth = Math.max(2, factor * 2); ctx.beginPath(); ctx.moveTo(shieldX - 25 * factor, shieldY + 3 * factor); ctx.lineTo(shieldX + 15 * factor, shieldY + 3 * factor); ctx.stroke();
      ctx.strokeStyle = '#d9b56c'; ctx.lineWidth = Math.max(3, factor * 3); ctx.beginPath(); ctx.moveTo(bodyX - 34 * factor, shoulderY - 4 * factor); ctx.lineTo(bodyX + 24 * factor, hipY + 4 * factor); ctx.stroke();
    } else if (spec.mark === 'rage') {
      const axeX = rightHand[0] + 12 * factor, axeY = rightHand[1] - 2 * factor;
      ctx.strokeStyle = '#d7c7a0'; ctx.lineWidth = Math.max(3, factor * 5); ctx.beginPath(); ctx.moveTo(axeX - 10 * factor, axeY + 38 * factor); ctx.lineTo(axeX + 18 * factor, axeY - 30 * factor); ctx.stroke();
      polygon(ctx, [[axeX + 3 * factor, axeY - 28 * factor], [axeX + 47 * factor, axeY - 40 * factor], [axeX + 34 * factor, axeY - 2 * factor], [axeX + 6 * factor, axeY + 8 * factor]], '#e47f5f', '#241a16', Math.max(3, factor * 3));
      ctx.strokeStyle = '#f2b27e'; ctx.lineWidth = Math.max(3, factor * 4); ctx.beginPath(); ctx.moveTo(cx - 20 * factor, cy + 5 * factor); ctx.lineTo(cx + 16 * factor, cy + 15 * factor); ctx.stroke();
    } else if (spec.mark === 'crescent') {
      ctx.fillStyle = '#172630'; ctx.beginPath(); ctx.ellipse(cx, cy + 8 * factor, 27 * factor, 11 * factor, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#e7f5dd'; ctx.lineWidth = Math.max(3, factor * 3); ctx.beginPath(); ctx.moveTo(rightHand[0], rightHand[1]); ctx.lineTo(rightHand[0] + 36 * factor, rightHand[1] + 29 * factor); ctx.moveTo(leftHand[0], leftHand[1]); ctx.lineTo(leftHand[0] - 34 * factor, leftHand[1] + 27 * factor); ctx.stroke();
      ctx.strokeStyle = '#8fc8b1'; ctx.lineWidth = Math.max(3, factor * 3); ctx.beginPath(); ctx.arc(cx + 24 * factor, cy - 10 * factor, 16 * factor, -.8, 1.5); ctx.stroke();
    } else if (spec.mark === 'compass') {
      /* Bow and quiver make the explorer distinct from the dagger-wielding
       * shadow even though both share the rogue base sheet. */
      ctx.strokeStyle = '#c7d98c'; ctx.lineWidth = Math.max(3, factor * 4); ctx.beginPath(); ctx.arc(bodyX - 38 * factor, shoulderY + 36 * factor, 76 * factor, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = '#d7e7b1'; ctx.lineWidth = Math.max(2, factor * 3); ctx.beginPath(); ctx.moveTo(bodyX - 38 * factor, shoulderY - 23 * factor); ctx.lineTo(bodyX - 38 * factor, hipY + 20 * factor); ctx.moveTo(bodyX - 28 * factor, shoulderY - 6 * factor); ctx.lineTo(bodyX + 20 * factor, hipY + 15 * factor); ctx.stroke();
      for (let i = 0; i < 3; i++) { const qx = bodyX + (14 + i * 7) * factor, qy = hipY + (4 - i * 3) * factor; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(qx + 17 * factor, qy - 29 * factor); ctx.stroke(); }
    } else if (spec.mark === 'rune') {
      ctx.strokeStyle = '#e2d8ff'; ctx.lineWidth = Math.max(2, factor * 3); ctx.beginPath(); ctx.moveTo(rightHand[0], rightHand[1] + 25 * factor); ctx.lineTo(rightHand[0], rightHand[1] - 67 * factor); ctx.stroke();
      ctx.fillStyle = '#dcd3ff'; ctx.beginPath(); ctx.arc(rightHand[0], rightHand[1] - 73 * factor, 11 * factor, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b9aaf4'; ctx.lineWidth = Math.max(2, factor * 2); ctx.beginPath(); ctx.arc(rightHand[0], rightHand[1] - 73 * factor, 17 * factor, 0, Math.PI * 2); ctx.stroke();
    } else if (spec.mark === 'ember') {
      ctx.strokeStyle = '#e7c39d'; ctx.lineWidth = Math.max(2, factor * 4); ctx.beginPath(); ctx.moveTo(rightHand[0], rightHand[1] + 22 * factor); ctx.lineTo(rightHand[0] + 6 * factor, rightHand[1] - 49 * factor); ctx.stroke();
      ctx.fillStyle = '#f5e2a7'; ctx.beginPath(); ctx.arc(rightHand[0] + 7 * factor, rightHand[1] - 55 * factor, 9 * factor, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d6a17c'; ctx.lineWidth = Math.max(2, factor * 2); for (let i = 0; i < 3; i++) { const ex = rightHand[0] + (i - 1) * 17 * factor, ey = rightHand[1] - (38 + (i % 2) * 12) * factor; ctx.beginPath(); ctx.arc(ex, ey, (4 + i) * factor, 0, Math.PI * 2); ctx.stroke(); }
    }
    ctx.restore();
  }

  function render(character = {}, options = {}) {
    const spec = character.variantKey ? character : profile(character);
    const source = options.source;
    const columns = options.columns || 2, rows = options.rows || 2;
    const frame = Math.max(0, Math.floor(options.frame || 0));
    const size = Math.max(32, Math.floor(options.size || 256));
    const canvas = (typeof document !== 'undefined') ? document.createElement('canvas') : null;
    if (!canvas) return { variantKey: spec.variantKey, spec };
    canvas.width = size; canvas.height = size; canvas.dataset.variantKey = spec.variantKey;
    const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    if (source?.naturalWidth || source?.width) {
      const sw = (source.naturalWidth || source.width) / columns;
      const sh = (source.naturalHeight || source.height) / rows;
      const sx = (frame % columns) * sw, sy = Math.floor(frame / columns) * sh;
      ctx.save(); ctx.filter = spec.filter || 'none';
      const silhouette = spec.silhouette || [1, 1];
      const drawW = size * silhouette[0], drawH = size * silhouette[1];
      ctx.drawImage(source, sx, sy, sw, sh, (size - drawW) / 2, size - drawH, drawW, drawH); ctx.restore();
      drawCleanEquipment(ctx, (size - drawW) / 2, size - drawH, drawW, drawH, spec);
    } else {
      drawCleanEquipment(ctx, 0, 0, size, size, spec);
    }
    return canvas;
  }

  function paintVariantCanvas(ctx, source, spec, columns = 2, rows = 2) {
    if (!ctx || !source) return;
    const width = source.width, height = source.height;
    ctx.clearRect(0, 0, width, height); ctx.imageSmoothingEnabled = false;
    ctx.save(); try { ctx.filter = spec.filter || 'none'; } catch { /* old WebViews ignore canvas filters */ }
    ctx.drawImage(source, 0, 0, width, height); ctx.restore();
    const frameWidth = width / columns, frameHeight = height / rows;
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) drawCleanEquipment(ctx, column * frameWidth, row * frameHeight, frameWidth, frameHeight, spec);
  }

  /*
   * The exploration atlas is deliberately generated from the existing
   * 4-direction Vigilia sheet.  It gives every protagonist the same readable
   * front/side/back cadence while keeping class equipment, race silhouettes
   * and presentation details attached to the pixel art. Five columns are a
   * safe walk cycle (0,1,2,3,2); rows are down, left, right and up.
   */
  function drawWalkIdentity(ctx, x, y, width, height, spec, row) {
    if (!ctx || !spec) return;
    /* The atlas frames are roughly 300px wide, while the measurements below
       are authored in character pixels.  The old /100 scale made ears,
       caps and gender marks three times too large at world scale; they read
       as detached triangles.  Keep them attached and proportional. */
    const u = Math.min(width, height) / 300;
    const cx = x + width * .5;
    const headY = y + height * .225;
    const skin = spec.raceSkin || '#c68b68';
    const dark = '#241a16';
    const accent = spec.raceAccent || spec.accent || '#d9b56c';
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.lineJoin = 'miter';
    ctx.lineWidth = Math.max(1, 2.1 * u);
    /* Pixel-sized race cues: ears, beard, tusks and cap are anchored to the
       head.  Back-facing rows get only the silhouette cue, never a floating
       emblem. */
    if (spec.raceFeature === 'ears' || spec.raceFeature === 'half-ears') {
      const reach = spec.raceFeature === 'ears' ? 17 : 11;
      polygon(ctx, [[cx - 8 * u, headY], [cx - (26 + reach) * u, headY - 11 * u], [cx - 18 * u, headY + 8 * u]], skin, dark, Math.max(1, 2 * u));
      polygon(ctx, [[cx + 8 * u, headY], [cx + (26 + reach) * u, headY - 11 * u], [cx + 18 * u, headY + 8 * u]], skin, dark, Math.max(1, 2 * u));
    } else if (spec.raceFeature === 'beard' && row !== 3) {
      polygon(ctx, [[cx - 14 * u, headY + 8 * u], [cx + 14 * u, headY + 8 * u], [cx, headY + 28 * u]], '#6d4436', dark, Math.max(1, 2 * u));
    } else if ((spec.raceFeature === 'tusks' || spec.raceFeature === 'half-tusks') && row !== 3) {
      const length = spec.raceFeature === 'tusks' ? 8 : 5;
      polygon(ctx, [[cx - 8 * u, headY + 9 * u], [cx - 3 * u, headY + 9 * u], [cx - 5 * u, headY + (9 + length) * u]], '#f7e3b1', dark, Math.max(1, u));
      polygon(ctx, [[cx + 8 * u, headY + 9 * u], [cx + 3 * u, headY + 9 * u], [cx + 5 * u, headY + (9 + length) * u]], '#f7e3b1', dark, Math.max(1, u));
    } else if (spec.raceFeature === 'cap') {
      polygon(ctx, [[cx - 18 * u, headY - 7 * u], [cx + 18 * u, headY - 7 * u], [cx + 2 * u, headY - 23 * u], [cx - 5 * u, headY - 14 * u]], accent, dark, Math.max(1, 2 * u));
    }
    /* Gender presentation is a tiny attached hair/ribbon/sash cue, not a
       debug marker.  It remains visible on the side rows without changing
       the hitbox or gameplay stats. */
    ctx.strokeStyle = spec.genderAccent || '#b9aaf4';
    ctx.lineWidth = Math.max(1, 2 * u);
    ctx.beginPath();
    if (spec.genderFeature === 'ribbon') {
      ctx.moveTo(cx + 13 * u, headY - 10 * u); ctx.lineTo(cx + 22 * u, headY + 13 * u);
    } else if (spec.genderFeature === 'braid') {
      ctx.moveTo(cx - 13 * u, headY - 10 * u); ctx.lineTo(cx - 22 * u, headY + 13 * u);
    } else {
      ctx.moveTo(cx - 22 * u, y + height * .38); ctx.lineTo(cx + 22 * u, y + height * .47);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* Exploration is viewed at about 100px tall.  These are deliberately
     physical, high-contrast costume shapes (not UI markers) so the six fixed
     protagonists remain readable even when the source walk sheet is shared.
     They are drawn on the body/hand anchors and never float above it. */
  function drawWalkEquipment(ctx, x, y, width, height, spec, row) {
    if (!ctx || !spec) return;
    const u = Math.min(width, height) / 220;
    const cx = x + width * .52;
    const headY = y + height * .23;
    const shoulderY = y + height * .39;
    const handY = y + height * .56;
    const hipY = y + height * .69;
    const footY = y + height * .89;
    const dark = '#211b1c';
    const accent = spec.accent || '#d9b56c';
    const side = row === 1 || row === 2;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const outline = Math.max(1, 2 * u);

    if (spec.mark === 'shield') {
      /* Guardia: shoulder guard + broad shield. */
      ctx.fillStyle = '#263f5b';
      polygon(ctx, [[cx - 27*u, shoulderY - 8*u], [cx + 21*u, shoulderY - 4*u], [cx + 31*u, hipY + 16*u], [cx - 34*u, hipY + 18*u]], '#263f5b', dark, outline);
      const sx = x + width * (side ? .28 : .30), sy = handY + 4*u;
      polygon(ctx, [[sx - 16*u, sy - 18*u], [sx + 14*u, sy - 18*u], [sx + 16*u, sy + 12*u], [sx, sy + 25*u], [sx - 16*u, sy + 12*u]], '#bd954c', dark, outline);
      ctx.strokeStyle = '#f5d78a'; ctx.lineWidth = Math.max(1, 1.4*u); ctx.beginPath(); ctx.moveTo(sx, sy - 13*u); ctx.lineTo(sx, sy + 17*u); ctx.stroke();
    } else if (spec.mark === 'rage') {
      /* Berserker: torn red mantle and a large, readable axe at the hand. */
      ctx.fillStyle = '#7e3f35';
      polygon(ctx, [[cx - 27*u, shoulderY - 9*u], [cx + 24*u, shoulderY - 6*u], [cx + 35*u, hipY + 17*u], [cx + 11*u, hipY + 10*u], [cx - 2*u, hipY + 24*u], [cx - 32*u, hipY + 14*u]], '#7e3f35', dark, outline);
      const ax = x + width * .76, ay = handY - 2*u;
      ctx.strokeStyle = '#d9c7a3'; ctx.lineWidth = Math.max(2, 4*u); ctx.beginPath(); ctx.moveTo(ax - 8*u, ay + 30*u); ctx.lineTo(ax + 13*u, ay - 24*u); ctx.stroke();
      polygon(ctx, [[ax + 4*u, ay - 24*u], [ax + 32*u, ay - 33*u], [ax + 27*u, ay - 5*u], [ax + 8*u, ay + 3*u]], '#d96550', dark, outline);
    } else if (spec.mark === 'crescent') {
      /* Sombra: hood/cowl and twin short blades, clearly unlike Explorador. */
      ctx.fillStyle = '#1d2b36';
      ctx.beginPath(); ctx.moveTo(cx - 31*u, headY + 8*u); ctx.quadraticCurveTo(cx, headY - 28*u, cx + 31*u, headY + 8*u); ctx.lineTo(cx + 24*u, shoulderY + 15*u); ctx.lineTo(cx - 25*u, shoulderY + 15*u); ctx.closePath(); ctx.fill(); ctx.strokeStyle = dark; ctx.lineWidth = outline; ctx.stroke();
      ctx.strokeStyle = '#e6f1dc'; ctx.lineWidth = Math.max(1.5, 2.4*u);
      ctx.beginPath(); ctx.moveTo(cx - 23*u, handY + 14*u); ctx.lineTo(cx - 42*u, handY - 19*u); ctx.moveTo(cx + 20*u, handY + 12*u); ctx.lineTo(cx + 40*u, handY - 22*u); ctx.stroke();
    } else if (spec.mark === 'compass') {
      /* Explorador: bow arc and quiver on the back. */
      ctx.strokeStyle = '#b8cc83'; ctx.lineWidth = Math.max(1.5, 2.5*u); ctx.beginPath(); ctx.arc(cx - 30*u, shoulderY + 23*u, 44*u, -1.18, 1.18); ctx.stroke();
      ctx.strokeStyle = '#e6e1bc'; ctx.lineWidth = Math.max(1, 1.5*u); ctx.beginPath(); ctx.moveTo(cx - 30*u, shoulderY - 20*u); ctx.lineTo(cx - 30*u, hipY + 21*u); ctx.moveTo(cx - 30*u, shoulderY - 19*u); ctx.lineTo(cx + 7*u, hipY + 17*u); ctx.stroke();
      ctx.fillStyle = '#6a4838'; polygon(ctx, [[cx + 18*u, shoulderY + 1*u], [cx + 29*u, shoulderY + 3*u], [cx + 26*u, hipY + 23*u], [cx + 15*u, hipY + 20*u]], '#6a4838', dark, outline);
      ctx.strokeStyle = '#e8d8a3'; ctx.lineWidth = Math.max(1, 1.3*u); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(cx + (18 + i*4)*u, shoulderY + 2*u); ctx.lineTo(cx + (24 + i*4)*u, shoulderY - 15*u); ctx.stroke(); }
    } else if (spec.mark === 'rune') {
      /* Arcanista: violet robe hem and a staff with a single attached orb. */
      polygon(ctx, [[cx - 28*u, hipY - 6*u], [cx + 28*u, hipY - 6*u], [cx + 39*u, footY + 2*u], [cx - 39*u, footY + 2*u]], '#514a83', dark, outline);
      const sx = x + width * .74, sy = handY;
      ctx.strokeStyle = '#d8c9e8'; ctx.lineWidth = Math.max(2, 3*u); ctx.beginPath(); ctx.moveTo(sx, sy + 31*u); ctx.lineTo(sx + 3*u, sy - 38*u); ctx.stroke();
      ctx.fillStyle = '#c6b3ff'; ctx.beginPath(); ctx.arc(sx + 3*u, sy - 43*u, 8*u, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#f1e8ff'; ctx.lineWidth = Math.max(1, 1.5*u); ctx.stroke();
    } else if (spec.mark === 'ember') {
      /* Tejedor: charcoal mantle and ember staff. */
      polygon(ctx, [[cx - 31*u, shoulderY - 9*u], [cx + 28*u, shoulderY - 6*u], [cx + 34*u, hipY + 19*u], [cx - 38*u, hipY + 19*u]], '#4b3d3a', dark, outline);
      const sx = x + width * .74, sy = handY;
      ctx.strokeStyle = '#e3c39d'; ctx.lineWidth = Math.max(2, 3*u); ctx.beginPath(); ctx.moveTo(sx, sy + 30*u); ctx.lineTo(sx + 4*u, sy - 37*u); ctx.stroke();
      ctx.fillStyle = '#e6a26f'; ctx.beginPath(); ctx.arc(sx + 5*u, sy - 43*u, 8*u, 0, Math.PI*2); ctx.fill(); ctx.strokeStyle = '#f8e0ae'; ctx.lineWidth = Math.max(1, 1.5*u); ctx.stroke();
      ctx.fillStyle = '#d76f4c'; for (const [dx,dy] of [[-9,-26],[10,-19],[2,-55]]) ctx.fillRect(sx + dx*u, sy + dy*u, Math.max(1, 3*u), Math.max(1, 4*u));
    }
    /* A small class-colour seam ties the prop to the torso, rather than
       leaving an isolated coloured mark over the actor. */
    ctx.strokeStyle = accent; ctx.lineWidth = Math.max(1, 1.2*u); ctx.beginPath(); ctx.moveTo(cx - 12*u, shoulderY + 4*u); ctx.lineTo(cx - 8*u, hipY + 10*u); ctx.stroke();
    ctx.restore();
  }

  function paintWalkCanvas(source, spec, options = {}) {
    if (!source || typeof document === 'undefined') return null;
    const sourceWidth = source.naturalWidth || source.width;
    const sourceHeight = source.naturalHeight || source.height;
    const sourceColumns = options.sourceColumns || 4;
    const sourceRows = options.sourceRows || 4;
    const columns = options.columns || 5;
    const rows = options.rows || 4;
    const frameWidth = sourceWidth / sourceColumns;
    const frameHeight = sourceHeight / sourceRows;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(frameWidth * columns);
    canvas.height = Math.round(frameHeight * rows);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const cycle = [0, 1, 2, 3, 2, 1];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const sx = cycle[column] * frameWidth;
        const sy = (row % sourceRows) * frameHeight;
        const dx = column * frameWidth;
        const dy = row * frameHeight;
        ctx.save();
        try { ctx.filter = spec.filter || 'none'; } catch { /* old WebViews */ }
        ctx.drawImage(source, sx, sy, frameWidth, frameHeight, dx, dy, frameWidth, frameHeight);
        ctx.restore();
        drawWalkIdentity(ctx, dx, dy, frameWidth, frameHeight, spec, row);
        drawWalkEquipment(ctx, dx, dy, frameWidth, frameHeight, spec, row);
      }
    }
    canvas.dataset.columns = String(columns);
    canvas.dataset.rows = String(rows);
    canvas.dataset.variantKey = spec.variantKey || '';
    return canvas;
  }

  const api = { classFiles, raceData, genderData, subclassData, profile, assets, approvedAtlas, atlasReady, approvedWalkAssets, approvedWalkGrid, approvedCombatAssets, variantKey, render, paintVariantCanvas, paintWalkCanvas, heroAnchors, slug };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CenizasHeroVisuals = api;
})(typeof window !== 'undefined' ? window : globalThis);
