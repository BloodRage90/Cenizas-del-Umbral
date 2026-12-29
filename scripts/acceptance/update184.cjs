/* global __filename */
// Node 22. Run from a private Termux directory, with a read-only 18.A.3 source.
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  { createHash } = require('node:crypto');
const digest = (b) => createHash('sha256').update(b).digest('hex');
const source = (dir) =>
  fs.existsSync(path.join(dir, 'Juego/game')) ? path.join(dir, 'Juego') : dir;
function write(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, bytes, { flag: 'wx', mode: 0o600 });
}
function pack(original, dir, kit) {
  fs.mkdirSync(kit, { mode: 0o700 });
  const delta = {};
  for (const name of fs.readdirSync(dir, { recursive: true }).sort()) {
    const file = path.join(dir, name);
    if (!fs.statSync(file).isFile()) continue;
    const data = fs.readFileSync(file),
      hash = digest(data),
      base = path.join(source(original), name);
    const changed = !fs.existsSync(base) || digest(fs.readFileSync(base)) !== hash;
    if (changed) write(path.join(kit, 'cambios', name), data);
    delta[name] = [hash, changed];
  }
  const launcher = fs
    .readFileSync(path.join(__dirname, 'launch183.cjs'), 'utf8')
    .replace('const port = 4183;', 'const port = 4184;')
    .replace('endpoints(process.argv.slice(2))', 'endpoints([])')
    .replace('Cenizas 18.A.3', 'Cenizas 18.A.4');
  write(path.join(kit, 'Iniciar.cjs'), launcher);
  write(path.join(kit, 'archivos.json'), JSON.stringify(delta));
  write(path.join(kit, 'Actualizar.cjs'), fs.readFileSync(__filename));
}
function install(dir, destination = 'Cenizas-18.A.4') {
  if (!dir) throw Error('Indica la carpeta Juego de 18.A.3.');
  const list = require('./archivos.json'),
    files = Object.keys(list);
  const base = fs.realpathSync(source(dir)),
    out = path.resolve(destination);
  if (fs.existsSync(out) || out.startsWith(base + path.sep))
    throw Error('Usa un destino nuevo fuera del juego anterior.');
  const contents = (name) => {
    if (
      !/^[a-zA-Z0-9_. /-]+$/.test(name) ||
      path.isAbsolute(name) ||
      name.split('/').includes('..')
    )
      throw Error('Ruta no válida ' + name);
    const [hash, changed] = list[name];
    const data = fs.readFileSync(path.join(changed ? path.join(__dirname, 'cambios') : base, name));
    if (digest(data) !== hash) throw Error('Contenido distinto de la entrega original en ' + name);
    return data;
  };
  for (const name of files) contents(name);
  fs.mkdirSync(out, { mode: 0o700 });
  for (const name of files) write(path.join(out, 'Juego', name), contents(name));
  write(path.join(out, 'Inventario.json'), JSON.stringify(files));
  write(path.join(out, 'Iniciar.cjs'), fs.readFileSync(path.join(__dirname, 'Iniciar.cjs')));
  console.log(files.length, 'archivos verificados.', out, '→ node Iniciar.cjs');
}
try {
  const args = process.argv.slice(2);
  if (args[0] === '--pack') pack(...args.slice(1));
  else install(...args);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
