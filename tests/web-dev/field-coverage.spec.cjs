/* global window */
/* global localStorage, document, crypto */
const { test, expect } = require('@playwright/test');
const source = require('node:fs').readFileSync('dist/chapter.js', 'utf8');
const field = Array.from(
  source.matchAll(
    /\{id:'([^']+)',place:'([^']+)',flag:'([^']+)',visible:\w+,x:(\d+),y:(\d+),radius:/g,
  ),
  ([, id, place, flag, x, y]) => ({ id, place, flag, x: +x, y: +y }),
).filter((e) => !['montana', 'antesala', 'umbral'].includes(e.place));
if (field.length !== 17) throw Error('Revisar catálogo de campo ' + field.length);
const key = 'cenizas-web-dev:consolidated:cenizas-campaign-v2';
const bookKey = key.replace('consolidated', 'books');
const read = (page, slot = key) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), slot);
const chest = { id: 'chest-guardian', place: 'lindero', flag: 'chestDefeated', x: 800, y: 340 };
const fixed = [
  {
    id: 'echo',
    place: 'taller',
    x: 620,
    y: 540,
    flag: 'workshop',
    solo: true,
    steps: ['Prepararme para el encuentro', 'Comenzar'],
  },
  {
    id: 'custodian',
    place: 'criptas',
    x: 790,
    y: 545,
    flag: 'custodian',
    solo: true,
    setup: { guard: true, searched: true, workshop: true },
    steps: ['Enfrentar al Custodio'],
  },
  {
    id: 'enfermeria-campana',
    place: 'enfermeria',
    x: 1210,
    y: 397,
    flag: 'infirmaryEcho',
    setup: { darienMet: true, archiveCompared: true },
    steps: ['Enfrentar al eco'],
  },
  {
    id: 'ash',
    place: 'capilla',
    x: 760,
    y: 448,
    flag: 'chapelWon',
    setup: { chapelRevealed: true, captivesFreed: true },
    steps: ['Enfrentar al Guardián de ceniza'],
  },
];
async function start(page, encounter, fragile = false, hero, books = false) {
  if (process.env.AV24)
    await page.addInitScript(() => {
      let module;
      Object.defineProperty(window, 'CenizasAtelier', {
        get: () => module,
        set: (api) => {
          module = api;
          const original = api.foreground;
          api.foreground = (scene, place) => {
            window.sceneQA = scene;
            return original(scene, place);
          };
        },
      });
    });
  const slot = books ? bookKey : key;
  // Casos aislados de afinidad, interrupción o caída ante un jefe con ataque inicial. Una semilla
  // deja la primera acción al protagonista y permite observar un impacto.
  if (hero || (fragile && ['ash', 'j04'].includes(encounter.id)))
    await page.addInitScript(
      (seed) => {
        const original = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = (values) => {
          if (values instanceof Uint32Array && values.length === 1) {
            values[0] = seed;
            return values;
          }
          return original(values);
        };
      },
      encounter.solo ? 2062 : 135,
    );

  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page
    .locator(
      books
        ? process.env.AV21 === 'B'
          ? process.env.AV22 === 'B'
            ? process.env.AV23 === 'B'
              ? process.env.AV24 === 'B'
                ? process.env.AV25 === 'B'
                  ? '#polish-link'
                  : '#living-link'
                : '#roster-link'
              : '#painted-link'
            : '#vertical-link'
          : '#books-pixel-link'
        : '#consolidated-link',
    )
    .click();
  await page.evaluate(
    ({ key, e, field, fragile, hero }) => {
      const flags = {
        intro: true,
        elara: !e.solo,
        ...e.setup,
        combatTutorialSeen: true,
        forestUnlocked: !e.solo,
        c02Seen: !e.solo,
        monasteryEntered: ['monasterio', 'archivo', 'enfermeria', 'capilla'].includes(e.place),
      };
      for (const other of field)
        if (other.id !== e.id && other.place === e.place) flags[other.flag] = true;
      if (e.id === 'fresno') flags.forest = false;
      localStorage.setItem(
        key.replace('campaign-v2', 'character-v1'),
        JSON.stringify({
          name: 'Cael',
          playableId: 'guardia',
          race: 'Humano',
          class: 'Guerrero',
          subclass: 'Guardia',
          gender: 'Hombre',
          base: [16, 14, 14, 12, 10, 8],
          ...hero,
        }),
      );
      localStorage.setItem(
        key,
        JSON.stringify({
          v: 2,
          place: e.place,
          position: { x: e.x, y: e.y },
          level: e.solo ? 1 : flags.monasteryEntered ? 3 : 2,
          flags,
          items: [],
          party: e.party,
          book2: e.id === 'fresno' ? { brooch: { method: 'rod' } } : undefined,
          pi: 5,
          blockStreak: 0,
          chestLuck: e.id === 'chest-guardian' ? 4 : undefined,
          potions: fragile ? 0 : 2,
          ...(fragile ? { hp: 1, elaraHP: 1, allyHP: { elara: 1 } } : {}),
          gold: 12,
          log: [],
        }),
      );
    },
    { key: slot, e: encounter, field, fragile, hero },
  );
  await page.goto('/game/chapter.html');
  await expect(page.locator('#loading')).toBeHidden();
  if (encounter.id === chest.id || encounter.steps) await page.locator('#interact').click();
  else await page.keyboard.down('ArrowRight');
  await expect(page.locator('#story')).toBeVisible();
  await page.keyboard.up('ArrowRight');
  for (const name of encounter.steps || [/^Enfrentar/])
    await page.getByRole('button', { name }).click({ timeout: 15000 });
  if (!encounter.solo) await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
  const panel = page.locator('#j04-controls');
  const attack = panel.getByRole('button', { name: 'Atacar', exact: true });
  await expect(attack).toBeVisible();
  const first = (await read(page, slot)).combat;
  expect(first.encounter?.id || first.kind).toBe(encounter.id);
  expect(first.noBoard).toBe(true);
  if (first.kind === 'j04') {
    // El Nudo guarda su formación propia con el reloj de la escena.
    const positions = first.j04Scene.formation;
    expect(Object.keys(positions).sort()).toEqual(['elara', 'enemy', 'hero']);
    expect(new Set(Object.values(positions).map((p) => p.x + ',' + p.y)).size).toBe(3);
  } else expect(first.scenePlacement).toBeTruthy();

  return { panel, attack, errors };
}
const nudo = {
  id: 'j04',
  place: 'bosque',
  x: 900,
  y: 635,
  setup: { forest: true },
  steps: ['Enfrentar al Nudo'],
};
for (const encounter of [...field, chest, ...fixed, nudo]) {
  test('17.C caída · ' + encounter.id, async ({ page }, info) => {
    test.setTimeout(180000);
    test.skip(info.project.name !== 'desktop', 'Matriz controlada de escritorio');
    const { panel, errors } = await start(page, encounter, true);
    const end = panel.getByRole('button', { name: 'Terminar turno' });
    const back = panel.getByRole('button', { name: 'Volver al punto seguro' });
    let reacted = false;
    for (let n = 0; n < 80; n++) {
      if (!reacted) {
        const input = await page.waitForFunction(() => {
          const text = document.querySelector('#j04-controls').innerText;
          if (text.includes('Bloquear')) return 'Space';
          return /Terminar turno|Volver al punto seguro/.test(text) && 'next';
        });
        const key = await input.jsonValue();
        if (key !== 'next') {
          await page.keyboard.press(key);
          await expect(panel).toContainText('Entrada registrada', { timeout: 2000 });
          console.log(encounter.id, key);
          reacted = true;
        }
        await input.dispose();
      }
      await expect(end.or(back)).toBeVisible();
      if (await back.isVisible()) break;
      await end.click();
    }
    expect(reacted).toBe(true);
    await back.click({ timeout: 5000 });
    await expect(panel).toBeHidden();
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    const save = await read(page);
    expect(save.gold).toBe(9); // 12 menos el 25 % por derrota.
    if (encounter === nudo) expect(save.book2.j04Closure).toBeUndefined();
    else expect(save.flags[encounter.flag]).toBeFalsy();
    expect(save.combat).toBeNull();
    expect(save.hp).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
  if (encounter.steps) continue;
  test('17.C campo · ' + encounter.id, async ({ page }, info) => {
    test.setTimeout(180000);
    test.skip(info.project.name !== 'desktop', 'Matriz controlada de escritorio');
    const { panel, attack, errors } = await start(page, encounter);
    await expect(panel).toContainText('Débil a');
    await expect(panel).toContainText('Resiste');
    await panel.getByRole('button', { name: 'Resonancia · 2 PI' }).click();
    await expect(panel).toContainText('Resonancia preparada');
    const after = (await read(page)).combat;
    expect(after.forestResonance).toBe(true);
    await page.reload();
    await expect(panel).toBeVisible();
    const restored = (await read(page)).combat;
    expect(restored.forestResonance).toBe(true);
    expect(restored.encounter.id).toBe(encounter.id);
    expect(restored.units.map((u) => u.hp)).toEqual(after.units.map((u) => u.hp));
    await panel.getByRole('button', { name: 'Reanudar encuentro' }).click();
    const end = panel.getByRole('button', { name: 'Terminar turno' });
    const won = panel.getByRole('button', { name: 'Continuar', exact: true });
    await end.click();
    await panel.getByRole('button', { name: /Juramento gemelo/ }).click();
    await expect.poll(async () => (await read(page)).combat.techsUsed).toContain('elaraCombo');
    if (!(await won.isVisible())) {
      await expect(end.or(won)).toBeVisible();
      if (await end.isVisible()) await end.click();
    }
    for (let turn = 0; turn < 15; turn++) {
      await expect(attack.or(won)).toBeVisible();
      if (await won.isVisible()) break;
      await attack.click();
      await expect(end.or(won)).toBeVisible();
      if (await won.isVisible()) break;
      await end.click();
    }
    await expect(won).toBeVisible();
    await won.click();
    await expect.poll(async () => (await read(page)).flags[encounter.flag]).toBe(true);
    const reward = await read(page);
    expect(reward.gold).toBe(encounter === chest ? 22 : 17);
    expect(reward.combat).toBeNull();
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(250);
    await page.keyboard.up('ArrowLeft');
    await expect(panel).toBeHidden();
    await expect(page.locator('#story')).toBeHidden();
    const stable = await read(page);
    expect(stable.flags[encounter.flag]).toBe(true);
    expect(stable.gold).toBe(reward.gold);
    expect(stable.items).toEqual(reward.items);
    expect(errors).toEqual([]);
  });
}

const heroes = {
  slash: { playableId: 'guardia', class: 'Guerrero', subclass: 'Guardia' },
  fire: { playableId: 'tejedor', class: 'Mago', subclass: 'Tejedor' },
  arcane: { playableId: 'arcanista', class: 'Mago', subclass: 'Arcanista' },
  piercing: { playableId: 'sombra', class: 'Pícaro', subclass: 'Sombra' },
};
for (const e of [...field, chest, ...fixed, nudo]) {
  const types = {
    echo: ['slash', 'arcane'],
    custodian: ['fire', 'slash'],
    ash: ['fire', 'slash'],
    j04: ['fire', 'slash'],
    'chest-guardian': ['arcane', 'slash'],
    'bosque-willow-spirit': ['arcane', 'piercing'],
  }[e.id] || ['slash', 'fire'];
  for (const [i, type] of types.entries())
    test('17.C afinidad · ' + e.id + ' · ' + type, async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'Caso aislado por tipo de daño');
      const { panel, attack, errors } = await start(page, e, false, heroes[type]);
      const label = { fire: 'fuego', arcane: 'arcano', piercing: 'perforación', slash: 'corte' }[
        type
      ];
      await expect(panel).toContainText((i ? 'Resiste ' : 'Débil a ') + label);
      await expect(panel).toHaveAttribute('data-actor', 'hero');
      await attack.click();
      const hit = i ? 'daño reducido' : 'daño aumentado';
      await expect
        .poll(async () => (await read(page)).combat?.history?.some((line) => line.includes(hit)), {
          timeout: 6500,
        })
        .toBe(true);
      const enemy = (await read(page)).combat.units.find((u) => u.id === 'enemy');
      expect(enemy.hp).toBeLessThan(enemy.max);
      expect(errors).toEqual([]);
    });
}

