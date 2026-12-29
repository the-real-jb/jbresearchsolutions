import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:3000';
const isCI = !!process.env.CI;
const useLocalServer = !process.env.BASE_URL;

// TODO: Consider adding a cutting-edge Playwright reporter for richer CI feedback:
//
//   • @ctrf-io/github-actions-ctrf-reporter — posts a structured test summary as a
//     GitHub Actions step summary and enables PR annotations via the CTRF JSON format.
//     https://github.com/ctrf-io/github-actions-ctrf-reporter
//
//   • monocart-reporter — rich HTML report with test trends, coverage map, and
//     Slack/Teams/webhook hooks; highly configurable for multi-browser runs.
//     https://github.com/cenfun/monocart-reporter
//
//   • allure-playwright — industry-standard Allure report with history, categories,
//     environment info, and deep trace attachments.
//     https://github.com/allure-framework/allure-playwright
//
//   Steps to adopt one:
//   1. npm install -D <reporter-package>
//   2. Add it to the reporters array below (alongside the existing reporters).
//   3. In the CI workflow, upload its artifact folder and (for ctrf) add the
//      summary action step after 'npx playwright test'.

export default defineConfig({
  testDir: './tests',
  testIgnore: ['**/fixtures/**'],
  testMatch: '**/*.spec.js',
  fullyParallel: true,
  retries: 2,
  timeout: 30_000,
  // Use the built-in 'github' reporter in CI for GitHub Actions workflow log
  // annotations (errors/warnings surface inline in the Actions run); use the
  // 'list' reporter locally for readable terminal output.
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: useLocalServer
    ? {
        command: 'npm run dev',
        url: 'http://127.0.0.1:3000',
        reuseExistingServer: !isCI,
        timeout: 120_000,
      }
    : undefined,
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Only route mocks may answer requests for the analytics host during tests.
        launchOptions: { args: ['--host-resolver-rules=MAP analytics.jbresearchsolutions.com ~NOTFOUND'] },
      },
    },
  ],
});
