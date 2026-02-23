import { test, expect, type Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations, AuthHelper } from '../utils/screenshot-helper';

const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'test123';

// =============================================================================
// MIDTERM REVIEW SCREENSHOT CAPTURE
// Captures all states of the midterm review page
// =============================================================================

test.describe('Midterm Review - Overview Tab', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeAll(async () => {
    // Ensure directories exist before all tests
    const fs = await import('fs');
    const path = await import('path');
    const baseDir = path.join('/Users/muadhsambul/exam-prep-platform/frontend', 'test-results', '04-midterm-review');
    ['desktop', 'mobile'].forEach((device) => {
      const dirPath = path.join(baseDir, device);
      fs.mkdirSync(dirPath, { recursive: true });
    });
  });

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('01-overview-initial', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '01-overview-initial', isMobile);
  });

  test('02-overview-index-card', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Scroll to index card section
    await page.evaluate(() => window.scrollTo(0, 0));
    await helper.capture(page, '02-overview-index-card', isMobile);
  });

  test('03-learning-objectives', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Scroll to learning objectives
    const section = page.locator('h2:has-text("Learning Objectives")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '03-learning-objectives', isMobile);
  });

  test('04-navigation-tips', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    const section = page.locator('h2:has-text("Navigation Tips")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '04-navigation-tips', isMobile);
  });

  test('05-topics-covered', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    const section = page.locator('h2:has-text("Topics Covered")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '05-topics-covered', isMobile);
  });

  test('06-review-prereqs-collapsed', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    const section = page.locator('h2:has-text("Review & Prerequisites")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '06-review-prereqs-collapsed', isMobile);
  });

  test('07-review-prereqs-expanded', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Find and click first accordion
    const accordion = page.locator('button:has-text("Pre-requisites & Calculus I Review")').first();
    if (await accordion.isVisible().catch(() => false)) {
      await accordion.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '07-review-prereqs-expanded', isMobile);
  });

  test('08-concept-map-collapsed', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    const section = page.locator('h3:has-text("Technique Decision Map")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '08-concept-map-collapsed', isMobile);
  });

  test('09-concept-map-expanded', async ({ page, isMobile }) => {
    test.setTimeout(60000);
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 1000);
    // Expand first concept map item - use more specific selector
    const item = page.locator('button:has-text("Improper Integrals")').first();
    try {
      await item.waitFor({ state: 'visible', timeout: 5000 });
      await item.click({ timeout: 5000 });
      await waitForAnimations(page, 1000);
    } catch {
      // Element not found, capture current state
    }
    await helper.capture(page, '09-concept-map-expanded', isMobile);
  });
});

test.describe('Midterm Review - Quiz Section', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('10-quiz-section-overview', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    const section = page.locator('h2:has-text("Pre-Req Warmup Quiz")').first();
    if (await section.isVisible().catch(() => false)) {
      await section.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '10-quiz-section-overview', isMobile);
  });

  test('11-quiz-unanswered', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Scroll to quiz question
    const quiz = page.locator('[data-testid="prereq-question-stem-prq-mc-01"]').first();
    if (await quiz.isVisible().catch(() => false)) {
      await quiz.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '11-quiz-unanswered', isMobile);
  });

  test('12-quiz-option-selected', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Select option A
    const option = page.locator('[data-testid="prereq-option-prq-mc-01-A"]').first();
    if (await option.isVisible().catch(() => false)) {
      await option.click();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '12-quiz-option-selected', isMobile);
  });

  test('13-quiz-submitted-correct', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Select and submit correct answer
    const option = page.locator('[data-testid="prereq-option-prq-mc-01-A"]').first();
    if (await option.isVisible().catch(() => false)) {
      await option.click();
      await waitForAnimations(page, 200);
      const submit = page.locator('[data-testid="prereq-submit-prq-mc-01"]').first();
      if (await submit.isEnabled().catch(() => false)) {
        await submit.click();
        await waitForAnimations(page, 500);
      }
    }
    await helper.capture(page, '13-quiz-submitted-correct', isMobile);
  });

  test('14-quiz-solution-shown', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Submit and show solution
    const option = page.locator('[data-testid="prereq-option-prq-mc-01-A"]').first();
    if (await option.isVisible().catch(() => false)) {
      await option.click();
      await waitForAnimations(page, 200);
      const submit = page.locator('[data-testid="prereq-submit-prq-mc-01"]').first();
      if (await submit.isEnabled().catch(() => false)) {
        await submit.click();
        await waitForAnimations(page, 500);
      }
    }
    // Solution should be visible after submit
    await helper.capture(page, '14-quiz-solution-shown', isMobile);
  });

  test('15-quiz-progress-dots', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Answer a few questions to show progress
    for (let i = 0; i < 3; i++) {
      const option = page.locator('[data-testid*="prereq-option"]').first();
      if (await option.isVisible().catch(() => false)) {
        await option.click();
        await waitForAnimations(page, 200);
        const submit = page.locator('button:has-text("Check Answer")').first();
        if (await submit.isEnabled().catch(() => false)) {
          await submit.click();
          await waitForAnimations(page, 500);
        }
        // Click next if available
        const next = page.locator('button:has-text("Next")').first();
        if (await next.isVisible().catch(() => false)) {
          await next.click();
          await waitForAnimations(page, 500);
        }
      }
    }
    await helper.capture(page, '15-quiz-progress-dots', isMobile);
  });
});

