// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E configuration for the Online Job Portal.
 *
 * The suite drives the real React app (port 3000) against the real Express API
 * (port 5000 + MongoDB). Both are started automatically unless they are already
 * running, so `npm run test:e2e` works from a cold start as long as MongoDB is
 * available (`start-app.cmd` at the repo root starts it on Windows).
 *
 * Overrides: E2E_BASE_URL, E2E_API_URL (origin only), E2E_PORT.
 */
const FRONTEND_PORT = Number(process.env.E2E_PORT || 3000);
const BASE_URL = process.env.E2E_BASE_URL || `http://localhost:${FRONTEND_PORT}`;
const API_ORIGIN = process.env.E2E_API_URL || 'http://localhost:5000';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
  ],

  use: {
    baseURL: BASE_URL,
    /* The dashboard/sidebar layout is designed for desktop widths. */
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],

  webServer: [
    {
      command: 'node server.js',
      cwd: '../backend',
      url: `${API_ORIGIN}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { PORT: '5000' },
    },
    {
      command: 'npm start',
      cwd: '.',
      url: BASE_URL,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: { BROWSER: 'none', PORT: String(FRONTEND_PORT) },
    },
  ],
});
