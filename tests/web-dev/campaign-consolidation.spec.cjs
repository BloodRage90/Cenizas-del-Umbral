/* global localStorage, sessionStorage, document */
const { URL } = require('node:url');
const { test, expect } = require('@playwright/test');

const choice = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
const action = (page, name) =>
  page.locator('#j04-controls').getByRole('button', { name, exact: true });
const save = (page) =>
  page.evaluate(() =>
    JSON.parse(localStorage.getItem('cenizas-web-dev:consolidated:cenizas-campaign-v2')),
  );

const scenarioSave = (page) =>
  page.evaluate(() =>
    JSON.parse(sessionStorage.getItem('cenizas-web-dev:scenario:cenizas-campaign-v2')),
  );

async function interact(page, label) {
  await expect(page.locator('#interact')).toHaveText(label);
  await page.locator('#interact').click({ timeout: 10000 });
}

async function approach(page, label, x, y, encounter) {
  const interactButton = page.locator('#interact');
  if ((await interactButton.textContent()) === label) return;
  const from = await page.locator('#scene').evaluate((stage) => ({
    x: Number(stage.dataset.footX),
    y: Number(stage.dataset.footY),
  }));
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const scale = (box.width * 0.4) / Math.max(1, Math.hypot(x - from.x, y - from.y));
  await page.mouse.move(center.x, center.y);
  await page.mouse.down();
  try {
    await page.mouse.move(center.x + (x - from.x) * scale, center.y + (y - from.y) * scale);
    if (encounter) {
      await expect
        .poll(
          async () =>
            (await interactButton.textContent()) === label || (await encounter.isVisible()),
          { timeout: 15000 },
        )
        .toBe(true);
    } else await expect(interactButton).toHaveText(label);
  } finally {
    await page.mouse.up();
  }
}

async function winBattle(page, read = save, armored = false) {
  const victory = action(page, 'Continuar');
  for (let turn = 0; turn < (process.env.ACCEPTANCE_ROUTE ? 100 : armored ? 28 : 12); turn++) {
    const attack = action(page, 'Atacar');
    const end = action(page, 'Terminar turno');
    const potion = action(page, 'Poción');
    await expect(attack.or(victory)).toBeVisible();
    if (await victory.isVisible()) return;
    if (process.env.ACCEPTANCE_ROUTE === 'direct') {
      const flames = page.locator('#j04-controls').getByRole('button', { name: /^Llama Arcana/ });
      if ((await flames.count()) > 1) {
        await expect(action(page, 'Llama Arcana')).toHaveCount(1);
        await expect(action(page, 'Llama Arcana · Dúo · 3 PI')).toBeInViewport({ ratio: 1 });
        if (process.env.ACCEPTANCE_SHOT && !page.flamesChecked) {
          await page.screenshot({
            path: process.env.ACCEPTANCE_SHOT + '/nimra-duo.jpg',
            quality: 88,
          });
          page.flamesChecked = true;
          console.log('Nimra · canalización y dúo diferenciados');
        }
      }
    }
    if (
      (await read(page)).combat.units.find((unit) => unit.id === 'hero').hp <= 5 &&
      (await potion.isVisible())
    )
      await potion.click();
    else if (await action(page, 'Aislar foco').isVisible())
      await action(page, 'Aislar foco').click();
    else if (
      (armored ||
        (process.env.ACCEPTANCE_ROUTE === 'direct' &&
          (await read(page)).combat.pi >= 1 &&
          (await read(page)).combat.spells === 0)) &&
      (await action(page, 'Llama Arcana').isVisible())
    )
      await action(page, 'Llama Arcana').click();
    else if (armored && (await action(page, 'Juramento gemelo · Elara · 2 PI').isVisible()))
      await action(page, 'Juramento gemelo · Elara · 2 PI').click();
    else await attack.click();
    await expect(end.or(victory)).toBeVisible();
    if (await victory.isVisible()) return;
    await end.click();
  }
  await expect(victory).toBeVisible();
}

async function clearPrompt(page, read) {
  const dialog = page.locator('#story');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /^Enfrentar/ }).click();
  await choice(page, 'Elara actúa automáticamente').click();
  await winBattle(page, read);
  await action(page, 'Continuar').click();
  const bell = page.locator('.story-stage').getByRole('button', { name: 'Continuar', exact: true });
  const aftermath = choice(page, 'Continuar por el sendero').or(choice(page, 'Ver el camino'));
  await expect(bell.or(aftermath)).toBeVisible();
  if (await bell.isVisible()) await bell.click();
  await choice(page, 'Continuar por el sendero').or(choice(page, 'Ver el camino')).click();
}

