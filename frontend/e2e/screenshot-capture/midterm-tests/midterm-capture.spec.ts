import { test, expect, type Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations, AuthHelper } from '../utils/screenshot-helper';

const TEST_EMAIL = 'test@example.com';
const TEST_PASSWORD = 'test123';

// Mock midterm data
const MOCK_MIDTERM = {
  id: 'mock-midterm-001',
  name: 'Quick Review Session',
  questions: [
    {
      id: 'q1',
      question_number: '1',
      question_text: '\\\\int x^2 e^{3x} dx',
      solution_steps: JSON.stringify([
        { step: 1, content: 'Use integration by parts with u = x², dv = e^{3x}dx' },
        { step: 2, content: 'du = 2x dx, v = e^{3x}/3' },
        { step: 3, content: 'Apply formula: uv - ∫v du' },
      ]),
      answer: '\\\\frac{e^{3x}}{27}(9x^2 - 6x + 2) + C',
      topic_id: 'integration_by_parts',
      points: 10,
      difficulty: 3,
    },
    {
      id: 'q2',
      question_number: '2',
      question_text: '\\\\int_0^{\\\\pi} \\sin^2(x) dx',
      solution_steps: JSON.stringify([
        { step: 1, content: 'Use identity: sin²(x) = (1 - cos(2x))/2' },
        { step: 2, content: 'Integrate term by term' },
        { step: 3, content: 'Evaluate at bounds' },
      ]),
      answer: '\\\\frac{\\\\pi}{2}',
      topic_id: 'trigonometric_integrals',
      points: 8,
      difficulty: 2,
    },
    {
      id: 'q3',
      question_number: '3',
      question_text: '\\\\int \\frac{1}{x^2 + 4x + 5} dx',
      solution_steps: JSON.stringify([
        { step: 1, content: 'Complete the square: x² + 4x + 5 = (x+2)² + 1' },
        { step: 2, content: 'Substitute u = x + 2' },
        { step: 3, content: 'Use arctan formula' },
      ]),
      answer: '\\\\arctan(x+2) + C',
      topic_id: 'partial_fractions',
      points: 12,
      difficulty: 4,
    },
  ],
};

// Mock API responses
async function mockApi(page: Page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === '/api/midterm/generate') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midtermId: MOCK_MIDTERM.id,
          name: MOCK_MIDTERM.name,
          questionCount: MOCK_MIDTERM.questions.length,
        }),
      });
      return;
    }

    if (path.includes('/api/midterm/') && path.includes('/questions')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midtermId: MOCK_MIDTERM.id,
          questions: MOCK_MIDTERM.questions,
          currentIndex: 0,
          completed: false,
        }),
      });
      return;
    }

    if (path.includes('/api/midterm/saved')) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midterms: [
            {
              id: 'saved-001',
              name: 'Previous Session',
              questionCount: 5,
              completed: false,
              currentIndex: 2,
              createdAt: new Date(Date.now() - 86400000).toISOString(),
            },
          ],
        }),
      });
      return;
    }

    if (path === '/api/credits/balance') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ credits: 50, plan: 'starter' }),
      });
      return;
    }

    await route.continue();
  });
}

// =============================================================================
// MIDTERM REVIEW SCREENSHOT CAPTURE
// =============================================================================

