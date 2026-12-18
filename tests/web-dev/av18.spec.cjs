/* global document, AudioNode, Audio, AudioContext, MediaRecorder, Blob, localStorage, window, btoa */
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const output = process.env.AV18_DIR;
const review = process.env.AV21;
const points = {
  previa: ['plaza', 545, 745],
  valdara: ['plaza', 545, 745],
  elara: ['bosque', 1375, 655],
  bosque: ['bosque', 430, 730],
  normal: ['molino', 500, 720],
  j01: ['criptas', 790, 545],
  j04: ['bosque', 823, 630],
  c01: ['plaza', 545, 745],
  c02: ['plaza', 545, 745],
  c03: ['bosque', 1400, 435],
  b06: ['explanada', 768, 451],
};
for (const [id, [place, x, y]] of Object.entries(points))
  test('Toma 18.A · ' + id, async ({ page }, info) => {
    const mobile = info.project.name === 'mobile-390';
    const still = process.env.AV22 && ['j04', 'valdara', 'elara'].includes(id);
    test.skip(
      !output || (info.project.name !== 'desktop' && !(mobile && still)),
      'Captura local opcional',
    );
    test.setTimeout(120000);
    const dir = path.resolve(output, id);
    fs.mkdirSync(dir, { recursive: true });
    if (process.env.AV22 && id === 'j04')
      await page.addInitScript(() => {
        const random = window.crypto.getRandomValues.bind(window.crypto);
        window.crypto.getRandomValues = (arr) =>
          arr instanceof Uint32Array && arr.length === 1 ? arr.fill(18722) : random(arr);
      });
    if (!mobile) await page.setViewportSize({ width: 960, height: 540 });
    await page.goto('/');
    await page
      .locator(
        id === 'previa'
          ? '#books-link'
          : review === 'B'
            ? process.env.AV22 === 'B'
              ? process.env.AV23 === 'B'
                ? '#roster-link'
                : '#painted-link'
              : '#vertical-link'
            : '#books-pixel-link',
      )
      .click();
    await page.evaluate(
      ({ id, place, x, y, mix }) => {
        const prefix = 'cenizas-web-dev:books:';
        function put(k, v) {
          localStorage.setItem(prefix + k, JSON.stringify(v));
        }
        put('cenizas-character-v1', {
          name: 'Cael',
          playableId: 'guardia',
          race: 'Humano',
          class: 'Guerrero',
          subclass: 'Guardia',
          gender: 'Hombre',
          base: [16, 14, 14, 12, 10, 8],
        });
        put('cenizas-campaign-v2', {
          v: 2,
          place,
          position: { x, y },
          level: id === 'j01' || place === 'plaza' ? 1 : 2,
          flags: {
            intro: true,
            gateIntro: true,
            marshHag: true,
            valdaraCopyDeposited: true,
            branchDone: true,
            combatTutorialSeen: true,
            workshop: true,
            guard: true,
            searched: true,
            elara: id !== 'j01',
            forest: true,
            forestUnlocked: true,
            supplies: true,
            c02Seen: true,
            willowSpirit: true,
            glassSerpent: true,
          },
          items: ['Orden de entrega al monasterio'],
          book2: {
            route: 'guide',
            water: 'low',
            ...(id === 'c03'
              ? { c03: { version: 1, status: 'pending', beat: null, exterior: true } }
              : {}),
          },
          log: [],
          pi: 0,
          blockStreak: 0,
          potions: 2,
          gold: 12,
        });
        put('cenizas-music-enabled', true);
        put('cenizas-effects-volume', 0.42);
        localStorage.setItem(
          prefix + 'cenizas-music-preview-v1',
          id === 'previa' ? 'production' : mix,
        );
      },
      { id, place, x, y, mix: process.env.AV18_MIX || 'river' },
    );
    // Tap the active soundtrack channels. Canvas and DOM are captured together via Chromium.
    await page.addInitScript(() => {
      const channels = [];
      window.Audio = class extends Audio {
        constructor(...args) {
          super(...args);
          channels.push(this);
        }
      };
      window.recordMusic = async () => {
        const ctx = new AudioContext();
        await ctx.resume();
        const dest = ctx.createMediaStreamDestination();
        for (const channel of channels) ctx.createMediaElementSource(channel).connect(dest);
        // Tap final Web Audio connections in their own contexts, retaining the game gains.
        const connect = AudioNode.prototype.connect;
        const taps = new Map();
        window.effectEvents = 0;
        AudioNode.prototype.connect = function (target, ...args) {
          if (target === this.context.destination) {
            if (!taps.has(this.context)) {
              const tap = this.context.createMediaStreamDestination();
              taps.set(this.context, tap);
              ctx.createMediaStreamSource(tap.stream).connect(dest);
            }
            window.effectEvents++;
            connect.call(this, taps.get(this.context));
          }
          return connect.call(this, target, ...args);
        };
        const chunks = [];
        const recorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm' });
        recorder.ondataavailable = (e) => chunks.push(e.data);
        window.stopMusic = () =>
          new Promise((resolve) => {
            recorder.onstop = async () => {
              const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
              let raw = '';
              for (let i = 0; i < bytes.length; i += 8192)
                raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
              resolve(btoa(raw));
            };
            recorder.stop();
          });
        recorder.start();
      };
    });
    await page.goto('/game/chapter.html');
    await expect(page.locator('#loading')).toBeHidden();
    await page.keyboard.press('Shift');
    const click = (name) =>
      page.getByRole('button', { name, exact: typeof name === 'string' }).click({ timeout: 14000 });
    if (id === 'normal') {
      await page.keyboard.down('ArrowRight');
      await expect(page.locator('#story')).toBeVisible();
      await page.keyboard.up('ArrowRight');
      await click(/^Enfrentar/);
    }
    if (['j04', 'j01'].includes(id)) {
      await page.locator('#interact').click();
      await click(/^Enfrentar/);
    }
    if (['normal', 'j04'].includes(id)) await click('Yo controlo a Elara');
    if (still) {
      if (id === 'elara') {
        if (mobile) {
          await page.waitForTimeout(650);
          await page.screenshot({ path: path.resolve(output, 'margen-mobile.png'), scale: 'css' });
        }
        await expect(page.locator('#interact')).toHaveText(/Elara/);
        await page.locator('#interact').click();
        await expect(page.locator('#story')).toContainText('Elara');
      }
      await page.waitForTimeout(980);
      await page.screenshot({
        path: path.resolve(output, id + (mobile ? '-mobile' : '') + '.png'),
        scale: 'css',
      });
      if (mobile || id === 'elara' || process.env.STILLS) return;
    }
    const session = await page.context().newCDPSession(page);
    const times = [];
    session.on('Page.screencastFrame', (frame) => {
      session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
      fs.writeFileSync(path.join(dir, times.length + '.jpg'), Buffer.from(frame.data, 'base64'));
      times.push(frame.metadata.timestamp);
    });
    await page.evaluate(() => window.recordMusic());
    await session.send('Page.startScreencast', { format: 'jpeg', quality: 87, everyNthFrame: 2 });
    const start = Date.now();
    await page.waitForTimeout(550);
    if (id === 'c01' || id === 'c02') {
      // In 18.A.2.3 include the uncut common opening once, in B.
      const fullIntro = process.env.AV23 === 'B' && id === 'c01';
      if (fullIntro)
        await page.evaluate(() => {
          window.captureOpening = true;
        });
      await page.evaluate((id) => {
        window.CenizasPrologue.play(id.toUpperCase(), {
          startAt: id === 'c01' && !window.captureOpening ? 1 : 0,
          character: JSON.parse(localStorage.getItem('cenizas-web-dev:books:cenizas-character-v1')),
        });
      }, id);
      const film = page.locator('#cinematic-' + id);
      await expect(film).toBeVisible();
      if (fullIntro) {
        await page.waitForFunction(
          () => document.querySelector('#cinematic-c01 video')?.ended,
          null,
          { timeout: 55000 },
        );
        await film.locator('[data-next-c01]').click();
      }
      for (let i = 0; i < (review ? (id === 'c01' ? 5 : 4) : 3); i++) {
        await page.waitForTimeout(review ? 3300 : 1550);
        await film.locator('[data-next-c01]').click();
      }
    } else if (id === 'c03') {
      await click(/^Ver C03/);
      for (let n = 0; n < 4; n++) {
        await page.waitForTimeout(review ? 3300 : 1900);
        await page.locator('#cinematic-c03 [data-next-c01]').click();
      }
      await expect(page.locator('#place')).toHaveText('Explanada de las huertas');
    } else if (id === 'elara') {
      await expect(page.locator('#interact')).toHaveText(/Elara/);
      await page.locator('#interact').click();
      await expect(page.locator('#story')).toContainText('Elara');
      if (process.env.AV18_MIX === 'symphony') {
        expect(await page.evaluate(() => window.CenizasMusic.getPreviewSource())).toContain(
          '/elara.mp3',
        );
      }
      await page.waitForTimeout(3250);
      await click('Continuar');
    } else if (review && id === 'valdara') {
      for (const [direction, ms] of [
        ['Right', 1600],
        ['Down', 490],
        ['Left', 1540],
        ['Up', 1080],
        ['Right', 600],
        ['Down', 960],
        ['Right', 1800],
        ['Up', 480],
        ['Left', 2250],
        ['Up', 1010],
        ['Right', 780],
        ['Down', 1080],
        ['Left', 880],
      ]) {
        await page.keyboard.down('Arrow' + direction);
        await page.waitForTimeout(ms);
        await page.keyboard.up('Arrow' + direction);
      }
    } else if (id === 'bosque') {
      await page.keyboard.down('ArrowRight');
      await page.keyboard.down('ArrowUp');
      await page.waitForTimeout(1720);
      await page.keyboard.up('ArrowUp');
      await page.waitForTimeout(800);
      await page.keyboard.up('ArrowRight');
    } else if (id === 'b06') {
      await click(/Subir a la losa/);
      await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
      await page.keyboard.down('ArrowRight');
      await expect(page.locator('#interact')).toHaveText('Comprobar la marca del arco');
      await page.keyboard.up('ArrowRight');
      await page.locator('#interact').click();
      await page.waitForTimeout(2200);
      await click('Cerrar el Libro II');
    } else if (review && ['j04', 'normal'].includes(id)) {
      const controls = page.locator('#j04-controls');
      let round = 0;
      while (Date.now() - start < 15700) {
        const buttons = controls.locator('button:enabled:visible');
        const defend = buttons.filter({ hasText: /^Defender/ });
        const end = buttons.filter({ hasText: /^Terminar turno/ });
        const strike = buttons.filter({ hasText: /^Atacar/ });
        const action =
          (await strike.isVisible()) && (round % 3 === 1 || !(await defend.isVisible()))
            ? strike
            : (await defend.isVisible())
              ? defend
              : end;
        if (await action.isVisible()) {
          if (action !== end) round++;
          await action.click({ timeout: 500 }).catch(() => {});
        }
        await page.waitForTimeout(700);
      }
      console.log('Turnos con acción', round);
    } else if (['j01', 'j04', 'normal'].includes(id)) {
      await click(
        id === 'j01' ? 'Cerrar rueda' : id === 'j04' ? 'Aislar foco de cerámica' : 'Atacar',
      );
      const finish = page.locator('#j04-controls').getByRole('button', { name: 'Terminar turno' });
      await expect(
        finish.or(page.locator('#j04-controls').getByRole('button', { name: 'Continuar' })),
      ).toBeVisible();
      if (await finish.isVisible()) await finish.click();
      await page.waitForTimeout(1800);
      if (
        id === 'normal' &&
        (await page.getByRole('button', { name: 'Atacar', exact: true }).isVisible())
      )
        await click('Atacar');
      if (id === 'j04') await click('Aislar foco de pizarra');
      if (review) {
        const controls = page.locator('#j04-controls');
        while (Date.now() - start < 15700) {
          const action = controls
            .locator('button:enabled:visible')
            .filter({
              hasText:
                /^(Atacar|Continuar|Terminar turno|Defender|Bloquear|Cerrar rueda|Aislar foco)/,
            })
            .first();
          if (await action.isVisible()) await action.click({ timeout: 500 }).catch(() => {});
          await page.waitForTimeout(530);
        }
      }
    } else {
      for (const direction of ['ArrowRight', 'ArrowLeft']) {
        await page.keyboard.down(direction);
        await page.waitForTimeout(1250);
        await page.keyboard.up(direction);
      }
    }
    await page.waitForTimeout(1400);
    await session.send('Page.stopScreencast');
    fs.writeFileSync(
      path.join(dir, 'music.webm'),
      Buffer.from(await page.evaluate(() => window.stopMusic()), 'base64'),
    );
    expect(times.length).toBeGreaterThan(4);
    fs.writeFileSync(
      path.join(dir, 'frames.txt'),
      times
        .map((t, i) => 'file ' + i + '.jpg\nduration ' + ((times[i + 1] ?? t + 0.05) - t))
        .join('\n'),
    );
    const file = path.resolve(output, id + '.mp4');
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'concat',
        '-i',
        'frames.txt',
        '-i',
        'music.webm',
        '-vf',
        'fps=24,format=yuv420p',
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '23',
        '-threads',
        '1',
        '-c:a',
        'aac',
        '-movflags',
        '+faststart',
        '-shortest',
        file,
      ],
      { cwd: dir },
    );
    times.forEach((_, i) => fs.unlinkSync(path.join(dir, i + '.jpg')));
    console.log(
      id,
      times.length,
      'frames',
      await page.evaluate(() => [window.CenizasMusic.getPreviewSource(), window.effectEvents]),
    );
  });
