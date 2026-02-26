import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './dashboard-tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium-dashboard-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 }
      },
    },
    {
      name: 'chromium-dashboard-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true
      },
    },
  ],
});
