/* global Audio, AudioContext, MediaRecorder, Blob, localStorage, window, btoa */
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const output = process.env.AV18_DIR;
const points = {
  previa: ['plaza', 545, 745],
  valdara: ['plaza', 545, 745],
  elara: ['bosque', 440, 728],
  normal: ['molino', 500, 720],
  j01: ['criptas', 790, 545],
  j04: ['bosque', 823, 630],
  c03: ['bosque', 1400, 435],
  b06: ['explanada', 768, 451],
};
for (const [id, [place, x, y]] of Object.entries(points))
  test('Toma 18.A · ' + id, async ({ page }, info) => {
    test.skip(!output || info.project.name !== 'desktop', 'Captura local opcional');
    test.setTimeout(120000);
    const dir = path.resolve(output, id);
    fs.mkdirSync(dir, { recursive: true });
    await page.setViewportSize({ width: 960, height: 540 });
    await page.goto('/');
    await page.locator(id === 'previa' ? '#books-link' : '#books-pixel-link').click();
    await page.evaluate(
      ({ id, place, x, y }) => {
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
        localStorage.setItem(
          prefix + 'cenizas-music-preview-v1',
          id === 'previa' ? 'production' : 'river',
        );
      },
      { id, place, x, y },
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
    const session = await page.context().newCDPSession(page);
    const times = [];
    session.on('Page.screencastFrame', (frame) => {
      session.send('Page.screencastFrameAck', { sessionId: frame.sessionId }).catch(() => {});
      fs.writeFileSync(path.join(dir, times.length + '.jpg'), Buffer.from(frame.data, 'base64'));
      times.push(frame.metadata.timestamp);
    });
    await page.evaluate(() => window.recordMusic());
    await session.send('Page.startScreencast', { format: 'jpeg', quality: 88, everyNthFrame: 1 });
    await page.waitForTimeout(550);
    if (id === 'c03') {
      await click(/^Ver C03/);
      for (let n = 0; n < 4; n++) {
        await page.waitForTimeout(1900);
        await page.locator('#cinematic-c03 [data-next-c01]').click();
      }
      await expect(page.locator('#place')).toHaveText('Explanada de las huertas');
    } else if (id === 'b06') {
      await click(/Subir a la losa/);
      await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
      await page.keyboard.down('ArrowRight');
      await expect(page.locator('#interact')).toHaveText('Comprobar la marca del arco');
      await page.keyboard.up('ArrowRight');
      await page.locator('#interact').click();
      await page.waitForTimeout(2200);
      await click('Cerrar el Libro II');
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
      if (id === 'j04') await click('Aislar foco de pizarra');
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
        'ultrafast',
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
    console.log(
      id,
      times.length,
      'frames',
      await page.evaluate(() => window.CenizasMusic.getPreviewSource()),
    );
  });
