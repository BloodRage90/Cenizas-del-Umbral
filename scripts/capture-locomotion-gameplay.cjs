'use strict';

const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'artifacts', 'locomotion-gameplay');
const heroes = [
  { id: 'guardia', name: 'Cael', class: 'Guerrero', subclass: 'Guardia', race: 'Humano', gender: 'Hombre' },
  { id: 'explorador', name: 'Eiren', class: 'Pícaro', subclass: 'Explorador', race: 'Elfo', gender: 'Hombre' },
  { id: 'tejedor', name: 'Soren', class: 'Mago', subclass: 'Tejedor', race: 'Orco', gender: 'Hombre' },
  { id: 'berserker', name: 'Kaira', class: 'Guerrero', subclass: 'Berserker', race: 'Orco', gender: 'Mujer' },
  { id: 'sombra', name: 'Vesper', class: 'Pícaro', subclass: 'Sombra', race: 'Mediano', gender: 'Mujer' },
  { id: 'arcanista', name: 'Nimra', class: 'Mago', subclass: 'Arcanista', race: 'Gnomo', gender: 'Mujer' },
  { id: 'elara', playableId: 'guardia', name: 'Cael · Elara visible', class: 'Guerrero', subclass: 'Guardia', race: 'Humano', gender: 'Hombre', role: 'companion-visible' },
];

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
  });
}

function waitForPort(port) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const probe = () => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      socket.once('connect', () => { socket.destroy(); resolve(); });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - started > 10_000) reject(new Error('El servidor del juego no abrió el puerto.'));
        else setTimeout(probe, 80);
      });
    };
    probe();
  });
}

function close(child) {
  if (!child || child.exitCode !== null) return Promise.resolve();
  return new Promise(resolve => {
    child.once('close', resolve);
    child.kill();
    setTimeout(() => child.exitCode === null && child.kill('SIGKILL'), 1000);
  });
}

const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

async function move(page, keys, duration) {
  for (const key of keys) await page.keyboard.down(key);
  await pause(duration);
  for (const key of keys.slice().reverse()) await page.keyboard.up(key);
}

function characterFor(hero) {
  return {
    v: 1,
    name: hero.name,
    playableId: hero.playableId || hero.id,
    race: hero.race,
    gender: hero.gender,
    class: hero.class,
    subclass: hero.subclass,
    alignment: 'Neutral bueno',
    base: [16, 14, 14, 12, 10, 10],
    skills: {},
    feats: ['Resistencia'],
    equipment: [],
  };
}

function campaignFor() {
  return {
    v: 2,
    place: 'plaza',
    flags: { intro: true, economySeeded: true, elara: true },
    branch: null,
    level: 1,
    hp: null,
    spells: null,
    potions: 2,
    gold: 12,
    items: [],
    log: [],
    combat: null,
    party: ['elara'],
    allyHP: { elara: 16 },
    elaraHP: 16,
    elaraMode: 'manual',
    tactic: 'protect',
    atbMode: 'turn',
    timingMode: 'standard',
    timingWindow: 'standard',
    position: { x: 770, y: 770 },
    pi: 0,
    piMax: 3,
    blockStreak: 0,
    techsUsed: [],
    techsLearned: ['provocar'],
  };
}

async function captureHero(browser, hero, runDir) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: runDir, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  page.on('pageerror', error => errors.push(`page: ${error.message}`));
  await page.addInitScript(({ character, campaign }) => {
    localStorage.setItem('cenizas-character-v1', JSON.stringify(character));
    localStorage.setItem('cenizas-campaign-v2', JSON.stringify(campaign));
  }, { character: characterFor(hero), campaign: campaignFor() });
  await page.goto('http://127.0.0.1:' + process.env.CAPTURE_PORT + '/chapter.html', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#scene canvas', { state: 'visible', timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('#loading')?.hidden);

  // A real game capture: no diagnostic overlays, with camera follow, terrain
  // collisions, authored atlas frames and the same keyboard path a player uses.
  const steps = [
    ['idle', [], 1400],
    ['left', ['ArrowLeft'], 2400],
    ['right', ['ArrowRight'], 2400],
    ['front', ['ArrowDown'], 2200],
    ['back', ['ArrowUp'], 2200],
    ['diagonal', ['ArrowLeft', 'ArrowUp'], 2400],
    ['turn', ['ArrowRight', 'ArrowDown'], 2200],
    ['obstacle', ['ArrowLeft'], 2500],
    ['stop', [], 1200],
    ['resume', ['ArrowRight'], 2500],
  ];
  const started = Date.now();
  for (const [, keys, duration] of steps) await move(page, keys, duration);
  const elapsedMs = Date.now() - started;
  await context.close();
  const videoPath = await page.video().path();
  const destination = path.join(output, `${hero.id}-gameplay.webm`);
  fs.copyFileSync(videoPath, destination);
  return { id: hero.id, role: hero.role || 'playable', file: path.relative(root, destination).replaceAll('\\', '/'), durationMs: elapsedMs, steps: steps.map(([name]) => name), errors };
}

async function main() {
  fs.mkdirSync(output, { recursive: true });
  const port = await freePort();
  process.env.CAPTURE_PORT = String(port);
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs')], { env: { ...process.env, PORT: String(port) }, stdio: 'ignore' });
  const runDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cenizas-gameplay-video-'));
  const results = [];
  try {
    await waitForPort(port);
    const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
    const browser = await chromium.launch({ headless: true, ...(fs.existsSync(executablePath) ? { executablePath } : {}) });
    try {
      for (const hero of heroes) {
        const result = await captureHero(browser, hero, runDir);
        results.push(result);
        if (result.errors.length) throw new Error(`${hero.id}: ${result.errors.join('; ')}`);
      }
    } finally {
      await browser.close();
    }
  } finally {
    await close(server);
    fs.rmSync(runDir, { recursive: true, force: true });
  }
  const manifest = { generatedAt: new Date().toISOString(), viewport: [1280, 720], scene: 'Valdara · plaza', capture: 'chapter.html real runtime', results };
  fs.writeFileSync(path.join(output, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`PASS: ${results.length} clips reales de locomoción generados en ${path.relative(root, output)}.`);
}

main().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