async function walk(page, waypoints, read = save) {
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-x', /[0-9]/);
  await expect(page.locator('#joystick')).toBeVisible();
  const box = await page.locator('#joystick').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  for (const [x, y] of waypoints) {
    for (let pass = 0; pass < 5; pass++) {
      const from = await page.locator('#scene').evaluate((node) => ({
        x: Number(node.dataset.footX),
        y: Number(node.dataset.footY),
      }));
      const distance = Math.hypot(x - from.x, y - from.y);
      if (distance <= 8) break;
      const ratio = (box.width * 0.36) / Math.max(26, distance);
      await page.mouse.move(center.x, center.y);
      await page.mouse.down();
      try {
        await page.mouse.move(center.x + (x - from.x) * ratio, center.y + (y - from.y) * ratio);
        await page.waitForFunction(
          ([x, y]) => {
            const scene = document.getElementById('scene');
            return (
              Math.hypot(x - Number(scene.dataset.footX), y - Number(scene.dataset.footY)) <= 8 ||
              document.querySelector('#story[open] #choices')?.textContent.includes('Enfrentar')
            );
          },
          [x, y],
          { timeout: 15000 },
        );
      } finally {
        await page.mouse.up();
      }
      if (await page.locator('#story').isVisible()) await clearPrompt(page, read);
      else break;
    }
  }
}

async function investigateMonastery(page, read) {
  await walk(
    page,
    [
      [760, 790],
      [675, 700],
      [590, 590],
      [550, 530],
    ],
    read,
  );
  await interact(page, 'Novicio de la Vigilia');
  await choice(page, 'Preguntar por los registros').click();
  await choice(page, 'Continuar').click();
  await walk(
    page,
    [
      [650, 530],
      [715, 428],
      [760, 391],
      [1010, 402],
      [1140, 378],
      [1140, 331],
    ],
    read,
  );
  await interact(page, 'Entrar al archivo');
  await expect(page.locator('#place')).toHaveText('El archivo de los reemplazos');
  await walk(page, [[1160, 573]], read);
  await interact(page, 'Papeles sueltos');
  await choice(page, 'Guardar mis notas').click();
  await walk(
    page,
    [
      [960, 535],
      [900, 479],
      [830, 445],
    ],
    read,
  );
  await interact(page, 'Cuaderno de raciones');
  await choice(page, 'Guardar mis notas').click();
  await walk(
    page,
    [
      [690, 440],
      [545, 420],
      [450, 420],
    ],
    read,
  );
  await interact(page, 'Libro encuadernado');
  await choice(page, 'Pensar con Elara').click();
  await choice(page, 'Exponer una conclusión').click();
  await choice(page, 'Sustituye a los custodios sin consentimiento').click();
  await choice(
    page,
    'El acta exige voluntad; el traslado y la transcripción no la acreditan',
  ).click();
  await choice(page, 'Buscar el ala oeste en el patio').click();
  expect((await read(page)).flags.archiveCompared).toBe(true);
  await walk(
    page,
    [
      [540, 465],
      [685, 520],
      [840, 600],
      [1020, 660],
      [1170, 730],
    ],
    read,
  );
  await interact(page, 'Salir al patio');
  await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
  await walk(
    page,
    [
      [1090, 457],
      [1055, 535],
      [1020, 624],
      [920, 635],
      [826, 623],
      [745, 570],
      [710, 465],
      [710, 385],
    ],
    read,
  );
  await interact(page, 'Enfermería · Darien');
  await expect(page.locator('#place')).toHaveText('Enfermería de la Vigilia');
}

async function rescueCaptives(page, read) {
  await walk(
    page,
    [
      [1030, 595],
      [850, 530],
      [680, 475],
      [550, 450],
    ],
    read,
  );
  await interact(page, 'Darien');
  await choice(page, 'Elara: puedes presentarla cuando salgas').click();
  await choice(page, 'Buscar la campana').click();
  await expect(page.locator('#quest')).toHaveAttribute('data-target', 'bell');
  await walk(
    page,
    [
      [650, 427],
      [820, 430],
      [980, 445],
      [1130, 440],
      [1210, 397],
    ],
    read,
  );
  await interact(page, 'Desconectar la campana');
  await choice(page, 'Enfrentar al eco').click();
  await choice(page, 'Elara actúa automáticamente').click();
  await winBattle(page, read);
  await action(page, 'Continuar').click();
  await choice(page, 'Volver al mecanismo').click();
  await interact(page, 'Desconectar la campana');
  const stage = page.locator('.story-stage');
  await stage.getByRole('button', { name: 'Saltar' }).click();
  await choice(page, 'Ahora termina lo que empezaste').click();
  await stage.getByRole('button', { name: 'Saltar' }).click();
  await choice(page, 'Salir al patio').click();
  await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
  expect((await read(page)).flags.captivesFreed).toBe(true);
}

