/* global window, document, performance, localStorage, requestAnimationFrame, innerWidth */
// Run with two local servers for A and B on 4156 and 4157, respectively.
const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
let origin = 'http://127.0.0.1:4157';
const key = 'cenizas-web-dev:books:cenizas-campaign-v2';
const read = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
async function setup(page, defeated, initial = {}) {
  await page.goto(origin + '/');
  await page.locator(process.env.AV21 === 'B' ? '#roster-link' : '#painted-link').click();
  await page.evaluate(
    ({ key, defeated, initial }) => {
      localStorage.setItem(
        key.replace('campaign-v2', 'character-v1'),
        JSON.stringify({
          name: 'Cael',
          playableId: 'guardia',
          race: 'Humano',
          class: 'Guerrero',
          subclass: 'Guardia',
          gender: 'Hombre',
          base: [16, 14, 14, 12, 10, 8],
        }),
      );
      localStorage.setItem(
        key,
        JSON.stringify({
          v: 2,
          place: 'bosque',
          position: { x: 1400, y: 435 },
          level: 2,
          flags: {
            intro: true,
            elara: true,
            forest: true,
            supplies: true,
            willowSpirit: true,
            marshHag: true,
            drownedKnight: true,
            forestUnlocked: true,
            c02Seen: true,
          },
          items: ['Orden de entrega al monasterio', ...(defeated ? ['Amuleto del foco'] : [])],
          pi: 0,
          blockStreak: 0,
          gold: 24,
          potions: 2,
          log: [],
          book2: {
            route: 'travellers',
            wagon: true,
            water: 'high',
            ...(defeated ? { j04Closure: { version: 1, victory: 'foci' } } : {}),
            c03: { version: 1, status: 'pending', beat: null, exterior: true },
          },
          ...initial,
        }),
      );
    },
    { key, defeated, initial },
  );
  await page.goto(origin + '/game/chapter.html');
}
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    for (const [width, height] of [
      [1280, 720],
      [844, 390],
      [667, 375],
      [390, 844],
    ]) {
      const p = await browser.newPage({
        viewport: { width, height },
        isMobile: width === 390,
        hasTouch: width === 390,
      });
      await p.addInitScript(() => {
        let handler;
        Object.defineProperty(window, 'CenizasAtelier', {
          get: () => handler,
          set: (api) => {
            const foreground = api.foreground;
            api.foreground = (s, ...args) => {
              window.qa = s;
              return foreground(s, ...args);
            };
            handler = api;
          },
        });
      });
      const errors = [];
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(12000);
      const client = await p.context().newCDPSession(p);
      for (const edition of ['A', 'B']) {
        process.env.AV21 = edition;
        origin = 'http://127.0.0.1:' + (edition === 'A' ? 4156 : 4157);
        await setup(p, true);
        const baseline = await read(p);
        for (const round of [0, 1]) {
          if (round) await p.reload();
          await p.getByRole('button', { name: /^Ver C03/ }).waitFor();
          const ready = await p.evaluate(() =>
            [performance.now(), performance.getEntriesByType('navigation')[0].loadEventEnd].map(
              Math.round,
            ),
          );
          await p.waitForTimeout(650);
          await client.send('HeapProfiler.collectGarbage');
          const metrics = await client.send('Runtime.getHeapUsage');
          const session = await browser.newBrowserCDPSession();
          const { processInfo } = await session.send('SystemInfo.getProcessInfo');
          await session.detach();
          const pss = processInfo.map(({ id }) => {
            try {
              return Number(
                require('node:fs')
                  .readFileSync('/proc/' + id + '/smaps_rollup', 'utf8')
                  .match(/^Pss:\s+(\d+)/m)[1],
              );
            } catch {
              return 0;
            }
          });
          const stats = await p.evaluate(async () => {
            const frames = [];
            let t = performance.now();
            for (let i = 0; i < 90; i++) {
              await new Promise(requestAnimationFrame);
              const n = performance.now();
              frames.push(n - t);
              t = n;
            }
            frames.sort((a, b) => a - b);
            const textures = new Set(
              Object.values(window.qa.textures.list).flatMap((t) => t.source.map((s) => s.image)),
            );
            const rgba = Array.from(textures).reduce(
              (sum, img) => sum + 4 * (img?.width || 0) * (img?.height || 0),
              0,
            );
            const download = performance
              .getEntriesByType('resource')
              .reduce((n, r) => n + r.transferSize, 0);
            return {
              rgba,
              download,
              median: frames[45].toFixed(1),
              p95: frames[85].toFixed(1),
              overflow: document.documentElement.scrollWidth > innerWidth,
            };
          });
          console.log(
            width,
            edition,
            round,
            JSON.stringify({
              ready,
              pssKiB: pss.reduce((a, b) => a + b, 0),
              proc: pss.length,
              measured: pss.filter(Boolean).length,
              ...stats,
              ...metrics,
            }),
          );
          assert(!stats.overflow);
        }
        if (edition === 'B') {
          await p.evaluate(() => {
            window.CenizasPrologue.play('C01', { startAt: 1 });
          });
          const intro = p.locator('#cinematic-c01');
          await intro.waitFor();
          assert.equal(await intro.locator('.c01-captions').count(), 0);
          assert.equal(await intro.locator('.c01-text').getAttribute('aria-live'), 'polite');
          await intro.locator('[data-skip-c01]').click();
          await p.evaluate(() => {
            window.CenizasPrologue.play('C02', {
              character: { playableId: 'guardia' },
              startAt: 1,
            });
          });
          const film = p.locator('#cinematic-c02');
          await film.waitFor();
          await p.waitForTimeout(1800);
          await film.locator('[data-pause-c01]').click();
          await p.screenshot({ path: 'plaza-' + width + '.jpg' });
          assert(await film.locator('.maela').isVisible());
          const snap = () => film.locator('.elara').evaluate((e) => e.toDataURL());
          const frozen = await snap();
          await p.waitForTimeout(370);
          assert.equal(frozen, await snap());
          await film.locator('[data-skip-c01]').click();
          await p.evaluate(() => {
            window.CenizasPrologue.play('C02', {
              character: { playableId: 'guardia' },
              startAt: 3,
            });
          });
          await film.waitFor();
          await p.waitForTimeout(2600);
          await p.screenshot({ path: 'exit-' + width + '.jpg' });
          await film.locator('[data-skip-c01]').click();
          for (const link of [
            '#books-link',
            '#books-pixel-link',
            '#vertical-link',
            '#painted-link',
            '#roster-link',
          ]) {
            await p.goto(origin);
            await p.locator(link).click();
            await p.goto(origin + '/game/chapter.html');
            await p.getByRole('button', { name: /^Ver C03/ }).waitFor();
            const next = await read(p);
            assert.equal(next.place, baseline.place);
            assert.deepEqual(next.book2.j04Closure, baseline.book2.j04Closure);
            assert.deepEqual(next.items, baseline.items);
            console.log('Carga', link, next.place, next.book2.j04Closure.victory);
          }
        }
      }
      assert.deepEqual(errors, []);
      await p.close();
    }
  } finally {
    await browser.close();
  }
})();
