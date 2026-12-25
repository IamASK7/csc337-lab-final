import { defineConfig } from '@playwright/test';

// E2E: needs the API on :4000 and the app on :3000 (see README). Playwright starts both if they are not running.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  webServer: process.env.E2E_BASE_URL ? undefined : [
    { command: 'npm --prefix ../api start', url: 'http://localhost:4000/health', reuseExistingServer: true },
    { command: 'npm run build && npm start', url: 'http://localhost:3000/api/health', reuseExistingServer: true, timeout: 180_000 },
  ],
});
