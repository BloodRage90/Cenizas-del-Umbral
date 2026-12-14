/* global sessionStorage, localStorage, window, Event */
const { test, expect } = require('@playwright/test');

const checkpoint = (page) =>
  page.evaluate(() => JSON.parse(sessionStorage.getItem('cenizas-combat-lab-timeline-v1')));

test('el laboratorio compara reglas e iniciativa y reanuda una acción por teclado o táctil', async ({
  page,
}, testInfo) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/labs/combat.html');
  await page.evaluate(() => localStorage.setItem('cenizas-campaign-v2', 'original'));
  await page.locator('#elara').selectOption('manual');
  await page.locator('#initiative').selectOption('rolled');
  const begin = page.getByRole('button', { name: 'Iniciar encuentro' });
  await begin.click();
  const order = await page.locator('#turnStrip .turn').allTextContents();
  await expect(page.locator('#log')).toContainText('Bruto micelial · iniciativa');
  await page.locator('#engine').selectOption('timeline');
  await begin.click();
  const controls = page.locator('#timeline-controls');
  await expect(page.locator('#turnStrip .turn')).toHaveText(order);
  await expect(page.locator('#timeline-stage canvas')).toBeVisible();
  await expect(controls).toHaveAttribute('data-phase', 'selection');

  // For input and recovery, the fixed order starts on the protagonist.
  await page.getByRole('button', { name: 'Restablecer' }).click();
  await page.locator('#initiative').selectOption('lab');
  await begin.click();
  const attack = page.getByRole('button', { name: 'Atacar', exact: true });
  if (testInfo.project.name === 'mobile-390') await attack.tap();
  else await attack.click();
  await expect(controls).toHaveAttribute('data-phase', 'anticipation');
  const id = await controls.getAttribute('data-action');
  const before = await checkpoint(page);
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  await expect(page.getByRole('button', { name: 'Reanudar' })).toBeVisible();
  await page.reload();
  await expect(controls).toHaveAttribute('data-action', id);
  await expect(page.getByRole('button', { name: 'Reanudar' })).toBeVisible();
  expect((await checkpoint(page)).combat).toEqual(before.combat);
  await page.getByRole('button', { name: 'Reanudar' }).click();
  if (testInfo.project.name === 'desktop') {
    await expect(controls).toHaveAttribute('data-phase', 'reaction');
    await page.keyboard.press('Space');
    await expect(page.locator('#phase')).toContainText('Entrada registrada');
  }
  await expect(controls).toHaveAttribute('data-receipt', id);
  await expect(controls).toHaveAttribute('data-phase', 'selection');
  const once = await checkpoint(page);
  expect(once.actions).toBe(1);
  await page.reload();
  expect((await checkpoint(page)).combat).toEqual(once.combat);
  expect(await page.evaluate(() => localStorage.getItem('cenizas-campaign-v2'))).toBe('original');
  await page.getByRole('button', { name: 'Reanudar' }).click();
  await page.getByRole('button', { name: 'Terminar turno' }).click();
  await expect(page.getByRole('button', { name: 'Atacar', exact: true })).toBeEnabled();
  await expect(page.locator('#status')).toContainText('Elara');
  await page.getByRole('button', { name: 'Elara · atacar' }).click();
  await expect(controls).toHaveAttribute('data-phase', 'selection');

  await page.getByRole('button', { name: 'Restablecer' }).click();
  await page.locator('#elara').selectOption('auto');
  await begin.click();
  await page.getByRole('button', { name: 'Terminar turno' }).click();
  await expect(page.getByRole('button', { name: 'Iniciar turno enemigo' })).toBeEnabled();
  expect((await checkpoint(page)).actions).toBe(2);
  expect(errors).toEqual([]);
});
