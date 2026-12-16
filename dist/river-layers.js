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
    explanada: {
      clumps: [
        [484, 468],
        [585, 456],
        [865, 459],
        [1154, 451],
        [390, 781],
        [1134, 763],
      ],
      water: [
        [554, 422, 54],
        [947, 421, 67],
      ],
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
      if (!site) return;
      shadow.clear();
      if (!document.body.classList.contains('fighting')) {
        for (const sprite of [sc.hero, sc.ally, ...(sc.npcs || [])]) {
          if (!sprite?.visible || !sprite.active) continue;
          shadow.fillStyle(0x211d1a, 0.27).fillEllipse(sprite.x + 3, sprite.y, 44, 12);
          shadow.fillStyle(0x211d1a, 0.12).fillEllipse(sprite.x + 10, sprite.y + 1, 54, 16);
        }
      }
      const tick = still.matches ? 0 : Math.floor(time / 100);
      if (tick === frame) return;
      frame = tick;
      water.clear();
      site.water.forEach(([x, y, width], j) => {
        for (let i = 0; i < 11; i++) {
          const phase = tick * 0.25 + i * 1.7 + j;
          water
            .fillStyle(0xf4ffe9, 0.16 + 0.14 * Math.sin(phase))
            .fillRect(
              x - width / 2 + ((i * 37) % width) + 4 * Math.sin(phase),
              y + i * 1.4,
              4 + ((i * 3) % 11),
              1.5,
            );
        }
      });
      plants.forEach((g, index) => {
        g.clear();
        g.fillStyle(0x252914, 0.45).fillEllipse(0, 1, 47, 9);
        for (let i = 0; i < 21; i++) {
          const x = ((i * 17) % 39) - 19,
            h = 9 + ((i * 13 + index * 5) % 21);
          const wind = 3 * Math.sin(tick * 0.22 + index + i * 0.28);
          const tip = x + wind + (i % 2 ? 5 : -5);
          g.fillStyle([0x3a5129, 0x627432, 0x91a34c, 0x5a7239][i % 4]).fillTriangle(
            x - 4,
            1,
            x + 4,
            1,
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
    return { update };
  }
  root.CenizasRiverLayers = { create };
})(window);
