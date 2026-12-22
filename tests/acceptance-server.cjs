const assert = require('node:assert/strict');
const test = require('node:test');
const { handler, endpoints } = require('../scripts/acceptance/launch183.cjs');
test('18.A.3 · solo bucle local o dos IP privadas de la misma subred', () => {
  const net = { wifi: [{ address: '192.168.1.14', netmask: '255.255.255.0' }] };
  assert.deepEqual(endpoints([], net), { host: '127.0.0.1', client: '127.0.0.1' });
  const host = '192.168.1.14',
    client = '192.168.1.18';
  for (const args of [
    ['0.0.0.0', client],
    [host, '192.168.2.18'],
    [host, host],
    [host, '8.8.8.8'],
    [client, host],
    [host],
  ])
    assert.throws(() => endpoints(args, net));
  const h = handler(endpoints([host, client], net), __dirname, ['acceptance-server.cjs']);
  const check = (url, ip = client, method = 'HEAD', authority = host + ':4183') => {
    let result;
    h(
      { url, socket: { remoteAddress: ip }, method, headers: { host: authority } },
      {
        writeHead(code) {
          result = code;
        },
        end() {},
      },
    );
    return result;
  };
  assert.equal(check('/acceptance-server.cjs'), 200);
  assert.equal(check('/acceptance-server.cjs', '192.168.1.19'), 403);
  assert.equal(check('/acceptance-server.cjs', client, 'HEAD', 'localhost:4183'), 403);
  assert.equal(check('/acceptance-server.cjs', client, 'POST'), 405);
  assert.equal(check('/%2e%2e/AGENTS.md'), 404);
  assert.equal(check('/balance181.cjs'), 404);
});
