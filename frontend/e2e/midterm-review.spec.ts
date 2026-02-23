import { test, expect, type Page, type TestInfo } from '@playwright/test';

const midtermUrl = '/course/mth240/midterm-review?demo=true';
const E2E_SESSION_TOKEN = 'e2e-session-token';

const capture = async (page: Page, testInfo: TestInfo, name: string) => {
  await page.screenshot({
    path: testInfo.outputPath(name),
    fullPage: true,
  });
};

async function mockMidtermApi(page: Page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    if (url.pathname === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'e2e-user',
            email: 'e2e@arkived.org',
            plan: 'unlimited',
            credits: 999,
            has_unlimited: 1,
          },
        }),
      });
      return;
    }

    if (url.pathname === '/api/credits/balance') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ credits: 999, plan: 'unlimited' }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({}),
    });
  });
}

async function primeAuth(page: Page) {
  await page.addInitScript(([token]) => {
    window.localStorage.setItem('session', token);
  }, [E2E_SESSION_TOKEN]);
}

test.describe('Midterm review quality gate', () => {
  test.beforeEach(async ({ page }) => {
    await primeAuth(page);
    await mockMidtermApi(page);
  });

  test('overview loads and labeled expanders work', async ({ page }, testInfo) => {
    await page.goto(midtermUrl);

    await expect(page.getByTestId('midterm-how-to-panel')).toBeVisible();
    await page.getByTestId('howto-toggle-button').click();
    await expect(page.getByTestId('howto-content')).toBeHidden();
    await page.getByTestId('howto-toggle-button').click();
    await expect(page.getByTestId('howto-content')).toBeVisible();

    const sourceDisclosure = page.getByTestId('overview-source-context');
    await sourceDisclosure.locator(':scope > summary').click();
    await expect(sourceDisclosure).toContainText('Pre-requisites from Calculus I');

    const conceptDisclosure = page.getByTestId('overview-concept-map');
    await conceptDisclosure.locator(':scope > summary').click();
    await expect(conceptDisclosure).toContainText('Improper Integrals');

    await page.getByTestId('calc1-review-toggle').click();
    await page.getByTestId('calc1-review-integrals-tab').click();
    await expect(page.getByText('Connections to Activities')).toBeVisible();

    await capture(page, testInfo, 'overview-checkpoint.png');
  });

  test('worked example renders canonical form and expanded reasoning', async ({ page }, testInfo) => {
    await page.goto(midtermUrl);
    await page.getByTestId('midterm-tab-worked-examples').click();

    await expect(page.getByTestId('worked-examples-tab')).toBeVisible();
    const activityCard = page.getByTestId('worked-activity-activity-1');
    await expect(activityCard).toContainText('Canonical Form Stamp');

    await page.getByTestId('activity-show-reasoning-activity-1').click();
    await expect(page.getByTestId('activity-reasoning-activity-1')).toBeVisible();

    await page.getByTestId('activity-show-steps-activity-1').click();
    await expect(page.getByTestId('activity-steps-activity-1')).toBeVisible();

    await capture(page, testInfo, 'worked-example-expanded.png');
  });

  test('quiz interaction flow supports selection, submit, solution toggles, and try again', async ({ page }, testInfo) => {
    await page.goto(midtermUrl);
    await page.getByTestId('midterm-tab-quiz').click();

    const submitButton = page.getByTestId('activity-submit-q-activity-1');
    await expect(submitButton).toBeDisabled();

    const optionA = page.getByTestId('activity-option-q-activity-1-A');
    await optionA.click();
    await expect(optionA).toHaveAttribute('data-selected', 'true');
    await expect(submitButton).toBeEnabled();

    await capture(page, testInfo, 'quiz-pre-submit.png');

    await submitButton.click();
    await expect(page.getByTestId('activity-feedback-q-activity-1')).toBeVisible();

    await page.getByTestId('activity-solution-toggle-q-activity-1').click();
    await expect(page.getByTestId('activity-solution-q-activity-1')).toBeVisible();

    await page.getByTestId('activity-steps-toggle-q-activity-1').click();
    await expect(page.getByTestId('activity-step-by-step-q-activity-1')).toBeVisible();

    await capture(page, testInfo, 'quiz-post-submit.png');

    await page.getByTestId('activity-try-again-q-activity-1').click();
    await expect(page.getByTestId('activity-feedback-q-activity-1')).toBeHidden();
    await expect(submitButton).toBeDisabled();
  });

  test('pre-req warmup quiz supports discoverable selection, submit gating, solution toggle, and retry', async ({ page }) => {
    await page.goto(midtermUrl);
    await page.getByTestId('calc1-review-toggle').click();

    const submitButton = page.locator('[data-testid^="prereq-submit-"]').first();
    const optionA = page.locator('[data-testid^="prereq-option-"][data-testid$="-A"]').first();
    const feedbackPanel = page.locator('[data-testid^="prereq-feedback-"]').first();
    const solutionPanel = page
      .locator('[data-testid^="prereq-solution-"]:not([data-testid^="prereq-solution-toggle-"])')
      .first();
    const solutionToggle = page.locator('[data-testid^="prereq-solution-toggle-"]').first();
    const tryAgainButton = page.locator('[data-testid^="prereq-try-again-"]').first();

    await expect(submitButton).toBeDisabled();
    await optionA.click();
    await expect(optionA).toHaveAttribute('data-selected', 'true');
    await expect(submitButton).toBeEnabled();

    await submitButton.click();
    await expect(feedbackPanel).toBeVisible();
    await expect(solutionPanel).toBeVisible();

    await solutionToggle.click();
    await expect(solutionPanel).toBeHidden();
    await solutionToggle.click();
    await expect(solutionPanel).toBeVisible();

    await tryAgainButton.click();
    await expect(feedbackPanel).toBeHidden();
    await expect(submitButton).toBeDisabled();
  });

  test('progress persists across reload and is reflected in UI', async ({ page }) => {
    await page.goto(midtermUrl);
    await page.getByTestId('midterm-tab-worked-examples').click();
    await page.getByTestId('activity-mastered-toggle-activity-1').click();

    await page.getByTestId('midterm-tab-quiz').click();
    await page.getByTestId('activity-option-q-activity-1-D').click();
    await page.getByTestId('activity-submit-q-activity-1').click();

    const storageKey = 'arkived:midterm-progress:v1:mth240:lecture-midterm';
    const progressBeforeReload = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }, storageKey);

    expect(progressBeforeReload).not.toBeNull();
    expect(progressBeforeReload.activities['activity-1'].viewed).toBeTruthy();
    expect(progressBeforeReload.quizQuestions['q-activity-1'].attempted).toBeTruthy();

    await page.reload();
    await page.getByTestId('midterm-tab-overview').click();
    await expect(page.getByTestId('overview-progress-activities')).toContainText('viewed');
    await expect(page.getByTestId('overview-progress-quiz')).toContainText('attempts');

    const progressAfterReload = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }, storageKey);

    expect(progressAfterReload).not.toBeNull();
    expect(progressAfterReload.activities['activity-1'].viewed).toBeTruthy();
    expect(progressAfterReload.quizQuestions['q-activity-1'].attempted).toBeTruthy();
  });

  test('how-to dismissal persists and reset progress clears persisted state', async ({ page }) => {
    await page.goto(midtermUrl);

    await page.getByTestId('howto-dismiss-button').click();
    await expect(page.getByTestId('howto-reopen-button')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('howto-reopen-button')).toBeVisible();
    await page.getByTestId('howto-reopen-button').click();
    await expect(page.getByTestId('midterm-how-to-panel')).toBeVisible();

    await page.getByTestId('midterm-tab-worked-examples').click();
    await page.getByTestId('activity-mastered-toggle-activity-1').click();

    await page.getByTestId('midterm-tab-quiz').click();
    await page.getByTestId('activity-option-q-activity-1-D').click();
    await page.getByTestId('activity-submit-q-activity-1').click();

    const resetButton = page.getByTestId('midterm-reset-progress');
    await resetButton.scrollIntoViewIfNeeded();
    await resetButton.click();

    const storageKey = 'arkived:midterm-progress:v1:mth240:lecture-midterm';
    const resetState = await page.evaluate((key) => {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }, storageKey);

    expect(resetState).not.toBeNull();
    expect(Object.keys(resetState.activities)).toHaveLength(0);
    expect(Object.keys(resetState.quizQuestions)).toHaveLength(0);
    expect(resetState.totals.viewedActivities).toBe(0);
    expect(resetState.totals.attemptedQuestions).toBe(0);
  });
});