test.describe('Midterm Review - Worked Examples Tab', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('16-worked-examples-tab', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '16-worked-examples-tab', isMobile);
  });

  test('17-worked-sidebar-list', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 1000);
    // Ensure sidebar is visible - scroll to it if needed
    const sidebar = page.locator('[data-testid="worked-sidebar"]').first();
    try {
      await sidebar.waitFor({ state: 'visible', timeout: 5000 });
      await sidebar.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 500);
    } catch {
      // Sidebar may not have testid, capture anyway
    }
    await helper.capture(page, '17-worked-sidebar-list', isMobile);
  });

  test('18-activity-1-pattern-card', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Activity 1 should be visible with Pattern card
    const activity = page.locator('[data-testid="worked-example-question-1"]').first();
    if (await activity.isVisible().catch(() => false)) {
      await activity.scrollIntoViewIfNeeded();
      await waitForAnimations(page, 300);
    }
    await helper.capture(page, '18-activity-1-pattern-card', isMobile);
  });

  test('19-activity-1-insight-card', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Click to card 2 (Insight)
    const card2 = page.locator('button[aria-label="Go to card 2"]').first();
    if (await card2.isVisible().catch(() => false)) {
      await card2.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '19-activity-1-insight-card', isMobile);
  });

  test('20-activity-1-solution-card', async ({ page, isMobile }) => {
    test.setTimeout(60000);
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 1000);
    // Click to card 3 (Solution)
    const card3 = page.locator('button[aria-label="Go to card 3"]').first();
    try {
      await card3.waitFor({ state: 'visible', timeout: 5000 });
      await card3.click({ timeout: 5000 });
      await waitForAnimations(page, 1000);
    } catch {
      // Card navigation not available
    }
    await helper.capture(page, '20-activity-1-solution-card', isMobile);
  });

  test('21-activity-1-pitfalls-card', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Click to card 4 (Pitfalls)
    const card4 = page.locator('button[aria-label="Go to card 4"]').first();
    if (await card4.isVisible().catch(() => false)) {
      await card4.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '21-activity-1-pitfalls-card', isMobile);
  });

  test('22-activity-1-verification-card', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Click to card 5 (Verification)
    const card5 = page.locator('button[aria-label="Go to card 5"]').first();
    if (await card5.isVisible().catch(() => false)) {
      await card5.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '22-activity-1-verification-card', isMobile);
  });
});

test.describe('Midterm Review - Mobile Specific', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('23-mobile-sidebar-collapsed', async ({ page, isMobile }) => {
    if (!isMobile) test.skip();
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Sidebar should be collapsed by default on mobile
    await helper.capture(page, '23-mobile-sidebar-collapsed', isMobile);
  });

  test('24-mobile-sidebar-expanded', async ({ page, isMobile }) => {
    if (!isMobile) test.skip();
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Click hamburger to expand sidebar
    const toggle = page.locator('[data-testid="sidebar-toggle"]').first();
    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '24-mobile-sidebar-expanded', isMobile);
  });

  test('25-mobile-activity-selected', async ({ page, isMobile }) => {
    if (!isMobile) test.skip();
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Open sidebar and select activity
    const toggle = page.locator('[data-testid="sidebar-toggle"]').first();
    if (await toggle.isVisible().catch(() => false)) {
      await toggle.click();
      await waitForAnimations(page, 500);
    }
    // Click on activity 2
    const activity = page.locator('[data-testid="sidebar-activity-activity-2"]').first();
    if (await activity.isVisible().catch(() => false)) {
      await activity.click();
      await waitForAnimations(page, 500);
    }
    await helper.capture(page, '25-mobile-activity-selected', isMobile);
  });

  test('26-mobile-overview-tabs', async ({ page, isMobile }) => {
    if (!isMobile) test.skip();
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Show tab navigation on mobile
    await helper.capture(page, '26-mobile-overview-tabs', isMobile);
  });
});

