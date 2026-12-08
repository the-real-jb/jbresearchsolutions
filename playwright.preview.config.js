import { defineConfig } from '@playwright/test';
import config from './playwright.config.js';

const url = 'http://127.0.0.1:4173';

export default defineConfig({
  ...config,
  use: { ...config.use, baseURL: url },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
