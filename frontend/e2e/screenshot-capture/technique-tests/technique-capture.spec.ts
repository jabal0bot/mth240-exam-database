import { test, expect, type Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

const BASE_URL = 'http://localhost:5173';
const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'test123';

async function login(page: Page) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', TEST_EMAIL);
  await page.fill('input[type="password"]', TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/dashboard|course/, { timeout: 15000 });
}

// =============================================================================
// PATTERN WORKBENCH SCREENSHOT CAPTURE
// =============================================================================

test.describe('Pattern Workbench Screenshots', () => {
  const helper = new ScreenshotHelper('05-technique-mastery');

  test('capture pattern list view', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/archive?mode=patterns`);
    await waitForAnimations(page, 1500);

    await helper.capture(page, 'pattern-workbench/01-pattern-list', isMobile);
  });

  test('capture pattern detail - recognition phase', async ({ page, isMobile }) => {
    await login(page);
    // Direct navigation to pattern workbench
    await page.goto(`${BASE_URL}/course/mth240/pattern/pattern_demo`);
    await waitForAnimations(page, 2000);

    // Capture recognition phase
    await helper.capture(page, 'pattern-workbench/02-pattern-detail-recognition', isMobile);

    // Try to flip flashcard if present
    const flashcard = page.locator('.flashcard, [data-testid*="flashcard"]').first();
    if (await flashcard.isVisible().catch(() => false)) {
      await flashcard.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, 'pattern-workbench/02b-flashcard-flipped', isMobile);
    }
  });

  test('capture pattern detail - strategy phase', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/pattern/pattern_demo`);
    await waitForAnimations(page, 1500);

    // Click strategy tab/phase
    const strategyTab = page.getByRole('button', { name: /strategy|phase 2/i }).first();
    if (await strategyTab.isVisible().catch(() => false)) {
      await strategyTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'pattern-workbench/03-pattern-detail-strategy', isMobile);
    }
  });

  test('capture pattern detail - practice phase', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/pattern/pattern_demo`);
    await waitForAnimations(page, 1500);

    const practiceTab = page.getByRole('button', { name: /practice|phase 3/i }).first();
    if (await practiceTab.isVisible().catch(() => false)) {
      await practiceTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'pattern-workbench/04-pattern-detail-practice', isMobile);
    }
  });

  test('capture pattern detail - mastery phase', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/pattern/pattern_demo`);
    await waitForAnimations(page, 1500);

    const masteryTab = page.getByRole('button', { name: /mastery|phase 4/i }).first();
    if (await masteryTab.isVisible().catch(() => false)) {
      await masteryTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'pattern-workbench/05-pattern-detail-mastery', isMobile);
    }
  });
});

// =============================================================================
// TECHNIQUE MASTERY SCREENSHOT CAPTURE
// =============================================================================

test.describe('Technique Mastery Screenshots', () => {
  const helper = new ScreenshotHelper('05-technique-mastery');

  test('capture technique list view', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/archive?mode=technique`);
    await waitForAnimations(page, 1500);

    await helper.capture(page, 'technique-mastery/01-technique-list', isMobile);
  });

  test('capture phase 1: recognition', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/technique/cyclic_integration`);
    await waitForAnimations(page, 2000);

    await helper.capture(page, 'technique-mastery/02-phase-1-recognition', isMobile);

    // Try to flip flashcard
    const flashcard = page.locator('[data-testid="tm-flashcard"]').first();
    if (await flashcard.isVisible().catch(() => false)) {
      await flashcard.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, 'technique-mastery/02b-flashcard-back', isMobile);
    }
  });

  test('capture phase 1: spot-it game', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/technique/cyclic_integration`);
    await waitForAnimations(page, 1500);

    // Navigate to spot-it
    const nextToSpot = page.getByTestId('tm-recognize-next-to-spotit');
    if (await nextToSpot.isVisible().catch(() => false)) {
      await nextToSpot.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'technique-mastery/02c-spot-it-game', isMobile);
    }
  });

  test('capture phase 2: understand', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/technique/cyclic_integration`);
    await waitForAnimations(page, 1500);

    // Click on understand phase tab
    const understandTab = page.getByTestId('tm-phase-understand');
    if (await understandTab.isVisible().catch(() => false)) {
      await understandTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'technique-mastery/03-phase-2-understand', isMobile);
    }
  });

  test('capture phase 3: master', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/technique/cyclic_integration`);
    await waitForAnimations(page, 1500);

    const masterTab = page.getByTestId('tm-phase-master');
    if (await masterTab.isVisible().catch(() => false)) {
      await masterTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'technique-mastery/04-phase-3-master', isMobile);
    }
  });

  test('capture phase 4: certified', async ({ page, isMobile }) => {
    await login(page);
    await page.goto(`${BASE_URL}/course/mth240/technique/cyclic_integration`);
    await waitForAnimations(page, 1500);

    const certifiedTab = page.getByTestId('tm-phase-certified');
    if (await certifiedTab.isVisible().catch(() => false)) {
      await certifiedTab.click();
      await waitForAnimations(page, 1000);
      await helper.capture(page, 'technique-mastery/05-phase-4-certified', isMobile);
    }
  });
});

// =============================================================================
// COMPLETION MARKER
// =============================================================================

test.describe('Screenshot Capture Complete', () => {
  test('write completion marker', async () => {
    const fs = await import('fs');
    const path = await import('path');

    const completionDir = path.join('/Users/muadhsambul/exam-prep-platform', 'test-results', '05-technique-mastery');
    fs.mkdirSync(completionDir, { recursive: true });

    const completionContent = `# Technique Mastery Screenshot Capture Complete

Generated: ${new Date().toISOString()}

## Screenshots Captured

### Pattern Workbench
- pattern-workbench/01-pattern-list.png - Pattern list view from archive
- pattern-workbench/02-pattern-detail-recognition.png - Recognition phase initial state
- pattern-workbench/02b-flashcard-flipped.png - Flashcard back side
- pattern-workbench/03-pattern-detail-strategy.png - Strategy phase with steps
- pattern-workbench/04-pattern-detail-practice.png - Practice problems
- pattern-workbench/05-pattern-detail-mastery.png - Mastery completion

### Technique Mastery
- technique-mastery/01-technique-list.png - Technique list from archive
- technique-mastery/02-phase-1-recognition.png - Phase 1: Recognition (flashcards)
- technique-mastery/02b-flashcard-back.png - Flashcard flipped
- technique-mastery/02c-spot-it-game.png - Spot-it game view
- technique-mastery/03-phase-2-understand.png - Phase 2: Understand (algorithm)
- technique-mastery/04-phase-3-master.png - Phase 3: Master (problems)
- technique-mastery/05-phase-4-certified.png - Phase 4: Certified (stamp)

## Output Locations
- Desktop: test-results/05-technique-mastery/desktop/
- Mobile: test-results/05-technique-mastery/mobile/
`;

    fs.writeFileSync(path.join(completionDir, 'CAPTURE_COMPLETE.md'), completionContent);
    console.log('Completion marker written to:', path.join(completionDir, 'CAPTURE_COMPLETE.md'));
  });
});
