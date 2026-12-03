#!/usr/bin/env node
/* Capture short browser sessions from real chapter.html UI state.
 * The campaign save is generated in memory and injected only into the test
 * browser; no user save or repository file is modified by the capture. */
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');
const Rules = require('../dist/combat.js');
const Data = require('../dist/character-data.js');

const ROOT = path.resolve(__dirname, '..');
const OUTPUT = path.join(ROOT, 'artifacts', 'combat-audit', 'videos');
const SCREENSHOTS = path.join(ROOT, 'artifacts', 'combat-audit', 'screenshots');
const PORT = Number(process.env.PORT || 4173);
const chrome = process.env.PLAYWRIGHT_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function rng(seed) {
  let state = seed >>> 0;
  return (sides) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state % sides) + 1;
  };
}

function saveFor(entry, mode = 'manual', kind = 'whisper') {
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
    elaraMode: mode,
    quickCombat: true,
    techsLearned: Object.keys(Rules.systems.TECHS),
  };
  const battle = new Rules.Battle(kind, profile, state, rng(0x9e3779b9 + entry.id.length));
  battle.s.noBoard = true;
  battle.s.opening = false;
  battle.s.exposed = kind !== 'ash';
  battle.s.order = ['hero', 'elara', 'enemy'];
  battle.s.index = 0;
  battle.s.action = true;
  battle.s.targetId = 'enemy';
  battle.s.practice = true;
  state.combat = battle.s;
  return { state, character: { v: 1, ...entry, alignment: 'Neutral bueno', base: Data.classes[entry.class].pres, skills: {}, feats: [], equipment: [] } };
}

function waitForServer() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const poll = () => {
      const request = http.get(`http://127.0.0.1:${PORT}/chapter.html`, (response) => { response.resume(); resolve(); });
      request.on('error', () => {
        if (Date.now() - started > 15000) reject(new Error('No se pudo iniciar el servidor local.'));
        else setTimeout(poll, 100);
      });
    };
    poll();
  });
}

async function captureOne(browser, entry, mode, kind, filename, _seed = 1) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: OUTPUT, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  const fixture = saveFor(entry, mode, kind);
  await page.addInitScript(({ state, character }) => {
    localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
    localStorage.setItem('cenizas-campaign-v2', JSON.stringify(state));
  }, fixture);
  await page.goto(`http://127.0.0.1:${PORT}/chapter.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('#battle').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('#battle-stage .battle-actor').first().waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForTimeout(700);
  for (let cycle = 0; cycle < 3; cycle += 1) {
    const attack = page.getByRole('button', { name: 'Atacar', exact: true });
    if (await attack.isVisible().catch(() => false) && await attack.isEnabled().catch(() => false)) {
      await attack.click();
      await page.waitForTimeout(450);
    }
    const end = page.getByRole('button', { name: 'Terminar turno', exact: true });
    if (await end.isVisible().catch(() => false) && await end.isEnabled().catch(() => false)) {
      await end.click();
      await page.waitForTimeout(700);
    }
  }
  await page.waitForTimeout(900);
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, filename.replace(/\.webm$/i, '.png')), fullPage: false });
  const videoPath = await page.video().path();
  await context.close();
  const target = path.join(OUTPUT, filename);
  fs.copyFileSync(videoPath, target);
  return target;
}

async function main() {
  fs.mkdirSync(OUTPUT, { recursive: true });
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  const server = spawn(process.execPath, ['scripts/serve.cjs'], { cwd: ROOT, stdio: 'ignore' });
  try {
    await waitForServer();
    const browserOptions = fs.existsSync(chrome) ? { executablePath: chrome, headless: true } : { headless: true };
    const browser = await chromium.launch(browserOptions);
    const files = [];
    for (const entry of Data.playableCharacters) files.push(await captureOne(browser, entry, 'manual', 'whisper', `${entry.id}-basic.webm`));
    files.push(await captureOne(browser, Data.playableCharacters[0], 'auto', 'whisper', 'elara-auto.webm', 7));
    files.push(await captureOne(browser, Data.playableCharacters[0], 'manual', 'ash', 'active-defense-ash.webm', 13));
    await browser.close();
    console.log(JSON.stringify(files.map((file) => path.relative(ROOT, file)), null, 2));
  } finally {
    server.kill();
  }
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });
module.exports = { saveFor };
