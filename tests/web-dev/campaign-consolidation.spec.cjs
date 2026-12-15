/* global localStorage */
const { test, expect } = require('@playwright/test');

const choice = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const action = (page, name) =>
  page.locator('#j04-controls').getByRole('button', { name, exact: true });
const save = (page) =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem('cenizas-web-dev:consolidated:cenizas-campaign-v2')),
  );

async function interact(page, label) {
  await expect(page.locator('#interact')).toHaveText(label);
  await page.locator('#interact').click();
}

async function approach(page, label, x, y, encounter) {
  const interactButton = page.locator('#interact');
  if ((await interactButton.textContent()) === label) return;
  const from = await page.locator('#scene').evaluate((stage) => ({
    x: Number(stage.dataset.footX),
    y: Number(stage.dataset.footY),
  }));
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const scale = (box.width * 0.4) / Math.max(1, Math.hypot(x - from.x, y - from.y));
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  try {
    await page.mouse.move(center.x + (x - from.x) * scale, center.y + (y - from.y) * scale);
    if (encounter) {
      await expect
        .poll(
          async () =>
            (await interactButton.textContent()) === label || (await encounter.isVisible()),
          { timeout: 15000 },
        )
        .toBe(true);
    } else await expect(interactButton).toHaveText(label);
  } finally {
    await page.mouse.up();
  }
}

async function defeatEcho(page) {
  const victory = action(page, 'Continuar');
  for (let turn = 0; turn < 12; turn++) {
    const attack = action(page, 'Atacar');
    const end = action(page, 'Terminar turno');
    const potion = action(page, 'Poción');
    await expect(attack.or(victory)).toBeVisible();
    if (await victory.isVisible()) return;
    if (
      (await save(page)).combat.units.find((unit) => unit.id === 'hero').hp <= 5 &&
      (await potion.isVisible())
    )
      await potion.click();
    else if (await action(page, 'Aislar foco').isVisible())
      await action(page, 'Aislar foco').click();
    else await attack.click();
    await expect(end.or(victory)).toBeVisible();
    if (await victory.isVisible()) return;
    await end.click();
  }
  await expect(victory).toBeVisible();
}

