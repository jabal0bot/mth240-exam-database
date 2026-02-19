import { expect, test, type Page } from '@playwright/test';

const techniquePath = '/course/mth240/technique/cyclic_integration';
const E2E_SESSION_TOKEN = 'e2e-session-token';
const E2E_EMAIL = 'unlimited@example.com';
const PRACTICE_QUESTIONS = [
  {
    id: 'practice-a',
    question_text: '\\int x\\sin(x)dx',
    solution_steps: 'Step 1: Set u=x and dv=sin(x)dx\\nStep 2: du=dx and v=-cos(x)',
    answer: '-x\\cos(x)+\\sin(x)+C',
  },
  {
    id: 'practice-b',
    question_text: '\\int \\ln(x)dx',
    solution_steps: 'Step 1: Rewrite as \\ln(x)\\cdot 1\\nStep 2: Use integration by parts',
    answer: 'x\\ln(x)-x+C',
  },
  {
    id: 'practice-c',
    question_text: '\\int x e^x dx',
    solution_steps: 'Step 1: Set u=x and dv=e^x dx\\nStep 2: du=dx and v=e^x',
    answer: '(x-1)e^x+C',
  },
];

async function mockApi(page: Page) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;

    if (path === '/api/auth/login') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ token: E2E_SESSION_TOKEN }),
      });
      return;
    }

    if (path === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ user: { id: 'e2e', email: E2E_EMAIL, plan: 'unlimited' } }),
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

    if (path === '/api/courses/mth240/techniques/cyclic_integration/practice') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ questions: PRACTICE_QUESTIONS }),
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

async function primeAuth(page: Page) {
  await page.addInitScript(([token]) => {
    window.localStorage.setItem('session', token);
  }, [E2E_SESSION_TOKEN]);
}

async function openTechnique(page: Page) {
  await page.goto(techniquePath);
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
    await primeAuth(page);
    await mockApi(page);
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
    await primeAuth(page);
    await mockApi(page);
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

  test('renders distinct final answers for distinct practice question instances', async ({ page }) => {
    await primeAuth(page);
    await mockApi(page);
    await openTechnique(page);

    await completeRecognizePhase(page);
    await completeUnderstandPhase(page);

    const finalAnswers: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      await page.getByTestId('tm-master-show-solution').click();

      while (await page.getByTestId('tm-master-next-step').isVisible()) {
        await page.getByTestId('tm-master-next-step').click();
      }

      const finalAnswerText = await page
        .getByRole('heading', { name: /Final Answer/i })
        .locator('..')
        .innerText();
      finalAnswers.push(finalAnswerText.replace(/\s+/g, ' ').trim());

      await page.getByTestId('tm-master-self-right').click();
    }

    expect(new Set(finalAnswers).size).toBe(3);
  });
});
