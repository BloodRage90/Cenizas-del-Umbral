const { test, expect } = require('@playwright/test');

test('el laboratorio inicia la arena táctica y ejecuta acciones del motor real', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/art/combat-lab.html');
  await expect(page.locator('#start')).toBeVisible();
  await page.selectOption('#protagonist', 'explorador');
  await page.selectOption('#enemy', 'fungal-brute');
  await page.selectOption('#arenaMode', 'experimental');
  await page.selectOption('#elara', 'manual');
  await page.click('#start');
  await expect(page.locator('#status')).toContainText('arena táctica');
  await expect(page.locator('#turnStrip')).toContainText('Eiren');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.locator('#classAction').scrollIntoViewIfNeeded();
  await expect(page.locator('#classAction')).toBeInViewport();
  await page.click('#classAction');
  for (let turn = 0; turn < 3 && !(await page.locator('#enemyTurn').isEnabled()); turn += 1) {
    await page.click('#endTurn');
  }
  await page.click('#enemyTurn');
  await expect(page.locator('#log')).toContainText('entra en escena');
  expect(errors).toEqual([]);
});

test('el laboratorio mantiene las demos de audio y el guardado aislado', async ({ page }) => {
  await page.goto('/art/combat-lab.html');
  await page.selectOption('#music', 'boss');
  await page.click('#start');
  const key = await page.evaluate(() => globalThis.sessionStorage.getItem('cenizas-combat-lab-v1'));
  expect(key).toContain('"music":"boss"');
  expect(await page.locator('#musicPlayer').getAttribute('src')).toContain('boss-preview.mp3');
});
