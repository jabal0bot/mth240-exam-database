import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils';

test.describe('Dashboard Screenshots', () => {
  const helper = new ScreenshotHelper('02-dashboard-profile');

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  });

  test('dashboard with courses', async ({ page, isMobile }) => {
    await waitForAnimations(page);
    await helper.capture(page, '01-dashboard-with-courses', isMobile);
  });

  test('profile overview', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/profile');
    await waitForAnimations(page);
    await helper.capture(page, '02-profile-overview', isMobile);
  });

  test('upgrade page', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/upgrade');
    await waitForAnimations(page);
    await helper.capture(page, '03-upgrade-page', isMobile);
  });
});