for (const e of [...fixed, nudo])
  test('17.C desenlace · ' + e.id, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Evidencia dirigida de escritorio');
    test.setTimeout(180000);
    const { panel, errors } = await start(page, e);
    const command = (name) => panel.getByRole('button', { name, exact: typeof name === 'string' });
    await command('Resonancia · 2 PI').click();
    await expect(panel).toContainText('Resonancia preparada');
    await page.reload();
    await command('Reanudar encuentro').click();
    expect((await read(page)).combat.forestResonance).toBe(true);
    const end = command('Terminar turno'),
      won = command('Continuar');
    await end.click();
    const mechanisms =
      {
        custodian: ['Cerrar rueda', 'Cerrar rueda'],
        j04: ['Aislar foco de cerámica', 'Aislar foco de pizarra'],
        ash: ['Apagar soporte', 'Apagar soporte', 'Accionar palanca'],
        echo: ['Cerrar válvula'],
      }[e.id] || [];
    if (!e.solo) {
      await command(/Juramento gemelo/).click();
      await expect.poll(async () => (await read(page)).combat.techsUsed).toContain('elaraCombo');
      await expect(end.or(won)).toBeVisible();
      if (await end.isVisible()) await end.click();
    }
    for (let turn = 0; turn < 24; turn++) {
      await expect(command('Atacar').or(won)).toBeVisible();
      if (await won.isVisible()) break;
      const verb = mechanisms.shift() || 'Atacar';
      await command(verb).click({ timeout: 7000 });
      await expect(end.or(won)).toBeVisible();
      if (await won.isVisible()) break;
      if (verb === 'Accionar palanca' && !(await read(page)).combat.leverDone)
        mechanisms.push(verb);
      await end.click();
    }
    await won.click({ timeout: 5000 });
    if (e.id === 'ash')
      await page
        .locator('.story-stage')
        .getByRole('button', { name: 'Saltar' })
        .click({ timeout: 9000 });
    const closed = (s) => (e === nudo ? !!s.book2.j04Closure : s.flags[e.flag]);
    await expect.poll(async () => closed(await read(page))).toBe(true);
    const s = await read(page);
    // J02 tiene dos fuentes independientes: combate y registro del nicho.
    if (e.id === 'ash') {
      expect(s.flags.chapelLoot).toBe(true);
      expect(s.log.filter((line) => line.startsWith('Botín del encuentro:'))).toHaveLength(1);
      expect(s.log.filter((line) => line.startsWith('Recuperaste el núcleo frío'))).toHaveLength(1);
      for (const item of ['Núcleo frío', 'Broche de la Vigilia', 'Silbato de Darien'])
        expect(s.items.filter((value) => value === item)).toHaveLength(1);
    }
    expect(s.gold).toBe(
      12 +
        (e.id === 'ash' ? 20 : 0) +
        { echo: 7, custodian: 15, j04: 12, ash: 20, 'enfermeria-campana': 5 }[e.id],
    );
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    const restored = await read(page);
    expect(closed(restored)).toBe(true);
    expect(restored.combat).toBeNull();
    expect(restored.gold).toBe(s.gold);
    expect(restored.items).toEqual(s.items);
    expect(errors).toEqual([]);
  });

