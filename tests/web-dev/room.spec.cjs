/* global localStorage, sessionStorage, document */
const { test, expect } = require('@playwright/test');

test('escenario jugable, versión y aislamiento de las dos campañas', async ({
  page,
  request,
}, testInfo) => {
  for (const pathname of [
    '/AGENTS.md',
    '/docs/CONTINUIDAD.md',
    '/artifacts/audio-demos/README.md',
  ]) {
    expect((await request.get(pathname)).status()).toBe(404);
  }
  await page.goto('/');
  const info = await (await request.get('/build-info.json')).json();
  await expect(page.locator('#build-version')).toHaveText(info.branch + ' · ' + info.commit);
  expect(info.commit).toMatch(/^[a-f0-9]{40}$/);
  await expect(page.locator('#hero option')).toHaveCount(6);
  await expect(page.locator('#scenario option')).toHaveCount(14);
  await page.evaluate(() => {
    for (const key of ['cenizas-character-v1', 'cenizas-campaign-v2', 'cenizas-valdara-v1']) {
      localStorage.setItem(key, 'original');
      localStorage.setItem('cenizas-web-dev:campaign:' + key, 'campaña DEV');
    }
  });
  await page.getByLabel('Protagonista').selectOption('sombra');
  await page.getByLabel('Escenario').selectOption('bosque');
  const enter = page.getByRole('button', { name: 'Entrar al escenario' });
  expect((await enter.boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  if (testInfo.project.name === 'mobile-390') await enter.tap();
  else await enter.click();
  await expect(page.locator('#place')).toHaveText('Bosque de los Susurros');
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#name')).toHaveText('Vesper');
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  const stores = await page.evaluate(() => ({
    originals: ['cenizas-character-v1', 'cenizas-campaign-v2', 'cenizas-valdara-v1'].map((key) =>
      localStorage.getItem(key),
    ),
    campaign: ['cenizas-character-v1', 'cenizas-campaign-v2', 'cenizas-valdara-v1'].map((key) =>
      localStorage.getItem('cenizas-web-dev:campaign:' + key),
    ),
    scenario: JSON.parse(sessionStorage.getItem('cenizas-web-dev:scenario:cenizas-campaign-v2')),
    character: JSON.parse(sessionStorage.getItem('cenizas-web-dev:scenario:cenizas-character-v1')),
  }));
  expect(stores.originals).toEqual(Array(3).fill('original'));
  expect(stores.campaign).toEqual(Array(3).fill('campaña DEV'));
  expect(stores.scenario.place).toBe('bosque');
  expect(stores.character.playableId).toBe('sombra');
});

test('combate, cinemática y música cargan desde el mismo paquete', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByLabel('Protagonista').selectOption('explorador');
  await page.getByLabel('Pista').selectOption('bosque');
  await expect(page.locator('#audition')).toHaveAttribute('src', 'game/music/bosque.mp3');
  for (const resource of [
    '/game/music/bosque.mp3',
    '/artifacts/audio-demos/combat-tactical/boss-preview.mp3',
    '/labs/locomotion.html',
  ]) {
    expect((await request.head(resource)).ok()).toBe(true);
  }
  await page.getByRole('link', { name: /Combate/ }).click();
  await expect(page.locator('#protagonist')).toHaveValue('explorador');
  await page.getByRole('button', { name: 'Iniciar encuentro' }).click();
  await expect(page.locator('#result')).toContainText('Combate en curso');
  await page.goBack();
  await page.getByLabel('Protagonista').selectOption('explorador');
  await page.getByRole('link', { name: /Cinemáticas/ }).click();
  await expect(page.locator('#cinema-hero')).toHaveValue('explorador');
  const play = page.getByRole('button', { name: 'C03 · Las voces no saben responder' });
  await play.click();
  await expect(page.locator('#cinematic-c03 canvas.hero')).toBeVisible();
  await page.getByRole('button', { name: 'Saltar escena' }).click();
  await expect(play).toBeFocused();
  await page.getByRole('button', { name: 'La campana del paso' }).click();
  await expect(page.locator('dialog.bell-cinema')).toBeVisible();
  await expect(page.locator('dialog.bell-cinema h2')).toHaveText('Las huellas del carro');
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.bell-cinema')).toHaveCount(0);
});