async function resolveChapel(page, read) {
  await walk(
    page,
    [
      [770, 690],
      [770, 560],
      [760, 448],
    ],
    read,
  );
  await interact(page, 'Sereth');
  await choice(page, 'Darien: preguntarle por el presente').click();
  await choice(page, 'Escuchar su respuesta').click();
  const stage = page.locator('.story-stage');
  await stage.getByRole('button', { name: 'Saltar' }).click();
  await choice(page, 'Ver qué despierta').click();
  await choice(page, /Enfrentar al Guardián/).click();
  await choice(page, 'Yo controlo a Elara').click();
  await expect(page.locator('#j04-controls')).toHaveAttribute('data-consolidated', '');
  for (let count = 0; count < 2; count++) {
    await action(page, 'Apagar soporte').click();
    await action(page, 'Terminar turno').click();
  }
  await action(page, 'Accionar palanca').click();
  await action(page, 'Terminar turno').click();
  if (!(await read(page)).combat.leverDone) {
    await action(page, 'Accionar palanca').click();
    await action(page, 'Terminar turno').click();
  }
  expect((await read(page)).combat.leverDone).toBe(true);
  await winBattle(page, read, true);
  await action(page, 'Continuar').click();
  await stage.getByRole('button', { name: 'Saltar' }).click();
  await expect(page.locator('#speaker')).toContainText('la ruta de la montaña');
  expect((await read(page)).flags.chapelWon).toBe(true);
}