// Sólo las descargas, los golpes pesados, el barrido y la enredadera
// anuncian una acción interrumpible en la configuración de 17.C.
const interruptible = [
  nudo,
  chest,
  ...fixed.filter((e) => ['custodian', 'ash'].includes(e.id)),
  ...field.filter((e) => ['lindero-raices', 'bosque-willow-spirit'].includes(e.id)),
];
for (const e of interruptible)
  test('17.C interrupción · ' + e.id, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Ventana activa de escritorio');
    const { panel, errors } = await start(page, e, false, heroes.slash);
    for (let n = 0; n < 12; n++) {
      const ready = await page.waitForFunction(() => {
        const text = document.querySelector('#j04-controls').innerText;
        if (text.includes('Interrumpir')) return 'i';
        return text.includes('Terminar turno') && 'next';
      });
      if ((await ready.jsonValue()) === 'i') {
        await page.keyboard.press('i');
        await expect(panel).toContainText('Entrada registrada', { timeout: 2000 });
        await expect
          .poll(async () =>
            (await read(page)).combat.history.includes('Interrupción total: ataque cancelado.'),
          )
          .toBe(true);
        expect(errors).toEqual([]);
        return;
      }
      await panel.getByRole('button', { name: 'Terminar turno' }).click();
    }
    throw Error('No apareció el ataque anunciado de ' + e.id);
  });

