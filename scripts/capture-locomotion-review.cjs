'use strict';

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'locomotion-review');
const heroes = ['guardia', 'explorador', 'tejedor', 'berserker', 'sombra', 'arcanista', 'elara'];
const directions = ['down', 'left', 'right', 'up'];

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
          reject(new Error('El servidor de revisión no abrió el puerto.'));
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
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  fs.mkdirSync(output, { recursive: true });
  const errors = [];
  try {
    await waitForPort(port);
    const executablePath =
      process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const browser = await chromium.launch({
      headless: true,
      ...(fs.existsSync(executablePath) ? { executablePath } : {}),
    });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
    });
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => errors.push(`page: ${error.message}`));
    await page.goto(`http://127.0.0.1:${port}/art/locomotion-review.html`, {
      waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(
      () => !document.querySelector('#status')?.textContent.includes('Cargando'),
    );
    for (const id of heroes) {
      await page.selectOption('#hero-select', id);
      await page.waitForFunction(
        (value) => document.querySelector('#hero-select')?.value === value,
        id,
      );
      for (const direction of directions) {
        await page.selectOption('#direction-select', direction);
        await page.click('#next');
        await page
          .locator('#corrected-canvas')
          .screenshot({ path: path.join(output, `${id}-${direction}.png`) });
      }
    }
    const summary = {
      heroes: heroes.length,
      directions: directions.length,
      captures: heroes.length * directions.length,
      errors,
    };
    fs.writeFileSync(path.join(output, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
    await browser.close();
    if (errors.length) throw new Error(errors.join('\n'));
    console.log(
      `PASS: revisión visual capturó ${summary.captures} combinaciones sin errores de consola.`,
    );
  } finally {
    await close(server);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
