import { defineConfig, devices } from '@playwright/test';

// End-to-end tests live in e2e/ and end in .e2e.ts, so the Angular unit test runner (which picks up
// src/**/*.spec.ts) never sees them.
//
// By default this starts the production build on http://localhost:4200. To test a deployed site:
//   BASE_URL=https://your-preview.amplifyapp.com npm run test:e2e
const baseURL = process.env['BASE_URL'] ?? 'http://localhost:4200';
const isCI = !!process.env['CI'];

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // PW_CHANNEL=chrome uses an installed Chrome instead of Playwright's own browser.
    channel: process.env['PW_CHANNEL'],
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env['BASE_URL']
    ? undefined
    : {
        // `npm start` runs scripts/build-info.mjs first (prestart), which the app needs to compile.
        command: 'npm start -- --configuration=production --port=4200',
        url: baseURL,
        reuseExistingServer: !isCI,
        timeout: 180_000,
      },
});
