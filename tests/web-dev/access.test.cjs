'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  verifyProject,
  verifyAccessApp,
  verifyRedirect,
} = require('../../scripts/verify-web-dev-access.cjs');

const name = 'cenizas-web-dev-test';
const project = {
  name,
  production_branch: 'unused-production',
  subdomain: name + '.pages.dev',
  domains: [name + '.pages.dev'],
  latest_deployment: {
    environment: 'preview',
    url: 'https://1234abcd.' + name + '.pages.dev',
    deployment_trigger: { metadata: { branch: 'dev', commit_hash: 'a'.repeat(40) } },
  },
};

test('el guardia solo admite el alias y hash de una vista previa DEV', () => {
  assert.deepEqual(
    verifyProject(project, name, 'a'.repeat(40)).map((url) => url.hostname),
    ['dev.' + name + '.pages.dev', '1234abcd.' + name + '.pages.dev'],
  );
  assert.throws(() => verifyProject({ ...project, production_branch: 'dev' }, name));
  assert.throws(() => verifyProject({ ...project, domains: ['otro.example'] }, name));
  assert.throws(() =>
    verifyProject(
      {
        ...project,
        latest_deployment: { ...project.latest_deployment, environment: 'production' },
      },
      name,
    ),
  );
  assert.throws(() => verifyProject(project, name, 'b'.repeat(40)));
});

test('Access debe redirigir al equipo esperado para el host comprobado', () => {
  const host = 'dev.' + name + '.pages.dev';
  const login = 'https://equipo.cloudflareaccess.com/cdn-cgi/access/login/' + host;
  const redirect = (url) =>
    new globalThis.Response(null, { status: 302, headers: { location: url } });
  verifyRedirect(redirect(login + '?kid=123'), host, 'equipo');
  assert.throws(() =>
    verifyRedirect(new globalThis.Response(null, { status: 200 }), host, 'equipo'),
  );
  assert.throws(() => verifyRedirect(redirect(login.replace('equipo', 'externo')), host, 'equipo'));
  assert.throws(() => verifyRedirect(redirect(login + '-otro'), host, 'equipo'));
});

test('el comodín Access cubre también los futuros dominios inmutables', () => {
  const appId = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  const host = '*.' + name + '.pages.dev';
  const data = { id: appId, type: 'self_hosted', destinations: [{ type: 'public', uri: host }] };
  verifyAccessApp(data, appId, name);
  assert.throws(() =>
    verifyAccessApp(
      { ...data, destinations: [{ type: 'public', uri: 'dev.' + name + '.pages.dev' }] },
      appId,
      name,
    ),
  );
  assert.throws(() =>
    verifyAccessApp(
      { ...data, destinations: [{ type: 'public', uri: host + '/game' }] },
      appId,
      name,
    ),
  );
});
