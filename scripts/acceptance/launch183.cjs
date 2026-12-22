// Local acceptance copy. No proxy, storage API, upload, directory index or discovery.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { isIPv4 } = require('node:net');
const { networkInterfaces } = require('node:os');
const port = 4183;
function privateIP(s) {
  if (!isIPv4(s)) return false;
  const [a, b] = s.split('.').map(Number);
  return a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}
function endpoints(args, interfaces = networkInterfaces()) {
  if (!args.length) return { host: '127.0.0.1', client: '127.0.0.1' };
  const [host, client] = args;
  if (args.length !== 2 || !privateIP(host) || !privateIP(client) || host === client)
    throw Error('Indica dos IPv4 privadas distintas, primero PC y después teléfono.');
  const sameNetwork = Object.values(interfaces)
    .flat()
    .some(
      (n) =>
        n &&
        !n.internal &&
        n.address === host &&
        isIPv4(n.netmask) &&
        n.netmask
          .split('.')
          .every((m, i) => (Number(host.split('.')[i]) & m) === (Number(client.split('.')[i]) & m)),
    );
  if (!sameNetwork)
    throw Error('Comprueba la IPv4 local del PC y la del teléfono en la misma red privada.');
  return { host, client };
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt',
};
function handler({ host, client }, root, files) {
  const allow = new Set(files);
  return (req, res) => {
    function reject(code) {
      res.writeHead(code);
      res.end();
    }
    if (req.socket.remoteAddress !== client || req.headers.host !== host + ':' + port)
      return reject(403);
    if (!['GET', 'HEAD'].includes(req.method)) return reject(405);
    if (req.headers.origin && req.headers.origin !== 'http://' + req.headers.host)
      return reject(403);
    let target;
    try {
      const name = decodeURIComponent(req.url.split('?')[0]);
      const relative = name.slice(1) + (name.endsWith('/') ? 'index.html' : '');
      if (!name.startsWith('/') || !allow.has(relative)) return reject(404);
      target = fs.realpathSync(path.join(root, relative));
      if (!target.startsWith(root + path.sep) || !fs.statSync(target).isFile()) return reject(404);
    } catch {
      return reject(404);
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(target)] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'no-referrer',
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(target)
      .on('error', () => res.destroy())
      .pipe(res);
  };
}
if (require.main === module) {
  try {
    const config = endpoints(process.argv.slice(2));
    const root = fs.realpathSync(path.join(__dirname, 'Juego'));
    const server = http.createServer(handler(config, root, require('./Inventario.json')));
    server.listen(port, config.host, () =>
      console.log(
        'Cenizas 18.A.3 · http://' + config.host + ':' + port + '/ · Ctrl+C para cerrar.',
      ),
    );
    if (config.host !== '127.0.0.1') {
      console.log('Solo para ' + config.client + ' · cierre automático en 60 minutos.');
      setTimeout(() => {
        server.close();
        server.closeAllConnections();
      }, 3600000).unref();
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
module.exports = { handler, endpoints };
