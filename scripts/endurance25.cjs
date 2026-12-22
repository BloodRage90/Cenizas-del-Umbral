/* global window, document, performance, AudioBufferSourceNode, requestAnimationFrame */
const { chromium } = require('@playwright/test');
const { openPage } = require('./living-review.cjs');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const [side, profile = 'normal', seconds = '61', size = '844'] = process.argv.slice(2);
const width = Number(size),
  low = profile === 'reducido';
const route = [
  'plaza',
  'taller',
  'plaza',
  'lindero',
  'bosque',
  'embarcadero',
  'bosque',
  'lindero',
  'plaza',
  'taller',
];
async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    args: ['--disable-webgl'],
  });
  try {
    const session = await browser.newBrowserCDPSession();
    const p = await openPage(
      browser,
      side === 'A' ? 'B' : 'P',
      'plaza',
      width,
      width === 844 ? 390 : 720,
      low,
    );
    const build = await p.evaluate(async () => (await window.fetch('/game/build-info.json')).json());
    console.log(JSON.stringify({ side, profile, width, build, ready: p.readyMs }));
    // Expose only the real scene transition for this controlled endurance test.
    await p.route('**/chapter.js*', async (r) => {
      const response = await r.fetch();
      await r.fulfill({
        response,
        body: (await response.text()).replace(
          'function travel(place){',
          'window.moveMap=travel;function travel(place){',
        ),
      });
    });
    await p.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start;
      window.activeLoops = 0;
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop) {
          window.activeLoops++;
          this.addEventListener('ended', () => window.activeLoops--, { once: true });
        }
        return start.apply(this, args);
      };
    });
    await p.reload();
    await p.waitForFunction(() => window.qa?.hero && document.querySelector('#loading').hidden);
    await p.keyboard.press('Shift');
    const reload = await p.evaluate(() => Math.round(performance.now()));
    const started = Date.now();
    for (const [i, place] of route.entries()) {
      const begin = Date.now();
      if (i) await p.evaluate((place) => window.moveMap(place), place);
      await p.waitForFunction((place) => window.qa.bg.texture.key === place, place);
      const enter = Date.now() - begin;
      await p.waitForTimeout(1050);
      await p.evaluate(() => {
        const sc = window.qa;
        window.sample = { dt: [], distance: 0, running: true };
        const s = window.sample;
        let t = performance.now(),
          x = sc.hero.x,
          y = sc.hero.y;
        function frame() {
          if (!s.running) return;
          const now = performance.now();
          s.dt.push(now - t);
          t = now;
          s.distance += Math.hypot(sc.hero.x - x, sc.hero.y - y);
          x = sc.hero.x;
          y = sc.hero.y;
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      const mem = [],
        stop = Date.now() + Number(seconds) * 1000;
      let n = 0;
      while (Date.now() < stop) {
        const { processInfo } = await session.send('SystemInfo.getProcessInfo');
        let kib = 0;
        for (const { id } of processInfo) {
          try {
            kib += Number(
              fs.readFileSync('/proc/' + id + '/smaps_rollup', 'utf8').match(/^Pss:\s+(\d+)/m)[1],
            );
          } catch {}
        }
        const counts = await p.evaluate(() => {
          const all = Object.values(window.qa.textures.list);
          const images = new Set(all.flatMap((t) => t.source.map((s) => s.image)));
          return {
            textures: all.length,
            regional: all.filter((t) => t.key.startsWith('living-')).length,
            rgba: [...images].reduce((v, a) => v + 4 * (a?.width || 0) * (a?.height || 0), 0),
            loops: window.activeLoops,
          };
        });
        mem.push({ ms: Date.now() - started, kib, ...counts });
        const key = n++ % 2 ? 'ArrowLeft' : 'ArrowRight';
        await p.keyboard.down(key);
        await p.waitForTimeout(Math.min(1100, Math.max(0, stop - Date.now())));
        await p.keyboard.up(key);
        await p.waitForTimeout(Math.min(3900, Math.max(0, stop - Date.now())));
      }
      const timing = await p.evaluate(() => {
        const s = window.sample;
        s.running = false;
        const times = s.dt.sort((a, b) => a - b);
        const q = (x) => Math.round(times[Math.ceil(times.length * x) - 1] * 10) / 10;
        return {
          engine: window.qa.game.renderer.type,
          frames: times.length,
          duration: Math.round(times.reduce((a, b) => a + b, 0)),
          distance: Math.round(s.distance),
          p50: q(0.5),
          p95: q(0.95),
          p99: q(0.99),
          peak: q(1),
          map: window.qa.bg.texture.key,
        };
      });
      console.log(
        JSON.stringify({ side, profile, width, reload, i, place, enter, ...timing, mem }),
      );
      assert.equal(timing.map, place);
      assert.equal(timing.engine, 1);
      assert(mem.every((m) => m.kib > 0));
    }
  } finally {
    await browser.close();
  }
}
run();
