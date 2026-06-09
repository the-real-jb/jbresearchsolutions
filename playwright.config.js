import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'https://jbresearchsolutions.com';

export default defineConfig({
  testDir: './tests/smoke',
  fullyParallel: true,
  retries: 2,
  timeout: 30_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