// El reloj controla únicamente la cadencia de los fotogramas. La orden se
// pulsa en el control mostrado y se valida el resultado registrado por Battle.
const inBooks = (e) =>
  e.id !== 'roots' && !['monasterio', 'archivo', 'enfermeria', 'capilla'].includes(e.place);
for (const books of [false, true])
  for (const partial of [false, true])
    for (const e of (partial ? interruptible : [...field, chest, ...fixed, nudo]).filter(
      (e) => !books || inBooks(e),
    ))
      test(
        (books ? 'Libros' : '17.C') +
          ' defensa 18 · ' +
          (partial ? 'parcial ' : 'perfecta ') +
          e.id,
        async ({ page }, info) => {
          test.skip(info.project.name !== 'desktop', 'Prueba aislada con reloj virtual');
          await page.clock.install();
          const scenario = books
            ? {
                ...e,
                setup: {
                  ...e.setup,
                  croquis: true,
                  gateIntro: true,
                  valdaraCopyDeposited: true,
                  ...(e === nudo ? { supplies: true } : {}),
                },
              }
            : e;
          const { panel, errors } = await start(page, scenario, false, heroes.slash, books);
          await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 450));
          for (let i = 0; i < 340; i++) {
            const input = await panel.evaluate((root, partial) => {
              const age = root.querySelector('progress').value;
              const next = [...root.querySelectorAll('button')].find(
                (b) =>
                  !b.disabled &&
                  (b.textContent === 'Terminar turno' ||
                    (age >= 576 &&
                      age < 660 &&
                      b.textContent.startsWith(partial ? 'Debilitar' : 'Bloquear'))),
              );
              if (!next) return;
              const command = next.textContent;
              next.click();
              return command;
            }, partial);
            if (input && input !== 'Terminar turno') {
              await page.clock.runFor(360);
              const history = (await read(page, books ? bookKey : key)).combat.history;
              expect(history.join(' ')).toContain(
                partial ? 'Interrupción parcial' : 'Bloqueo perfecto',
              );
              expect(errors).toEqual([]);
              return;
            }
            await page.clock.fastForward(56);
          }
          throw Error('Sin reacción disponible en ' + e.id + ' ' + (await panel.innerText()));
        },
      );

