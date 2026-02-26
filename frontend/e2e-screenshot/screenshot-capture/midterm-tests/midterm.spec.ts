import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils';

test.describe('Midterm Review Screenshots', () => {
  const helper = new ScreenshotHelper('04-midterm-review');

  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
  });

  test('overview tab initial', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/midterm-review');
    await waitForAnimations(page);
    await helper.capture(page, '01-overview-initial', isMobile);
  });

  test('quiz unanswered', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/midterm-review');
    await page.click('[data-testid="prereq-option-prq-mc-01-A"]');
    await helper.capture(page, '02-quiz-option-selected', isMobile);
  });

  test('quiz solution shown', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/midterm-review');
    await page.click('[data-testid="prereq-option-prq-mc-01-A"]');
    await page.click('[data-testid="prereq-submit-prq-mc-01"]');
    await page.waitForTimeout(500);
    await page.click('[data-testid="prereq-solution-toggle-prq-mc-01"]');
    await page.waitForTimeout(600);
    await helper.capture(page, '03-quiz-solution-shown', isMobile);
  });

  test('worked examples list', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/midterm-review?tab=worked-examples');
    await waitForAnimations(page);
    await helper.capture(page, '04-worked-examples-list', isMobile);
  });

  test('concept map expanded', async ({ page, isMobile }) => {
    await page.goto('http://localhost:5173/course/mth240/midterm-review');
    await page.click('text=Trig Integrals');
    await waitForAnimations(page);
    await helper.capture(page, '05-concept-map-expanded', isMobile);
  });
});
