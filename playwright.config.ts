import { defineConfig, devices } from '@playwright/test';

const webPort = process.env.E2E_WEB_PORT ?? '3200';
const apiPort = process.env.E2E_API_PORT ?? '4200';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? `http://127.0.0.1:${webPort}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer:
    process.env.E2E_EXTERNAL === '1'
      ? undefined
      : [
          {
            command: 'pnpm --filter @adcms/api start',
            url: `http://127.0.0.1:${apiPort}/api/v1/health`,
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              NODE_ENV: 'test',
              APP_VERSION: '0.1.0',
              CORS_ORIGINS: `http://127.0.0.1:${webPort},http://localhost:${webPort}`,
              API_PORT: apiPort,
            },
          },
          {
            command: 'pnpm --filter @adcms/web start',
            url: `http://127.0.0.1:${webPort}`,
            reuseExistingServer: false,
            timeout: 60_000,
            env: {
              NODE_ENV: 'test',
              WEB_PORT: webPort,
              ...(process.env.E2E_EXTERNAL === '1'
                ? {}
                : { ADCMS_API_INTERNAL_URL: `http://127.0.0.1:${apiPort}` }),
            },
          },
        ],
});