// A visual sample at contact, isolated from natural campaign runs and game balance.
const { playableCharacters } = require('../../dist/character-data.js');
for (const hero of playableCharacters) {
  test('18.A.2 · pose en el puente · ' + hero.name, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Inspección del reparto con cámara común');
    await page.setViewportSize({ width: 960, height: 540 });
    await page.clock.install();
    const { panel, attack, errors } = await start(
      page,
      { ...nudo, setup: { forest: true, supplies: true } },
      false,
      { ...hero, playableId: hero.id },
      true,
    );
    await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 450));
    await expect(panel).toHaveAttribute('data-actor', 'hero');
    const combo = {
      guardia: ['elaraCombo', /^Juramento gemelo · Elara/],
      explorador: ['caceriaSincronizada', /^Cacería sincronizada · Elara/],
      arcanista: ['convergenciaCeniza', /^Convergencia.* · Elara/],
    }[hero.id];
    const button = combo ? panel.getByRole('button', { name: combo[1] }) : attack;
    await button.evaluate((b) => b.click());
    const before = (await read(page, bookKey)).combat;
    expect(before.j04Scene.clock.pending.value).toBe(
      combo?.[0] ?? (hero.class === 'Mago' ? 'missile' : 'attack'),
    );
    for (const [phase, ms] of [
      ['carga', 352],
      ['contacto', 352],
      ['retorno', 432],
    ]) {
      await page.clock.runFor(ms);
      if (process.env.AV18_CAST)
        await page.screenshot({
          path: process.env.AV18_CAST + '/' + hero.name + '-' + phase + '.png',
        });
    }
    const { hero: lead, elara, enemy } = before.j04Scene.formation;
    expect(elara.x).toBeLessThan(lead.x - 40);
    expect(enemy.x).toBeGreaterThan(lead.x + 70);
    const receipt = (await read(page, bookKey)).combat.j04Scene.clock.last;
    expect(receipt.id).toBe(before.j04Scene.clock.pending.id);
    expect(receipt.ok).toBe(true);
    await expect(panel).toHaveAttribute('data-phase', 'selection');
    expect(errors).toEqual([]);
  });
}

