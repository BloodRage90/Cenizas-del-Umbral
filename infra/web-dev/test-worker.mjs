import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import worker from './worker.mjs';

const paths = [
  '/',
  '/build-info.json',
  '/game/index.html',
  '/game/chapter.html',
  '/labs/combat.html',
  '/game/combat-timeline.js',
  '/game/j04-scene.js',
  '/game/forest-gameplay.js',
  '/game/scene-encounters.js',
  '/game/scenes/explanada.webp',
  '/game/cinematics-dev.html',
  '/pixel/index.html',
  '/pixel/cael.png',
  '/artifacts/audio-demos/alternatives/valdara-mix.mp3',
  '/missing.html',
];

async function checkAnonymous(origin) {
  for (const path of paths) {
    const response = await fetch(origin + path, {
      headers: { 'Sec-Fetch-Mode': 'navigate' },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 401, path);
    assert.match(response.headers.get('WWW-Authenticate') ?? '', /^Basic /);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
    assert.equal(await response.text(), '');
  }
  console.log(`401 sin contenido en ${paths.length} rutas, incluidas rutas directas y ausentes.`);
}

const [mode, url] = process.argv.slice(2);
if (mode === '--live') {
  await checkAnonymous(url);
} else {
  const secure = await worker.fetch(new Request('http://cenizas-web-dev.test.workers.dev/'), {});
  assert.equal(secure.status, 308);
  assert.equal(secure.headers.get('Location'), 'https://cenizas-web-dev.test.workers.dev/');

  const noAssetAccess = { fetch: () => assert.fail('Se consultaron los assets sin secretos') };
  const response = await worker.fetch(new Request('https://worker.example/game/index.html'), {
    WEB_DEV_USER: 'fixture',
    ASSETS: noAssetAccess,
  });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');

  // These public fixtures apply only to the isolated local runtime.
  const user = 'fixture';
  const password = 'local-fixture-password-123456';
  const port = process.env.WEB_DEV_TEST_PORT ?? '8797';
  const origin = `http://127.0.0.1:${port}`;
  const runtime = spawn(
    'npx',
    [
      '--yes',
      'wrangler@4.173.0',
      'dev',
      '--local',
      '--ip',
      '127.0.0.1',
      '--port',
      port,
      '--var',
      `WEB_DEV_USER:${user}`,
      '--var',
      `WEB_DEV_PASSWORD:${password}`,
    ],
    { cwd: mode, detached: true, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  let log = '';
  for (const stream of [runtime.stdout, runtime.stderr])
    stream.on('data', (chunk) => {
      log += chunk;
    });

  try {
    for (let i = 0; !log.includes('Ready on') && i < 120 && runtime.exitCode === null; i++) {
      await delay(500);
    }
    assert.match(log, /Ready on/, 'Wrangler local no inició');
    await checkAnonymous(origin);

    const basic = (value) => 'Basic ' + Buffer.from(value).toString('base64');
    for (const Authorization of ['Basic a', 'Bearer prueba', basic(`${user}:incorrecta`)]) {
      const denied = await fetch(origin + '/build-info.json', { headers: { Authorization } });
      assert.equal(denied.status, 401);
    }
    const headers = { Authorization: basic(`${user}:${password}`) };
    const build = await fetch(origin + '/build-info.json', { headers });
    assert.equal(build.status, 200);
    assert.match((await build.json()).commit, /^[0-9a-f]{40}$/);
    assert.equal(build.headers.get('Cache-Control'), 'private, no-store');

    const root = await fetch(origin + '/', { headers });
    assert.equal(root.status, 200);
    assert.match(await root.text(), /Cenizas/);
    for (const path of paths.slice(2, -1)) {
      const asset = await fetch(origin + path, { headers });
      assert.equal(asset.status, 200, path);
      await asset.body.cancel();
    }
    const audio = await fetch(origin + paths.at(-2), { headers });
    assert.equal(audio.status, 200);
    assert.match(audio.headers.get('Content-Type') ?? '', /^audio\//);
    assert.ok((await audio.arrayBuffer()).byteLength > 0);
    const anonymousRange = await fetch(origin + paths.at(-2), { headers: { Range: 'bytes=0-15' } });
    assert.equal(anonymousRange.status, 401);

    const anonymousHead = await fetch(origin + '/build-info.json', { method: 'HEAD' });
    assert.equal(anonymousHead.status, 401);
    assert.equal((await fetch(origin + paths.at(-1), { headers })).status, 404);
    assert.equal(
      (await fetch(origin + '/build-info.json')).status,
      401,
      'una respuesta válida no se vuelve pública',
    );
    console.log(
      'Autenticación, configuración incompleta, HTML, SHA, HEAD, audio y ausencia de caché pública comprobados.',
    );
    if (url === '--browser') {
      const playwright = spawn(
        process.execPath,
        [
          createRequire(import.meta.url).resolve('@playwright/test/cli'),
          'test',
          '--config',
          'playwright.web-dev.config.cjs',
        ],
        {
          stdio: 'inherit',
          env: {
            ...process.env,
            WEB_DEV_TEST_ORIGIN: origin,
            WEB_DEV_TEST_USER: user,
            WEB_DEV_TEST_PASSWORD: password,
          },
        },
      );
      const [exitCode] = await once(playwright, 'exit');
      assert.equal(exitCode, 0, 'Playwright Web DEV');
    }
  } catch (error) {
    console.error(log.slice(-4000));
    throw error;
  } finally {
    if (runtime.exitCode === null) process.kill(-runtime.pid, 'SIGTERM');
  }
}
