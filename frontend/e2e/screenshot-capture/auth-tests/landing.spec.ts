import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

test.describe('Landing Page', () => {
  const helper = new ScreenshotHelper('01-auth');

  test('capture landing page - hero section', async ({ page, isMobile }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await helper.capture(page, '01-landing-hero', isMobile);
  });

  test('capture landing page - features section', async ({ page, isMobile }) => {
    await page.goto('/');
    await waitForAnimations(page);
    // Scroll to features
    await page.evaluate(() => window.scrollTo(0, 800));
    await waitForAnimations(page);
    await helper.capture(page, '01-landing-features', isMobile);
  });

  test('capture landing page - footer section', async ({ page, isMobile }) => {
    await page.goto('/');
    await waitForAnimations(page);
    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await waitForAnimations(page);
    await helper.capture(page, '01-landing-footer', isMobile);
  });
});
