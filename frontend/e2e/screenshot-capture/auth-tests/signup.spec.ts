import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

test.describe('Signup Flow', () => {
  const helper = new ScreenshotHelper('01-auth');

  test('signup - empty form state', async ({ page, isMobile }) => {
    await page.goto('/signup');
    await waitForAnimations(page);
    await helper.capture(page, '05-signup-empty', isMobile);
  });

  test('signup - filled form state', async ({ page, isMobile }) => {
    await page.goto('/signup');
    await waitForAnimations(page);

    // Fill in the form - use input index approach
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 3) {
      await inputs.nth(0).fill('Test User');
      await inputs.nth(1).fill('newuser@example.com');
      await inputs.nth(2).fill('password123');
    }
    await helper.capture(page, '06-signup-filled', isMobile);
  });

  test('signup - validation error state', async ({ page, isMobile }) => {
    await page.goto('/signup');
    await waitForAnimations(page);

    // Fill in with invalid data to trigger validation
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 3) {
      await inputs.nth(0).fill('Test User');
      await inputs.nth(1).fill('invalid-email');
      await inputs.nth(2).fill('123');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1000);
    }
    await helper.capture(page, '07-signup-validation-error', isMobile);
  });
});
