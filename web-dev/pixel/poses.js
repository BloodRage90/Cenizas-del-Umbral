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
