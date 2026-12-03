#!/usr/bin/env node
/*
 * Action-by-action evidence from the real chapter UI. This is deliberately
 * slower than capture-combat-audit.cjs: dice dialogs, enemy telegraphs and
 * turn hand-offs are allowed to resolve through the browser.
 */
'use strict';

const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'artifacts', 'combat-audit', 'action-sessions');
const PORT = Number(process.env.COMBAT_SESSION_PORT || 4174);
const VIEWPORTS = {
  desktop: { width: 1280, height: 720 },
  mobile: { width: 390, height: 844 },
};

function rng(seed) {
  let state = seed >>> 0;
  return (sides) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state % sides) + 1;
  };
}

function fixture(entry, seed) {
  const profile = Rules.profile({
    ...Rules.defaults,
    ...entry,
    base: Data.classes[entry.class].pres,
    feats: [],
  });
  const state = {
    ...Rules.fresh(),
    place: 'bosque',
    flags: { elara: true, forest: true },
    party: ['elara'],
    elaraMode: 'manual',
    quickCombat: false,
    experimentalArena: true,
    experimentalTactics: true,
    techsLearned: Object.keys(Rules.systems.TECHS),
    pi: Rules.systems.MAX_PI,
  };
  const battle = new Rules.Battle('whisper', profile, state, rng(seed));
  battle.setArenaMode(true);
  battle.setExperimentalTactics(true);
  battle.s.opening = false;
  battle.s.exposed = true;
  battle.s.noBoard = false;
  battle.s.encounter = { variant: 'fungal-brute', id: 'action-session' };
  battle.setVariant('fungal-brute', battle.s.encounter);
  battle.s.units.find((unit) => unit.id === 'enemy').hp = 12;
  state.combat = battle.s;
  return {
    state,
    character: {
      v: 1,
      ...entry,
      alignment: 'Neutral bueno',
      base: Data.classes[entry.class].pres,
      skills: {},
      feats: [],
      equipment: [],
    },
  };
}

function waitForServer(port) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const poll = () => {
      const request = http.get(`http://127.0.0.1:${port}/chapter.html`, (response) => {
        response.resume();
        resolve();
      });
      request.on('error', () => {
        if (Date.now() - started > 15_000)
          reject(new Error('No se pudo iniciar el servidor local.'));
        else setTimeout(poll, 100);
      });
    };
    poll();
  });
}

async function resolveDice(page) {
  const dialog = page.locator('#dice-dialog');
  if (!(await dialog.isVisible().catch(() => false))) return;
  const roll = page.locator('#dice-roll');
  if (await roll.isVisible().catch(() => false)) await roll.click();
  await page.waitForTimeout(1200);
  if (await roll.isVisible().catch(() => false)) await roll.click();
  await page.waitForTimeout(120);
}

async function clickEnabled(page, name) {
  const button = page.getByRole('button', { name, exact: true });
  if (
    !(await button.isVisible().catch(() => false)) ||
    !(await button.isEnabled().catch(() => false))
  )
    return false;
  await button.click();
  return true;
}