async function reviewFrame(page, id) {
  const view = await page.evaluate(() => {
    const s = window.sceneQA,
      cam = s.cameras.main,
      r = cam.worldView;
    const panel = document.querySelector('#j04-controls').getBoundingClientRect();
    const actors = Object.entries(s.livingActors.actors).map(([name, o]) => {
      const x = (o.x - r.x) * cam.zoom,
        y = (o.y - r.y) * cam.zoom;
      return [name, o.x, o.y, x, y, o.displayWidth * cam.zoom, o.displayHeight * cam.zoom].map(
        (v) => (typeof v === 'number' ? Math.round(v) : v),
      );
    });
    return { width: cam.width, height: cam.height, panel: Math.round(panel.top), actors };
  });
  console.log('VIS', JSON.stringify({ id, ...view }));
  expect(view.actors.length).toBeGreaterThan(1);
  if (process.env.ACCEPTANCE_PANEL) {
    const margin = view.panel - Math.max(...view.actors.map((a) => a[4]));
    expect(margin).toBeGreaterThan(0);
    const check = await page.locator('#j04-controls button:enabled').evaluateAll((buttons) =>
      buttons.map((b) => {
        const r = b.getBoundingClientRect();
        return [
          b.textContent,
          r.top >= 0 &&
            r.bottom <= window.innerHeight &&
            r.left >= 0 &&
            r.right <= window.innerWidth &&
            b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
        ];
      }),
    );
    console.log('PANEL', id, view.width, margin, check);
    expect(check.length).toBeGreaterThan(0);
    expect(check.every(([, ok]) => ok)).toBe(true);
    return;
  }
  await page.screenshot({
    path: process.env.AV18_CAST + '/' + view.width + '-' + id + '.jpg',
    quality: 89,
    scale: 'css',
  });
}
if (process.env.AV23) {
  const parties = [
    ['elara'],
    ['ordan'],
    ['iria'],
    ['elara', 'ordan'],
    ['elara', 'iria'],
    ['ordan', 'iria'],
  ];
  for (const party of parties) {
    test('18.A.2.3 · aliados en el fresno · ' + party.join('+'), async ({ page }) => {
      await page.clock.install();
      const { errors } = await start(
        page,
        {
          id: 'fresno',
          place: 'bosque',
          x: 625,
          y: 585,
          party,
          steps: ['Enfrentar al eco'],
          setup: {
            iriaJoined: true,
            workshop: true,
            branchDone: true,
            gateIntro: true,
            valdaraCopyDeposited: true,
          },
        },
        false,
        heroes.slash,
        true,
      );
      await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 550));
      const roster = (await read(page, bookKey)).combat.units.filter(
        (u) => u.team === 'party' && u.id !== 'hero',
      );
      expect(roster.map((u) => u.id).sort()).toEqual(party.slice().sort());
      if (process.env.AV25 && process.env.AV18_CAST) {
        await page.clock.runFor(1160);
        await reviewFrame(page, 'fresno-' + party.join('-'));
      } else if (process.env.AV18_CAST)
        await page.screenshot({
          path: process.env.AV18_CAST + '/fresno-' + party.join('-') + '.jpg',
          quality: 96,
        });
      expect(errors).toEqual([]);
    });
  }
}

