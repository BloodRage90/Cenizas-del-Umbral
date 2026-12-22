/* global localStorage,document,performance,requestAnimationFrame */
const { test, expect } = require('@playwright/test');
const key = 'cenizas-web-dev:books:cenizas-campaign-v2';
const read = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
async function setup(page, defeated, initial = {}) {
  await page.goto('/');
  await page
    .locator(
      process.env.AV21 === 'B'
        ? process.env.AV22 === 'B'
          ? process.env.AV23 === 'B'
            ? process.env.AV24 === 'B'
              ? process.env.AV25 === 'B'
                ? '#polish-link'
                : '#living-link'
              : '#roster-link'
            : '#painted-link'
          : '#vertical-link'
        : '#books-pixel-link',
    )
    .click();
  await page.evaluate(
    ({ key, defeated, initial }) => {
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
        }),
      );
      localStorage.setItem(
        key,
        JSON.stringify({
          v: 2,
          place: 'bosque',
          position: { x: 1400, y: 435 },
          level: 2,
          flags: {
            intro: true,
            elara: true,
            forest: true,
            supplies: true,
            willowSpirit: true,
            marshHag: true,
            drownedKnight: true,
            forestUnlocked: true,
            c02Seen: true,
          },
          items: ['Orden de entrega al monasterio', ...(defeated ? ['Amuleto del foco'] : [])],
          pi: 0,
          blockStreak: 0,
          gold: 24,
          potions: 2,
          log: [],
          book2: {
            route: 'travellers',
            wagon: true,
            water: 'high',
            ...(defeated ? { j04Closure: { version: 1, victory: 'foci' } } : {}),
            c03: { version: 1, status: 'pending', beat: null, exterior: true },
          },
          ...initial,
        }),
      );
    },
    { key, defeated, initial },
  );
  await page.goto('/game/chapter.html');
}
test('B06 · C03 pausada y recuperada, repetición y salto', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const defeated = ['desktop', 'landscape-667'].includes(info.project.name);
  await setup(page, defeated);
  const button = (name) => page.getByRole('button', { name });
  await button(/^Ver C03/).click();
  const film = page.locator('#cinematic-c03');
  await expect(film).toContainText(defeated ? 'ceniza inerte' : 'fuera de alcance');
  await film.locator('[data-next-c01]').click();
  await film.locator('[data-pause-c01]').click();
  expect((await read(page)).book2.c03.beat).toBe(1);
  await page.reload();
  await button('Reanudar C03').click();
  await expect(film).toContainText('viajeros');
  for (let i = 0; i < 3; i++) await film.locator('[data-next-c01]').click();
  await expect(page.locator('#place')).toHaveText('Explanada de las huertas');
  const saved = await read(page);
  expect(saved.book2.c03.status).toBe('completed');
  expect(saved.level).toBe(2);
  expect(saved.flags.monasteryEntered).toBeFalsy();
  await page.locator('#journal').click();
  await button(/^Volver a ver C03/).click();
  await film.locator('[data-skip-c01]').click();
  await expect(film).toBeHidden();
  expect((await read(page)).book2).toEqual(saved.book2);
  expect((await read(page)).items).toEqual(saved.items);
  // El ensayo de salto se aísla del recorrido continuo y comienza en el borde.
  await page.goto('/');
  await page.evaluate((key) => {
    const s = JSON.parse(localStorage.getItem(key));
    s.position = { x: 536, y: 451 };
    localStorage.setItem(key, JSON.stringify(s));
  }, key);
  await page.goto('/game/chapter.html');
  const link = page.locator('#interact');
  await expect(link).toHaveText('Saltar el canal');
  await link.click();
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
  await page.reload();
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
  await link.click();
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '451');
  const stats = await page.evaluate(async () => {
    const nav = performance.getEntriesByType('navigation')[0];
    const samples = [];
    let t = performance.now();
    for (let i = 0; i < 60; i++) {
      await new Promise(requestAnimationFrame);
      const next = performance.now();
      samples.push(next - t);
      t = next;
    }
    return {
      load: Math.round(nav.loadEventEnd),
      rafMedian: samples.sort((a, b) => a - b)[30],
      rafP95: samples[56],
      horizontalOverflow:
        document.documentElement.scrollWidth > document.documentElement.clientWidth,
    };
  });
  console.log(info.project.name, JSON.stringify(stats));
  expect(stats.horizontalOverflow).toBe(false);
  expect(errors).toEqual([]);
});
test('Mezcla A/B · siete parejas reproducibles', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Comprobación de las fuentes compartidas');
  await page.goto('/game/river.html');
  for (const id of ['intro', 'plaza', 'elara', 'bosque', 'battle', 'custodian', 'j04']) {
    await page.locator('#piece').selectOption(id);
    for (const side of ['A', 'B', 'C']) {
      await page.getByRole('button', { name: new RegExp('^' + side + ' ·') }).click();
      await expect
        .poll(() => page.locator('audio').evaluate((el) => el.readyState))
        .toBeGreaterThan(0);
      expect(await page.locator('audio').evaluate((el) => el.currentSrc.includes('/river/'))).toBe(
        side === 'B',
      );
      if (side === 'C')
        await expect(page.locator('audio')).toHaveAttribute('src', 'music/symphony/' + id + '.mp3');
      await page.locator('audio').evaluate(async (el) => {
        await el.play();
        el.pause();
      });
    }
  }
});

