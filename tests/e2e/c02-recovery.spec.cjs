const { test, expect } = require('@playwright/test');
const R = require('../../dist/combat.js');

const key = 'cenizas-campaign-v2';
const readSave = page => page.evaluate(keyName => JSON.parse(localStorage.getItem(keyName)), key);

async function load(page, state) {
  await page.goto('/index.html');
  const character = { ...R.defaults, subclass: 'Guardia', gender: 'Hombre' };
  await page.evaluate(({ keyName, payload, character }) => {
    localStorage.setItem(keyName, JSON.stringify(payload));
    localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
  }, { keyName: key, payload: state, character });
  await page.goto('/chapter.html');
  await expect(page.locator('#loading')).toBeHidden();
}

function pendingSave() {
  const state = R.fresh();
  state.place = 'plaza';
  state.flags = { ...state.flags, intro: true, custodian: true, elara: true, c02Pending: true, forestUnlocked: false };
  return state;
}

test('C02 se puede reanudar, omitir y habilita el bosque una sola vez', async ({ page }) => {
  await load(page, pendingSave());
  await expect(page.locator('#interact')).toHaveText(/Elara/);
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Ver la secuencia de la plaza' }).click();
  const cinema = page.locator('#cinematic-c02');
  await expect(cinema).toBeVisible();
  await cinema.getByRole('button', { name: 'Saltar escena' }).click();
  await expect(page.getByRole('button', { name: 'Partir al bosque' })).toBeVisible();
  const after = await readSave(page);
  expect(after.flags).toMatchObject({ c02Seen: true, c02Pending: false, forestUnlocked: true });
  for (const proof of ['Carta sellada', 'Broche personal de Elara', 'Folio de sustitución', 'Registro de traslados', 'Diapasón']) {
    expect(after.items.filter(item => item === proof)).toHaveLength(1);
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
