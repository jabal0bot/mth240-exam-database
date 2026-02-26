import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils';

test.describe('Course Screenshots', () => {
  const helper = new ScreenshotHelper('03-course-home');

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  });

  test('course home hero', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240');
    await waitForAnimations(page);
    await helper.capture(page, '01-course-home-hero', isMobile);
  });

  test('course analysis overview', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/analysis');
    await waitForAnimations(page);
    await helper.capture(page, '02-course-analysis-overview', isMobile);
  });

  test('topic detail closed', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/analysis/improper_integrals');
    await waitForAnimations(page);
    await helper.capture(page, '03-topic-detail-closed', isMobile);
  });

  test('archive unified', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/archive');
    await waitForAnimations(page);
    await helper.capture(page, '04-archive-unified', isMobile);
  });
});