for (const dock of [true, false])
  test('Parada persistente · ' + (dock ? 'muelle' : 'medicinas'), async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'Parada controlada de escritorio');
    const initial = dock
      ? { place: 'embarcadero', position: { x: 1230, y: 505 } }
      : { place: 'bosque', position: { x: 665, y: 622 } };
    await setup(page, false, {
      ...initial,
      book2: { errand: dock ? 'dock' : 'medicine', water: 'low', wagon: !dock },
    });
    await expect(page.locator('#loading')).toBeHidden();
    await expect(page.locator('#interact')).toHaveText(dock ? /Cargamento/ : /Iria/);
    await page.locator('#interact').click();
    const press = (name) => page.getByRole('button', { name }).click();
    if (dock) {
      await press(/Pedir dos golpes/);
      await press(/Usar palanca/);
      const link = page.locator('#interact');
      await page.keyboard.down('ArrowLeft');
      try {
        await expect(link).toHaveText('Fijar la cuerda al poste');
      } finally {
        await page.keyboard.up('ArrowLeft');
      }
      await link.click();
      await press('Continuar');
      await page.reload();
      await expect(page.locator('#loading')).toBeHidden();
      await page.keyboard.down('ArrowRight');
      try {
        await expect(link).toHaveText('Liberar al arriero');
      } finally {
        await page.keyboard.up('ArrowRight');
      }
      await link.click();
      await press(/Levantar la viga/);
      await press(/Contener otro pulso/);
      await press(/Cerrar la tapa/);
    } else await press(/Atender a los viajeros/);
    await expect(page.locator('#story')).toContainText(
      dock ? 'fragmento sellado' : 'viajeros vendados',
    );
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    const s = await read(page);
    expect(s.book2.errand).toBeUndefined();
    expect(s.book2.route).toBe(dock ? 'sealed' : 'travellers');
    expect(s.book2.wagon).toBe(!dock);
    if (dock) expect(s.items.filter((i) => i === 'Fragmento aislado para Ordan')).toHaveLength(1);
  });

test('1B · atravesar el patio con el original y recuperar la salida', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Rama del depósito desde el armario');
  await setup(page, false, {
    place: 'plaza',
    position: { x: 1060, y: 644 },
    level: 1,
    branch: 'depot',
    book2: {},
    flags: { intro: true, maelaMet: true, escort: 'safe', document: 'pending' },
  });
  const link = page.locator('#interact');
  await expect(link).toHaveText('Depósito');
  await link.click();
  await page.getByRole('button', { name: /Llevarme el original/ }).click();
  await page.getByRole('button', { name: 'Continuar', exact: true }).click();
  await page.evaluate(
    () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  const go = async (keys, label) => {
    for (const k of keys) await page.keyboard.down(k);
    try {
      await expect(link).toHaveText(label);
    } finally {
      for (const k of keys) await page.keyboard.up(k);
    }
    await link.click();
  };
  await go(['ArrowLeft', 'ArrowUp'], 'Leer el tablón del patio');
  await page.getByRole('button', { name: /Sujetar el tablón/ }).click();
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  expect((await read(page)).flags.branchDone).toBeFalsy();
  await go(['ArrowDown'], 'Salir por el patio');
  await expect(page.getByRole('button', { name: 'Buscar a Ordan' })).toBeVisible();
  const save = await read(page);
  expect(save.flags).toMatchObject({
    branchDone: true,
    officeAlerted: true,
    courtyard: 'out',
    document: 'original',
  });
  expect(save.items.filter((i) => i === 'Orden de traslado sellada')).toHaveLength(1);
});

