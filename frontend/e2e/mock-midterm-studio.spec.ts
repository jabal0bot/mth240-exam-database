import { expect, test, type Page } from '@playwright/test';

const mockStudioUrl = '/course/mth240/mock-midterm-studio?demo=true';
const E2E_SESSION_TOKEN = 'e2e-session-token';

async function primeAuth(page: Page) {
  await page.addInitScript(([token]) => {
    window.localStorage.setItem('session', token);
  }, [E2E_SESSION_TOKEN]);
}

async function mockApi(page: Page) {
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

test.describe('Mock Midterm Analysis', () => {
  test.beforeEach(async ({ page }) => {
    await primeAuth(page);
    await mockApi(page);
  });

  test('loads flow, renders latex, and persists scoped progress', async ({ page }) => {
    await page.goto(mockStudioUrl);

    await expect(page.getByRole('heading', { level: 1, name: 'Mock Midterm Analysis' })).toBeVisible();
    await expect(page.getByTestId('midterm-how-to-panel')).toBeVisible();

    await page.getByTestId('midterm-tab-worked-examples').click();
    await expect(page.locator('.katex').first()).toBeVisible();

    await page.getByTestId('midterm-tab-quiz').click();
    const firstOption = page.locator('[data-testid^="activity-option-"]').first();
    await firstOption.click();
    await page.locator('[data-testid^="activity-submit-"]').first().click();

    const storageKey = 'arkived:midterm-progress:v1:mth240:mock-midterm-2026';
    const savedProgress = await page.evaluate((key) => {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    }, storageKey);

    expect(savedProgress).not.toBeNull();
    expect(savedProgress.quizQuestions).toBeTruthy();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.getByTestId('midterm-tab-quiz')).toBeVisible();
  });
});
