'use strict';
(() => {
  const byId = (id) => document.getElementById(id);
  const { classes, playableCharacters: heroes } = window.CenizasCharacterData;
  const rules = window.CenizasRules;
  const dev = window.CenizasWebDev;
  const hero = byId('hero');
  const scenario = byId('scenario');
  const forestMode = byId('forest-mode');
  scenario.addEventListener('change', () => {
    byId('forest-mode-label').hidden = scenario.value !== 'bosque';
  });
  const scenarios = [
    ['plaza', 'Valdara · plaza', 1, {}],
    ['taller', 'Taller del silencio', 1, { branchDone: true }],
    ['criptas', 'Criptas del río', 1, { branchDone: true, workshop: true }],
    ['lindero', 'Lindero de Valdara', 2, {}],
    ['bosque', 'Bosque de los Susurros', 2, { forest: true }],
    ['embarcadero', 'Embarcadero de la Vigilia', 2, { forest: true, dockVisited: true }],
    ['molino', 'Garganta del molino', 2, { forest: true, dockVisited: true, millAccepted: true }],
    ['monasterio', 'Monasterio de Ceniza · patio', 3, {}],
    ['archivo', 'Archivo de los reemplazos', 3, { archiveOpen: true }],
    ['enfermeria', 'Enfermería de la Vigilia', 3, { archiveOpen: true, archiveCompared: true }],
    ['capilla', 'Capilla de los nombres', 3, { captivesFreed: true }],
    ['montana', 'Paso de las voces', 4, { chapelWon: true, mountainStarted: true }],
    ['antesala', 'Antesala del Umbral', 4, { mountainStarted: true, mountainEcho: true }],
    [
      'umbral',
      'Cámara del Umbral',
      4,
      { mountainStarted: true, mountainEcho: true, namesUnbound: true },
    ],
  ];
  heroes.forEach(({ id, name }) => hero.add(new Option(name, id)));
  scenarios.forEach(([id, label]) => scenario.add(new Option(label, id)));

  function updateLinks() {
    byId('combat-link').href = 'labs/combat.html?hero=' + encodeURIComponent(hero.value);
    byId('cinema-link').href = 'game/cinematics-dev.html?hero=' + encodeURIComponent(hero.value);
  }
  function updateTrack() {
    byId('audition').src = 'game/music/' + byId('track').value + '.mp3';
  }
  hero.addEventListener('change', updateLinks);
  byId('track').addEventListener('change', updateTrack);
  function openCampaign(event, start) {
    try {
      start();
    } catch {
      event.preventDefault();
      byId('storage-status').textContent = 'El navegador no permite preparar el guardado DEV.';
    }
  }
  byId('campaign-link').addEventListener('click', (event) =>
    openCampaign(event, dev.startCampaign),
  );
  byId('books-pixel-link').addEventListener('click', (event) =>
    openCampaign(event, dev.startBooksPixel),
  );
  byId('books-link').addEventListener('click', (event) => openCampaign(event, dev.startBooks));
  byId('consolidated-link').addEventListener('click', (event) =>
    openCampaign(event, dev.startConsolidated),
  );
  byId('scenario-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const selected = heroes.find(({ id }) => id === hero.value);
    const preset = scenarios.find(([id]) => id === scenario.value);
    if (!selected || !preset) return;
    const [place, , level, extra] = preset;
    const veteran = level >= 2;
    const character = {
      ...rules.defaults,
      ...selected,
      base: [...classes[selected.class].pres],
      feats: [],
      playableId: selected.id,
    };
    const state = {
      ...rules.fresh(),
      place,
      level,
      flags: {
        intro: true,
        branchDone: veteran,
        workshop: veteran,
        custodian: veteran,
        elara: veteran,
        c02Seen: veteran,
        forestUnlocked: veteran,
        forest: level >= 3,
        monasteryEntered: level >= 3,
        ...extra,
      },
    };
    const comparison = place === 'bosque' && forestMode.value !== 'trail';
    if (comparison) {
      state.position = { x: 823, y: 630 };
      state.flags.willowSpirit = !['advanced', 'campaign'].includes(forestMode.value);
      state.flags.combatTutorialSeen = true;
      state.flags.economySeeded = true;
      state.gold = 12;
      state.pi = 3;
    }
    try {
      dev.startScenario(character, state);
      window.location.assign(
        'game/chapter.html' +
          (comparison && ['scene', 'advanced', 'campaign'].includes(forestMode.value)
            ? '?j04=' + forestMode.value
            : ''),
      );
    } catch {
      byId('storage-status').textContent =
        'El navegador no permite preparar la partida de esta pestaña.';
    }
  });

  updateLinks();
  fetch('game/music/sources.json')
    .then((response) => {
      if (!response.ok) throw new Error('Sin catálogo');
      return response.json();
    })
    .then(({ tracks }) => {
      for (const { id, title } of tracks) byId('track').add(new Option(title, id));
      updateTrack();
    })
    .catch(() => {
      byId('track-status').textContent = 'No se pudo cargar el catálogo de música.';
    });
  fetch('build-info.json', { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error('Sin metadatos');
      return response.json();
    })
    .then(({ branch, commit }) => {
      byId('build-version').textContent = branch + ' · ' + commit;
    })
    .catch(() => {
      byId('build-version').textContent = 'Versión sin identificar';
    });
})();
