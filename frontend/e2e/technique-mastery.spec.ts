import { expect, test, type Page } from '@playwright/test';

const email = process.env.E2E_EMAIL ?? 'unlimited@example.com';
const password = process.env.E2E_PASSWORD ?? 'test123';
const techniquePath = '/course/mth240/technique/cyclic_integration';

async function mockApi(page: Page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === '/api/auth/login') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: 'e2e-session-token' }),
      });
      return;
    }

    if (path === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: { id: 'e2e', email, plan: 'unlimited' } }),
      });
      return;
    }

    if (path === '/api/credits/balance') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ credits: 999, plan: 'unlimited' }),
      });
      return;
    }

    if (path === '/api/user/technique-mastered') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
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

async function login(page: Page) {
  await page.goto('/login');
  await page.getByRole('textbox', { name: 'you@university.edu' }).fill(email);
  await page.getByRole('textbox', { name: 'Enter your password' }).fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: /Study Desk/i })).toBeVisible();
}

async function openTechnique(page: Page) {
  await page.goto(techniquePath);
  if (page.url().includes('/login')) {
    await login(page);
    await page.goto(techniquePath);
  }
  await expect(page.getByTestId('tm-page')).toBeVisible();

  const restart = page.getByRole('button', { name: /Restart Learning Path/i });
  if (await restart.isVisible()) {
    await restart.click();
  }
  await expect(page.getByTestId('tm-phase-recognize')).toBeVisible();
}

async function completeRecognizePhase(page: Page) {
  await page.getByTestId('tm-recognize-next-to-spotit').click();
  await page.getByTestId('tm-spot-card-0').click();
  await page.getByTestId('tm-spot-card-1').click();
  await page.getByTestId('tm-spot-check').click();
  await page.getByTestId('tm-recognize-next-to-quiz').click();

  await page.getByTestId('tm-recognition-option-0').click();
  await page.getByTestId('tm-recognition-submit').click();
  await expect(page.getByTestId('tm-phase-understand')).toBeVisible();
}

async function completeUnderstandPhase(page: Page) {
  await page.getByTestId('tm-understand-next-step').click();
  await page.getByTestId('tm-understand-next-step').click();
  await page.getByTestId('tm-understand-next-step').click();

  for (let i = 0; i < 3; i += 1) {
    const option = page.getByTestId('tm-understand-option-0');
    if (!(await option.isVisible())) break;
    await option.click();
    await page.getByTestId('tm-understand-submit').click();
    const next = page.getByTestId('tm-understand-next-question');
    if (await next.isVisible()) {
      await next.click();
    }
  }

  await expect(page.getByTestId('tm-phase-master')).toBeVisible();
}

async function completeMasterPhase(page: Page) {
  for (let problem = 0; problem < 2; problem += 1) {
    await page.getByTestId('tm-master-show-solution').click();

    while (await page.getByTestId('tm-master-next-step').isVisible()) {
      await page.getByTestId('tm-master-next-step').click();
    }

    await page.getByTestId('tm-master-self-right').click();
  }
}

test.describe('Technique Mastery flow', () => {
  test('completes 4-step flow and persists progress across reload', async ({ page }) => {
    await mockApi(page);
    await login(page);
    await openTechnique(page);

    await completeRecognizePhase(page);
    await completeUnderstandPhase(page);
    await completeMasterPhase(page);
    await expect(page.getByTestId('tm-phase-certified')).toBeVisible();

    await page.reload();
    await expect(page.getByTestId('tm-phase-certified')).toBeVisible();
    await expect(page.getByText(/Technique Certification Earned/i)).toBeVisible();
  });

  test('captures visual snapshots for key states', async ({ page }, testInfo) => {
    await mockApi(page);
    await login(page);
    await openTechnique(page);

    await page.screenshot({
      path: testInfo.outputPath('recognize-default.png'),
      fullPage: true,
    });

    await page.getByTestId('tm-flashcard').click();
    await page.screenshot({
      path: testInfo.outputPath('recognize-deep-explanation.png'),
      fullPage: true,
    });

    await page.getByTestId('tm-recognize-next-to-spotit').click();
    await page.getByTestId('tm-spot-card-0').click();
    await page.screenshot({
      path: testInfo.outputPath('spotit-pre-submit.png'),
      fullPage: true,
    });

    await page.getByTestId('tm-spot-card-1').click();
    await page.getByTestId('tm-spot-check').click();
    await page.screenshot({
      path: testInfo.outputPath('spotit-post-submit.png'),
      fullPage: true,
    });
  });
});
