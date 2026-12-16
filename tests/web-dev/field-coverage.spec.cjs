/* global localStorage */
const { test, expect } = require('@playwright/test');
const source = require('node:fs').readFileSync('dist/chapter.js', 'utf8');
const field = Array.from(
  source.matchAll(
    /\{id:'([^']+)',place:'([^']+)',flag:'([^']+)',visible:\w+,x:(\d+),y:(\d+),radius:/g,
  ),
  ([, id, place, flag, x, y]) => ({ id, place, flag, x: +x, y: +y }),
).filter((e) => !['montana', 'antesala', 'umbral'].includes(e.place));
if (field.length !== 17) throw Error('Revisar catálogo de campo ' + field.length);
const key = 'cenizas-web-dev:consolidated:cenizas-campaign-v2';
const read = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const chest = { id: 'chest-guardian', place: 'lindero', flag: 'chestDefeated', x: 800, y: 340 };
for (const encounter of [...field, chest])
  test('17.C campo · ' + encounter.id, async ({ page }, info) => {
    test.setTimeout(180000);
    test.skip(info.project.name !== 'desktop', 'Matriz controlada de escritorio');
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await page.locator('#consolidated-link').click();
    await page.evaluate(
      ({ key, e, field }) => {
        const flags = {
          intro: true,
          elara: true,
          combatTutorialSeen: true,
          forestUnlocked: true,
          c02Seen: true,
          monasteryEntered: ['monasterio', 'archivo', 'enfermeria', 'capilla'].includes(e.place),
        };
        for (const other of field)
          if (other.id !== e.id && other.place === e.place) flags[other.flag] = true;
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
            place: e.place,
            position: { x: e.x, y: e.y },
            level: flags.monasteryEntered ? 3 : 2,
            flags,
            items: [],
            pi: 5,
            blockStreak: 0,
            chestLuck: e.id === 'chest-guardian' ? 4 : undefined,
            potions: 2,
            gold: 12,
            log: [],
          }),
        );
      },
      { key, e: encounter, field },
    );
    await page.goto('/game/chapter.html');
    await expect(page.locator('#loading')).toBeHidden();
    if (encounter === chest) await page.locator('#interact').click();
    else await page.keyboard.down('ArrowRight');
    await expect(page.locator('#story')).toBeVisible();
    await page.keyboard.up('ArrowRight');
    await page.getByRole('button', { name: /^Enfrentar/ }).click({ timeout: 15000 });
    await page.getByRole('button', { name: 'Yo controlo a Elara' }).click();
    const panel = page.locator('#j04-controls');
    const attack = panel.getByRole('button', { name: 'Atacar', exact: true });
    await expect(attack).toBeVisible();
    const first = (await read(page)).combat;
    expect(first.encounter.id).toBe(encounter.id);
    expect(first.noBoard).toBe(true);
    expect(first.scenePlacement).toBeTruthy();

    await expect(panel).toContainText('Débil a');
    await expect(panel).toContainText('Resiste');
    await panel.getByRole('button', { name: 'Resonancia · 2 PI' }).click();
    await expect(panel).toContainText('Resonancia preparada');
    const after = (await read(page)).combat;
    expect(after.forestResonance).toBe(true);
    await page.reload();
    await expect(panel).toBeVisible();
    const restored = (await read(page)).combat;
    expect(restored.forestResonance).toBe(true);
    expect(restored.encounter.id).toBe(encounter.id);
    expect(restored.units.map((u) => u.hp)).toEqual(after.units.map((u) => u.hp));
    await panel.getByRole('button', { name: 'Reanudar encuentro' }).click();
    const end = panel.getByRole('button', { name: 'Terminar turno' });
    const won = panel.getByRole('button', { name: 'Continuar', exact: true });
    await end.click();
    await panel.getByRole('button', { name: /Juramento gemelo/ }).click();
    await expect.poll(async () => (await read(page)).combat.techsUsed).toContain('elaraCombo');
    if (!(await won.isVisible())) {
      await expect(end.or(won)).toBeVisible();
      if (await end.isVisible()) await end.click();
    }
    for (let turn = 0; turn < 15; turn++) {
      await expect(attack.or(won)).toBeVisible();
      if (await won.isVisible()) break;
      await attack.click();
      await expect(end.or(won)).toBeVisible();
      if (await won.isVisible()) break;
      await end.click();
    }
    await expect(won).toBeVisible();
    await won.click();
    await expect.poll(async () => (await read(page)).flags[encounter.flag]).toBe(true);
    const reward = await read(page);
    expect(reward.gold).toBe(encounter === chest ? 22 : 17);
    expect(reward.combat).toBeNull();
    await page.reload();
    await expect(page.locator('#loading')).toBeHidden();
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(250);
    await page.keyboard.up('ArrowLeft');
    await expect(panel).toBeHidden();
    await expect(page.locator('#story')).toBeHidden();
    const stable = await read(page);
    expect(stable.flags[encounter.flag]).toBe(true);
    expect(stable.gold).toBe(reward.gold);
    expect(stable.items).toEqual(reward.items);
    expect(errors).toEqual([]);
  });
