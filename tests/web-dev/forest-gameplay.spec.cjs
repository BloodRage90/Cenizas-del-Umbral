/* global sessionStorage, crypto, location */
const { test, expect } = require('@playwright/test');
const { followForestPath, woodlandRoute } = require('../helpers/forest-path.cjs');

const key = 'cenizas-web-dev:scenario:cenizas-campaign-v2';
const read = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key)), key);
const panel = (page) => page.locator('#j04-controls');
const command = (page, name) =>
  panel(page).getByRole('button', { name, exact: typeof name === 'string' });

async function setup(page, hero = 'arcanista', fragile = false, mode = 'advanced') {
  await page.addInitScript(
    ({ fragile, key }) => {
      const next = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (values) => {
        if (values instanceof Uint32Array && values.length === 1) {
          values[0] = 2026;
          return values;
        }
        return next(values);
      };
      // Workers Static Assets canonicalizes the chapter URL without its HTML extension.
      if (
        fragile &&
        /\/chapter(?:\.html)?\/?$/.test(location.pathname) &&
        !sessionStorage.getItem('fixture-hp')
      ) {
        const save = JSON.parse(sessionStorage.getItem(key));
        save.hp = 1;
        save.elaraHP = 1;
        save.allyHP.elara = 1;
        save.potions = 0;
        sessionStorage.setItem(key, JSON.stringify(save));
        sessionStorage.setItem('fixture-hp', '1');
      }
    },
    { fragile, key },
  );
  await page.goto('/');
  await page.locator('#hero').selectOption(hero);
  await page.locator('#scenario').selectOption('bosque');
  await page.locator('#forest-mode').selectOption(mode);
  await page.getByRole('button', { name: 'Entrar al escenario' }).click();
  await expect(page.locator('#loading')).toBeHidden();
  if (fragile) expect(await read(page)).toMatchObject({ hp: 1, elaraHP: 1, potions: 0 });
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Enfrentar al Nudo' }).click();
}

async function waitParty(page) {
  await expect(command(page, 'Terminar turno')).toBeVisible();
}

async function focus(page, name) {
  await waitParty(page);
  await command(page, name).click();
}

test('el bloque recorre J04, C03, el sauce y el ingreso al Monasterio en una sola sesión', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop',
    'El recorrido largo de continuidad se ejecuta en escritorio',
  );
  test.setTimeout(180000);
  await setup(page);
  await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
  await waitParty(page);
  await expect(panel(page)).toContainText('Débil a fuego');
  await command(page, 'Convergencia de ceniza · Elara · 2 PI').click();
  await expect
    .poll(async () => (await read(page)).combat.techsUsed)
    .toContain('convergenciaCeniza');
  await focus(page, 'Terminar turno');
  await focus(page, 'Aislar foco de cerámica');
  await focus(page, 'Terminar turno');
  await focus(page, 'Aislar foco de pizarra');
  await command(page, 'Continuar').click();
  await page.getByRole('button', { name: 'Omitir C03 y continuar al mirador' }).click();
  await followForestPath(page, woodlandRoute.slice(0, 1));
  await expect(page.locator('#interact')).toHaveText('Raíces del puente');
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Seguir por el sendero' }).click();
  await followForestPath(page, woodlandRoute.slice(1), true);
  await page.getByRole('button', { name: 'Enfrentar al Espíritu del sauce' }).click();
  await page.getByRole('button', { name: 'Elara actúa automáticamente' }).click();
  await expect(panel(page)).toContainText('Débil a arcano');
  for (let i = 0; i < 6; i++) {
    await expect(command(page, /^(Atacar|Continuar)$/)).toBeVisible();
    if (await command(page, 'Continuar').isVisible()) break;
    await command(page, 'Atacar').click();
    await expect(command(page, /^(Terminar turno|Continuar)$/)).toBeVisible();
    if (await command(page, 'Continuar').isVisible()) break;
    await command(page, 'Terminar turno').click();
  }
  await command(page, 'Continuar').click();
  await page.getByRole('button', { name: 'Continuar por el sendero' }).click();
  await followForestPath(page, woodlandRoute.slice(-2));
  await expect(page.locator('#interact')).toHaveText('Mirador del monasterio');
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Continuar al monasterio' }).click();
  await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  const save = await read(page);
  expect(save.flags.willowSpirit).toBe(true);
  expect(save.position).toEqual({ x: 800, y: 930 });
  expect(save.book2.c03.status).toBe('skipped');
  expect(save.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
  expect(save.items.filter((item) => item.startsWith('Residuo frío · bosque-willow'))).toHaveLength(
    1,
  );
});

