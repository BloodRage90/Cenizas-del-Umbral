/* global document */
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + (process.env.PORT || 4173) + '/Comparar.html');
    await page.locator('#play').click();
    await page.waitForFunction(
      () =>
        Array.from(document.querySelectorAll('video')).length === 2 &&
        Array.from(document.querySelectorAll('video')).every((v) => v.currentTime > 0.3),
    );
    await page.locator('#play').click();
    await page.locator('#sound').click();
    assert.deepEqual(
      await page.locator('video').evaluateAll((nodes) => nodes.map((v) => v.muted)),
      [false, true],
    );
    const files = new Set();
    const choice = page.locator('#choice');
    for (let i = 0; i < (await choice.locator('option').count()); i++) {
      await choice.selectOption({ index: i });
      await page.waitForFunction(
        () =>
          Array.from(document.querySelectorAll('main img,main video')).every((node) =>
            node.tagName === 'IMG'
              ? node.naturalWidth > 0
              : node.readyState >= 1 && node.duration >= 20 && node.duration <= 30,
          ),
        null,
        { timeout: 12000 },
      );
      const urls = await page
        .locator('main img,main video')
        .evaluateAll((nodes) => nodes.map((v) => v.src));
      assert.equal(urls.length, 2);
      urls.forEach((u) => files.add(u));
    }
    assert.equal(files.size, 46);
    for (const [width, height] of [
      [1280, 720],
      [844, 390],
      [667, 375],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      for (const mode of ['A', 'B', 'AB']) {
        await page.locator('[data-v="' + mode + '"]').click();
        assert.equal(await page.locator('main figure').count(), mode.length);
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
          ),
        );
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      'OK · 46 medios, doble reproducción, cambio de sonido, tres disposiciones y cuatro vistas',
    );
  } finally {
    await browser.close();
  }
})();