for (const [books, damage] of [
  [false, false],
  [true, false],
  [true, true],
])
  test(
    damage
      ? 'Juego nuevo con J04 por daño y rescate en el muelle hasta B06'
      : books
        ? 'Juego nuevo cierra el Libro II en las huertas'
        : 'Juego nuevo completa Valdara, el Bosque y el Monasterio',
    async ({ page }, info) => {
      test.skip(
        !['desktop', 'mobile-390'].includes(info.project.name),
        'Recorridos dirigidos en escritorio y móvil vertical',
      );
      test.skip(damage && info.project.name !== 'mobile-390', 'Tercera ruta en móvil');
      test.setTimeout(info.project.name === 'desktop' ? 960000 : 480000);
      page.setDefaultTimeout(15000);
      const start = Date.now();
      const read = books
        ? (page) =>
            page.evaluate(() =>
              JSON.parse(localStorage.getItem('cenizas-web-dev:books:cenizas-campaign-v2')),
            )
        : save;
      const walkRoute = (page, points) => walk(page, points, read);
      await page.goto('/');
      const edition =
        books && process.env.AV21 === 'B'
          ? process.env.AV22 === 'B'
            ? process.env.AV23 === 'B'
              ? process.env.AV24 === 'B'
                ? process.env.AV25 === 'B'
                  ? '#polish-link'
                  : '#living-link'
                : '#roster-link'
              : '#painted-link'
            : '#vertical-link'
          : damage
            ? '#books-pixel-link'
            : books
              ? '#books-link'
              : '#consolidated-link';
      await page.locator(edition).click();
      await page.waitForURL(/\/game\/(?:index\.html)?$/);
      await page.waitForLoadState('load');
      await choice(page, 'Juego nuevo').click();
      const reviewed = edition === '#polish-link';
      const direct = reviewed && process.env.ACCEPTANCE_ROUTE === 'direct';
      if (direct) page.setDefaultTimeout(15000);
      test.skip(direct && (damage || info.project.name !== 'mobile-390'), 'Ruta directa sin J04');
      const extra = reviewed && process.env.ACCEPTANCE_ROUTE === 'high';
      test.skip(
        extra && (damage || info.project.name !== 'mobile-390'),
        'Desvío del carril alto sin J04',
      );
      if (extra) {
        const intro = page.locator('#cinematic-c01');
        await intro.locator('[data-pause-c01]').click();
        await expect(intro.locator('.c01-scene')).toHaveAttribute('data-paused', 'true');
        await intro.locator('[data-pause-c01]').click();
        await page.waitForFunction(
          () => document.querySelector('#cinematic-c01 video')?.ended,
          null,
          { timeout: 65000 },
        );
        for (let n = 0; n < 6; n++) await intro.locator('[data-next-c01]').click();
      } else await choice(page, 'Continuar al creador').click();
      const creator = page.locator('#sheet-frame').contentFrame();
      const hero = direct ? 'arcanista' : extra ? 'sombra' : 'guardia';
      await creator.locator('[data-simple-archetype="' + hero + '"]').click();
      await creator.locator('#simple-start').click();
      await page.getByRole('button', { name: 'Conversar con Elara' }).click();
      await choice(page, /Mostrar la carta sellada/).click();
      await choice(page, /Sí\. Dice que mi nombre/).click();
      await choice(page, /Iré a buscarlo/).click();
      await choice(page, /Acercarme a la puerta/).click();
      await page.locator('#continue-adventure').click();
      await choice(page, 'Saltar').or(choice(page, 'Explorar la plaza')).first().waitFor();
      if (await choice(page, 'Saltar').isVisible()) await choice(page, 'Saltar').click();
      await choice(page, 'Explorar la plaza').click();
      await expect(page.locator('#interact')).toHaveText('Maela');
      await page.locator('#interact').click({ timeout: 10000 });
      if (books) {
        await choice(page, 'Ir al portal de los tintoreros').click();
        await walkRoute(page, [
          [600, 780],
          [510, 750],
          [450, 635],
          [462, 546],
          [529, 495],
        ]);
        await interact(page, 'Hablar con la vecina');
        await choice(page, 'Acompañarla sin tomar declaración').click();
        await page.reload();
        await walkRoute(page, [
          [475, 540],
          [413, 619],
        ]);
        await interact(page, 'Entrar en la botica');
        await choice(page, 'Continuar').click();
        expect((await read(page)).flags.escort).toBe('safe');
        await interact(page, 'Maela');
      }
      if (direct) {
        await choice(page, 'Dejar los recibos y seguir al taller').click();
        await walkRoute(page, [
          [520, 765],
          [514, 843],
          [430, 858],
        ]);
        await interact(page, 'Taller de Ordan');
      } else if (extra) {
        await choice(page, 'Seguir los documentos al depósito').click();
        await walkRoute(page, [
          [520, 765],
          [650, 787],
          [810, 810],
          [935, 768],
          [1058, 650],
        ]);
        await interact(page, 'Depósito');
        await choice(page, /Entrar entre las cajas/).click();
        await choice(page, 'Tirar dados').click();
        await choice(page, 'Continuar').click();
        if ((await read(page)).flags.document === 'pending')
          await choice(page, 'Copiar el sello en secreto').click();
        await choice(page, 'Continuar').click();
        await walkRoute(page, [[980, 562]]);
        await interact(page, 'Leer el tablón del patio');
        await choice(page, /Sujetar el tablón/).click();
        await page.reload();
        await walkRoute(page, [[975, 734]]);
        await interact(page, 'Salir por el patio');
        expect((await read(page)).flags.courtyard).toBe('out');
      } else {
        await choice(page, /Proteger a los testigos/).click();
        await choice(page, /Pedir que permanezcan juntos/).click();
        await choice(page, 'Tirar dados').click();
        await choice(page, 'Continuar').click();
        if (books && (await read(page)).flags.statement === 'pending')
          await choice(page, 'Ofrecer una firma reservada').click();
      }
      if (!direct) await choice(page, /Buscar a Ordan/).click();
      await expect(page.locator('#interact')).toHaveText('Ordan');
      await page.locator('#interact').click({ timeout: 10000 });
      if (direct) {
        await choice(page, 'Preguntar por el herraje').click();
        await choice(page, 'Mirar el croquis').click();
      }
      if (books) await choice(page, 'Seguir la tubería hasta la válvula').click();
      await choice(page, 'Prepararme para el encuentro').click();
      await choice(page, 'Comenzar').click();
      await expect(page.locator('#place')).toContainText(/taller/i);
      await expect(page.locator('#battle')).toBeHidden();
      if (info.project.name === 'mobile-390') await action(page, 'Cerrar válvula').tap();
      else await action(page, 'Cerrar válvula').click();
      await expect.poll(async () => (await read(page)).combat?.valve).toBe(true);
      await page.reload();
      await action(page, 'Reanudar encuentro').click();
      expect((await read(page)).combat.valve).toBe(true);
      await action(page, 'Terminar turno').click();
      await winBattle(page, read);
      await action(page, 'Continuar').click();
      await choice(page, 'Bajar a las criptas').click();
      await expect(page.locator('#place')).toHaveText('Las criptas del río');
      await approach(page, 'Puesto de la Vigilia', 530, 615);
      await interact(page, 'Puesto de la Vigilia');
      if (!(await read(page)).flags.seal)
        await choice(page, 'Hablar de Darien y los desaparecidos').click();
      else await expect(page.locator('#story')).toContainText(/dos fechas|sello correcto/);
      await choice(page, 'Continuar').click();
      const serpent = choice(page, /Enfrentar a Serpiente de vidrio/);
      await approach(page, 'Registro y compuerta', 790, 545, serpent);
      const dice = choice(page, 'Tirar dados');
      const register = page.locator('#interact');
      try {
        await register.click({ timeout: 10000 });
      } catch (error) {
        if (error.name !== 'TimeoutError' || !(await serpent.isVisible())) throw error;
      }
      await expect(serpent.or(dice)).toBeVisible();
      if (await serpent.isVisible()) {
        await serpent.click();
        await winBattle(page, read);
        await action(page, 'Continuar').click();
        await choice(page, 'Continuar por el sendero').click();
        await approach(page, 'Registro y compuerta', 790, 545);
        await interact(page, 'Registro y compuerta');
      }
      await dice.click();
      await choice(page, 'Continuar').click();
      await choice(page, 'Retirar el registro').click();
      if (books) {
        const stage = page.locator('.story-stage');
        if (info.project.name === 'desktop') {
          for (let n = 0; n < 4; n++)
            await stage.getByRole('button', { name: 'Continuar' }).click();
        } else await stage.getByRole('button', { name: 'Saltar' }).click();
        await expect.poll(async () => (await read(page)).flags.gateIntro).toBe(true);
      }
      await choice(page, 'Enfrentar al Custodio').click();
      await action(page, 'Cerrar rueda').click();
      await action(page, 'Terminar turno').click();
      await action(page, 'Cerrar rueda').click();
      await action(page, 'Continuar').click();
      await choice(page, 'Volver con Elara').click();
      await page.locator('.story-stage').getByRole('button', { name: 'Saltar' }).click();
      const deposit = async () => {
        await choice(page, 'Buscar a Maela').click();
        await walkRoute(page, [
          [600, 780],
          [520, 730],
          [520, 650],
        ]);
        await interact(page, 'Maela');
        await choice(page, 'Entregar la copia cotejada').click();
        expect((await read(page)).flags.valdaraCopyDeposited).toBe(true);
      };

      if (reviewed) {
        await expect(choice(page, 'Ver la secuencia de la plaza')).toHaveCount(0);
        await deposit();
        expect((await read(page)).flags).toMatchObject({ c02Pending: true, forestUnlocked: false });
      }
      if (extra) await choice(page, 'Omitir la secuencia').click();
      else {
        await choice(page, 'Ver la secuencia de la plaza').click();
        const cinema = page.locator('#cinematic-c02');
        for (let beat = 0; beat < 4; beat++) {
          if (reviewed && beat === 1) {
            await expect(cinema).toContainText('Maela guarda la copia');
            await cinema.locator('[data-pause-c01]').click();
            await expect(cinema.locator('.c01-scene')).toHaveAttribute('data-paused', 'true');
            if (process.env.ACCEPTANCE_SHOT)
              await page.screenshot({
                path: process.env.ACCEPTANCE_SHOT + '/' + info.project.name + '-C02.jpg',
                quality: 88,
              });
            await cinema.locator('[data-pause-c01]').click();
          }
          if (reviewed && beat === 2) await expect(cinema).toContainText('Los firmantes');
          await cinema.locator('[data-next-c01]').click();
        }
      }
      if (books && !reviewed) await deposit();
      if (reviewed)
        expect((await read(page)).flags).toMatchObject({
          c02Seen: true,
          c02Pending: false,
          forestUnlocked: true,
          valdaraCopyDeposited: true,
        });
      await choice(page, 'Partir al bosque').click();
      await expect(page.locator('#place')).toHaveText('Lindero de Valdara');
      expect((await read(page)).flags).toMatchObject({
        workshop: true,
        custodian: true,
        c02Seen: true,
      });
      await approach(page, 'Mojón de crecida', 280, 827);
      await interact(page, 'Mojón de crecida');
      await choice(page, 'Marcar el nivel').click();
      await approach(page, 'Cabo en el saliente', 330, 792);
      await interact(page, 'Cabo en el saliente');
      await choice(page, 'Pedir ayuda a Elara').click();
      await approach(page, 'Orilla firme', 397, 755);
      // El objetivo puede cambiar entre el último fotograma de marcha y soltar el joystick.
      if ((await page.locator('#interact').textContent()) !== 'Orilla firme')
        await walkRoute(page, [[397, 755]]);
      await interact(page, 'Orilla firme');
      await choice(page, 'Cruzar el Lindero').click();
      expect((await read(page)).book2.b01Crossing).toEqual({ phase: 'complete', method: 'elara' });
      const duration = Date.now() - start;
      info.annotations.push({
        type: 'duración',
        description: 'Juego nuevo → cruce B01: ' + duration + ' ms',
      });
      console.log('Juego nuevo → cruce B01 (' + info.project.name + '): ' + duration + ' ms');
      await walkRoute(page, [[390, 730]]);
      await interact(page, 'Muesca seca');
      await choice(page, 'Escuchar con el diapasón').click();
      await walkRoute(page, [[399, 756]]);
      await approach(page, 'Entrada de la senda alta', 393, 738);
      await interact(page, 'Entrada de la senda alta');
      await choice(page, 'Tomar la senda alta').click();
      if (await choice(page, 'Continuar').isVisible()) await choice(page, 'Continuar').click();
      await walkRoute(page, [
        [375, 760],
        [445, 710],
        [525, 680],
        [665, 616],
        [770, 574],
        [900, 507],
        [1050, 425],
        [1150, 363],
        [1220, 309],
        [1260, 265],
        [1300, 240],
      ]);
      await interact(page, 'Claro de Iria');
      await expect(page.locator('#place')).toHaveText('Bosque de los Susurros');

      await walkRoute(page, [
        [530, 665],
        [610, 630],
        [625, 585],
        [618, 548],
        [568, 490],
        [507, 437],
        [460, 400],
      ]);
      if (!(await read(page)).flags.forest) {
        await interact(page, 'Voz entre raíces');
        if (books) {
          for (const label of [
            extra ? 'Señalar la crecida' : 'Ofrecerle la mano',
            extra ? 'Observar desde la senda' : 'Levantarlo con la vara',
            'Dejar que Elara haga una pregunta nueva',
            'Escuchar la respuesta',
            'Retroceder a suelo seco',
            extra ? 'Tú elegiste la pregunta.' : 'Guardar silencio',
            'Continuar',
          ])
            await choice(page, label).click();
          expect((await read(page)).book2.brooch.method).toBe(extra ? 'bank' : 'rod');
        } else await clearPrompt(page, read);
      }
      if (!books) expect((await read(page)).flags.forest).toBe(true);
      await walkRoute(page, [
        [507, 437],
        [568, 490],
        [618, 548],
        [625, 585],
      ]);
      if (books) {
        await interact(page, 'Carro abandonado');
        if (info.project.name === 'desktop') {
          await choice(page, 'Enfrentar al eco').click();
          await choice(page, 'Elara actúa automáticamente').click();
          await winBattle(page, read);
          await action(page, 'Continuar').click();
          await choice(page, 'Continuar').click();
          await page.reload();
          await expect(page.locator('#loading')).toBeHidden();
          expect((await read(page)).book2.ash).toBe('combat');
          await interact(page, 'Carro abandonado');
          await choice(page, 'Recuperar el carro').click();
          await choice(page, /Apartarse/).click();
          await choice(page, /Preparar el montaje/).click();
          await interact(page, 'Calzar la rueda');
          await walkRoute(page, [
            [618, 548],
            [568, 490],
          ]);
          await interact(page, 'Montar el eje');
          await choice(page, /Encajar el eje/).click();
          await choice(page, 'Despejar el desagüe').click();
          await walkRoute(page, [
            [618, 548],
            [625, 585],
          ]);
          await interact(page, /Iria/);
          await choice(page, 'Reservar para los cautivos').click();
          await choice(page, 'Continuar').click();
          expect((await read(page)).book2).toMatchObject({ wagon: true, route: 'captives' });
        } else {
          await choice(page, 'Envolver el foco con el paño').click();
          if (extra) {
            await choice(page, 'Recuperar el carro').click();
            await choice(page, /Apartarse/).click();
            await choice(page, 'Recuperar solo las medicinas').click();
            await choice(page, 'Limpiar el carril alto').click();
            await interact(page, /Iria/);
            await choice(page, 'Atender a los viajeros').click();
            await choice(page, 'Continuar').click();
            await page.reload();
            expect((await read(page)).book2).toMatchObject({
              water: 'high',
              route: 'travellers',
              wagon: false,
            });
          } else {
            await choice(page, damage ? 'Investigar el muelle' : 'Seguir explorando').click();
            await choice(page, 'Despejar el desagüe').click();
          }
        }
        expect((await read(page)).flags.forest).toBe(true);
      }
      await walkRoute(page, [
        [640, 636],
        [750, 640],
        [823, 630],
      ]);
      if (damage) {
        await interact(page, /Nudo/);
        await choice(page, 'Enfrentar al Nudo').click();
        await choice(page, 'Elara actúa automáticamente').click();
        await winBattle(page, read, true);
        await action(page, 'Continuar').click();
        await expect.poll(async () => (await read(page)).book2.j04Closure?.victory).toBe('damage');
        await walkRoute(page, [
          [1040, 667],
          [1080, 688],
          [1160, 726],
          [1270, 749],
          [1390, 790],
        ]);
        await interact(page, 'Bajar al embarcadero');
        await expect(page.locator('#place')).toContainText('Embarcadero');
        const bank = [
          [1050, 226],
          [961, 378],
          [966, 442],
          [1020, 510],
        ];
        await walkRoute(page, [...bank, [1210, 505]]);
        await interact(page, 'Cargamento perdido');
        await choice(page, /Pedir dos golpes/).click();
        await choice(page, /Usar palanca/).click();
        await walkRoute(page, [[1060, 519]]);
        await interact(page, 'Fijar la cuerda al poste');
        await choice(page, 'Continuar').click();
        await page.reload();
        await walkRoute(page, [[1200, 505]]);
        await interact(page, 'Liberar al arriero');
        await choice(page, /Levantar la viga/).click();
        await choice(page, 'Apagar el fragmento').click();
        await choice(page, 'Continuar').click();
        await walkRoute(page, [...bank.reverse(), [1170, 148]]);
        await interact(page, 'Volver al bosque');
        await expect(page.locator('#place')).toContainText('Bosque');
        await walkRoute(page, [
          [1270, 749],
          [1160, 726],
        ]);
      } else if (!books || info.project.name === 'desktop') {
        await interact(page, /Nudo/);
        await choice(page, 'Enfrentar al Nudo').click();
        await choice(page, 'Yo controlo a Elara').click();
        await action(page, 'Aislar foco de cerámica').click();
        await action(page, 'Terminar turno').click();
        await action(page, 'Aislar foco de pizarra').click();
        await action(page, 'Continuar').click();
      }
      if (!books) await choice(page, 'Omitir C03 y continuar al mirador').click();
      if (extra)
        await walkRoute(page, [
          [895, 625],
          [951, 573],
          [1008, 573],
          [1058, 655],
          [1080, 688],
          [1160, 726],
        ]);
      else if (!damage)
        await walkRoute(page, [
          [1040, 667],
          [1080, 688],
          [1160, 726],
        ]);
      await walkRoute(page, [
        [1290, 690],
        [1390, 651],
        [1500, 580],
        [1490, 520],
        [1450, 472],
        [1400, 435],
      ]);
      await interact(page, 'Mirador del monasterio');
      if (books) {
        await choice(page, 'Bajar a las huertas').click();
        if (extra) {
          await choice(page, /Ver C03/).click();
          const film = page.locator('#cinematic-c03');
          for (let n = 0; n < 4; n++) await film.locator('[data-next-c01]').click();
        } else await choice(page, 'Omitir C03 y bajar a las huertas').click();
        expect((await read(page)).book2.j04Closure?.victory).toBe(
          damage ? 'damage' : info.project.name === 'desktop' ? 'foci' : undefined,
        );
        await expect(page.locator('#place')).toHaveText('Explanada de las huertas');
        await walkRoute(page, [[768, 451]]);
        await interact(page, 'Subir a la losa');
        await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
        await walkRoute(page, [[944, 333]]);
        await interact(page, 'Comprobar la marca del arco');
        await choice(page, 'Cerrar el Libro II').click();
        await page.reload();
        await expect(page.locator('#loading')).toBeHidden();
        const end = await read(page);
        expect(end.place).toBe('explanada');
        expect(end.book2.route).toBe(
          extra
            ? 'travellers'
            : damage
              ? 'guide'
              : info.project.name === 'desktop'
                ? 'captives'
                : 'base',
        );
        expect(end.level).toBe(2);
        expect(end.flags.monasteryEntered).toBeFalsy();
        expect(end.book2.ending).toEqual({ version: 1, marker: 'arch-three-lines' });
        expect(end.items.filter((item) => item === 'Orden de entrega al monasterio')).toHaveLength(
          1,
        );
        expect(end.book2.c03.status).toBe(extra ? 'completed' : 'skipped');
        if (reviewed)
          console.log(
            'LIBROS',
            JSON.stringify({
              hero,
              branch: end.branch,
              document: end.flags.document,
              statement: end.flags.statement,
              copy: end.flags.valdaraCopyDeposited,
              level: end.level,
              ending: end.book2.ending,
              brooch: end.book2.brooch,
              ash: end.book2.ash,
              water: end.book2.water,
              route: end.book2.route,
              j04: end.book2.j04Closure?.victory,
              cinema: end.book2.c03.status,
              potions: end.potions,
              gold: end.gold,
            }),
          );
        console.log(
          'Juego nuevo → cierre B06 (' + info.project.name + '): ' + (Date.now() - start) + ' ms',
        );
        return;
      }
      await choice(page, 'Continuar al monasterio').click();
      await expect(page.locator('#place')).toHaveText('Monasterio de Ceniza · patio');
      await page.reload();
      await expect(page.locator('#loading')).toBeHidden();
      const completed = await read(page);
      expect(completed.flags).toMatchObject({ forest: true, monasteryEntered: true });
      expect(completed.book2.c03.status).toBe('skipped');
      expect(completed.items.filter((item) => item === 'Amuleto del foco')).toHaveLength(1);
      console.log(
        'Juego nuevo → Monasterio (' + info.project.name + '): ' + (Date.now() - start) + ' ms',
      );
      if (info.project.name !== 'desktop') return;
      await investigateMonastery(page, save);
      await rescueCaptives(page, save);
      await walk(
        page,
        [
          [810, 385],
          [1000, 405],
          [1120, 422],
          [1260, 446],
          [1410, 505],
        ],
        save,
      );
      await interact(page, 'Entrar a la capilla');
      await expect(page.locator('#place')).toHaveText('Capilla de los nombres');
      await resolveChapel(page, save);
      await page.reload();
      await expect(page.locator('#loading')).toBeHidden();
      const finalSave = await read(page);
      expect(finalSave.flags).toMatchObject({
        archiveCompared: true,
        captivesFreed: true,
        chapelWon: true,
      });
      expect(finalSave.items.filter((item) => item === 'Núcleo frío')).toHaveLength(1);
      console.log('Juego nuevo → cierre de Capilla: ' + (Date.now() - start) + ' ms');
    },
  );

