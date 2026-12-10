'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
function git(args) {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

const info = {
  branch:
    process.env.GITHUB_REF_NAME || process.env.BRANCH_NAME || git(['branch', '--show-current']),
  commit: process.env.GITHUB_SHA || process.env.COMMIT_SHA || git(['rev-parse', 'HEAD']),
  generatedAt: new Date().toISOString(),
  channel: process.env.PREVIEW_CHANNEL || 'local',
};
const target = process.env.BUILD_INFO_PATH || path.join(root, 'dist', 'build-info.json');
fs.writeFileSync(target, `${JSON.stringify(info, null, 2)}\n`);
console.log(JSON.stringify(info));
