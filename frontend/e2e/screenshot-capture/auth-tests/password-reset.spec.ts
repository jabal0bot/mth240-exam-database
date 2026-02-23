import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

test.describe('Password Reset Flow', () => {
  const helper = new ScreenshotHelper('01-auth');

  test('forgot password - initial state', async ({ page, isMobile }) => {
    await page.goto('/forgot-password');
    await waitForAnimations(page);
    await helper.capture(page, '08-forgot-password', isMobile);
  });

  test('forgot password - filled state', async ({ page, isMobile }) => {
    await page.goto('/forgot-password');
    await waitForAnimations(page);

    // Fill in email using first input
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 1) {
      await inputs.nth(0).fill('test@example.com');
    }
    await helper.capture(page, '08-forgot-password-filled', isMobile);
  });

  test('forgot password - success state', async ({ page, isMobile }) => {
    await page.goto('/forgot-password');
    await waitForAnimations(page);

    // Fill in email and submit
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 1) {
      await inputs.nth(0).fill('test@example.com');
      await page.click('button[type="submit"]');
      await page.waitForTimeout(1000);
    }
    await helper.capture(page, '09-forgot-password-success', isMobile);
  });

  test('reset password - initial state', async ({ page, isMobile }) => {
    // Navigate to reset password with a mock token
    await page.goto('/reset-password?token=mock-token-123');
    await waitForAnimations(page);
    await helper.capture(page, '10-reset-password', isMobile);
  });

  test('reset password - filled state', async ({ page, isMobile }) => {
    await page.goto('/reset-password?token=mock-token-123');
    await waitForAnimations(page);

    // Try to fill in new password
    const inputs = page.locator('input');
    const count = await inputs.count();
    if (count >= 2) {
      await inputs.nth(0).fill('newpassword123');
      await inputs.nth(1).fill('newpassword123');
    }
    await helper.capture(page, '10-reset-password-filled', isMobile);
  });
});