async function capture(browser, entry, viewportName, seed) {
  const viewport = VIEWPORTS[viewportName];
  const slug = `${entry.id}-${viewportName}`;
  const videoDir = path.join(OUTPUT, 'videos');
  const shotDir = path.join(OUTPUT, 'screenshots');
  fs.mkdirSync(videoDir, { recursive: true });
  fs.mkdirSync(shotDir, { recursive: true });
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: videoDir, size: viewport },
  });
  const page = await context.newPage();
  const errors = [];
  page.on(
    'console',
    (message) => message.type() === 'error' && errors.push(`console: ${message.text()}`),
  );
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) =>
    errors.push(`request: ${request.url()} · ${request.failure()?.errorText || 'failed'}`),
  );
  await page.addInitScript(
    ({ state, character }) => {
      globalThis.localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
      globalThis.localStorage.setItem('cenizas-campaign-v2', JSON.stringify(state));
    },
    fixture(entry, seed),
  );
  await page.goto(`http://127.0.0.1:${PORT}/dist/chapter.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('#battle').waitFor({ state: 'visible', timeout: 15_000 });
  await resolveDice(page);
  const actions = [];
  for (let step = 0; step < 18; step += 1) {
    const result = await page
      .locator('#turn')
      .textContent()
      .catch(() => '');
    if (
      await page
        .locator('#battle-prompt')
        .textContent()
        .catch(() => '')
        .then((text) => /volver a la historia|interrumpe/.test(text))
    )
      break;
    const enemyTurn = await page
      .locator('#turn-state')
      .textContent()
      .catch(() => '');
    const action = { step, turn: result?.trim() || '', state: enemyTurn?.trim() || '' };
    if (enemyTurn === 'ENEMIGO') {
      await page.waitForTimeout(1200);
      actions.push({ ...action, action: 'enemy-auto' });
    } else {
      const used =
        (await clickEnabled(page, 'Atacar')) ||
        (await clickEnabled(page, 'Acción de clase')) ||
        (await clickEnabled(page, 'Defender'));
      if (!used) {
        await clickEnabled(page, 'Terminar turno');
        actions.push({ ...action, action: 'end-turn' });
      } else {
        await resolveDice(page);
        await page.screenshot({
          path: path.join(shotDir, `${slug}-${String(step).padStart(2, '0')}.png`),
        });
        actions.push({ ...action, action: 'player-action' });
        await clickEnabled(page, 'Terminar turno');
      }
    }
    await page.waitForTimeout(450);
    if (
      await page
        .locator('#dice-dialog')
        .isVisible()
        .catch(() => false)
    )
      await resolveDice(page);
  }
  await page.screenshot({ path: path.join(shotDir, `${slug}-final.png`) });
  const videoPath = await page.video().path();
  await context.close();
  const targetVideo = path.join(videoDir, `${slug}.webm`);
  fs.copyFileSync(videoPath, targetVideo);
  return {
    protagonist: entry.id,
    viewport: viewportName,
    actions,
    errors,
    video: path.relative(ROOT, targetVideo).replaceAll('\\', '/'),
    screenshots: actions.length,
  };
}

async function main() {
  fs.mkdirSync(OUTPUT, { recursive: true });
  const existing = path.join(OUTPUT, 'manifest.json');
  let sessions;
  if (process.env.COMBAT_SESSION_REUSE === '1' && fs.existsSync(existing)) {
    sessions = JSON.parse(fs.readFileSync(existing, 'utf8')).sessions;
  }
  const server = sessions
    ? null
    : spawn(process.execPath, ['scripts/serve.cjs'], {
        cwd: ROOT,
        env: { ...process.env, PORT: String(PORT) },
        stdio: 'ignore',
      });
  try {
    if (!sessions) {
      await waitForServer(PORT);
      const executablePath =
        process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
        'C:/Program Files/Google/Chrome/Application/chrome.exe';
      const browser = await chromium.launch({
        headless: true,
        ...(fs.existsSync(executablePath) ? { executablePath } : {}),
      });
      const entries = Data.playableCharacters.slice(
        0,
        Number(process.env.COMBAT_SESSION_LIMIT || 6),
      );
      sessions = [];
      for (const entry of entries)
        sessions.push(await capture(browser, entry, 'desktop', 100 + entry.id.length));
      sessions.push(await capture(browser, entries[0], 'mobile', 900 + entries[0].id.length));
      await browser.close();
    }
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name !== 'manifest.json') files.push(full);
      }
    };
    walk(OUTPUT);
    const hashes = Object.fromEntries(
      files.map((file) => [
        path.relative(ROOT, file).replaceAll('\\', '/'),
        crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
      ]),
    );
    const manifest = {
      generatedAt: new Date().toISOString(),
      mode: 'real-chapter-action-by-action',
      viewports: VIEWPORTS,
      sessions,
      hashes,
    };
    fs.writeFileSync(path.join(OUTPUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(JSON.stringify(manifest, null, 2));
    if (sessions.some((session) => session.errors.length)) process.exitCode = 1;
  } finally {
    server?.kill();
  }
}

if (require.main === module)
  main().catch((error) => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  });
module.exports = { fixture, resolveDice };
