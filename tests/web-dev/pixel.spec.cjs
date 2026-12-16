/* global document */
const { test, expect } = require('@playwright/test');

test('compara el arte con la misma cámara y sincroniza cuatro direcciones', async ({
  page,
  context,
}, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: /Estándar pixel/ }).click();
  const stage = page.locator('#stage');
  await expect(stage).toHaveAttribute('data-ready', 'true');
  await expect(stage.locator('canvas')).toBeVisible();
  await expect(page.locator('#info')).toContainText(/Cámara ×0\.8[23]/);
  await expect(stage).toHaveAttribute('data-edition', 'after');
  const initial = await stage.screenshot();

  await page.locator('#edition').selectOption('before');
  await expect(page.locator('#filter')).toHaveValue('linear');
  await expect(stage).toHaveAttribute('data-edition', 'before');
  await expect(stage).toHaveAttribute('data-x', '0.00');
  expect(await stage.screenshot()).not.toEqual(initial);
  await page.locator('#edition').selectOption('after');
  for (const mode of ['linear', 'nearest', 'snap']) {
    await page.locator('#filter').selectOption(mode);
    await expect(stage).toHaveAttribute('data-filter', mode);
  }

  await stage.click({ position: { x: 10, y: 10 } });
  for (const [key, direction, first] of [
    ['ArrowDown', 'down', 0],
    ['ArrowLeft', 'left', 8],
    ['ArrowUp', 'up', 24],
    ['ArrowRight', 'right', 16],
  ]) {
    await page.keyboard.down(key);
    await expect(stage).toHaveAttribute('data-direction', direction);
    await expect(stage).toHaveAttribute(
      'data-frame',
      new RegExp('^(' + Array.from({ length: 6 }, (_, i) => first + 2 + i).join('|') + ')$'),
    );
    await page.keyboard.up(key);
    await expect(stage).toHaveAttribute('data-moving', 'false');
    await expect(stage).toHaveAttribute(
      'data-frame',
      new RegExp('^(' + first + '|' + (first + 1) + ')$'),
    );
  }

  const reset = page.getByRole('button', { name: 'Volver al inicio' });
  await reset.click();
  await expect(stage).toHaveAttribute('data-distance', '0.00');
  await page.getByRole('button', { name: 'Reproducir recorrido' }).click();
  await expect(stage).toHaveAttribute('data-direction', 'right');
  await page.getByRole('button', { name: 'Pausar recorrido' }).click();
  await expect(stage).toHaveAttribute('data-moving', 'false');

  if (testInfo.project.name === 'mobile-390') {
    await reset.click();
    const button = page.getByRole('button', { name: 'Izquierda' });
    await button.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await button.boundingBox();
    expect(width).toBeGreaterThanOrEqual(48);
    expect(height).toBeGreaterThanOrEqual(48);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: x + width / 2, y: y + height / 2 }],
    });
    await expect(stage).toHaveAttribute('data-direction', 'left');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await expect(stage).toHaveAttribute('data-moving', 'false');
    await cdp.detach();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      390,
    );
  }
  expect(errors).toEqual([]);
});

test('18.A · atlas de personas y adversarios', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Comprobación del catálogo');
  const missing = [];
  page.on('response', (r) => {
    if (r.status() >= 400) missing.push(r.url());
  });
  await page.goto('/pixel/');
  await expect(page.locator('#gallery18 article')).toHaveCount(10);
  await expect(page.locator('#bestiary18 article')).toHaveCount(18);
  await page.locator('#step18').click();
  for (let row = 0; row < 8; row++) {
    await page.locator('#pose18').selectOption({ index: row });
    await page.locator('#step18').click();
    await expect(page.locator('#bestiary18 article').first().locator('span').last()).toHaveCSS(
      'background-position',
      '-128px ' + -128 * [0, 0, 1, 2, 3, 4, 5, 1][row] + 'px',
    );
  }
  await page.waitForLoadState('networkidle');
  expect(missing).toEqual([]);
});
