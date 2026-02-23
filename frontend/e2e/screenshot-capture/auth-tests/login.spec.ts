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

    // Try to fill in the form with test credentials
    // Use first input for email, second for password
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 2) {
      await inputs.nth(0).fill('test@example.com');
      await inputs.nth(1).fill('test123');
    }
    await helper.capture(page, '03-login-filled', isMobile);
  });

  test('login - error state', async ({ page, isMobile }) => {
    await page.goto('/login');
    await waitForAnimations(page);

    // Try to fill in with wrong password
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 2) {
      await inputs.nth(0).fill('test@example.com');
      await inputs.nth(1).fill('wrongpassword123');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1000);
    }
    await helper.capture(page, '04-login-error', isMobile);
  });
});
