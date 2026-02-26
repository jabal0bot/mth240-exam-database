import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils';

test.describe('Technique Mastery Screenshots', () => {
  const helper = new ScreenshotHelper('05-technique-mastery');

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  });

  test('technique list', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/technique/integration_by_parts');
    await waitForAnimations(page);
    await helper.capture(page, '01-technique-list', isMobile);
  });

  test('pattern workbench', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/pattern/partial_fractions');
    await waitForAnimations(page);
    await helper.capture(page, '02-pattern-workbench', isMobile);
  });
});
