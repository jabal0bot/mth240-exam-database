import { expect, test, type Page } from '@playwright/test';

const E2E_SESSION_TOKEN = 'e2e-session-token';
const SESSION_SCOPE = E2E_SESSION_TOKEN.slice(0, 12);
const getPastExamSessionKey = (courseSlug = 'calc2') =>
  `arkived:past-exam-session:${courseSlug}:${SESSION_SCOPE}`;

type ExamRecord = {
  id: string;
  year: number;
  semester: string;
  exam_type: string;
  total_points: number;
  question_count: number;
};

type QuestionRecord = {
  id: string;
  question_number: string;
  question_text: string;
  section: string;
  points: number;
  difficulty: number;
};

const EXAMS: ExamRecord[] = [
  {
    id: 'exam-a',
    year: 2025,
    semester: 'Winter',
    exam_type: 'Midterm',
    total_points: 50,
    question_count: 3,
  },
  {
    id: 'exam-b',
    year: 2024,
    semester: 'Spring',
    exam_type: 'Midterm',
    total_points: 40,
    question_count: 2,
  },
];

const EXAM_QUESTIONS: Record<string, QuestionRecord[]> = {
  'exam-a': [
    { id: 'q-a1', question_number: '1', question_text: '$$\\int x\\sin(x)dx$$', section: '3.1', points: 6, difficulty: 2 },
    { id: 'q-a2', question_number: '2', question_text: '$$\\int \\ln(x)dx$$', section: '3.2', points: 8, difficulty: 3 },
    { id: 'q-a3', question_number: '3', question_text: '$$\\int e^x\\cos(x)dx$$', section: '3.3', points: 10, difficulty: 3 },
  ],
  'exam-b': [
    { id: 'q-b1', question_number: '1', question_text: '$$\\int_1^\\infty \\frac{\\ln(x)}{x^3}dx$$', section: '3.7', points: 6, difficulty: 2 },
    { id: 'q-b2', question_number: '2', question_text: '$$\\int_0^{\\pi} \\sin(x)dx$$', section: '3.4', points: 5, difficulty: 1 },
  ],
};

async function primeAuth(page: Page) {
  await page.addInitScript(([token]) => {
    window.localStorage.setItem('session', token);
  }, [E2E_SESSION_TOKEN]);
}

async function mockApi(page: Page) {
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const { pathname } = url;

    if (pathname === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'e2e-user',
            email: 'e2e@arkived.org',
            plan: 'free',
            credits: 5,
            has_unlimited: 0,
          },
        }),
      });
      return;
    }

    if (pathname === '/api/courses/calc2/exams') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ exams: EXAMS }),
      });
      return;
    }

    if (pathname.startsWith('/api/exams/') && pathname.endsWith('/questions')) {
      const examId = pathname.split('/')[3];
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ questions: EXAM_QUESTIONS[examId] || [] }),
      });
      return;
    }

    if (pathname === '/api/midterm/generate' && req.method() === 'POST') {
      const body = await req.postDataJSON();
      const examId = body?.config?.examId;
      const selectedIds = Array.isArray(body?.selected_question_ids)
        ? body.selected_question_ids
        : (Array.isArray(body?.config?.selected_question_ids) ? body.config.selected_question_ids : []);
      const source = EXAM_QUESTIONS[examId] || [];
      const selected = selectedIds.length > 0
        ? source.filter((question) => selectedIds.includes(question.id))
        : source;

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midterm_id: `midterm-${examId}`,
          questions: selected,
          credits_remaining: 5,
        }),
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

async function openPastExams(page: Page) {
  await page.goto('/course/calc2/past-exams');
  await expect(page.getByRole('heading', { name: /Past Exams/i })).toBeVisible();
}

test.describe('Past exams question selection', () => {
  test.beforeEach(async ({ page }) => {
    await primeAuth(page);
    await mockApi(page);
  });

  test('shows guidance when no questions are selected', async ({ page }) => {
    await openPastExams(page);
    await page.getByRole('button', { name: 'Select questions' }).first().click();
    await page.getByRole('button', { name: /Start selected \(0\)/i }).click();
    await expect(page.getByText(/Select at least one question before starting this custom exam/i)).toBeVisible();
  });

  test('starts with one selected question and persists on reload', async ({ page }) => {
    await openPastExams(page);
    await page.getByRole('button', { name: 'Select questions' }).first().click();
    await page.getByRole('button', { name: /Question 1/i }).first().click();
    await page.getByRole('button', { name: /Start selected \(1\)/i }).click();

    await expect(page.getByText(/Question 1 of 1/i)).toBeVisible();

    const sessionKey = getPastExamSessionKey();
    const before = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), sessionKey);
    expect(before?.examId).toBe('exam-a');
    expect(before?.selectedQuestionIds).toEqual(['q-a1']);
    expect(before?.questions?.map((q: { id: string }) => q.id)).toEqual(['q-a1']);

    await page.reload();
    await expect(page.getByText(/Question 1 of 1/i)).toBeVisible();
  });

  test('starts with many selected questions', async ({ page }) => {
    await openPastExams(page);
    await page.getByRole('button', { name: 'Select questions' }).first().click();
    await page.getByRole('button', { name: /Question 1/i }).first().click();
    await page.getByRole('button', { name: /Question 2/i }).first().click();
    await page.getByRole('button', { name: /Start selected \(2\)/i }).click();

    await expect(page.getByText(/Question 1 of 2/i)).toBeVisible();

    const sessionKey = getPastExamSessionKey();
    const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), sessionKey);
    expect(state?.selectedQuestionIds).toEqual(['q-a1', 'q-a2']);
    expect(state?.questions?.map((q: { id: string }) => q.id)).toEqual(['q-a1', 'q-a2']);
  });

  test('switching exam resets selection scope to the active exam', async ({ page }) => {
    await openPastExams(page);

    await page.getByRole('button', { name: 'Select questions' }).first().click();
    await page.getByRole('button', { name: /Question 1/i }).first().click();
    await page.getByRole('button', { name: /Start selected \(1\)/i }).click();
    await expect(page.getByText(/Question 1 of 1/i)).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: /Exit Exam/i }).click();

    await page.getByRole('button', { name: 'Select questions' }).nth(1).click();
    await expect(page.getByRole('button', { name: /Start selected \(0\)/i })).toBeVisible({ timeout: 5000 });
    await page.getByRole('button', { name: /Question 1/i }).first().click();
    await page.getByRole('button', { name: /Start selected \(1\)/i }).click();

    const sessionKey = getPastExamSessionKey();
    const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), sessionKey);
    expect(state?.examId).toBe('exam-b');
    expect(state?.selectedQuestionIds).toEqual(['q-b1']);
    expect(state?.questions?.map((q: { id: string }) => q.id)).toEqual(['q-b1']);
  });
});
