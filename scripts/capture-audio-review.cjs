'use strict';

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'audio-review.png');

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
    cwd: root,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverError = '';
  server.stderr.on('data', (chunk) => {
    serverError += chunk.toString();
  });
  server.stdout.on('data', (chunk) => {
    if (process.env.DEBUG_CAPTURE) process.stderr.write(chunk);
  });
  const errors = [];
  try {
    try {
      await waitForPort(port);
    } catch (error) {
      throw new Error(`${error.message}${serverError ? `\n${serverError}` : ''}`);
    }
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
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`http://127.0.0.1:${port}/art/audio-review.html`, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('audio').first().waitFor();
    await page.locator('#master-volume').fill('0.5');
    await page.screenshot({ path: output, fullPage: true });
    const sources = await page
      .locator('audio')
      .evaluateAll((audios) => audios.map((audio) => audio.src));
    const responses = await Promise.all(sources.map((source) => page.request.get(source)));
    const durations = await page.evaluate(async () => {
      const audios = [
        ...document.querySelectorAll(
          'audio[data-version="nueva"], audio[data-version="calibrada"]',
        ),
      ];
      return Promise.all(
        audios.map(
          (audio) =>
            new Promise((resolve, reject) => {
              const timer = setTimeout(
                () => reject(new Error(`Duración no disponible: ${audio.id}`)),
                10_000,
              );
              audio.addEventListener(
                'loadedmetadata',
                () => {
                  clearTimeout(timer);
                  audio.pause();
                  resolve(audio.duration);
                },
                { once: true },
              );
              audio.load();
            }),
        ),
      );
    });
    const result = await page.evaluate(() => ({
      audios: document.querySelectorAll('audio').length,
      volume: document.querySelector('audio')?.volume,
      preloadNone: [...document.querySelectorAll('audio')].every(
        (audio) => audio.preload === 'none',
      ),
      current: [...document.querySelectorAll('audio')].map((audio) => audio.currentSrc),
    }));
    await browser.close();
    if (errors.length) throw new Error(errors.join('\n'));
    if (
      result.audios !== 9 ||
      result.volume !== 0.5 ||
      !result.preloadNone ||
      result.current.some((src) => !src.endsWith('.mp3')) ||
      responses.some((response) => !response.ok()) ||
      durations.some((duration) => !Number.isFinite(duration) || duration < 120)
    )
      throw new Error(
        `Resultado inesperado: ${JSON.stringify({
          ...result,
          statuses: responses.map((response) => response.status()),
          durations,
        })}`,
      );
    console.log(
      'PASS: la audición A/B/C carga nueve pistas reales, mantiene niveles comparables y responde al volumen.',
    );
  } finally {
    await close(server);
  }
}

main().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