// Observe the party after the camera (690 ms) and entrance (740 ms) settle,
// independently of the perfect-block window in the reaction test.
if (process.env.AV23 && process.env.AV18_CAST) {
  for (const e of [...field, chest, ...fixed, nudo].filter(inBooks)) {
    test('18.A.2.3 · formación estable · ' + e.id, async ({ page }) => {
      await page.clock.install();
      const { errors } = await start(
        page,
        {
          ...e,
          setup: {
            ...e.setup,
            croquis: true,
            gateIntro: true,
            valdaraCopyDeposited: true,
            ...(e === nudo ? { supplies: true } : {}),
          },
        },
        false,
        heroes.slash,
        true,
      );
      await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 450));
      await page.clock.runFor(1160);
      if (process.env.AV24) {
        const report = await page.evaluate(() => {
          const s = window.sceneQA,
            cam = s.cameras.main,
            view = cam.worldView;
          return {
            hero: s.hero.texture.key,
            actor: s.hero.atelierId,
            camera: [view.x, view.y, view.width, view.height].map(Math.round),
            cast: s.children.list
              .filter(
                (o) =>
                  o.visible &&
                  o.texture &&
                  /^(books-pixel-|pixel-enemy-|trail-sign|chest)/.test(o.texture.key),
              )
              .map((o) => [o.texture.key, Math.round(o.x), Math.round(o.y), o.alpha]),
          };
        });
        expect(report.actor).toBe('cael');
        console.log(e.id, JSON.stringify(report));
      }
      if (process.env.AV25) await reviewFrame(page, e.id);
      else
        await page.screenshot({
          path: process.env.AV18_CAST + '/fight-' + e.id + '.png',
          scale: 'css',
        });
      expect(errors).toEqual([]);
    });
  }
}

if (process.env.ACCEPTANCE_PANEL && process.env.AV25 === 'B') {
  for (const id of ['lindero-raices', 'bosque-willow-spirit', 'mill-river']) {
    test('18.A.3 · Nimra con técnicas aprendidas · ' + id, async ({ page }, info) => {
      test.skip(info.project.name !== 'mobile-390', 'Panel vertical');
      const hero = playableCharacters.find((h) => h.id === 'arcanista');
      const { panel, errors } = await start(
        page,
        {
          ...field.find((e) => e.id === id),
          setup: { workshop: true, forest: true, valdaraCopyDeposited: true },
        },
        false,
        { ...hero, playableId: hero.id },
        true,
      );
      await expect(panel.getByRole('button', { name: 'Llama Arcana', exact: true })).toBeInViewport(
        { ratio: 1 },
      );
      const duo = panel.getByRole('button', { name: 'Llama Arcana · Dúo · 3 PI', exact: true });
      await expect(duo).toBeInViewport({ ratio: 1 });
      await page.waitForTimeout(1400);
      await reviewFrame(page, 'nimra-' + id);
      await duo.click();
      await expect.poll(async () => (await read(page, bookKey)).combat.pi).toBe(2);
      expect(errors).toEqual([]);
    });
  }
}
