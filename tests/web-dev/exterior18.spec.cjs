/* global localStorage,document,performance,requestAnimationFrame */
const { test, expect } = require('@playwright/test');
const key = 'cenizas-web-dev:books:cenizas-campaign-v2';
const read = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
async function setup(page, defeated, initial = {}) {
  await page.goto('/');
  await page.locator('#books-pixel-link').click();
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
    for (const side of ['A', 'B']) {
      await page.getByRole('button', { name: new RegExp('^' + side + ' ·') }).click();
      await expect
        .poll(() => page.locator('audio').evaluate((el) => el.readyState))
        .toBeGreaterThan(0);
      expect(await page.locator('audio').evaluate((el) => el.currentSrc.includes('/river/'))).toBe(
        side === 'B',
      );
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
    for (const name of dock
      ? [/Usar palanca/, /Contener otro pulso/, /Cerrar la tapa/]
      : [/Atender a los viajeros/])
      await page.getByRole('button', { name }).click();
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
