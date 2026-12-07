'use strict';

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

function available(command) {
  const lookup = process.platform === 'win32' ? 'where.exe' : 'which';
  try {
    execFileSync(lookup, [command], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function createZip({ staging, packageRoot, archive }) {
  if (available('zip')) {
    execFileSync('zip', ['-q', '-r', archive, packageRoot], { cwd: staging, stdio: 'ignore' });
    return;
  }
  if (process.platform === 'win32' && available('tar')) {
    execFileSync('tar', ['-a', '-c', '-f', archive, '-C', staging, packageRoot], {
      stdio: 'ignore',
    });
    return;
  }
  throw new Error(
    'No hay una herramienta ZIP disponible. Instala zip (Linux/macOS) o tar de Windows.',
  );
}

function removeArchive(archive) {
  if (fs.existsSync(archive)) fs.unlinkSync(archive);
}

module.exports = { createZip, removeArchive };
