import { defineConfig, devices } from '@playwright/test';
import { getBaseUrl, getVisualScope } from './utils/env';

const scope = getVisualScope();
const baseURL = getBaseUrl();

export default defineConfig({
  testDir: '.',
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  retries: scope === 'full' ? 2 : 1,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  outputDir: 'test-results/visual/.playwright-artifacts',
  use: {
    baseURL,
    headless: true,
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'off',
  },
  projects: [
    {
      name: 'setup-auth',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'desktop-public',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
      dependencies: ['setup-auth'],
      testMatch: /specs\/public\.visual\.spec\.ts/,
    },
    {
      name: 'mobile-public',
      use: {
        ...devices['Pixel 7'],
      },
      dependencies: ['setup-auth'],
      testMatch: /specs\/public\.visual\.spec\.ts/,
    },
    {
      name: 'desktop-authenticated',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        storageState: 'playwright/.auth/seeded-user.json',
      },
      dependencies: ['setup-auth'],
      testMatch: /specs\/authenticated\.visual\.spec\.ts/,
    },
    {
      name: 'mobile-authenticated',
      use: {
        ...devices['Pixel 7'],
        storageState: 'playwright/.auth/seeded-user.json',
      },
      dependencies: ['setup-auth'],
      testMatch: /specs\/authenticated\.visual\.spec\.ts/,
    },
  ],
});