async function openScenario(page, hero, scenario) {
  await page.goto('/');
  await page.locator('#hero').selectOption(hero);
  await page.locator('#scenario').selectOption(scenario);
  await choice(page, 'Entrar al escenario').click();
  await page.waitForURL(/\/game\/chapter(?:\.html)?$/);
  await expect(page.locator('#loading')).toBeHidden();
  const url = new URL(page.url());
  url.searchParams.set('j04', 'campaign');
  await page.goto(url.href);
  await expect(page.locator('#loading')).toBeHidden();
}

test('J02 se resuelve en la Capilla con soportes y palanca', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Caso dirigido del jefe de la Capilla');
  test.setTimeout(190000);
  await openScenario(page, 'tejedor', 'capilla');
  await resolveChapel(page, scenarioSave);
});

test('Darien deja paso a la campana y el rescate concluye en el patio', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'Regresión dirigida de la Enfermería');
  test.setTimeout(190000);
  await openScenario(page, 'tejedor', 'enfermeria');
  await rescueCaptives(page, scenarioSave);
});

test('La explanada tiene dos superficies y conserva el progreso al cambiar de arte', async ({
  page,
}, info) => {
  await page.goto('/');
  await page.locator('#books-link').click();
  await page.evaluate(() => {
    localStorage.setItem(
      'cenizas-web-dev:books:cenizas-character-v1',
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
    const key = 'cenizas-web-dev:books:cenizas-campaign-v2';
    localStorage.setItem(
      key,
      JSON.stringify({
        v: 2,
        place: 'explanada',
        position: { x: 768, y: 451 },
        level: 2,
        flags: { forest: true, elara: true },
        items: ['Orden de entrega al monasterio'],
        potions: 2,
        gold: 12,
        log: [],
      }),
    );
  });
  await page.goto('/game/chapter.html');
  await expect(page.locator('#place')).toHaveText('Explanada de las huertas');
  await interact(page, 'Subir a la losa');
  await expect.poll(() => page.locator('#scene').getAttribute('data-foot-y')).toBe('395');
  await interact(page, 'Bajar a la explanada');
  await expect.poll(() => page.locator('#scene').getAttribute('data-foot-y')).toBe('451');
  await interact(page, 'Subir a la losa');
  await expect.poll(() => page.locator('#scene').getAttribute('data-foot-y')).toBe('395');
  await page.goto('/');
  await page.locator('#books-pixel-link').click();
  await page.goto('/game/chapter.html');
  await expect(page.locator('#loading')).toBeHidden();
  await expect(page.locator('#scene')).toHaveAttribute('data-foot-y', '395');
  await expect(page.locator('#chapter-label')).toHaveText('CAPÍTULO II');
  await page.getByRole('button', { name: 'Ver mapa y objetivo' }).click();
  await expect(page.locator('.map-summary')).toContainText('Destino: Explanada de las huertas');
  await page.keyboard.press('Escape');
  await info.attach('Explanada · variante pixel', {
    body: await page.screenshot(),
    contentType: 'image/png',
  });
});
