// Coordenadas del escenario. Las matas ocluyen los pies hasta cruzar su raíz.
(function (root) {
  const sites = {
    plaza: {
      clumps: [
        [633, 702],
        [690, 722],
        [776, 704],
        [836, 683],
        [483, 788],
      ],
      water: [
        [722, 622, 52],
        [754, 632, 48],
      ],
    },
    bosque: {
      clumps: [
        [557, 598],
        [721, 665],
        [835, 648],
        [1102, 738],
        [1222, 787],
        [1436, 702],
      ],
      water: [
        [840, 750, 90],
        [922, 853, 78],
        [1005, 535, 60],
      ],
    },
    taller: {
      lights: [
        [1110, 370, 104],
        [255, 364, 49],
      ],
      water: [[1394, 654, 56]],
    },
    criptas: {
      lights: [
        [395, 543, 46],
        [787, 686, 56],
        [1122, 464, 48],
        [935, 374, 44],
      ],
      water: [
        [1004, 335, 91],
        [710, 902, 104],
        [1180, 829, 122],
        [310, 445, 74],
      ],
    },
    embarcadero: {
      water: [
        [373, 756, 116],
        [473, 835, 123],
        [305, 456, 82],
      ],
      clumps: [
        [667, 798],
        [803, 675],
        [1256, 463],
      ],
    },
    molino: {
      water: [
        [283, 480, 91],
        [402, 370, 74],
      ],
      clumps: [
        [411, 690],
        [953, 622],
        [917, 380],
      ],
    },
    explanada: {
      clumps: [
        [294, 462],
        [323, 471],
        [1240, 459],
        [1262, 452],
        [390, 781],
        [1134, 763],
      ],
      lights: [[771, 269, 68]],
      water: [],
    },
  };
  function create(sc) {
    let last = '',
      frame = -1,
      plants = [];
    const water = sc.add.graphics().setDepth(2),
      shadow = sc.add.graphics().setDepth(3);
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    function clear() {
      plants.forEach((g) => g.destroy());
      plants = [];
      water.clear();
      shadow.clear();
    }
    function update(place, time) {
      const site = sites[place];
      if (last !== place) {
        clear();
        last = place;
        frame = -1;
        plants = (site?.clumps || []).map(([x, y]) =>
          sc.add.graphics().setPosition(x, y).setDepth(y),
        );
      }

      shadow.clear();
      if (!document.body.classList.contains('fighting')) {
        for (const sprite of [sc.hero, sc.ally, sc.painted && sc.j04Preview, ...(sc.npcs || [])]) {
          if (!sprite?.visible || !sprite.active) continue;
          const height = sprite.airHeight || 0;
          const y = sprite.y + height;
          shadow
            .fillStyle(0x201825, 0.28 - height * 0.005)
            .fillEllipse(sprite.x + 2, y, sprite===sc.j04Preview ? 114 : 42 - height * 0.35, 11);
          shadow
            .fillStyle(0x291d18, 0.12)
            .fillEllipse(sprite.x + (place === 'taller' ? -9 : 9), y + 1, 53, 14);
        }
      }
      if (!site) return;
      const tick = still.matches ? 0 : Math.floor(time / 100);
      if (tick === frame) return;
      frame = tick;
      water.clear();
      for (const [x, y, r] of site.lights || []) {
        const f = 1 + 0.06 * Math.sin(tick * 0.81 + x);
        for (let j = 1; j < 7; j++)
          water.fillStyle(0xffb447, 0.035).fillCircle(x, y, (r * j * f) / 6);
      }
      site.water.forEach(([x, y, width], j) => {
        for (let i = 0; i < 11; i++) {
          const phase = tick * 0.25 + i * 1.7 + j;
          water
            .fillStyle(0xf4ffe9, 0.16 + 0.14 * Math.sin(phase))
            .fillRect(
              x - width / 2 + ((i * 37) % width) + 4 * Math.sin(phase),
              y + i * 1.4,
              4 + ((i * 3) % 11),
              i % 3 ? 1.5 : 2.4,
            );
        }
      });
      plants.forEach((g, index) => {
        g.clear();
        g.fillStyle(0x252914, 0.3).fillEllipse(0, 1, 43, 7);
        for (let i = 0; i < 21; i++) {
          const x = ((i * 17 + index * 9) % 39) - 19,
            h = (8 + ((i * 13 + index * 5) % 19)) * (1 - Math.abs(x) / 29),
            base = 2 - (i % 5);
          const wind = 3 * Math.sin(tick * 0.22 + index + i * 0.28);
          const tip = x * 1.26 + wind + (i % 2 ? 3 : -3);
          g.fillStyle([0x3a5129, 0x627432, 0x91a34c, 0x5a7239][i % 4]).fillTriangle(
            x - 3,
            base,
            x + 3,
            base,
            tip,
            -h,
          );
          if (i % 6 === 1)
            g.fillStyle(place === 'bosque' ? 0xd9c9e8 : 0xffd888).fillCircle(tip, -h, 2);
        }
      });
    }
    sc.events.once('shutdown', () => {
      clear();
      water.destroy();
      shadow.destroy();
    });
    let nextRipple = 0;
    function listen(place, feet) {
      const now = performance.now();
      if (now < nextRipple) return;
      if (sites[place]?.water.some(([x, y]) => Math.hypot(x - feet.x, y - feet.y) < 164)) {
        nextRipple = now + 5800;
        window.CenizasSfx?.play('water');
      }
    }
    return { update, listen };
  }
  root.CenizasRiverLayers = { create };
})(window);
