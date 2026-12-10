const { defineConfig } = require('@playwright/test');
const base = require('./playwright.config.cjs');

module.exports = defineConfig({
  ...base,
  testDir: './tests/web-dev',
  testMatch: '**/*.spec.cjs',
  reporter: 'list',
  webServer: {
    ...base.webServer,
    command: 'node scripts/serve-web-dev.cjs',
    reuseExistingServer: false,
  },
});
