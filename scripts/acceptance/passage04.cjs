/* global localStorage, document, window, Event */
// Run against the installed, loopback-only kit. Fresh browser, no injected save or dice.
const { chromium, expect } = require('@playwright/test');
const assert = require('node:assert/strict');
const { PORT = 4184, PORTRAIT } = process.env;
const prefix = 'bridge04';
const read = (page) =>
  page.evaluate(
    (p) => JSON.parse(localStorage.getItem('cenizas-web-dev:' + p + ':cenizas-campaign-v2')),
    prefix,
  );
const choice = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const action = (page, name) =>
  page.locator('#j04-controls').getByRole('button', { name, exact: true });
async function interact(page, label) {
  await expect(page.locator('#interact')).toHaveText(label);
  await page.locator('#interact').click({ timeout: 10000 });
}
async function walk(page, waypoints) {
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-x', /[0-9]/);
  await expect(page.locator('#joystick')).toBeVisible();
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  for (const [x, y] of waypoints) {
    for (let pass = 0; pass < 5; pass++) {
      const from = await page.locator('#scene').evaluate((node) => ({
        x: Number(node.dataset.footX),
        y: Number(node.dataset.footY),
      }));
      const distance = Math.hypot(x - from.x, y - from.y);
      if (distance <= 8) break;
      const ratio = (box.width * 0.36) / Math.max(26, distance);
      await page.mouse.move(center.x, center.y);
      await page.mouse.down();
      try {
        await page.mouse.move(center.x + (x - from.x) * ratio, center.y + (y - from.y) * ratio);
        await page.waitForFunction(
          ([x, y]) => {
            const scene = document.getElementById('scene');
            return (
              Math.hypot(x - Number(scene.dataset.footX), y - Number(scene.dataset.footY)) <= 8 ||
              document.querySelector('#story[open] #choices')?.textContent.includes('Enfrentar')
            );
          },
          [x, y],
          { timeout: 15000 },
        );
      } finally {
        await page.mouse.up();
      }
      if (await page.locator('#story').isVisible()) throw Error('Diálogo durante la marcha');
      else break;
    }
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: PORTRAIT ? { width: 390, height: 844 } : { width: 860, height: 412 },
      hasTouch: true,
      isMobile: true,
    });
    page.setDefaultTimeout(17000);
    const tap = async (name) => choice(page, name).tap();
    const route = (pts) => walk(page, pts);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/\.mp3/.test(r.url()) && !r.url().includes('/music/symphony/')) errors.push(r.url());
    });
    await page.goto('http://127.0.0.1:' + PORT + '/');
    await page.locator('#rebuild-link').click();
    await page.waitForURL(/\/game\/(?:index\.html)?$/);
    await tap('Juego nuevo');
    await tap('Continuar al creador');
    const creator = page.locator('#sheet-frame').contentFrame();
    await creator.locator('[data-simple-archetype="guardia"]').click();
    await creator.locator('#simple-start').click();
    await page.getByRole('button', { name: 'Conversar con Elara' }).click();

    await choice(page, /Mostrar la carta/).waitFor();
    await tap(/Mostrar la carta sellada/);
    await tap(/Sí\. Dice que mi nombre/);
    await tap(/Iré a buscarlo/);
    await tap(/Acercarme a la puerta/);
    await page.locator('#continue-adventure').click();
    await choice(page, 'Saltar').or(choice(page, 'Explorar la plaza')).first().waitFor();
    if (await choice(page, 'Saltar').isVisible()) await tap('Saltar');
    await tap('Explorar la plaza');
    {
      await expect(page.locator('#interact')).not.toHaveText('Maela');
      await route([
        [599, 778],
        [520, 733],
        [518, 662],
      ]);
    }
    await interact(page, 'Maela');
    await tap('Ir al portal de los tintoreros');
    await route([
      [454, 633],
      [462, 546],
      [529, 495],
    ]);
    await interact(page, 'Hablar con la vecina');
    await tap('Acompañarla sin tomar declaración');
    await route([
      [475, 540],
      [413, 619],
    ]);
    await interact(page, 'Entrar en la botica');
    await tap('Continuar');
    await route([[474, 623]]);
    await interact(page, 'Maela');
    await tap(/Proteger a los testigos/);
    await tap(/Pedir que permanezcan juntos/);
    await tap('Tirar dados');
    await choice(page, 'Continuar').waitFor();
    await tap('Continuar');
    if ((await read(page)).flags.statement === 'pending') await tap('Ofrecer una firma reservada');
    await tap(/Buscar a Ordan/);
    {
      if ((await read(page)).place !== 'plaza') throw Error('viaje remoto');
      await route([
        [520, 765],
        [514, 843],
        [430, 858],
      ]);
      await interact(page, 'Taller de Ordan');
      await route([
        [804, 755],
        [685, 659],
        [660, 581],
      ]);
    }
    await interact(page, 'Ordan');
    await tap('Seguir la tubería hasta la válvula');
    await tap('Prepararme para el encuentro');
    await tap('Comenzar');
    await action(page, 'Atacar').or(action(page, 'Reanudar encuentro')).waitFor();

    await action(page, 'Cerrar válvula').tap();
    await page.waitForFunction(
      (p) => JSON.parse(localStorage.getItem(p)).combat?.valve,
      'cenizas-web-dev:bridge04:cenizas-campaign-v2',
    );
    const hp = (s) => s.combat.units.map((u) => u.hp);
    const before = await read(page);
    await page.reload();
    await action(page, 'Reanudar encuentro').waitFor();
    assert.deepEqual(hp(await read(page)), hp(before));
    await action(page, 'Reanudar encuentro').tap();
    const attack = action(page, 'Atacar'),
      win = action(page, 'Continuar');
    await attack.waitFor();
    await action(page, 'Defender').tap();
    // Reproduce a visible page losing focus in the middle of a turn.
    await page.waitForTimeout(1380);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await action(page, 'Reanudar encuentro').tap();
    for (let turn = 0; turn < 48; turn++) {
      await attack.or(win).waitFor({ timeout: 9000 });
      if (await win.isVisible()) break;
      await attack.tap();
      for (const label of ['Precisar', 'Bloquear']) {
        const input = page.locator('#j04-controls button').filter({ hasText: label });
        try {
          await input.waitFor({ timeout: label === 'Precisar' ? 900 : 1640 });
        } catch (err) {
          if (err.name !== 'TimeoutError') throw err;
          continue;
        }
        await page.keyboard.press('Space');
      }
    }
    await win.tap();
    await page.locator('#story button.close').click();
    await page.reload();
    await page.locator('#scene[data-foot-x]').waitFor();
    const s = await read(page);
    assert.equal(s.place, 'taller');
    assert.equal(s.flags.workshop, true);
    assert.equal(s.combat, null);
    assert.deepEqual(errors, []);
    console.log('PASS', page.viewportSize(), 'Juego nuevo → Eco → taller, foco y dos recargas');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
