import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

test.describe('Login Flow', () => {
  const helper = new ScreenshotHelper('01-auth');

  test('login - empty form state', async ({ page, isMobile }) => {
    await page.goto('/login');
    await waitForAnimations(page);
    await helper.capture(page, '02-login-empty', isMobile);
  });

  test('login - filled form state', async ({ page, isMobile }) => {
    await page.goto('/login');
    await waitForAnimations(page);

    // Fill in the form with test credentials
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await helper.capture(page, '03-login-filled', isMobile);
  });

  test('login - error state', async ({ page, isMobile }) => {
    await page.goto('/login');
    await waitForAnimations(page);

    // Fill in with wrong password
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'wrongpassword123');
    await page.click('button[type="submit"]');

    // Wait for error message to appear
    await page.waitForTimeout(1000);
    await helper.capture(page, '04-login-error', isMobile);
  });
});
