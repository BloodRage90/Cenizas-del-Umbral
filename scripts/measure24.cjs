/* global window, document, performance, requestAnimationFrame */
const { chromium } = require('@playwright/test');
const { openPage, maps } = require('./living-review.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const [mode, resolution, backend] = process.argv.slice(2);
async function measure(browser, p, label, round, ready) {
  const session = await browser.newBrowserCDPSession();
  const { processInfo } = await session.send('SystemInfo.getProcessInfo');
  await session.detach();
  const pss = processInfo.map(({ id }) => {
    try {
      return Number(
        fs.readFileSync('/proc/' + id + '/smaps_rollup', 'utf8').match(/^Pss:\s+(\d+)/m)[1],
      );
    } catch {
      return 0;
    }
  });
  const result = await p.evaluate(async () => {
    const frames = [],
      sc = window.qa;
    let start = performance.now(),
      distance = 0,
      x = sc.hero.x,
      y = sc.hero.y;
    for (let i = 0; i < 150; i++) {
      await new Promise(requestAnimationFrame);
      const now = performance.now();
      frames.push(now - start);
      start = now;
      distance += Math.hypot(sc.hero.x - x, sc.hero.y - y);
      x = sc.hero.x;
      y = sc.hero.y;
    }
    frames.sort((a, b) => a - b);
    const textures = new Set(
      Object.values(sc.textures.list).flatMap((t) => t.source.map((s) => s.image)),
    );
    return {
      backend: sc.game.renderer.type === 2 ? 'WebGL' : 'Canvas',
      distance: Math.round(distance),
      p50: frames[74],
      p95: frames[142],
      p99: frames[148],
      textures: [...textures].reduce((n, img) => n + 4 * (img?.width || 0) * (img?.height || 0), 0),
      transfer: performance.getEntriesByType('resource').reduce((n, r) => n + r.transferSize, 0),
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      combat: document.body.classList.contains('fighting'),
    };
  });
  console.log(
    JSON.stringify({
      mode,
      width: p.viewportSize().width,
      label,
      round,
      ready,
      pssKiB: pss.reduce((a, b) => a + b),
      proc: pss.length,
      measured: pss.filter(Boolean).length,
      ...result,
    }),
  );
  assert(!result.overflow);
  if (label === 'marcha') assert(result.distance > 60);
  if (label === 'combate') assert(result.combat);
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    args:
      backend === 'gl'
        ? ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader']
        : ['--disable-webgl'],
  });
  try {
    for (const [width, height] of [
      [1280, 720],
      [844, 390],
      [667, 375],
      [390, 844],
    ]) {
      if (resolution && resolution !== String(width)) continue;
      const page = await openPage(browser, mode, 'plaza', width, height, mode === 'R');
      for (let i = 0; i < 2; i++) {
        let ready = page.readyMs;
        if (i) {
          await page.reload();
          await page.waitForFunction(
            () => window.qa?.hero && document.querySelector('#loading').hidden,
          );
          ready = await page.evaluate(() => Math.round(performance.now()));
          await page.keyboard.press('Shift');
          await page.waitForTimeout(850);
        }
        await measure(browser, page, 'reposo', i, ready);
        const key = i ? 'ArrowLeft' : 'ArrowRight';
        await page.keyboard.down(key);
        await measure(browser, page, 'marcha', i, ready);
        await page.keyboard.up(key);
      }
      await page.close();
      maps.bosque = [823, 630];
      const p = await openPage(browser, mode, 'bosque', width, height, mode === 'R');
      await p.locator('#interact').click();
      await p.getByRole('button', { name: /^Enfrentar/ }).click();
      await p.getByRole('button', { name: /Yo controlo a Elara/ }).click();
      await p.waitForTimeout(900);
      for (const [i, name] of ['cerámica', 'pizarra'].entries()) {
        const button = p.getByRole('button', { name: new RegExp('Aislar foco de ' + name) });
        if ((await button.isVisible()) && (await button.isEnabled())) await button.click();
        await measure(browser, p, 'combate', i, p.readyMs);
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
