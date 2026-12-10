/* global window, localStorage, Navigator, URL, document, Event */
const { test, expect } = require('@playwright/test');

test('C03 se puede revisar con recursos locales y un mando estándar simulado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', (route) =>
    new URL(route.request().url()).hostname === '127.0.0.1' ? route.continue() : route.abort(),
  );
  await page.addInitScript(() => {
    window.reviewPad = {
      mapping: 'standard',
      buttons: Array.from({ length: 10 }, () => ({ pressed: false })),
    };
    Object.defineProperty(Navigator.prototype, 'getGamepads', {
      value: () => {
        if (!window.reviewPad) throw new Error('Gamepad blocked by embedding policy');
        return [window.reviewPad];
      },
    });
  });
  await page.goto('/c03-review.html');
  const saves = () =>
    page.evaluate(() =>
      ['cenizas-character-v1', 'cenizas-campaign-v2', 'cenizas-valdara-v1'].map((key) =>
        localStorage.getItem(key),
      ),
    );
  const before = await saves();
  const protagonist = page.getByLabel('Protagonista');
  await expect(protagonist.locator('option')).toHaveCount(6);
  await protagonist.selectOption('explorador');
  const play = page.getByRole('button', { name: 'Reproducir C03' });
  await play.click();
  const cinema = page.locator('#cinematic-c03');
  await expect(cinema.locator('.c01-scene-bg')).toHaveCSS('animation-name', 'none');
  const heading = cinema.getByRole('heading');
  await expect(heading).toHaveText('Las voces no saben responder');
  const hold = (index) =>
    page.evaluate((button) => {
      window.reviewPad.buttons[button].pressed = true;
    }, index);
  const release = (index) =>
    page.evaluate((button) => {
      window.reviewPad.buttons[button].pressed = false;
    }, index);
  await hold(9);
  await expect(cinema.getByRole('button', { name: 'Reanudar' })).toBeVisible();
  await release(9);
  await hold(0);
  await expect(heading).toHaveText('Las palabras del claro');
  await release(0);
  await cinema.getByRole('button', { name: 'Continuar' }).click();
  await expect(heading).toHaveText('Una pregunta pendiente');
  await expect(cinema.locator('canvas')).toHaveCount(3);
  await expect(cinema.locator('[aria-live=polite]')).toContainText('Iria anota');
  await hold(1);
  await expect(cinema).toHaveCount(0);
  await expect(play).toBeFocused();
  expect(await saves()).toEqual(before);

  await page.evaluate(() => {
    window.reviewPad = null;
  });
  await play.click();
  await expect(heading).toHaveText('Las voces no saben responder');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(cinema.locator('.c01-scene')).toHaveAttribute('data-paused', 'true');
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(cinema.locator('.c01-scene')).toHaveAttribute('data-paused', 'false');
  await cinema.getByRole('button', { name: 'Saltar escena' }).click();
  await expect(cinema).toHaveCount(0);
});
