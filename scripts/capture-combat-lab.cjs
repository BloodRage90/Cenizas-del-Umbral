'use strict';

const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');
const Data = require('../dist/character-data.js');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'combat-audit', 'tactical-lab');
const port = Number(process.env.PORT || 4173);
const chrome = process.env.PLAYWRIGHT_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

function waitForServer() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const poll = () => {
      const request = http.get(`http://127.0.0.1:${port}/art/combat-lab.html`, (response) => { response.resume(); resolve(); });
      request.on('error', () => (Date.now() - started > 15000 ? reject(new Error('No se pudo iniciar el servidor del laboratorio.')) : setTimeout(poll, 100)));
    };
    poll();
  });
}

async function capture(browser, entry, elaraMode, index) {
  const name = `${String(index + 1).padStart(2, '0')}-${entry.id}-${elaraMode}`;
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: output, size: { width: 1280, height: 720 } } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${port}/art/combat-lab.html`, { waitUntil: 'domcontentloaded' });
  await page.selectOption('#protagonist', entry.id);
  await page.selectOption('#arenaMode', 'experimental');
  await page.selectOption('#elara', elaraMode);
  await page.selectOption('#enemy', index % 2 ? 'umbral-spider' : 'fungal-brute');
  await page.click('#start');
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(output, `${name}-inicio.png`) });
  await page.click('#quick');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(output, `${name}-resultado.png`) });
  const result = await page.locator('#result').textContent();
  const log = await page.locator('#log').textContent();
  const videoPath = await page.video().path();
  await context.close();
  const target = path.join(output, `${name}.webm`);
  fs.copyFileSync(videoPath, target);
  if (videoPath !== target) fs.unlinkSync(videoPath);
  return { protagonist: entry.name, id: entry.id, elara: elaraMode, result, logTail: log.slice(-500), errors, files: [path.relative(root, target), path.relative(root, path.join(output, `${name}-inicio.png`)), path.relative(root, path.join(output, `${name}-resultado.png`))] };
}

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const server = spawn(process.execPath, ['scripts/serve.cjs'], { cwd: root, stdio: 'ignore' });
  try {
    await waitForServer();
    const browser = await chromium.launch(fs.existsSync(chrome) ? { executablePath: chrome, headless: true } : { headless: true });
    const sessions = [];
    for (let index = 0; index < Data.playableCharacters.length; index += 1) sessions.push(await capture(browser, Data.playableCharacters[index], index === 5 ? 'auto' : 'manual', index));
    await browser.close();
    fs.writeFileSync(path.join(output, 'manifest.json'), `${JSON.stringify({ generatedAt: new Date().toISOString(), viewport: '1280x720', arena: 'experimental', sessions }, null, 2)}\n`);
    console.log(JSON.stringify(sessions, null, 2));
  } finally { server.kill(); }
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });
