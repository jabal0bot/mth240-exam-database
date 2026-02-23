import { test, expect, Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations, AuthHelper } from '../utils/screenshot-helper';

test.describe('Course Home Screenshots', () => {
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    // Login with test credentials
    await auth.login(page, 'test@example.com', 'test123');
  });

  test('01-course-home-hero', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240');
    await waitForAnimations(page, 800);
    await helper.capture(page, '01-course-home-hero', isMobile);
  });

  test('02-course-home-scrolled', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240');
    await waitForAnimations(page, 500);

    // Scroll down to show exams section and study tips
    await page.evaluate(() => window.scrollTo(0, 800));
    await waitForAnimations(page, 300);
    await helper.capture(page, '02-course-home-scrolled', isMobile);
  });

  test('03-course-analysis-overview', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/analysis');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '03-course-analysis-overview', isMobile);
  });

  test('04-topic-detail-closed', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    // Navigate to a topic detail page with all sections collapsed
    await page.goto('/course/mth240/analysis/chapter/integration-techniques');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '04-topic-detail-closed', isMobile);
  });

  test('05-topic-detail-expanded', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    // Navigate to topic detail and expand exam frequency section
    await page.goto('/course/mth240/analysis/chapter/integration-techniques');
    await waitForAnimations(page, 500);

    // Try to expand exam frequency accordion if it exists
    const examFreqButton = page.locator('button:has-text("Exam Frequency")').first();
    if (await examFreqButton.isVisible().catch(() => false)) {
      await examFreqButton.click();
      await waitForAnimations(page, 500);
    }

    await helper.capture(page, '05-topic-detail-expanded', isMobile);
  });

  test('06-archive-unified', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive');
    await waitForAnimations(page, 800);
    await helper.capture(page, '06-archive-unified', isMobile);
  });

  test('07-archive-technique-tab', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=technique');
    await waitForAnimations(page, 800);
    await helper.capture(page, '07-archive-technique-tab', isMobile);
  });

  test('08-archive-pattern-tab', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=patterns');
    await waitForAnimations(page, 800);
    await helper.capture(page, '08-archive-pattern-tab', isMobile);
  });

  test('09-archive-exam-tab', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 800);
    await helper.capture(page, '09-archive-exam-tab', isMobile);
  });

  test('10-archive-library-tab', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=library');
    await waitForAnimations(page, 800);
    await helper.capture(page, '10-archive-library-tab', isMobile);
  });

  test('11-course-home-exams-expanded', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240');
    await waitForAnimations(page, 500);

    // Click to expand available exams section
    const examsButton = page.locator('button:has-text("Available Exams")').first();
    if (await examsButton.isVisible().catch(() => false)) {
      await examsButton.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '11-course-home-exams-expanded', isMobile);
  });

  test('12-archive-saved-midterms', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 800);

    // Scroll to saved midterms section if it exists
    const savedMidterms = page.locator('text=Saved Midterms').first();
    if (await savedMidterms.isVisible().catch(() => false)) {
      await savedMidterms.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '12-archive-saved-midterms', isMobile);
  });

  test('13-archive-midterm-customizer', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 800);

    // Look for customizer section
    const customizer = page.locator('text=Customize').first();
    if (await customizer.isVisible().catch(() => false)) {
      await customizer.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '13-archive-midterm-customizer', isMobile);
  });

  test('14-topic-detail-study-strategy', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/analysis/chapter/integration-techniques');
    await waitForAnimations(page, 500);

    // Try to expand study strategy section
    const studyStrategyButton = page.locator('button:has-text("Study Strategy")').first();
    if (await studyStrategyButton.isVisible().catch(() => false)) {
      await studyStrategyButton.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '14-topic-detail-study-strategy', isMobile);
  });

  test('15-topic-detail-confidence-checklist', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/analysis/chapter/integration-techniques');
    await waitForAnimations(page, 500);

    // Try to expand confidence checklist
    const checklistButton = page.locator('button:has-text("Confidence")').first();
    if (await checklistButton.isVisible().catch(() => false)) {
      await checklistButton.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '15-topic-detail-confidence-checklist', isMobile);
  });

  test('16-course-analysis-scrolled', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/analysis');
    await waitForAnimations(page, 500);

    // Scroll down to see chapter cards
    await page.evaluate(() => window.scrollTo(0, 600));
    await waitForAnimations(page, 300);
    await helper.capture(page, '16-course-analysis-scrolled', isMobile);
  });

  test('17-archive-technique-detail', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=technique');
    await waitForAnimations(page, 800);

    // Click on first technique if available
    const firstTechnique = page.locator('[data-testid="technique-card"]').first();
    if (await firstTechnique.isVisible().catch(() => false)) {
      await firstTechnique.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '17-archive-technique-detail', isMobile);
  });

  test('18-archive-pattern-detail', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=patterns');
    await waitForAnimations(page, 800);

    // Click on first pattern if available
    const firstPattern = page.locator('[data-testid="pattern-card"]').first();
    if (await firstPattern.isVisible().catch(() => false)) {
      await firstPattern.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '18-archive-pattern-detail', isMobile);
  });

  test('19-archive-library-question', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240/archive?mode=library');
    await waitForAnimations(page, 1000);

    // Click on first question if available
    const firstQuestion = page.locator('[data-testid="question-item"]').first();
    if (await firstQuestion.isVisible().catch(() => false)) {
      await firstQuestion.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '19-archive-library-question', isMobile);
  });

  test('20-course-home-mobile-nav', async ({ page, isMobile }) => {
    const helper = new ScreenshotHelper('03-course-home');
    await page.goto('/course/mth240');
    await waitForAnimations(page, 500);

    // Open mobile navigation if on mobile
    if (isMobile) {
      const menuButton = page.locator('button[aria-label="Open menu"], [data-testid="mobile-menu-button"]').first();
      if (await menuButton.isVisible().catch(() => false)) {
        await menuButton.click();
        await waitForAnimations(page, 300);
      }
    }
    await helper.capture(page, '20-course-home-mobile-nav', isMobile);
  });
});
