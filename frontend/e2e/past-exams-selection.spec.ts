import { expect, test, type Page } from '@playwright/test';

const E2E_SESSION_TOKEN = 'e2e-session-token';

type ExamRecord = {
  id: string;
  year: number;
  semester: string;
  exam_type: string;
  total_points: number;
  question_count: number;
  is_mock?: number;
};

const EXAMS: ExamRecord[] = [
  {
    id: 'exam-2026-real',
    year: 2026,
    semester: 'Winter',
    exam_type: 'Midterm 1',
    total_points: 50,
    question_count: 5,
  },
  {
    id: 'exam-2026-mock',
    year: 2026,
    semester: 'Winter',
    exam_type: 'Mock Midterm',
    total_points: 100,
    question_count: 10,
    is_mock: 1,
  },
  {
    id: 'exam-2025-real',
    year: 2025,
    semester: 'Fall',
    exam_type: 'Midterm 2',
    total_points: 45,
    question_count: 4,
  },
];

async function primeAuth(page: Page) {
  await page.addInitScript(([token]) => {
    window.localStorage.setItem('session', token);
  }, [E2E_SESSION_TOKEN]);
}

async function mockApi(page: Page, capture: { generateRequestBody: Record<string, unknown> | null }) {
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());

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

    if (url.pathname === '/api/midterm/saved') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ sessions: [] }),
      });
      return;
    }

    if (url.pathname === '/api/courses/calc2/exams') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ exams: EXAMS }),
      });
      return;
    }

    if (url.pathname === '/api/midterm/generate' && req.method() === 'POST') {
      capture.generateRequestBody = (await req.postDataJSON()) as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          midterm_id: 'midterm-2026-mock',
          credits_remaining: 999,
          questions: [
            {
              id: 'q1',
              question_number: '1',
              question_text: '$$\\int_0^1 x \\, dx$$',
              points: 5,
              difficulty: 2,
            },
          ],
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

async function openExamMode(page: Page) {
  await page.goto('/course/calc2/archive?mode=exam');
  await expect(page.getByText('Select an exam to practice with actual questions from that year')).toBeVisible();
}

test.describe('Past exams in archive exam mode', () => {
  test('renders archived and mock exams as separate cards', async ({ page }) => {
    const capture = { generateRequestBody: null as Record<string, unknown> | null };
    await primeAuth(page);
    await mockApi(page, capture);

    await openExamMode(page);

    await expect(page.getByText('2026 Winter').first()).toBeVisible();
    await expect(page.getByText('Mock Midterm')).toBeVisible();
    await expect(page.getByText('3 exams available')).toBeVisible();
  });

  test('starting a mock exam sends mock exam id to generator', async ({ page }) => {
    const capture = { generateRequestBody: null as Record<string, unknown> | null };
    await primeAuth(page);
    await mockApi(page, capture);

    await openExamMode(page);

    await page.locator('button:has-text("Mock Midterm")').first().click();
    await page.waitForURL(/\/course\/calc2\/archive\/midterm\/past_exam$/);

    expect(capture.generateRequestBody).not.toBeNull();
    const body = capture.generateRequestBody as {
      config?: { examId?: string; examIds?: string[]; id?: string };
      course_id?: string;
    };
    expect(body.course_id).toBe('calc2');
    expect(body.config?.id).toBe('past_exam');
    expect(body.config?.examId).toBe('exam-2026-mock');
    expect(body.config?.examIds).toContain('exam-2026-mock');
  });
});
