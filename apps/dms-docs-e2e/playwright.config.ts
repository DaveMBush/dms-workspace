import { defineConfig, devices } from '@playwright/test';

/**
 * E2E tests for the deployed VitePress docs site (static — no webServer).
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './src',
  timeout: 60_000,
  retries: 1,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL:
      process.env['DOCS_E2E_BASE_URL'] ??
      'https://davembush.github.io/dms-workspace/',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
  ],
});