test('2B · montar el eje y llevar la caja a Iria', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Prueba aislada del carro');
  await setup(page, false, {
    place: 'bosque',
    position: { x: 600, y: 550 },
    book2: { ash: 'cloth' },
  });
  await expect(page.locator('#loading')).toBeHidden();
  const link = page.locator('#interact');
  const press = (name) => page.getByRole('button', { name }).click();
  await expect(link).toHaveText('Carro abandonado');
  await link.click();
  await press('Recuperar el carro');
  await press(/Apartarse/);
  await press(/Preparar el montaje/);
  await expect(link).toHaveText('Calzar la rueda');
  await link.click();
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  const go = async (x, y, label) => {
    await page.keyboard.down(x);
    await page.keyboard.down(y);
    try {
      await expect(link).toHaveText(label);
    } finally {
      await page.keyboard.up(x);
      await page.keyboard.up(y);
    }
    await link.click();
  };
  await go('ArrowLeft', 'ArrowUp', 'Montar el eje');
  await press(/Encajar el eje/);
  await press(/Despejar el desagüe/);
  await expect(link).toContainText('Iria');
  await link.click();
  await press(/Reservar para los cautivos/);
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  expect((await read(page)).book2).toMatchObject({ route: 'captives', wagon: true, water: 'low' });
});

// Only the 18.A.3 review entry changes the order in which Maela receives the copy.
if (process.env.AV25 === 'B') {
  for (const seen of [true, false]) {
    test(
      '18.A.3 · copia y C02 tras recarga · ' + (seen ? 'vista' : 'pendiente'),
      async ({ page }) => {
        await setup(page, false, {
          place: 'plaza',
          position: { x: 520, y: 650 },
          branch: 'maela',
          book2: {},
          flags: {
            intro: true,
            maelaMet: true,
            branchDone: true,
            workshop: true,
            custodian: true,
            elara: true,
            c02Seen: seen,
            c02Pending: !seen,
            forestUnlocked: seen,
          },
        });
        const button = (name) => page.getByRole('button', { name, exact: true });
        await expect(page.locator('#quest')).toContainText('Dejar a Maela');
        await page.locator('#interact').click();
        await button('Entregar la copia cotejada').click();
        if (!seen) {
          await button('Ver la secuencia de la plaza').click();
          await expect(page.locator('#cinematic-c02')).toBeVisible();
        } else await expect(button('Partir al bosque')).toBeVisible();
        await page.reload();
        await expect(page.locator('#loading')).toBeHidden();
        expect((await read(page)).flags.valdaraCopyDeposited).toBe(true);
        await page.locator('#interact').click();
        await expect(button('Entregar la copia cotejada')).toHaveCount(0);
        if (seen) {
          await expect(button('Ver la secuencia de la plaza')).toHaveCount(0);
          await button('Ir al bosque').click();
        } else {
          await button('Omitir la secuencia').click();
          await button('Partir al bosque').click();
        }
        await expect(page.locator('#place')).toContainText('Lindero');
        const end = await read(page);
        expect(end.flags).toMatchObject({
          c02Seen: true,
          c02Pending: false,
          forestUnlocked: true,
          valdaraCopyDeposited: true,
        });
        for (const proof of [
          'Registro de traslados',
          'Broche personal de Elara',
          'Folio de sustitución',
        ])
          expect(end.items.filter((i) => i === proof)).toHaveLength(1);
      },
    );
  }
  test('18.A.3 · recuperar la elección de agua tras dejar el carro', async ({ page }) => {
    await setup(page, false, {
      position: { x: 625, y: 585 },
      book2: { ash: 'cloth', route: 'base' },
    });
    await expect(page.locator('#quest')).toContainText('Elegir el paso junto al carro');
    await page.locator('#interact').click();
    await page.getByRole('button', { name: 'Limpiar el carril alto' }).click();
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    expect((await read(page)).book2.water).toBe('high');
    await expect(page.locator('#quest')).toContainText('mirador');
  });
}
