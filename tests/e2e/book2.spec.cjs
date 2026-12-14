/* global localStorage, crypto, navigator, document */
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

async function claimJ04(page, victory, watchC03 = false) {
  await action(page, 'Continuar').click();
  await expect(page.locator('#speaker')).toHaveText('El Nudo se deshace');
  expect((await readSave(page)).book2.c03).toEqual({ version: 1, status: 'pending', beat: null });
  if (watchC03) {
    await choice(page, 'Ver C03 · Las voces no saben responder').click();
    const cinema = page.locator('#cinematic-c03');
    const next = cinema.getByRole('button', { name: 'Continuar', exact: true });
    const narration = cinema.locator('[aria-live=polite]');
    await expect(narration).toHaveCount(1);
    await expect(cinema.locator('canvas.c01-actor.hero')).toBeVisible();
    await expect(cinema.locator('canvas.c01-actor.elara')).toBeVisible();
    await expect(cinema.locator('canvas.c01-actor.iria')).toHaveCount(0);
    await cinema.getByRole('button', { name: 'Pausar', exact: true }).click();
    await expect(cinema.locator('.c01-scene')).toHaveAttribute('data-paused', 'true');
    await cinema.getByRole('button', { name: 'Reanudar', exact: true }).click();
    await expect(cinema.locator('.c01-scene')).toHaveAttribute('data-paused', 'false');
    await page.keyboard.press('ArrowRight');
    await expect(cinema.getByRole('heading')).toHaveText('Las palabras del claro');
    expect((await readSave(page)).book2.c03).toMatchObject({ status: 'pending', beat: 1 });
    await page.reload();
    await choice(page, 'Reanudar C03').click();
    await expect(cinema.getByRole('heading')).toHaveText('Las palabras del claro');
    expect((await readSave(page)).position).toEqual({ x: 900, y: 635 });
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cinema.getByRole('heading')).toHaveText('Una pregunta pendiente');
    await page.keyboard.press('Space');
    await expect(cinema.getByRole('heading')).toHaveText('El camino al monasterio');
    await next.click();
  } else {
    await choice(page, 'Ver C03 · Las voces no saben responder').click();
    const skip = page.locator('#cinematic-c03').getByRole('button', { name: 'Saltar escena' });
    if ((await page.evaluate(() => navigator.maxTouchPoints)) > 0) {
      await skip.tap();
    } else {
      await skip.click();
    }
  }
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#interact')).not.toHaveText(/Nudo/);
  const state = await readSave(page);
  expect(state.combat).toBeNull();
  expect(state.place).toBe('bosque');
  expect(state.position).toEqual({ x: 900, y: 635 });
  expect(state.book2.c03).toEqual({ version: 1, status: watchC03 ? 'completed' : 'skipped' });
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
  await claimJ04(page, 'foci', true);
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
  const save = await readSave(page);
  expect(save.book2.j04Closure).toBeUndefined();
  expect(save.book2.c03).toBeUndefined();
  expect(save.position).toEqual({ x: 800, y: 930 });
});

async function followPath(page, waypoints) {
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const radius = box.width * 0.32;
  for (const [x, y] of waypoints) {
    const current = await page.locator('#scene').evaluate((element) => ({
      x: Number(element.dataset.footX),
      y: Number(element.dataset.footY),
    }));
    const distance = Math.hypot(x - current.x, y - current.y);
    if (distance <= 8) continue;
    const scale = radius / Math.max(26, distance);
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    try {
      await page.mouse.move(center.x + (x - current.x) * scale, center.y + (y - current.y) * scale);
      // Sample the visible actor on the browser's frame rather than repeatedly
      // writing the save and issuing pointer events over the test transport.
      await page.waitForFunction(
        ([tx, ty]) => {
          const stage = document.getElementById('scene');
          return (
            Math.hypot(tx - Number(stage.dataset.footX), ty - Number(stage.dataset.footY)) <= 8
          );
        },
        [x, y],
        { timeout: 8000 },
      );
    } finally {
      await page.mouse.up();
    }
  }
}

test('C03 corrige la posición histórica y permite caminar del Nudo al Monasterio', async ({
  page,
}) => {
  await loadCheckpoint(
    page,
    {
      place: 'bosque',
      position: { x: 778, y: 896 },
      items: ['Amuleto del foco'],
      book2: {
        j04Closure: { version: 1, victory: 'damage' },
        c03: { version: 1, status: 'pending', beat: 2 },
      },
    },
    // The separate willow encounter is already cleared in this segment fixture.
    { forest: true, willowSpirit: true },
  );
  await expect(choice(page, 'Reanudar C03')).toBeVisible();
  expect((await readSave(page)).position).toEqual({ x: 900, y: 635 });
  await choice(page, 'Omitir C03 y continuar al mirador').click();
  await followPath(page, [
    [1040, 667],
    [1080, 688],
    [1160, 726],
    [1290, 690],
    [1390, 651],
    [1500, 580],
    [1490, 520],
    [1450, 472],
    [1400, 435],
  ]);
  await interact(page, 'Mirador del monasterio');
  await choice(page, 'Continuar al monasterio').click();
  await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  const save = await readSave(page);
  expect(save.position).toEqual({ x: 800, y: 930 });
  expect(save.book2.c03.status).toBe('skipped');
  expect(save.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
  const cinema = page.locator('#cinematic-c03');
  await expect(cinema).toHaveCount(0);
  await page.locator('#journal').click();
  await choice(page, 'Volver a ver C03 · Las voces no saben responder').click();
  await expect(cinema.getByRole('heading')).toHaveText('Las voces no saben responder');
  await cinema.getByRole('button', { name: 'Saltar escena' }).click();
  await expect(page.locator('#journal')).toBeFocused();
  expect(await readSave(page)).toMatchObject({
    place: 'monasterio',
    position: { x: 800, y: 930 },
    book2: save.book2,
  });
});
