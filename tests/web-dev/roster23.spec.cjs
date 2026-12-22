/* global document, window, localStorage */
const { test, expect } = require('@playwright/test');
const dir = process.env.AV18_DIR;
if (process.env.AV23 && dir)
  test('18.A.2.3 · profundidad y reparto', async ({ page: p }, info) => {
    test.setTimeout(180000);
    const page = p,
      errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const side = process.env.AV23;
    await p.addInitScript(() => {
      let handler;
      Object.defineProperty(window, 'CenizasAtelier', {
        get: () => handler,
        set: (api) => {
          const original = api.foreground;
          api.foreground = (scene, place) => {
            window.sceneQA = scene;
            return original(scene, place);
          };
          handler = api;
        },
      });
    });

    await p.goto('/');
    await p
      .locator(
        side === 'B'
          ? process.env.AV24 === 'B'
            ? process.env.AV25 === 'B'
              ? '#polish-link'
              : '#living-link'
            : '#roster-link'
          : '#painted-link',
      )
      .click();
    const desktop = info.project.name === 'desktop';
    const points = [['dialog', 'bosque', 1375, 655]];
    if (desktop)
      points.push(
        ['near', 'plaza', 527, 617],
        ['far', 'plaza', 527, 588],
        ['flora', 'plaza', 628, 698],
        ['post', 'bosque', 1081, 699],
        ['span', 'bosque', 777, 638],
        ['depot', 'plaza', 1028, 670],
        ['forge', 'taller', 728, 558],
        ['watch', 'criptas', 612, 609],
        ['ranger', 'bosque', 606, 666],
        ['bren', 'bosque', 1168, 692],
        ['tovin', 'embarcadero', 874, 600],
        ['driver', 'embarcadero', 1158, 511],
        ['witness', 'plaza', 571, 540],
        ['man', 'plaza', 503, 660],
        ['focus', 'bosque', 823, 630],
      );
    for (const [id, place, x, y] of points) {
      await p.goto('/');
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
            branch: id === 'man' ? 'maela' : null,
            position: { x, y },
            level: id === 'j01' || place === 'plaza' ? 1 : 2,
            flags: {
              intro: true,
              gateIntro: true,
              marshHag: true,
              valdaraCopyDeposited: true,

              combatTutorialSeen: true,
              workshop: true,
              guard: true,
              searched: true,
              elara: id !== 'j01',
              forest: true,
              forestUnlocked: true,
              supplies: true,
              escort: id === 'witness' ? 'portal' : 'safe',
              statement: id === 'man' ? 'pending' : undefined,
              branchDone: !['witness', 'man'].includes(id),
              drownedKnight: true,
              fungalBrute: true,
              clockworkRaven: true,
              c02Seen: true,
              willowSpirit: true,
              glassSerpent: true,
            },
            items: ['Orden de entrega al monasterio'],
            book2: {
              route: 'guide',
              errand: id === 'driver' ? 'dock' : undefined,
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
        { id, place, x, y, mix: 'symphony' },
      );

      await p.goto('/game/chapter.html');

      await p.waitForFunction(() => window.sceneQA && document.querySelector('#loading').hidden);
      await p.waitForTimeout(620);
      if (id === 'dialog') {
        await p.locator('#interact').click();
        await expect(p.locator('#story')).toBeVisible();
        const dialog = await p.locator('#story').boundingBox();
        const size = p.viewportSize();
        expect(dialog.x + dialog.width).toBeLessThanOrEqual(size.width + 1);
        expect(dialog.y + dialog.height).toBeLessThanOrEqual(size.height + 1);
      }
      if (id === 'man') {
        await p.locator('#interact').click();
        await p.waitForTimeout(420);
      }
      if (id === 'focus') {
        await p.locator('#interact').click();
        await p.getByRole('button', { name: /^Enfrentar/ }).click();
        await p.getByRole('button', { name: /Yo controlo a Elara/ }).click();
        await p.getByRole('button', { name: /Aislar foco de cerámica/ }).click();
        await p.waitForFunction(
          () =>
            JSON.parse(localStorage.getItem('cenizas-web-dev:books:cenizas-campaign-v2')).combat
              ?.j04Foci?.length === 1,
        );
        await p.waitForTimeout(940);
      }

      const status = await p.evaluate(() => {
        const scene = window.sceneQA;
        return [
          scene.hero,
          ...scene.npcs,
          ...scene.children.list.filter(
            (q) =>
              q.visible &&
              q.texture?.key.startsWith('books-pixel-') &&
              q !== scene.hero &&
              !scene.npcs.includes(q),
          ),
        ].map((a) => [
          a.texture.key,
          Math.round(a.x),
          Math.round(a.y),
          a.depth,
          scene.children.list.indexOf(a),
        ]);
      });
      console.log(id, JSON.stringify(status));
      if (side === 'B') expect(status[0][0]).toBe('books-pixel-cael');
      await p.screenshot({
        path: dir + '/' + id + (id === 'dialog' ? '-' + p.viewportSize().width : '') + '.jpg',
        quality: 96,
        scale: 'css',
      });
      if (id === 'dialog' && side === 'B') {
        await p.locator('[data-close="story"]').click();
        await p.evaluate(() => {
          window.CenizasPrologue.play('C02', { character: { playableId: 'guardia' }, startAt: 3 });
        });
        const film = p.locator('#cinematic-c02');
        await film.waitFor();
        for (const delay of [180, 2700]) {
          await p.waitForTimeout(delay);
          const actors = await film.locator('.c01-scene').evaluate((scene) => {
            const box = scene.getBoundingClientRect();
            return [...scene.querySelectorAll('canvas.c01-actor')].map((actor) => {
              const r = actor.getBoundingClientRect();
              return Math.min(
                r.left - box.left,
                box.right - r.right,
                r.top - box.top,
                box.bottom - r.bottom,
              );
            });
          });
          expect(actors).toHaveLength(2);
          for (const margin of actors) expect(margin).toBeGreaterThanOrEqual(-1);
        }
        await film.locator('[data-skip-c01]').click();
      }
      if (id === 'far') {
        await p.locator('#bag').click();
        await expect(p.locator('#paper-title')).toHaveText('Personaje y mochila');
        await expect(p.locator('#paper-content')).toContainText('Orden de entrega al monasterio');
        await p.locator('[data-close="paper"]').click();
      }
    }
    expect(errors).toEqual([]);
  });
