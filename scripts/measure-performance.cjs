'use strict';

// Small, dependency-free (apart from the existing Playwright dev dependency)
// smoke measurement for the static game. It intentionally reports observations
// rather than pretending that a headless desktop is a representative phone.
const net = require('node:net');
const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const viewports = [
  ['desktop-720', 1280, 720],
  ['desktop-1080', 1920, 1080],
  ['landscape-844', 844, 390],
  ['landscape-667', 667, 375],
  ['mobile-390', 390, 844],
];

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
    const attempt = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > 10_000) reject(new Error(`El servidor no abrió ${port}`));
        else setTimeout(attempt, 80);
      });
    };
    attempt();
  });
}

async function main() {
  const port = await freePort();
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs')], {
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  await waitForPort(port);
  const executablePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser = await chromium.launch({
    headless: true,
    ...(fs.existsSync(executablePath) ? { executablePath } : {}),
  });
  const results = [];
  const sampleDurationMs = Number(process.env.PERF_DURATION_MS || 5_000);
  try {
    for (const [name, width, height] of viewports) {
      const page = await browser.newPage({ viewport: { width, height } });
      const errors = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      const started = Date.now();
      await page.goto(`http://127.0.0.1:${port}/chapter.html`, { waitUntil: 'domcontentloaded' });
      await page.locator('#scene canvas').waitFor({ state: 'visible', timeout: 20_000 });
      const sample = await page.evaluate(async (durationMs) => {
        const frames = [];
        const heapBefore = performance.memory?.usedJSHeapSize ?? null;
        let heapPeak = heapBefore;
        const startedAt = performance.now();
        return new Promise((resolve) => {
          const tick = (now) => {
            frames.push(now);
            if (performance.memory)
              heapPeak = Math.max(heapPeak || 0, performance.memory.usedJSHeapSize);
            if (now - startedAt >= durationMs) {
              const deltas = frames.slice(1).map((value, index) => value - frames[index]);
              const average =
                frames.length > 1 ? (frames.at(-1) - frames[0]) / (frames.length - 1) : 0;
              resolve({
                frames: frames.length,
                elapsed: now - startedAt,
                averageFrameMs: average,
                minFrameMs: Math.min(...deltas),
                maxFrameMs: Math.max(...deltas),
                heapBefore,
                heapPeak,
                heapAfter: performance.memory?.usedJSHeapSize ?? null,
                deviceMemory: navigator.deviceMemory ?? null,
              });
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }, sampleDurationMs);
      results.push({
        name,
        width,
        height,
        sampleDurationMs,
        loadMs: Date.now() - started,
        ...sample,
        fps: sample.averageFrameMs ? 1000 / sample.averageFrameMs : 0,
        consoleErrors: errors,
      });
      await page.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }
  console.log(JSON.stringify(results, null, 2));
}

main().catch((error) => {
  console.error(error.stack || error);
  process.exitCode = 1;
});
