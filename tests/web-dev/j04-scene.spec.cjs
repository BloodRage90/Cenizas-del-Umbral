/* global window, document, localStorage, sessionStorage, crypto, Event, KeyboardEvent, MutationObserver */
const { test, expect } = require('@playwright/test');
const Nav = require('../../dist/navigation.js');
const fs = require('node:fs');

const chapter = fs.readFileSync('dist/chapter.js', 'utf8');
const forestIndex = chapter.indexOf(' bosque:{name:');
const room = new Function(
  'return ({' + chapter.slice(forestIndex, chapter.indexOf('\n};', forestIndex)) + '}).bosque',
)();

const currentSave = (page) =>
  page.evaluate(() =>
    JSON.parse(sessionStorage.getItem('cenizas-web-dev:scenario:cenizas-campaign-v2')),
  );

async function openForest(page, mode) {
  await page.goto('/');
  await page.locator('#hero').selectOption('guardia');
  await page.locator('#scenario').selectOption('bosque');
  await page.locator('#forest-mode').selectOption(mode);
  await page.getByRole('button', { name: 'Entrar al escenario' }).click();
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#place')).toHaveText('Bosque de los Susurros');
}

async function begin(page) {
  await expect(page.locator('#interact')).toHaveText(/El Nudo/);
  await page.locator('#interact').click();
  await page.getByRole('button', { name: 'Enfrentar al Nudo' }).click();
  await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
}

async function nextPartyTurn(page) {
  const panel = page.locator('#j04-controls');
  await expect(panel).toHaveAttribute('data-phase', 'selection');
  await expect(panel.getByRole('button', { name: 'Terminar turno' })).toBeVisible();
}

test('J04 se resuelve sobre el mismo lienzo, restaura la sesión y conserva la arena alternativa', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    const native = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (out) => {
      if (out instanceof Uint32Array && out.length === 1) {
        out[0] = 2026;
        return out;
      }
      return native(out);
    };
  });
  await openForest(page, 'scene');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.evaluate(() => {
    localStorage.setItem('cenizas-campaign-v2', 'histórica');
    window.startingCanvas = document.querySelector('#scene canvas');
  });
  const panel = page.locator('#j04-controls');
  await expect(page.locator('#scene')).toHaveAttribute('data-j04', 'visible');
  await begin(page);
  await nextPartyTurn(page);
  await expect(page.locator('#scene')).toHaveAttribute('data-j04', 'active');
  await expect(page.locator('#battle')).toBeHidden();
  expect(
    await page.evaluate(() => document.querySelector('#scene canvas') === window.startingCanvas),
  ).toBe(true);
  const opening = await currentSave(page);
  for (const point of Object.values(opening.combat.j04Scene.formation)) {
    expect(Nav.walkable(room, point.x, point.y)).toBe(true);
  }
  await page.evaluate(() => {
    const stage = document.querySelector('#j04-controls');
    new MutationObserver((_, observer) => {
      if (stage.dataset.phase !== 'anticipation') return;
      observer.disconnect();
      window.dispatchEvent(new Event('pagehide'));
    }).observe(stage, { attributes: true, attributeFilter: ['data-phase'] });
  });
  const focus = panel.getByRole('button', { name: 'Aislar foco de cerámica' });
  if (testInfo.project.name === 'mobile-390') await focus.tap();
  else await focus.click();
  await expect(panel.getByRole('button', { name: 'Reanudar encuentro' })).toBeVisible();
  const id = (await currentSave(page)).combat.j04Scene.clock.pending.id;
  await page.reload();
  await expect(panel.getByRole('button', { name: 'Reanudar encuentro' })).toBeVisible();
  expect((await currentSave(page)).combat.j04Scene.clock.pending.id).toBe(id);
  await panel.getByRole('button', { name: 'Reanudar encuentro' }).click();
  await expect(panel).toHaveAttribute('data-receipt', id);
  expect((await currentSave(page)).combat.j04Foci).toEqual(['ceramica']);
  await nextPartyTurn(page);
  await panel.getByRole('button', { name: 'Terminar turno' }).click();
  await nextPartyTurn(page);
  await panel.getByRole('button', { name: 'Aislar foco de pizarra' }).click();
  await panel.getByRole('button', { name: 'Continuar', exact: true }).click();
  await expect(panel).toBeHidden();
  await page.getByRole('button', { name: 'Omitir C03 y continuar al mirador' }).click();
  const closed = await currentSave(page);
  expect(closed.book2.j04Closure.victory).toBe('foci');
  expect(closed.gold).toBe(opening.gold + 12);
  expect(closed.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
  expect(closed.position).toEqual({ x: 900, y: 635 });
  await page.reload();
  await expect(page.locator('#loading')).toBeHidden();
  const reloaded = await currentSave(page);
  expect(reloaded.gold).toBe(closed.gold);
  expect(reloaded.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
  expect(await page.evaluate(() => localStorage.getItem('cenizas-campaign-v2'))).toBe('histórica');
  expect(errors).toEqual([]);

  if (testInfo.project.name === 'desktop') {
    await openForest(page, 'arena');
    await begin(page);
    await expect(page.locator('#battle')).toBeVisible();
    await expect(panel).toBeHidden();
    expect((await currentSave(page)).combat.j04Scene).toBeUndefined();
  }
});

test('el contacto enemigo admite bloqueo e interrupción desde el teclado', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'El mismo contrato de reloj se prueba una vez por teclado',
  );
  await page.addInitScript(() => {
    const native = crypto.getRandomValues.bind(crypto);
    crypto.getRandomValues = (out) => {
      if (out instanceof Uint32Array && out.length === 1) {
        out[0] = 2026;
        return out;
      }
      return native(out);
    };
  });
  await openForest(page, 'scene');
  await begin(page);
  const panel = page.locator('#j04-controls');
  await page.evaluate(() => {
    window.pilotInputs = [];
    const stage = document.querySelector('#j04-controls');
    new MutationObserver(() => {
      if (
        stage.dataset.actor !== 'enemy' ||
        stage.dataset.phase !== 'reaction' ||
        stage.dataset.reaction !== 'block'
      )
        return;
      const key = stage.dataset.interruptible === 'true' ? 'KeyI' : 'Space';
      if (window.pilotInputs.includes(key)) return;
      window.pilotInputs.push(key);
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { code: key, bubbles: true, cancelable: true }),
      );
    }).observe(stage, { attributes: true, attributeFilter: ['data-phase', 'data-reaction'] });
  });
  for (let i = 0; i < 5; i++) {
    await nextPartyTurn(page);
    if (
      (await currentSave(page)).combat.history.some((line) => line.includes('Carga interrumpida'))
    )
      break;
    await panel.getByRole('button', { name: 'Terminar turno' }).click();
  }
  const history = (await currentSave(page)).combat.history.join('\n');
  expect(history).toMatch(/bloqueo normal|Bloqueo normal|Bloqueo perfecto/i);
  expect(history).toContain('Carga interrumpida');
  expect(await page.evaluate(() => window.pilotInputs)).toEqual(['Space', 'KeyI']);
});