test('Juego nuevo supera el Eco, el Custodio y el primer cruce del Libro II', async ({
  page,
}, info) => {
  test.skip(
    !['desktop', 'mobile-390'].includes(info.project.name),
    'Recorridos dirigidos en escritorio y móvil vertical',
  );
  test.setTimeout(240000);
  page.setDefaultTimeout(15000);
  const start = Date.now();
  await page.goto('/');
  await page.locator('#consolidated-link').click();
  await page.waitForURL(/\/game\/(?:index\.html)?$/);
  await page.waitForLoadState('load');
  await choice(page, 'Juego nuevo').click();
  await choice(page, 'Continuar al creador').click();
  const creator = page.locator('#sheet-frame').contentFrame();
  await creator.locator('[data-simple-archetype="guardia"]').click();
  await creator.locator('#simple-start').click();
  await page.getByRole('button', { name: 'Conversar con Elara' }).click();
  await choice(page, /Mostrar la carta sellada/).click();
  await choice(page, /Sí\. Dice que mi nombre/).click();
  await choice(page, /Iré a buscarlo/).click();
  await choice(page, /Acercarme a la puerta/).click();
  await page.locator('#continue-adventure').click();
  await choice(page, 'Saltar').or(choice(page, 'Explorar la plaza')).first().waitFor();
  if (await choice(page, 'Saltar').isVisible()) await choice(page, 'Saltar').click();
  await choice(page, 'Explorar la plaza').click();
  await expect(page.locator('#interact')).toHaveText('Maela');
  await page.locator('#interact').click();
  await choice(page, /Proteger a los testigos/).click();
  await choice(page, /Pedir que permanezcan juntos/).click();
  await choice(page, 'Tirar dados').click();
  await choice(page, 'Continuar').click();
  await choice(page, /Buscar a Ordan/).click();
  await expect(page.locator('#interact')).toHaveText('Ordan');
  await page.locator('#interact').click();
  await choice(page, 'Prepararme para el encuentro').click();
  await choice(page, 'Comenzar').click();
  await expect(page.locator('#place')).toContainText(/taller/i);
  await expect(page.locator('#battle')).toBeHidden();
  if (info.project.name === 'mobile-390') await action(page, 'Cerrar válvula').tap();
  else await action(page, 'Cerrar válvula').click();
  await expect.poll(async () => (await save(page)).combat?.valve).toBe(true);
  await page.reload();
  await action(page, 'Reanudar encuentro').click();
  expect((await save(page)).combat.valve).toBe(true);
  await action(page, 'Terminar turno').click();
  await defeatEcho(page);
  await action(page, 'Continuar').click();
  await choice(page, 'Bajar a las criptas').click();
  await expect(page.locator('#place')).toHaveText('Las criptas del río');
  await approach(page, 'Puesto de la Vigilia', 530, 615);
  await interact(page, 'Puesto de la Vigilia');
  await choice(page, 'Hablar de Darien y los desaparecidos').click();
  await choice(page, 'Continuar').click();
  const serpent = choice(page, /Enfrentar a Serpiente de vidrio/);
  await approach(page, 'Registro y compuerta', 790, 545, serpent);
  const dice = choice(page, 'Tirar dados');
  const register = page.locator('#interact');
  try {
    await register.click({ timeout: 2000 });
  } catch (error) {
    if (error.name !== 'TimeoutError' || !(await serpent.isVisible())) throw error;
  }
  await expect(serpent.or(dice)).toBeVisible();
  if (await serpent.isVisible()) {
    await serpent.click();
    await defeatEcho(page);
    await action(page, 'Continuar').click();
    await choice(page, 'Continuar por el sendero').click();
    await approach(page, 'Registro y compuerta', 790, 545);
    await interact(page, 'Registro y compuerta');
  }
  await dice.click();
  await choice(page, 'Continuar').click();
  await choice(page, 'Retirar el registro').click();
  await choice(page, 'Enfrentar al Custodio').click();
  await action(page, 'Cerrar rueda').click();
  await action(page, 'Terminar turno').click();
  await action(page, 'Cerrar rueda').click();
  await action(page, 'Continuar').click();
  await choice(page, 'Volver con Elara').click();
  await page.locator('.story-stage').getByRole('button', { name: 'Saltar' }).click();
  await choice(page, 'Ver la secuencia de la plaza').click();
  const cinema = page.locator('#cinematic-c02');
  for (let beat = 0; beat < 4; beat++) {
    await cinema.getByRole('button', { name: 'Continuar' }).click();
  }
  await choice(page, 'Partir al bosque').click();
  await expect(page.locator('#place')).toHaveText('Lindero de Valdara');
  expect((await save(page)).flags).toMatchObject({
    workshop: true,
    custodian: true,
    c02Seen: true,
  });
  await approach(page, 'Mojón de crecida', 280, 827);
  await interact(page, 'Mojón de crecida');
  await choice(page, 'Marcar el nivel').click();
  await approach(page, 'Cabo en el saliente', 330, 792);
  await interact(page, 'Cabo en el saliente');
  await choice(page, 'Pedir ayuda a Elara').click();
  await approach(page, 'Orilla firme', 397, 755);
  await interact(page, 'Orilla firme');
  await choice(page, 'Cruzar el Lindero').click();
  expect((await save(page)).book2.b01Crossing).toEqual({ phase: 'complete', method: 'elara' });
  const duration = Date.now() - start;
  info.annotations.push({
    type: 'duración',
    description: 'Juego nuevo → cruce B01: ' + duration + ' ms',
  });
  console.log('Juego nuevo → cruce B01 (' + info.project.name + '): ' + duration + ' ms');
});
