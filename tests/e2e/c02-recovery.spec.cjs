/* global localStorage */
const { test, expect } = require('@playwright/test');
const R = require('../../dist/combat.js');

const key = 'cenizas-campaign-v2';
const readSave = (page) =>
  page.evaluate((keyName) => JSON.parse(localStorage.getItem(keyName)), key);

async function load(page, state) {
  // A static resource gives us the game origin before any checkpoint autosaves run.
  await page.goto('/hero-atlas.json');
  const character = { ...R.defaults, playableId: 'guardia', subclass: 'Guardia', gender: 'Hombre' };
  await page.evaluate(
    ({ keyName, payload, character }) => {
      localStorage.setItem(keyName, JSON.stringify(payload));
      localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
      localStorage.setItem('cenizas-valdara-v1', JSON.stringify({ stage: 3 }));
    },
    { keyName: key, payload: state, character },
  );
  await page.goto('/chapter.html');
  await expect(page.locator('#loading')).toBeHidden();
}

function pendingSave() {
  const state = R.fresh();
  state.place = 'plaza';
  state.flags = {
    ...state.flags,
    intro: true,
    custodian: true,
    elara: true,
    c02Pending: true,
    forestUnlocked: false,
  };
  return state;
}

test('C02 se puede reanudar, omitir y habilita el bosque una sola vez', async ({ page }) => {
  await load(page, pendingSave());
  await expect(page.locator('#interact')).toHaveText(/Elara/);
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Ver la secuencia de la plaza' }).click();
  const cinema = page.locator('#cinematic-c02');
  await expect(cinema).toBeVisible();
  const narration =
    'La compuerta se detiene. En el registro aparecen nombres trasladados al monasterio.';
  await expect(cinema.getByText(narration, { exact: true })).toHaveCount(1);
  await expect(cinema.locator('[aria-live="polite"]')).toHaveText(narration);
  await expect(cinema.locator('canvas.c01-actor.hero')).toHaveAttribute('width', '256');
  await expect(cinema.locator('canvas.c01-actor.elara')).toBeVisible();
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  expect((await readSave(page)).flags).toMatchObject({ c02Pending: true, forestUnlocked: false });
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Ver la secuencia de la plaza' }).click();
  await expect(cinema).toBeVisible();
  await cinema.getByRole('button', { name: 'Saltar escena' }).click();
  await expect(page.getByRole('button', { name: 'Partir al bosque' })).toBeVisible();
  const after = await readSave(page);
  expect(after.flags).toMatchObject({ c02Seen: true, c02Pending: false, forestUnlocked: true });
  for (const proof of [
    'Carta sellada',
    'Broche personal de Elara',
    'Folio de sustitución',
    'Registro de traslados',
    'Diapasón',
  ]) {
    expect(after.items.filter((item) => item === proof)).toHaveLength(1);
  }
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  expect((await readSave(page)).flags.c02Seen).toBe(true);
  await expect(page.locator('#cinematic-c02')).toHaveCount(0);
});

test('un guardado anterior a C02 conserva su ruta ya abierta', async ({ page }) => {
  const legacy = pendingSave();
  legacy.flags = { ...legacy.flags, c02Pending: false, c02Seen: false, forestUnlocked: true };
  await load(page, legacy);
  await expect(page.locator('#quest')).toContainText('Cruzar el bosque con Elara');
  expect((await readSave(page)).flags.forestUnlocked).toBe(true);
});

test('J01 activa la reunión y C02 se completa por teclado antes de partir', async ({ page }) => {
  const state = R.fresh();
  state.place = 'criptas';
  state.position = { x: 790, y: 545 };
  state.quickCombat = true;
  state.timingMode = 'off';
  state.flags = {
    intro: true,
    branchDone: true,
    maelaMet: true,
    workshop: true,
    guard: true,
    searched: true,
    combatTutorialSeen: true,
  };
  await load(page, state);
  await expect(page.locator('#interact')).toHaveText('Registro y compuerta');
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Enfrentar al Custodio' }).click();
  const controls = page.locator('#combat-actions');
  await controls.getByRole('button', { name: 'Cerrar rueda' }).click();
  await controls.getByRole('button', { name: 'Terminar turno' }).click();
  await controls.getByRole('button', { name: 'Cerrar rueda' }).click();
  await controls.getByRole('button', { name: 'Continuar', exact: true }).click();
  expect((await readSave(page)).flags).toMatchObject({
    custodian: true,
    c02Pending: true,
    forestUnlocked: false,
  });
  await page.getByRole('button', { name: 'Volver con Elara' }).click();
  await expect(page.locator('.story-stage')).toContainText('Elara se acerca al registro');
  await page.locator('.story-stage').getByRole('button', { name: 'Saltar' }).click();
  await page.getByRole('button', { name: 'Ver la secuencia de la plaza' }).click();
  const cinema = page.locator('#cinematic-c02');
  await expect(cinema).toBeVisible();
  const next = cinema.getByRole('button', { name: 'Continuar' });
  await expect(next).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(cinema.getByRole('heading')).toHaveText('Pruebas para los vivos');
  await page.keyboard.press('Space');
  await expect(cinema.getByRole('heading')).toHaveText('Una copia más');
  await page.keyboard.press('ArrowRight');
  await expect(cinema.getByRole('heading')).toHaveText('El bosque espera');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Partir al bosque' }).click();
  await expect(page.locator('#place')).toHaveText('Lindero de Valdara');
  expect((await readSave(page)).flags).toMatchObject({
    elara: true,
    c02Seen: true,
    forestUnlocked: true,
  });
});

test('el registro antiguo conserva la prueba, el inventario y la bitácora', async ({ page }) => {
  const state = R.fresh();
  state.place = 'archivo';
  state.position = { x: 980, y: 600 };
  state.flags = { intro: true, archiveOpen: true, maraDeath: true };
  const legacy = 'Registro de defunción de Mara, hija de Sereth';
  state.items = [legacy, 'Diapasón'];
  state.log = [
    legacy +
      ': Registro de defunción · año 47. Mara, hija de Sereth, murió durante la inundación del río.',
    'Otra anotación',
  ];
  await load(page, state);
  await page.locator('#journal').click();
  const paper = page.locator('#paper');
  await expect(paper).toContainText('Mara murió durante la inundación');
  await expect(paper).toContainText('Otra anotación');
  await expect(paper).not.toContainText(/hija|hermana/);
  await page.keyboard.press('Escape');
  await page.locator('#bag').click();
  await expect(paper).toContainText('Registro de defunción de Mara');
  await expect(paper).toContainText('Diapasón');
  await expect(paper).not.toContainText(/hija|hermana/);
  await expect.poll(() => readSave(page)).toMatchObject({ items: state.items, log: state.log });
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('cenizas-valdara-v1')))).toEqual(
    { stage: 3 },
  );
});
