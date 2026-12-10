'use strict';

const assert = require('node:assert/strict');
const { URL } = require('node:url');

const productionBranch = 'unused-production';
const previewBranch = 'dev';
const idPattern = /^[a-f0-9]{32}$/;
const appIdPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const namePattern = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
const protectedPaths = ['/', '/build-info.json', '/game/chapter.html', '/labs/combat.html'];

function verifyProject(project, name, commit) {
  assert.equal(project.name, name, 'Proyecto Cloudflare incorrecto');
  assert.equal(
    project.production_branch,
    productionBranch,
    'La rama reservada de producción cambió',
  );
  assert.equal(project.subdomain, name + '.pages.dev', 'Subdominio Pages inesperado');
  assert.ok(
    Array.isArray(project.domains) && project.domains.every((host) => host === project.subdomain),
    'Este proyecto DEV debe usar únicamente su dominio pages.dev',
  );
  const deployment = project.latest_deployment;
  assert.equal(
    deployment?.environment,
    'preview',
    'Hace falta un despliegue canario de vista previa',
  );
  assert.equal(
    deployment.deployment_trigger?.metadata?.branch,
    previewBranch,
    'Vista previa fuera de la rama dev',
  );
  if (commit)
    assert.equal(
      deployment.deployment_trigger.metadata.commit_hash,
      commit,
      'SHA de Pages no coincide',
    );
  const immutable = new URL(deployment.url);
  assert.ok(
    immutable.protocol === 'https:' &&
      immutable.origin === 'https://' + immutable.hostname &&
      immutable.hostname.endsWith('.' + project.subdomain) &&
      /^[a-f0-9]{8}$/.test(immutable.hostname.slice(0, -project.subdomain.length - 1)) &&
      immutable.pathname === '/' &&
      !immutable.search &&
      !immutable.hash,
    'URL inmutable de Pages inesperada',
  );
  return [new URL('https://' + previewBranch + '.' + project.subdomain), immutable];
}

function verifyAccessApp(app, appId, name) {
  assert.equal(app.id, appId, 'Aplicación Access incorrecta');
  assert.equal(app.type, 'self_hosted', 'Access debe proteger un destino público autocontrolado');
  const wildcard = '*.' + name + '.pages.dev';
  const publicHosts = app.destinations?.length
    ? app.destinations.filter(({ type }) => type === 'public').map(({ uri }) => uri)
    : [app.domain];
  assert.ok(publicHosts.includes(wildcard), 'Falta el comodín de Access para todos los previews');
}

function verifyRedirect(response, host, team) {
  const location = response.headers.get('location');
  assert.ok(
    [302, 303, 307].includes(response.status) && location,
    'La ruta en ' + host + ' debe redirigir a Access sin autenticación',
  );
  const login = new URL(location);
  assert.equal(
    login.origin,
    'https://' + team + '.cloudflareaccess.com',
    'Equipo de Access inesperado',
  );
  assert.equal(
    login.pathname,
    '/cdn-cgi/access/login/' + host,
    'Ruta de inicio de sesión inesperada',
  );
}

async function main() {
  const {
    CLOUDFLARE_ACCOUNT_ID: account,
    CLOUDFLARE_API_TOKEN: token,
    WEB_DEV_PAGES_PROJECT: name,
    WEB_DEV_ACCESS_TEAM: team,
    WEB_DEV_ACCESS_APP_ID: appId,
  } = process.env;
  const commit = process.argv[2];
  assert.ok(idPattern.test(account) && token, 'Faltan credenciales de Pages');
  assert.ok(
    namePattern.test(name) && name.startsWith('cenizas-web-dev-') && namePattern.test(team),
    'Falta un proyecto dedicado cenizas-web-dev-* o el nombre del equipo Access',
  );
  assert.ok(appIdPattern.test(appId), 'Falta el ID de la aplicación Access');
  assert.ok(!commit || /^[a-f0-9]{40}$/.test(commit), 'SHA inválido');
  const accountApi = 'https://api.cloudflare.com/client/v4/accounts/' + account;
  async function readCloudflare(resource) {
    const response = await globalThis.fetch(accountApi + resource, {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: globalThis.AbortSignal.timeout(15000),
    });
    assert.ok(response.ok, 'API de Cloudflare no disponible: HTTP ' + response.status);
    const { success, result } = await response.json();
    assert.ok(success, 'No se pudo verificar la configuración Cloudflare');
    return result;
  }
  const [result, app] = await Promise.all([
    readCloudflare('/pages/projects/' + name),
    readCloudflare('/access/apps/' + appId),
  ]);
  verifyAccessApp(app, appId, name);
  for (const origin of verifyProject(result, name, commit)) {
    for (const pathname of protectedPaths) {
      const unauthenticated = await globalThis.fetch(new URL(pathname, origin), {
        redirect: 'manual',
        signal: globalThis.AbortSignal.timeout(15000),
      });
      await unauthenticated.body?.cancel();
      verifyRedirect(unauthenticated, origin.hostname, team);
    }
    console.log('Access comprobado sin sesión: ' + origin.origin);
  }
}

if (require.main === module)
  main().catch((error) => {
    console.error('WEB DEV:', error.message);
    process.exitCode = 1;
  });

module.exports = { verifyProject, verifyAccessApp, verifyRedirect };
