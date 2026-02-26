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

    // Fill in email
    await page.fill('input[type="email"]', 'test@example.com');
    await helper.capture(page, '08-forgot-password-filled', isMobile);
  });

  test('forgot password - success state', async ({ page, isMobile }) => {
    await page.goto('/forgot-password');
    await waitForAnimations(page);

    // Fill in email and submit
    await page.fill('input[type="email"]', 'test@example.com');
    await page.click('button[type="submit"]');

    // Wait for success message
    await page.waitForTimeout(1000);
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

    // Fill in new password
    await page.fill('input[type="password"]', 'newpassword123');
    await page.fill('input[name="confirmPassword"]', 'newpassword123');
    await helper.capture(page, '10-reset-password-filled', isMobile);
  });
});
