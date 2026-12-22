/* global window, document, localStorage, AudioNode, AudioContext, HTMLMediaElement, MediaRecorder, Blob, FileReader */
const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync: run } = require('node:child_process');
const assert = require('node:assert/strict');
const maps = {
  plaza: [770, 780, 'ArrowRight'],
  taller: [782, 548, 'ArrowLeft'],
  criptas: [766, 592, 'ArrowRight'],
  bosque: [900, 628, 'ArrowRight'],
  molino: [697, 631, 'ArrowRight'],
  embarcadero: [749, 609, 'ArrowLeft'],
  lindero: [609, 608, 'ArrowRight'],
  explanada: [738, 541, 'ArrowUp'],
};
const url = 'http://127.0.0.1:' + (process.env.PORT || 4173) + '/';
const prefix = 'cenizas-web-dev:books:cenizas-';
async function openPage(
  browser,
  side,
  place,
  width = 960,
  height = 540,
  low = false,
  movie = false,
) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 900,
    isMobile: width < 900,
    reducedMotion: low ? 'reduce' : 'no-preference',
  });
  page.setDefaultTimeout(15000);
  page.on('pageerror', (err) => {
    throw err;
  });
  await page.addInitScript(() => {
    let atlas;
    Object.defineProperty(window, 'CenizasAtelier', {
      get: () => atlas,
      set: (api) => {
        atlas = api;
        const old = api.foreground;
        api.foreground = (s, ...args) => {
          window.qa = s;
          return old(s, ...args);
        };
      },
    });
  });
  if (movie)
    await page.addInitScript(() => {
      // Record a parallel tap of the two real mix paths, without injecting a soundtrack.
      const connect = AudioNode.prototype.connect;
      const mixer = new AudioContext();
      const bus = mixer.createMediaStreamDestination();
      const taps = new Map();
      AudioNode.prototype.connect = function (dest, ...args) {
        if (dest === this.context.destination && this.context !== mixer) {
          if (!taps.has(this.context)) {
            const out = this.context.createMediaStreamDestination();
            taps.set(this.context, out);
            mixer.createMediaStreamSource(out.stream).connect(bus);
          }
          connect.call(this, taps.get(this.context), ...args);
        }
        return connect.call(this, dest, ...args);
      };
      const play = HTMLMediaElement.prototype.play;
      const wired = new WeakSet();
      HTMLMediaElement.prototype.play = function (...args) {
        if (!wired.has(this) && this.tagName === 'AUDIO') {
          const src = mixer.createMediaElementSource(this);
          src.connect(bus);
          src.connect(mixer.destination);
          wired.add(this);
        }
        return play.apply(this, args);
      };
      window.tap = { mixer, bus, taps };
    });
  await page.goto(url);
  await page.click(side === 'A' ? '#roster-link' : side === 'P' ? '#polish-link' : '#living-link');
  await page.evaluate(
    ({ prefix, place, coords }) => {
      const set = (k, v) => localStorage.setItem(prefix + k, JSON.stringify(v));
      set('character-v1', {
        name: 'Cael',
        playableId: 'guardia',
        race: 'Humano',
        class: 'Guerrero',
        subclass: 'Guardia',
        gender: 'Hombre',
        base: [16, 14, 14, 12, 10, 8],
      });
      set('campaign-v2', {
        v: 2,
        place,
        position: { x: coords[0], y: coords[1] },
        level: 2,
        flags: {
          intro: true,
          gateIntro: true,
          marshHag: true,
          valdaraCopyDeposited: true,
          combatTutorialSeen: true,
          workshop: place !== 'taller',
          guard: true,
          searched: true,
          elara: true,
          forest: true,
          forestUnlocked: true,
          supplies: true,
          escort: 'safe',
          branchDone: true,
          drownedKnight: true,
          fungalBrute: true,
          clockworkRaven: true,
          c02Seen: true,
          willowSpirit: true,
          glassSerpent: true,
          millEcho1: true,
          millEcho2: true,
          emberWolf: true,
          redcapMiner: true,
          thornGoblin: true,
          mirrorShade: true,
        },
        items: ['Orden de entrega al monasterio'],
        book2: { route: 'guide', water: 'low' },
        log: [],
        pi: 0,
        blockStreak: 0,
        potions: 2,
        gold: 12,
      });
      set('music-enabled', true);
      set('effects-volume', 0.42);
      set('music-volume', 0.3);
      localStorage.setItem(prefix + 'music-preview-v1', 'symphony');
    },
    { prefix, place, coords: maps[place] },
  );
  await page.goto(url + 'game/chapter.html');
  await page.waitForFunction(() => window.qa?.hero && document.querySelector('#loading').hidden);
  page.readyMs = await page.evaluate(() => Math.round(window.performance.now()));
  await page.keyboard.press('Shift');
  await page.waitForTimeout(850);
  return page;
}
async function record(page, dir, place) {
  const state = () =>
    page.evaluate(() => [
      window.qa.hero.x,
      window.qa.hero.y,
      window.qa.bg.texture.key,
      window.CenizasMusic.getPreviewSource(),
      document.body.classList.contains('fighting'),
      window.tap.taps.size,
    ]);
  const before = await state();
  await page.evaluate(async () => {
    const { mixer, bus } = window.tap;
    await mixer.resume();
    const stream = window.qa.game.canvas.captureStream(25);
    stream.addTrack(bus.stream.getAudioTracks()[0]);
    const rec = (window.rec = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 1250000,
      audioBitsPerSecond: 96000,
    }));
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    window.result = new Promise(
      (resolve) =>
        (rec.onstop = () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks));
        }),
    );
    rec.start(1000);
  });
  const key = maps[place][2];
  const reverse = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft', ArrowUp: 'ArrowDown' }[key];
  await page.waitForTimeout(6600);
  await page.keyboard.down(key);
  await page.waitForTimeout(1560);
  await page.keyboard.up(key);
  const during = await state();
  await page.waitForTimeout(3000);
  await page.keyboard.down(reverse);
  await page.waitForTimeout(1550);
  await page.keyboard.up(reverse);
  await page.waitForTimeout(8350);
  const file = path.join(dir, place + '.webm');
  const source = file + '.tmp';
  fs.writeFileSync(
    source,
    Buffer.from(
      await page.evaluate(() => {
        window.rec.stop();
        return window.result;
      }),
      'base64',
    ),
  );
  run('ffmpeg', ['-loglevel', 'error', '-y', '-i', source, '-c', 'copy', file]);
  fs.unlinkSync(source);
  const duration = Number(
    run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]),
  );
  const volume = require('node:child_process')
    .spawnSync('ffmpeg', ['-i', file, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], {
      encoding: 'utf8',
    })
    .stderr.match(/mean_volume: (.+) dB/);
  console.log(
    JSON.stringify({
      place,
      duration,
      db: volume?.[1],
      before,
      during,
      after: await state(),
      bytes: fs.statSync(file).size,
    }),
  );
  assert(duration >= 20 && duration <= 30 && Number(volume?.[1]) > -75 && before[2] === place);
}
async function main() {
  const [side, dir, ...subset] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH });
  try {
    for (const place of subset.length ? subset : Object.keys(maps)) {
      const movie = !['lindero', 'explanada', 'reducido'].includes(place);
      const p = await openPage(
        browser,
        side,
        place === 'reducido' ? 'plaza' : place,
        960,
        540,
        place === 'reducido',
        movie,
      );
      if (movie) await record(p, dir, place);
      else {
        await p.waitForTimeout(2200);
        await p.screenshot({ path: path.join(dir, place + '.jpg'), quality: 89 });
      }
      await p.close();
    }
  } finally {
    await browser.close();
  }
}
if (require.main === module) main();
module.exports = { openPage, maps };
