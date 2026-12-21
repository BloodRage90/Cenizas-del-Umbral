/* global window, document, AudioBufferSourceNode */
const { chromium } = require('@playwright/test');
const { openPage, maps } = require('./living-review.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const [side, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const shot = (page, file) => page.screenshot({ path: path.join(out, file + '.jpg'), quality: 86 });
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    maps.plaza = [410, 888];
    const p = await openPage(browser, side, 'plaza', 1280, 720);
    await p.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start;
      window.loops = [];
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop) {
          const data = this.buffer.getChannelData(0);
          let power = 0,
            max = 0;
          for (let i = 1; i < data.length; i++) {
            power += data[i] ** 2;
            max = Math.max(max, Math.abs(data[i] - data[i - 1]));
          }
          window.loops.push({
            rms: Math.sqrt(power / data.length),
            jump: Math.abs(data[0] - data[data.length - 1]),
            max,
          });
        }
        return start.apply(this, args);
      };
    });
    await p.reload();
    await p.waitForFunction(() => window.qa?.hero && document.querySelector('#loading').hidden);
    await p.keyboard.press('Shift');
    await p.waitForTimeout(2300);
    const state = () =>
      p.evaluate(() => ({
        place: window.qa.bg.texture.key,
        textures: Object.keys(window.qa.textures.list).filter((k) => k.startsWith('living-'))
          .length,
        loops: window.loops,
        button: document.querySelector('#interact').innerText,
        renderer: window.qa.game.renderer.type,
      }));
    const a = await state();
    console.log('antes', a);
    if (side === 'B') {
      assert(a.textures > 20);
      assert.equal(a.loops.length, 3);
      assert(a.loops.every((l) => l.rms > 0 && l.jump < l.max));
      await p.locator('#music-button').click();
      await p.locator('#ambient-volume').fill('0');
      await p.locator('#living-reduce').check();
      await p.waitForTimeout(340);
      assert(
        await p.evaluate(
          () =>
            window.qa.children.list.filter((t) => t.visible && t.texture?.key.startsWith('living-'))
              .length <= 3,
        ),
      );
      await p.locator('#living-reduce').uncheck();
      await p.locator('#ambient-volume').fill('44');
      await p.locator('#music-close').click();
    }
    await shot(p, 'umbral');
    await p.locator('#interact').click();
    await p.waitForFunction(() => window.qa.bg.texture.key === 'taller');
    await p.waitForTimeout(1550);
    const b = await state();
    console.log('después', b);
    if (side === 'B') {
      assert.equal(b.loops.length, 6);
      assert(b.loops.every((l) => l.jump < l.max));
      assert(b.textures > 10 && b.textures < 40);
    }
    await shot(p, 'llegada');
    await p.close();
    for (const [id, beat, delay, file] of [
      ['C01', 2, 1350, 'c01'],
      ['C02', 1, 1640, 'copia'],
      ['C02', 3, 2460, 'sendero'],
      ['C03', 3, 2240, 'c03'],
    ]) {
      const page = await openPage(browser, side, 'bosque', 960, 540);
      await page.evaluate(
        ({ id, beat }) => {
          window.CenizasPrologue.play(id, {
            character: { playableId: 'guardia' },
            startAt: beat,
            exterior: true,
          });
        },
        { id, beat },
      );
      const panel = page.locator('dialog.c01-dialog[open]');
      await panel.waitFor();
      await page.waitForTimeout(delay);
      assert.equal(await panel.locator('.c01-captions').count(), 0);
      if (side === 'B') {
        const canvas = panel.locator('canvas[aria-hidden=true]:not(.c01-actor)').first();
        await canvas.waitFor();
        const pixels = () =>
          canvas.evaluate((c) =>
            c
              .getContext('2d')
              .getImageData(0, 0, c.width, c.height)
              .data.reduce((sum, x) => sum + x, 0),
          );
        const before = await pixels();
        assert(before > 0);
        await page.waitForTimeout(170);
        assert.notEqual(await pixels(), before);
      } else await page.waitForTimeout(170);
      await shot(page, file);
      await panel.getByRole('button', { name: 'Pausar' }).click();
      await panel.getByRole('button', { name: 'Reanudar' }).click();
      await panel.locator('[data-skip-c01]').click();
      await panel.waitFor({ state: 'hidden' });
      await page.close();
      console.log(file, 'OK');
    }
  } finally {
    await browser.close();
  }
})();
