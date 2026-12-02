'use strict';

const fs = require('node:fs');
const net = require('node:net');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'artifacts', 'nimra-transparency-review.png');
function freePort() { return new Promise((resolve, reject) => { const server = net.createServer(); server.once('error', reject); server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); }); }); }
function waitForPort(port) { return new Promise((resolve, reject) => { const started = Date.now(); const probe = () => { const socket = net.createConnection({ host: '127.0.0.1', port }); socket.once('connect', () => { socket.destroy(); resolve(); }); socket.once('error', () => { socket.destroy(); if (Date.now() - started > 10_000) reject(new Error('El servidor no abrió el puerto.')); else setTimeout(probe, 80); }); }; probe(); }); }
function close(child) { if (!child || child.exitCode !== null) return Promise.resolve(); return new Promise(resolve => { child.once('close', resolve); child.kill(); setTimeout(() => child.exitCode === null && child.kill('SIGKILL'), 1000); }); }

async function main() {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  const port = await freePort();
  const server = spawn(process.execPath, [path.join(__dirname, 'serve-review.cjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  try {
    await waitForPort(port);
    const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const browser = await chromium.launch({ headless: true, ...(fs.existsSync(executablePath) ? { executablePath } : {}) });
    try {
      const page = await browser.newPage({ viewport: { width: 1100, height: 760 }, deviceScaleFactor: 1 });
      await page.goto(`http://127.0.0.1:${port}/art/nimra-transparency-review.html`, { waitUntil: 'networkidle' });
      await page.locator('canvas').first().waitFor();
      await page.screenshot({ path: destination, fullPage: true });
    } finally { await browser.close(); }
  } finally { await close(server); }
  console.log(`PASS: evidencia de transparencia creada en ${path.relative(root, destination).replaceAll('\\', '/')}.`);
}
main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