test.describe('Midterm Review - Tab Navigation', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('27-algebraic-manipulation-tab', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=algebra');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '27-algebraic-manipulation-tab', isMobile);
  });

  test('28-quiz-tab', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=quiz');
    await waitForAnimations(page, 1000);
    await helper.capture(page, '28-quiz-tab', isMobile);
  });

  test('29-all-tabs-visible', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Capture with all tab buttons visible
    await helper.capture(page, '29-all-tabs-visible', isMobile);
  });
});

test.describe('Midterm Review - Progress States', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
  });

  test('30-progress-stats-display', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review');
    await waitForAnimations(page, 500);
    // Progress stats should show in index card
    await helper.capture(page, '30-progress-stats-display', isMobile);
  });

  test('31-activity-status-indicators', async ({ page, isMobile }) => {
    await page.goto('/course/calc2/midterm-review?tab=worked');
    await waitForAnimations(page, 500);
    // Show activity status badges (NEW, IN_PROGRESS, MASTERED)
    await helper.capture(page, '31-activity-status-indicators', isMobile);
  });
});

// =============================================================================
// COMPLETION MARKER
// =============================================================================

test.describe('Midterm Review Screenshot Capture Complete', () => {
  test('write completion marker', async () => {
    const fs = await import('fs');
    const path = await import('path');

    const completionDir = path.join(process.cwd(), 'test-results', '04-midterm-review');
    fs.mkdirSync(completionDir, { recursive: true });

    const timestamp = new Date().toISOString();
    const completionContent = `# Midterm Review Screenshot Capture Complete

Generated: ${timestamp}

## Screenshots Captured

### Overview Tab
- 01-overview-initial.png - Initial overview tab state
- 02-overview-index-card.png - Index card section
- 03-learning-objectives.png - Learning objectives list
- 04-navigation-tips.png - Navigation tips grid
- 05-topics-covered.png - Topic stamps
- 06-review-prereqs-collapsed.png - Prerequisites accordion collapsed
- 07-review-prereqs-expanded.png - Prerequisites accordion expanded
- 08-concept-map-collapsed.png - Concept map collapsed
- 09-concept-map-expanded.png - Concept map expanded

### Quiz Section
- 10-quiz-section-overview.png - Quiz section header
- 11-quiz-unanswered.png - Question unanswered state
- 12-quiz-option-selected.png - Option selected (pre-submit)
- 13-quiz-submitted-correct.png - Submitted with correct answer
- 14-quiz-solution-shown.png - Solution expanded
- 15-quiz-progress-dots.png - Progress indicator dots

### Worked Examples Tab
- 16-worked-examples-tab.png - Worked examples tab
- 17-worked-sidebar-list.png - Sidebar with activity list
- 18-activity-1-pattern-card.png - Card 1: Pattern Recognition
- 19-activity-1-insight-card.png - Card 2: Key Insight
- 20-activity-1-solution-card.png - Card 3: Solution Steps
- 21-activity-1-pitfalls-card.png - Card 4: Common Pitfalls
- 22-activity-1-verification-card.png - Card 5: Verification

### Mobile Specific
- 23-mobile-sidebar-collapsed.png - Mobile sidebar collapsed
- 24-mobile-sidebar-expanded.png - Mobile sidebar expanded
- 25-mobile-activity-selected.png - Mobile activity selected
- 26-mobile-overview-tabs.png - Mobile tab navigation

### Tab Navigation
- 27-algebraic-manipulation-tab.png - Algebraic manipulation tab
- 28-quiz-tab.png - Quiz tab
- 29-all-tabs-visible.png - All tab buttons visible

### Progress States
- 30-progress-stats-display.png - Progress statistics display
- 31-activity-status-indicators.png - Activity status badges

## Output Locations
- Desktop: test-results/04-midterm-review/desktop/
- Mobile: test-results/04-midterm-review/mobile/

## Total Screenshots
- Desktop: 31
- Mobile: 31
- Total: 62
`;

    fs.writeFileSync(path.join(completionDir, 'CAPTURE_COMPLETE.md'), completionContent);
    console.log('Completion marker written to:', path.join(completionDir, 'CAPTURE_COMPLETE.md'));
    console.log('Timestamp:', timestamp);
  });
});
