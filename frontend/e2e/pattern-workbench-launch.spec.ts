import { test, expect, type Page } from '@playwright/test';

const demoPattern = {
  id: 'pattern_demo',
  name: 'Demo Pattern',
  description: 'Pattern workbench demo',
  canonical_form_latex: '\\int x^2 \\, dx',
  identification_signal: 'demo signal',
  frequency: 'High',
  strategy: { step_1: 'step 1', step_2: 'step 2' },
  exam_references: [],
  workbench: {
    generated_content_notice: 'Generated content notice.',
    phase_1_recognition: {
      purpose: 'Recognize this pattern quickly.',
      gating: {
        spot_it_min_percent_to_unlock_quiz: 50,
        spot_it_weight_percent: 40,
        quiz_weight_percent: 60,
        pass_min_percent: 60,
      },
      flashcards: [
        {
          front: { text: 'Cue with inline \\sqrt{x}' },
          back: { title: 'Back', explanation: 'Use the pattern.' },
        },
      ],
      spot_it: {
        instructions: 'Spot the match.',
        items: [
          {
            prompt_latex: '\\int \\frac{e^{\\sqrt{x}}}{\\sqrt{x}} dx',
            is_match: true,
            key_cue: 'Has sqrt and 1/sqrt.',
            explanation: 'This is a match.',
          },
          {
            prompt_latex: '\\int e^x dx',
            is_match: false,
            key_cue: 'No sqrt.',
            explanation: 'This is not a match.',
          },
        ],
      },
      recognition_quiz: {
        instructions: 'Choose best answer.',
        items: [
          {
            question: 'Best first move?',
            choices: ['substitute', 'differentiate'],
            answer_index: 0,
            explanation: 'Substitute first.',
          },
        ],
      },
    },
    phase_2_strategy: {
      purpose: 'Follow strategy steps.',
      steps: [
        {
          title: 'Step One',
          instruction: 'Rearrange.',
          why: 'It simplifies.',
          how_to: ['Do A', 'Do B'],
          common_errors: ['Skipping setup'],
          checkpoint: {
            question: 'What is the checkpoint answer?',
            answer: 'rearrange first',
            explanation: 'Always rearrange first.',
          },
        },
      ],
    },
    phase_3_practice: {
      purpose: 'Practice confidently.',
      pass_rule: { correct_required: 1, unlock_progressive: true },
      difficulty_order: ['Easy'],
      problem_cards: [
        {
          id: 'demo-1',
          difficulty: 'Easy',
          source: 'generated_study_material',
          task: 'Compute',
          prompt_latex: '\\int x^2 \\, dx',
          solution: {
            steps: ['Use power rule.'],
            final_answer_latex: '\\frac{x^3}{3}+C',
            verification: 'Differentiate result.',
          },
        },
      ],
    },
    phase_4_mastery: {
      unlock: 'Awarded after practice pass.',
      mastery_stamp: { title: 'Demo Mastery', pattern_id: 'pattern_demo' },
      what_mastery_means: ['You can recognize and solve this pattern.'],
      stats_shown_to_student: ['recognition_score_percent', 'practice_correct_count'],
    },
  },
  variant_drills: [
    {
      id: 'variant-demo',
      type: 'structural_twin',
      question_variant_1: 'xy\' = y + x^2 \\sin x',
      question_variant_2: 'xy\' = y + x^2 \\cos x',
      significance: 'Method is identical.',
      action_item: 'Practice both.',
      workbench_drill_plan: {
        use_in_phase_3_practice: 'Include both twin forms.',
        student_check: 'Substitute answer back into DE.',
      },
    },
  ],
};

async function primeAuth(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('session', 'e2e-session-token');
  });
}

async function mockApi(page: Page, isAdmin: boolean) {
  await page.route('**/api/**', async (route) => {
    const url = new URL(route.request().url());

    if (url.pathname === '/api/usage/track') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
      return;
    }

    if (url.pathname === '/api/pattern-workbench/patterns/pattern_demo') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ pattern: demoPattern }) });
      return;
    }

    if (url.pathname === '/api/pattern-workbench/patterns') {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ patterns: [demoPattern] }) });
      return;
    }

    if (url.pathname === '/api/auth/me') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: isAdmin ? 'admin-id' : 'user-id',
            email: isAdmin ? 'admin@arkived.org' : 'student@arkived.org',
            name: isAdmin ? 'Admin User' : 'Student User',
            credits: 5,
            plan: 'free',
            created_at: new Date().toISOString(),
            is_admin: isAdmin,
          },
        }),
      });
      return;
    }

    if (url.pathname === '/api/courses') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ courses: [{ id: 'calc2', slug: 'calc2', name: 'MTH240', description: 'Calc II' }] }),
      });
      return;
    }

    if (url.pathname === '/api/user/stats') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ midterms_generated: 0, questions_viewed: 0 }),
      });
      return;
    }

    if (url.pathname === '/api/user/technique-mastery') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ techniques: [] }),
      });
      return;
    }

    if (url.pathname === '/api/user/referral-code') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ referral_code: 'DEMOREF', referrals_count: 0, total_credits_earned: 0 }),
      });
      return;
    }

    if (url.pathname.endsWith('/topics')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ topics: [] }) });
      return;
    }

    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) });
  });
}

test.describe('Pattern Workbench launch flow', () => {
  test('full phase flow enforces gating and renders latex', async ({ page }) => {
    await primeAuth(page);
    await mockApi(page, false);

    await page.goto('/course/calc2/pattern/pattern_demo');

    await expect(page.getByText('Demo Pattern')).toBeVisible();
    await expect(page.locator('.katex').first()).toBeVisible();
    await expect(page.getByText(/Quiz unlocks at 50% Spot-It/)).toBeVisible();

    const firstSpotCard = page.getByText('Spot-It 1').locator('..');
    await firstSpotCard.getByRole('button', { name: 'Match', exact: true }).click();
    await expect(page.getByText('Recognition Quiz')).toBeVisible();

    const firstQuizCard = page.getByText('Quiz 1').locator('..');
    await firstQuizCard.getByRole('button', { name: /substitute/i }).click();

    await page.getByRole('button', { name: 'Continue to Strategy' }).click();
    await expect(page.getByText('Step One')).toBeVisible();

    await page.getByPlaceholder('Type your answer').fill('rearrange first');
    await page.getByRole('button', { name: 'Checkpoint Check' }).click();
    await page.getByRole('button', { name: 'Continue to Practice' }).click();

    await expect(page.getByText('Practice confidently.')).toBeVisible();
    await page.getByRole('button', { name: 'Solved Correctly' }).first().click();
    await page.getByRole('button', { name: 'Continue to Mastery' }).click();

    await expect(page.getByText('Demo Mastery')).toBeVisible();
  });

  test('admin tab visible only for admin users', async ({ page }) => {
    await primeAuth(page);
    await mockApi(page, true);
    await page.goto('/dashboard');
    await expect(page.getByRole('link', { name: 'Admin', exact: true })).toBeVisible();

    const page2 = await page.context().newPage();
    await primeAuth(page2);
    await mockApi(page2, false);
    await page2.goto('/dashboard');
    await expect(page2.getByRole('link', { name: 'Admin', exact: true })).toHaveCount(0);
  });

  test('mobile layout remains readable on key study flow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await primeAuth(page);
    await mockApi(page, false);

    await page.goto('/course/calc2/pattern/pattern_demo');
    await expect(page.getByText('Demo Pattern')).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });

    expect(hasHorizontalOverflow).toBe(false);
  });
});
