/* global window,document,AudioBufferSourceNode */
const { chromium } = require('@playwright/test');
const { openPage } = require('./living-review.cjs');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    for (const [width, height] of [
      [390, 844],
      [844, 390],
      [1280, 720],
      [667, 375],
    ]) {
      const p = await openPage(b, 'P', 'plaza', width, height);
      await p.addInitScript(() => {
        const start = AudioBufferSourceNode.prototype.start;
        window.loops = 0;
        window.seams = [];
        AudioBufferSourceNode.prototype.start = function (...args) {
          if (this.loop) {
            const a = this.buffer.getChannelData(0);
            let max = 0;
            for (let j = 1; j < a.length; j++) max = Math.max(max, Math.abs(a[j] - a[j - 1]));
            window.seams.push([Math.abs(a[0] - a[a.length - 1]), max]);
            window.loops++;
            this.addEventListener('ended', () => window.loops--, { once: true });
          }
          return start.apply(this, args);
        };
        const play = window.HTMLMediaElement.prototype.play;
        window.players = new Set();
        window.HTMLMediaElement.prototype.play = function (...args) {
          window.players.add(this);
          return play.apply(this, args);
        };
      });
      await p.reload();
      await p.waitForFunction(() => window.qa?.hero && document.querySelector('#loading').hidden);
      await p.keyboard.press('Shift');
      await p.waitForTimeout(1050);
      const check = async (name, loops, music, fx) => {
        await p.waitForTimeout(480);
        const state = await p.evaluate(() => [
          window.loops,
          [...window.players].some((a) => !a.paused && a.volume > 0),
          !window.LivingSound.effectsMuted,
          document.documentElement.scrollWidth <= window.innerWidth,
        ]);
        console.log(width, name, state);
        assert.deepEqual(state, [loops, music, fx, true]);
      };
      await check('inicio', 3, true, true);
      await p.locator('#music-button').click();
      await p.locator('#music-enabled').uncheck();
      await p.locator('#effects-enabled').uncheck();
      await check('ambiente', 3, false, false);
      await p.locator('#ambient-enabled').uncheck();
      await check('apagado', 0, false, false);
      await p.locator('#music-enabled').check();
      await p.locator('#effects-enabled').check();
      await check('partitura y efectos', 0, true, true);
      await p.locator('#ambient-enabled').check();
      await p.locator('#all-muted').check();
      await check('silencio', 0, false, false);
      await p.locator('#all-muted').uncheck();
      await p.locator('#living-reduce').check();
      await p.locator('#music-close').click();
      await check('reanudar', 3, true, true);
      const data = await p.evaluate(() => ({
        seams: window.seams,
        plates: Object.keys(window.qa.textures.list).filter((k) => k.startsWith('living-')).length,
      }));
      console.log(data);
      assert(data.plates <= 3 && data.seams.length >= 6 && data.seams.every(([a, b]) => a < b));
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
