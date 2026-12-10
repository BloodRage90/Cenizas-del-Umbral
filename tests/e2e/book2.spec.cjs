/* global localStorage, crypto */
const { test, expect } = require('@playwright/test');
const R = require('../../dist/combat.js');

const key = 'cenizas-campaign-v2';
const readSave = (page) => page.evaluate((name) => JSON.parse(localStorage.getItem(name)), key);
const choice = (page, name) => page.getByRole('button', { name, exact: true });
const action = (page, name) =>
  page.locator('#combat-actions').getByRole('button', { name, exact: true });

async function loadCheckpoint(page, fields, flags) {
  // A static resource gives us the game origin before any checkpoint autosaves run.
  await page.goto('/hero-atlas.json');
  const character = { ...R.defaults, playableId: 'guardia', subclass: 'Guardia', gender: 'Hombre' };
  const state = {
    ...R.fresh(),
    quickCombat: true,
    timingMode: 'off',
    ...fields,
    flags: {
      intro: true,
      custodian: true,
      elara: true,
      c02Seen: true,
      forestUnlocked: true,
      combatTutorialSeen: true,
      ...flags,
    },
  };
  // Seed at the entrance to each segment. Progress and rewards are earned through the UI.
  await page.evaluate(
    ({ key, state, character }) => {
      localStorage.setItem(key, JSON.stringify(state));
      localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
      localStorage.setItem('cenizas-music-enabled', 'false');
      localStorage.setItem('cenizas-effects-volume', '0');
    },
    { key, state, character },
  );
  // Repeatable attack rolls across reloads. Preserve the browser RNG for other callers.
  await page.addInitScript(() => {
    const random = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (array) => {
      if (array instanceof Uint32Array && array.length === 1) {
        array[0] = 18;
        return array;
      }
      return random(array);
    };
  });
  await page.goto('/chapter.html');
  await expect(page.locator('#loading')).toBeHidden();
}

async function interact(page, label) {
  const button = page.locator('#interact');
  await expect(button).toHaveText(label);
  await button.click();
}

test('B01 cruza el Lindero por el cabo tras recargar a mitad', async ({ page }) => {
  await loadCheckpoint(page, { place: 'lindero', position: { x: 280, y: 827 } }, {});
  await interact(page, 'Mojón de crecida');
  await choice(page, 'Marcar el nivel').click();
  await interact(page, 'Cabo en el saliente');
  await choice(page, 'Recuperar el gancho').click();
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  await interact(page, 'Extremo del cabo');
  await choice(page, 'Asegurar el cabo').click();
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowUp');
  try {
    await expect(page.locator('#interact')).toHaveText('Orilla firme');
  } finally {
    await page.keyboard.up('ArrowUp');
    await page.keyboard.up('ArrowRight');
  }
  await interact(page, 'Orilla firme');
  await choice(page, 'Cruzar el Lindero').click();
  expect((await readSave(page)).book2.b01Crossing).toEqual({ phase: 'complete', method: 'self' });
  await page.reload();
  await expect(page.locator('#quest')).toContainText('Examina la muesca seca');
  expect(
    (await readSave(page)).log.filter((line) => line.includes('cruzaste el Lindero')),
  ).toHaveLength(1);
});

async function startJ04(page) {
  await loadCheckpoint(
    page,
    { place: 'bosque', level: 2, position: { x: 900, y: 635 } },
    { forest: true },
  );
  await interact(page, 'El Nudo de los Susurros · opcional');
  await choice(page, 'Enfrentar al Nudo').click();
  await choice(page, 'Yo controlo a Elara').click();
  await expect(page.locator('#warning')).toContainText('Aísla los focos');
}

async function claimJ04(page, victory) {
  await action(page, 'Continuar').click();
  await expect(page.locator('#speaker')).toHaveText('El Nudo se deshace');
  await choice(page, 'Continuar al mirador').click();
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#interact')).not.toHaveText(/Nudo/);
  const state = await readSave(page);
  expect(state.combat).toBeNull();
  expect(state.book2.j04Closure).toMatchObject({ victory, artStatus: 'provisional' });
  expect(state.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
  expect(state.gold).toBe(24);
  expect(state.log.filter((line) => line.includes('Botín del encuentro: +12 Brasas'))).toHaveLength(
    1,
  );
}

test('J04 muestra avisos en silencio y permite aislar los focos tras recargar', async ({
  page,
}) => {
  await startJ04(page);
  await action(page, 'Aislar foco de cerámica').click();
  await action(page, 'Terminar turno').click();
  await action(page, 'Terminar turno').click();
  await expect(page.locator('#warning')).toHaveText('El Nudo prepara un barrido de raíces.');
  await page.reload();
  await expect(page.locator('#warning')).toHaveText('El Nudo prepara un barrido de raíces.');
  expect((await readSave(page)).combat.j04Foci).toEqual(['ceramica']);
  await action(page, 'Aislar foco de pizarra').click();
  await claimJ04(page, 'foci');
});

test('J04 puede resolverse por daño sin aislar focos', async ({ page }) => {
  await startJ04(page);
  const attack = action(page, 'Atacar');
  const endTurn = action(page, 'Terminar turno');
  const victory = action(page, 'Continuar');
  for (let turn = 0; turn < 12; turn++) {
    await expect(attack.and(page.locator(':enabled')).or(victory)).toBeVisible();
    if (await victory.isVisible()) break;
    await attack.click();
    await expect(attack.and(page.locator(':disabled')).or(victory)).toBeVisible();
    if (await victory.isVisible()) break;
    await endTurn.click();
  }
  await claimJ04(page, 'damage');
});

test('el sendero al Monasterio permite dejar J04 pendiente', async ({ page }) => {
  await loadCheckpoint(
    page,
    { place: 'bosque', level: 2, position: { x: 1400, y: 435 } },
    { forest: true },
  );
  await interact(page, 'Mirador del monasterio');
  await choice(page, 'Continuar al monasterio').click();
  await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
  expect((await readSave(page)).book2.j04Closure).toBeUndefined();
});
