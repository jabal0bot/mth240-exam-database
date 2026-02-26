import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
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
    // Setup project
    {
      name: 'setup',
      testMatch: /auth-setup\.ts/,
    },
    // Dashboard tests with saved auth state
    {
      name: 'chromium-dashboard-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 },
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /dashboard-tests\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-dashboard-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true,
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /dashboard-tests\/.*\.spec\.ts/,
    },
  ],
});
