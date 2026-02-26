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
    // Midterm tests with saved auth state
    {
      name: 'chromium-midterm-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 },
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /midterm-tests\/.*\.spec\.ts/,
    },
    {
      name: 'chromium-midterm-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true,
        storageState: 'playwright/.auth/user.json',
      },
      dependencies: ['setup'],
      testMatch: /midterm-tests\/.*\.spec\.ts/,
    },
  ],
});
