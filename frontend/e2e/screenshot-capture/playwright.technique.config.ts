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
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  },
  projects: [
    // Setup project
    {
      name: 'setup',
      testMatch: /auth-setup\.ts/,
    },
    // Technique tests with saved auth state
    {
      name: 'chromium-technique-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 },
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /technique-tests\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-technique-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true,
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /technique-tests\/.*\.spec\.ts/,
    },
  ],
});
