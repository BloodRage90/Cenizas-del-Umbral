'use strict';

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');

function freePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const port = probe.address().port;
      probe.close(() => resolve(port));
    });
  });
}

function waitForPort(port) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const probe = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > 10_000)
          reject(new Error('El servidor de juego no abrió el puerto.'));
        else setTimeout(probe, 80);
      });
    };
    probe();
  });
}

function close(child) {
  if (!child || child.exitCode !== null) return Promise.resolve();
  return new Promise((resolve) => {
    child.once('close', resolve);
    child.kill();
    setTimeout(() => child.exitCode === null && child.kill('SIGKILL'), 1000);
  });
}

async function main() {
  const port = await freePort();
  const server = spawn(process.execPath, [path.join(__dirname, 'serve-review.cjs')], {
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  try {
    await waitForPort(port);
    const executablePath =
      process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const browser = await chromium.launch({
      headless: true,
      ...(fs.existsSync(executablePath) ? { executablePath } : {}),
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${port}/dist/chapter.html`, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('#music-button').waitFor();
    const result = await page.evaluate(() => {
      const music = globalThis.window.CenizasMusic;
      const defaultMode = music.getPreviewMode();
      music.setPreviewMode('orchestral');
      music.set('plaza', false);
      const plazaPreview = music.getPreviewSource();
      music.set('monasterio', false);
      const monasteryPreview = music.getPreviewSource();
      music.set('plaza', true);
      const battlePreview = music.getPreviewSource();
      music.setPreviewMode('production');
      const production = music.getPreviewSource();
      return { defaultMode, plazaPreview, monasteryPreview, battlePreview, production };
    });
    await browser.close();
    if (errors.length) throw new Error(errors.join('\n'));
    if (
      result.defaultMode !== 'production' ||
      !result.plazaPreview.includes('valdara-mix.mp3') ||
      !result.monasteryPreview.includes('monastery-mix.mp3') ||
      !result.battlePreview.includes('combat-mix.mp3') ||
      !result.production.endsWith('music/battle.mp3')
    )
      throw new Error(`Rutas de previsualización inesperadas: ${JSON.stringify(result)}`);
    console.log(
      'PASS: el juego conserva producción por defecto y alterna Valdara, monasterio y combate con las mezclas calibradas opt-in.',
    );
  } finally {
    await close(server);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