test('el modo avanzado conserva sus controles, afinidades y Resonancia', async ({ page }, info) => {
  await setup(page, 'guardia');
  await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
  await waitParty(page);
  const resonance = command(page, 'Resonancia · 2 PI');
  if (info.project.name === 'mobile-390') await resonance.tap();
  else await resonance.click();
  await expect(panel(page)).toContainText('Resonancia preparada');
  const save = await read(page);
  expect(save.combat.pi).toBe(1);
  expect(save.combat.forestResonance).toBe(true);
  await page.reload();
  await expect(command(page, 'Reanudar encuentro')).toBeVisible();
  expect((await read(page)).combat.pi).toBe(1);
  expect((await read(page)).combat.forestResonance).toBe(true);
});

test('una derrota en el mapa recupera el punto inicial y no entrega botín', async ({
  page,
}, info) => {
  test.skip(
    info.project.name !== 'desktop',
    'La recuperación usa el mismo guardado en los cuatro perfiles',
  );
  await setup(page, 'arcanista', true);
  await page.getByRole('button', { name: 'Elara actúa automáticamente' }).click();
  for (let i = 0; i < 8; i++) {
    await expect(command(page, /^(Terminar turno|Volver al punto seguro)$/)).toBeVisible();
    if (await command(page, 'Volver al punto seguro').isVisible()) break;
    await command(page, 'Terminar turno').click();
  }
  await command(page, 'Volver al punto seguro').click();
  await expect(panel(page)).toBeHidden();
  const save = await read(page);
  expect(save.gold).toBe(9);
  expect(save.book2?.j04Closure).toBeUndefined();
  expect(save.combat).toBeNull();
  expect(save.position).toEqual({ x: 823, y: 630 });
});

test('la interfaz 17.C conserva focos y Resonancia en los cuatro tamaños', async ({
  page,
}, info) => {
  await setup(page, 'guardia', false, 'campaign');
  await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
  await expect(panel(page)).toHaveAttribute('data-consolidated', '');
  await expect(panel(page).locator('meter')).toHaveCount(3);
  const focus = command(page, 'Aislar foco de cerámica');
  if (info.project.name === 'mobile-390') await focus.tap();
  else await focus.click();
  await expect.poll(async () => (await read(page)).combat.j04Foci).toEqual(['ceramica']);
  await page.reload();
  await command(page, 'Reanudar encuentro').click();
  expect((await read(page)).combat.j04Foci).toEqual(['ceramica']);
  await command(page, 'Terminar turno').click();
  await command(page, 'Resonancia · 2 PI').click();
  await expect(panel(page)).toContainText('Resonancia preparada');
});

test('Registro conserva el ataque y pausa el reloj hasta reanudar', async ({ page }) => {
  await setup(page, 'guardia', false, 'campaign');
  await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
  await waitParty(page);
  await command(page, 'Atacar').click();
  await expect(panel(page)).toHaveAttribute('data-receipt', /.+/);
  await page.keyboard.press('r');
  const log = page.getByRole('dialog', { name: 'Registro de combate' });
  await expect(log).toBeVisible();
  const before = (await read(page)).combat;
  await expect(log.locator('li').first()).toHaveText(before.history.at(-1));
  await page.keyboard.press('Escape');
  await expect(command(page, 'Reanudar encuentro')).toBeVisible();
  await command(page, 'Registro').click();
  await expect(log).toBeVisible();
  expect((await read(page)).combat.j04Scene.clock).toEqual(before.j04Scene.clock);
  await log.getByRole('button', { name: 'Cerrar' }).click();
  await command(page, 'Reanudar encuentro').click();
  await waitParty(page);
  expect((await read(page)).combat.history).toEqual(before.history);
});