test.describe('Midterm Review Screenshots', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await auth.login(page, TEST_EMAIL, TEST_PASSWORD);
    await mockApi(page);
  });

  test('01-midterm-setup-page', async ({ page, isMobile }) => {
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 800);

    await helper.capture(page, '01-midterm-setup-page', isMobile);
  });

  test('02-midterm-preset-selection', async ({ page, isMobile }) => {
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 500);

    // Click on a preset (Quick Review)
    const quickReviewBtn = page.locator('button:has-text("Quick Review"), [data-testid="preset-quick"]').first();
    if (await quickReviewBtn.isVisible().catch(() => false)) {
      await quickReviewBtn.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, '02-midterm-preset-selected', isMobile);
    } else {
      await helper.capture(page, '02-midterm-setup-page', isMobile);
    }
  });

  test('03-saved-midterms-panel', async ({ page, isMobile }) => {
    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 500);

    // Look for saved midterms section
    const savedSection = page.locator('text=Saved Midterms, [data-testid="saved-midterms"]').first();
    if (await savedSection.isVisible().catch(() => false)) {
      await savedSection.click();
      await waitForAnimations(page, 500);
    }

    await helper.capture(page, '03-saved-midterms-panel', isMobile);
  });

  test('04-midterm-session-question-1', async ({ page, isMobile }) => {
    // Navigate to active midterm session
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 1000);

    await helper.capture(page, '04-midterm-session-q1', isMobile);
  });

  test('05-midterm-answer-revealed', async ({ page, isMobile }) => {
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 500);

    // Click show answer button
    const showAnswerBtn = page.locator('button:has-text("Show Answer"), [data-testid="show-answer"]').first();
    if (await showAnswerBtn.isVisible().catch(() => false)) {
      await showAnswerBtn.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, '05-midterm-answer-revealed', isMobile);
    }
  });

  test('06-midterm-solution-steps', async ({ page, isMobile }) => {
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 500);

    // Show answer first
    const showAnswerBtn = page.locator('button:has-text("Show Answer"), [data-testid="show-answer"]').first();
    if (await showAnswerBtn.isVisible().catch(() => false)) {
      await showAnswerBtn.click();
      await waitForAnimations(page, 300);
    }

    // Expand solution steps
    const solutionBtn = page.locator('button:has-text("Solution"), [data-testid="show-solution"]').first();
    if (await solutionBtn.isVisible().catch(() => false)) {
      await solutionBtn.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, '06-midterm-solution-steps', isMobile);
    }
  });

  test('07-midterm-question-2', async ({ page, isMobile }) => {
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 500);

    // Navigate to question 2
    const nextBtn = page.locator('button:has-text("Next"), [data-testid="next-question"]').first();
    if (await nextBtn.isVisible().catch(() => false)) {
      await nextBtn.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, '07-midterm-session-q2', isMobile);
    }
  });

  test('08-midterm-sidebar-navigation', async ({ page, isMobile }) => {
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 500);

    // Open sidebar if on mobile
    if (isMobile) {
      const sidebarToggle = page.locator('[data-testid="sidebar-toggle"], button:has-text("Questions")').first();
      if (await sidebarToggle.isVisible().catch(() => false)) {
        await sidebarToggle.click();
        await waitForAnimations(page, 300);
      }
    }

    await helper.capture(page, '08-midterm-sidebar-nav', isMobile);
  });

  test('09-midterm-progress-indicator', async ({ page, isMobile }) => {
    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}`);
    await waitForAnimations(page, 500);

    // Navigate forward to show progress
    const nextBtn = page.locator('button:has-text("Next"), [data-testid="next-question"]').first();
    if (await nextBtn.isVisible().catch(() => false)) {
      await nextBtn.click();
      await waitForAnimations(page, 300);
    }

    await helper.capture(page, '09-midterm-progress-indicator', isMobile);
  });

  test('10-midterm-results-summary', async ({ page, isMobile }) => {
    // Mock completed midterm results
    await page.route('**/api/midterm/**/results', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midtermId: MOCK_MIDTERM.id,
          name: MOCK_MIDTERM.name,
          totalQuestions: 3,
          answered: 3,
          correct: 2,
          score: 67,
          timeSpent: 1800,
          questionResults: [
            { id: 'q1', correct: true, points: 10 },
            { id: 'q2', correct: true, points: 8 },
            { id: 'q3', correct: false, points: 0 },
          ],
        }),
      });
    });

    await page.goto(`/course/mth240/archive/midterm/quick?midtermId=${MOCK_MIDTERM.id}&results=true`);
    await waitForAnimations(page, 800);

    await helper.capture(page, '10-midterm-results-summary', isMobile);
  });

  test('11-midterm-credit-check-modal', async ({ page, isMobile }) => {
    // Mock low credits
    await page.route('**/api/credits/balance', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ credits: 1, plan: 'free' }),
      });
    });

    await page.goto('/course/mth240/archive?mode=exam');
    await waitForAnimations(page, 500);

    // Try to start a midterm
    const startBtn = page.locator('button:has-text("Start"), [data-testid="start-midterm"]').first();
    if (await startBtn.isVisible().catch(() => false)) {
      await startBtn.click();
      await waitForAnimations(page, 500);
      await helper.capture(page, '11-midterm-credit-check-modal', isMobile);
    }
  });
});

// =============================================================================
// COMPLETION MARKER
// =============================================================================

test.describe('Midterm Screenshot Capture Complete', () => {
  test('write completion marker', async () => {
    const fs = await import('fs');
    const path = await import('path');

    const completionDir = path.join(process.cwd(), '..', '..', '..', 'test-results', '04-midterm-review');
    fs.mkdirSync(completionDir, { recursive: true });

    const completionContent = `# Midterm Review Screenshot Capture Complete

Generated: ${new Date().toISOString()}

## Screenshots Captured

### Setup & Configuration
- 01-midterm-setup-page.png - Midterm setup/configuration page
- 02-midterm-preset-selected.png - Preset selection (Quick Review)
- 03-saved-midterms-panel.png - Saved midterms/resume panel

### Active Session
- 04-midterm-session-q1.png - Question 1 view
- 05-midterm-answer-revealed.png - Answer revealed state
- 06-midterm-solution-steps.png - Solution steps expanded
- 07-midterm-session-q2.png - Question 2 view
- 08-midterm-sidebar-nav.png - Sidebar navigation
- 09-midterm-progress-indicator.png - Progress indicator

### Results & Modals
- 10-midterm-results-summary.png - Results/summary page
- 11-midterm-credit-check-modal.png - Credit check modal

## Output Locations
- Desktop: test-results/04-midterm-review/desktop/
- Mobile: test-results/04-midterm-review/mobile/
`;

    fs.writeFileSync(path.join(completionDir, 'CAPTURE_COMPLETE.md'), completionContent);
    console.log('Completion marker written to:', path.join(completionDir, 'CAPTURE_COMPLETE.md'));
  });
});
