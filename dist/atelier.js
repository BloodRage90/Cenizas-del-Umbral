// Pivotes en la línea del suelo. El movimiento real procede de Locomotion.
(() => {
  const roster = window.CenizasWebDev?.isRoster?.() === true;
  const heights = { cael: 112, elara: 106, nilo: 98, maela: 104 };
  const residents = [
    'depot',
    'ordan',
    'guard',
    'ranger',
    'boatman',
    'pilgrim',
    'apprentice',
    'witness',
    'driver',
    'neighbor',
  ];
  if (roster)
    Object.assign(heights, {
      eiren: 110,
      soren: 118,
      kaira: 114,
      vesper: 91,
      nimra: 87,
      maela: 102,
      nilo: 96,
      depot: 108,
      ordan: 94,
      guard: 117,
      ranger: 111,
      boatman: 110,
      pilgrim: 107,
      apprentice: 103,
      witness: 101,
      driver: 105,
      neighbor: 104,
    });
  function body(id, y) {
    return heights[id] * Math.max(0.9, Math.min(1.08, 1 + (y - 700) * 0.00043));
  }
  function cell(id, dir, step, diagonal = false) {
    if (id === 'maela' || id === 'nilo') {
      const first = id === 'maela' ? 0 : 10;
      if (dir === 0 || dir === 3) return first + (dir === 0 ? 0 : 2) + (step % 2);
      return first + 4 + step;
    }
    if (roster && residents.includes(id)) return step;
    if (roster) return (dir === 1 ? 12 : dir === 3 ? 8 : dir === 2 ? 4 : 0) + step;
    return (diagonal ? 12 : dir === 3 ? 8 : dir === 0 ? 0 : 4) + step;
  }
  function walk(s, dx, dy, dir, distance) {
    const id = s.atelierId,
      size = body(id, s.y);
    const moving = distance > 0.005;
    const phase = Math.floor(s.walkDistance / s.walkStride);
    const run = id === 'nilo' && (dir === 1 || dir === 2);
    const cycle = roster && id !== 'maela' ? [1, 2, 3, 2] : [1, 2, 3, 0];
    const step = moving ? (run ? 1 + (phase % 5) : cycle[phase % 4]) : 0;
    const diag = dy > 0 && Math.abs(dx) > 0.42 * distance && dy > 0.42 * distance;
    const profile = roster && !residents.includes(id) && !['maela', 'nilo'].includes(id);
    // Preserve the leading side across shallow diagonals and through the stop.
    if (profile && moving) {
      dir = Math.abs(dx) > 0.55 * distance ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0;
      s.walkDirection = dir;
    }
    const frame = cell(id, dir, step, diag);
    s.setDisplaySize(size, size).setFlipX(profile ? false : diag ? dx < 0 : dir === 1);
    if (s.walkFrame === frame) return false;
    s.walkContact = moving && (step === 1 || step === 3);
    s.setFrame(frame);
    s.walkFrame = frame;
    return true;
  }
  const actions = [
    [3, 0, 0, 0, 1, 1, 2, 3],
    [3, 6, 6, 6, 7, 7, 7, 3],
    [3, 3, 4, 4, 4, 4, 4, 3],
    [3, 3, 8, 5, 5, 8, 9, 3],
    [9, 9, 10, 10, 10, 11, 11, 11],
    [3, 6, 0, 0, 1, 1, 2, 3],
  ];
  // Keys in the illustrated combat strips. The timeline still determines f.
  const beats = [
    [0, 1, 1, 1, 2, 2, 3, 0],
    [0, 1, 1, 5, 5, 5, 3, 0],
    [0, 4, 4, 4, 4, 4, 4, 0],
    [0, 0, 6, 6, 6, 6, 3, 0],
    [6, 6, 6, 6, 7, 7, 7, 7],
    [0, 5, 1, 1, 2, 2, 3, 0],
  ];
  function creature(s, action = -1, f = 0, time = 0, exposed = false) {
    const key = s.texture.key.slice('pixel-enemy-'.length);
    const boss = key === 'custodian',
      special = boss || key === 'whisper';
    const h = boss
      ? 174
      : ['clockwork-raven', 'candle-imp', 'thorn-goblin'].includes(key)
        ? 100
        : 124;
    const rest = special && exposed ? 10 : special && time % 2100 > 1470 ? 8 : 0;
    let index = beats[action]?.[f] ?? rest;
    if (special && action === 1 && f === 2) index = 9;
    if (special && action === 4 && f === 3) index = 11;
    s.setOrigin(0.5, 142 / 152)
      .setDisplaySize((h * 176) / 152, h)
      .setFrame(index);
  }
  function pose(sprite, id, y, action, f) {
    const h = (body(id, y) * 144) / 128;
    sprite.setOrigin(0.5, 134 / 144).setDisplaySize((h * 4) / 3, h);
    if (roster) return beats[action]?.[f] ?? 0;
    return actions[action]?.[f] ?? 3;
  }
  function root(s, right, time, action = -1, f = 0, isolated = 0, react = false) {
    const idle = [0, 1, 2, 1][Math.floor(time / 310) % 4];
    const frames = [
      [0, 3, 3, 3, 4, 4, 5, 0],
      [0, 3, 3, 7, 7, 7, 5, 0],
      [6, 6, 6, 6, 6, 6, 6, 0],
      [0, 0, 8, 8, 8, 5, 6, 0],
      [8, 8, 6, 6, 5, 11, 11, 11],
    ];
    const index =
      isolated >= 2
        ? 11
        : react
          ? 8
          : isolated === 1 && action < 0
            ? 9
            : (frames[action]?.[f] ?? idle);
    s.setFlipX(!right)
      .setOrigin(0.5, 168 / 180)
      .setDisplaySize(roster ? 216 : 160, roster ? 162 : 120)
      .setFrame(isolated === 1 && index < 9 ? index + 12 : index);
  }
  // Masks trace the painted posts in the existing maps at native resolution.
  const lamps = {
    plaza: [
      [
        405,
        519,
        725,
        [
          [41, 5],
          [59, 23],
          [54, 50],
          [47, 55],
          [47, 71],
          [81, 72],
          [78, 83],
          [68, 83],
          [66, 154],
          [48, 177],
          [47, 198],
          [56, 201],
          [27, 205],
          [37, 192],
          [37, 173],
          [26, 161],
          [25, 84],
          [15, 78],
          [16, 68],
          [38, 69],
          [38, 54],
          [23, 48],
          [23, 27],
        ],
      ],
      [
        405,
        519,
        796,
        [
          [644, 73],
          [662, 100],
          [656, 123],
          [647, 130],
          [648, 141],
          [677, 145],
          [669, 159],
          [669, 272],
          [654, 274],
          [661, 166],
          [652, 162],
          [652, 242],
          [636, 262],
          [616, 239],
          [615, 151],
          [598, 146],
          [601, 137],
          [637, 141],
          [635, 128],
          [624, 119],
          [630, 96],
        ],
      ],
    ],
    bosque: [
      [
        645,
        418,
        680,
        [
          [132, 108],
          [144, 128],
          [140, 146],
          [157, 150],
          [155, 161],
          [148, 162],
          [148, 214],
          [125, 226],
          [117, 216],
          [111, 214],
          [115, 157],
          [105, 146],
          [125, 145],
          [121, 129],
        ],
      ],
      [
        645,
        418,
        604,
        [
          [228, 71],
          [239, 91],
          [235, 111],
          [250, 114],
          [247, 123],
          [241, 124],
          [241, 165],
          [218, 181],
          [209, 149],
          [209, 121],
          [200, 116],
          [219, 111],
          [216, 94],
        ],
      ],
      [
        645,
        418,
        739,
        [
          [434, 148],
          [450, 169],
          [444, 193],
          [463, 201],
          [455, 218],
          [455, 267],
          [430, 285],
          [408, 271],
          [411, 209],
          [404, 202],
          [424, 194],
          [420, 170],
        ],
      ],
      [
        645,
        418,
        646,
        [
          [488, 104],
          [501, 124],
          [496, 151],
          [509, 157],
          [500, 161],
          [499, 222],
          [478, 222],
          [478, 165],
          [466, 158],
          [479, 151],
          [476, 126],
        ],
      ],
    ],
  };
  function foreground(scene, place) {
    for (const s of scene.posts || []) s.destroy();
    scene.posts = (lamps[place] || []).map(([ox, oy, depth, path], i) => {
      const key = 'post-' + place + i;
      const xs = path.map((p) => p[0]),
        ys = path.map((p) => p[1]);
      const x = Math.min(...xs),
        y = Math.min(...ys);
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, Math.max(...xs) - x, Math.max(...ys) - y);
        const ctx = tex.context;
        ctx.save();
        ctx.beginPath();
        for (const [a, b] of path) ctx.lineTo(a - x, b - y);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(scene.textures.get(place).getSourceImage(), -x - ox, -y - oy, 1536, 1024);
        ctx.restore();
        tex.refresh();
      }
      return scene.add
        .image(x + ox, y + oy, key)
        .setOrigin(0)
        .setDepth(depth);
    });
  }
  window.CenizasAtelier = { walk, pose, root, cell, foreground, residents, creature };
})();
