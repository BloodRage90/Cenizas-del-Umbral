const { defineConfig } = require('@playwright/test');
const base = require('./playwright.config.cjs');

const workerOrigin = process.env.WEB_DEV_TEST_ORIGIN;

module.exports = defineConfig({
  ...base,
  testDir: './tests/web-dev',
  testMatch: '**/*.spec.cjs',
  reporter: 'list',
  use: workerOrigin
    ? {
        ...base.use,
        baseURL: workerOrigin,
        httpCredentials: {
          origin: workerOrigin,
          username: process.env.WEB_DEV_TEST_USER,
          password: process.env.WEB_DEV_TEST_PASSWORD,
          send: 'always',
        },
      }
    : base.use,
  webServer: workerOrigin
    ? undefined
    : {
        ...base.webServer,
        command: 'node scripts/serve-web-dev.cjs',
        reuseExistingServer: false,
      },
});
