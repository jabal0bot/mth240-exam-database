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

    // Fill in the form
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[type="email"]', 'newuser@example.com');
    await page.fill('input[type="password"]', 'password123');
    await helper.capture(page, '06-signup-filled', isMobile);
  });

  test('signup - validation error state', async ({ page, isMobile }) => {
    await page.goto('/signup');
    await waitForAnimations(page);

    // Fill in with invalid email to trigger validation
    await page.fill('input[name="name"]', 'Test User');
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', '123');
    await page.click('button[type="submit"]');

    // Wait for validation errors
    await page.waitForTimeout(1000);
    await helper.capture(page, '07-signup-validation-error', isMobile);
  });
});
