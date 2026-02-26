import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './auth-tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: 'https://arkived.org',
    headless: true,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium-auth-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 }
      },
    },
    {
      name: 'chromium-auth-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true
      },
    },
  ],
});
