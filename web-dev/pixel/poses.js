/* global document,matchMedia */
(() => {
  const find = (id) => document.getElementById(id);
  const actors = [
    'Cael',
    'Eiren',
    'Soren',
    'Kaira',
    'Vesper',
    'Nimra',
    'Elara',
    'Maela',
    'Ordan',
    'Nilo',
  ];
  const original = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista'];
  const sprites = actors.map((name, i) => {
    const card = document.createElement('article');
    card.innerHTML =
      '<strong>' +
      name +
      '</strong><div>' +
      (i < 6 ? '<figure><span></span>Vigente</figure>' : '') +
      '<figure><span></span>18.A</figure></div>';
    find('gallery18').append(card);
    return [...card.querySelectorAll('span')].reverse();
  });
  const enemies = Object.entries({
    custodian: 'Custodio · J01',
    j04: 'Nudo de Susurros · J04',
    echo: 'Eco incipiente',
    whisper: 'Eco del murmullo',
    sentinel: 'Centinela del claro',
    'river-wisp': 'Náyade de la compuerta',
    'candle-imp': 'Diablillo de la rueda',
    'thorn-goblin': 'Trasgo de espinas',
    'mirror-shade': 'Sombra de espejo',
    'bell-moth': 'Polilla campana',
    'ember-wolf': 'Lobo de brasa',
    'marsh-hag': 'Bruja del pantano',
    'willow-spirit': 'Espíritu del sauce',
    'redcap-miner': 'Minero capirrojo',
    'drowned-knight': 'Caballero ahogado',
    'fungal-brute': 'Bruto de hongos',
    'clockwork-raven': 'Cuervo de engranajes',
    'glass-serpent': 'Serpiente de vidrio',
  }).map(([id, name]) => {
    const before =
      {
        custodian: 'custodian.webp',
        j04: 'combat-echo.webp',
        echo: 'combat-echo.webp',
        whisper: 'combat-echo.webp',
        sentinel: 'custodian.webp',
      }[id] || 'enemies/' + id + '.png';
    const card = document.createElement('article');
    card.innerHTML =
      '<strong>' +
      name +
      '</strong><div><figure><span></span>Referencia</figure><figure><span></span>18.A</figure></div>';
    const [old, sprite] = card.querySelectorAll('span');
    old.style.backgroundImage = 'url(../game/' + before + ')';
    sprite.style.backgroundImage = 'url(enemy-' + id + '.png)';
    find('bestiary18').append(card);
    return sprite;
  });
  let frame = 0,
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint() {
    const mode = find('pose18').selectedIndex;
    sprites.forEach(([sprite, before], i) => {
      const id = actors[i].toLowerCase();
      const col = mode === 0 ? +(frame === 7) : mode === 1 ? 2 + (frame % 6) : frame % 8;
      sprite.style.backgroundImage = 'url(' + id + (mode < 2 ? '' : '-poses') + '.png)';
      sprite.style.backgroundPosition = -col * 96 + 'px ' + -Math.max(0, mode - 2) * 112 + 'px';
      if (before) {
        const loop = [
          [0],
          [1, 2, 3, 4],
          [0, 1, 2, 3],
          [18, 19, 20, 21, 22, 23],
          [0, 4, 4, 0],
          [5, 6, 7],
          [16, 17, 17],
          [18, 19, 20, 21, 22, 23],
        ][mode];
        const index = loop[frame % loop.length];
        before.style.backgroundImage =
          'url(../game/' + (mode < 2 ? 'hero-walk' : 'combat-heroes') + '/' + original[i] + '.png)';
        before.style.backgroundPosition =
          -(index % 6) * 112 + 'px ' + -Math.floor(index / 6) * 112 + 'px';
      }
    });
    const row = [0, 0, 1, 2, 3, 4, 5, 1][mode];
    for (const sprite of enemies)
      sprite.style.backgroundPosition = -(frame % 8) * 128 + 'px ' + -row * 128 + 'px';
    find('pause18').textContent = paused ? 'Reproducir poses' : 'Pausar poses';
  }
  find('pause18').onclick = () => {
    paused = !paused;
    paint();
  };
  find('step18').onclick = () => {
    paused = true;
    frame = (frame + 1) % 24;
    paint();
  };
  find('pose18').onchange = () => {
    frame = 0;
    paint();
  };
  paint();
  setInterval(() => {
    if (!paused && !document.hidden) {
      frame = (frame + 1) % 24;
      paint();
    }
  }, 150);
})();
