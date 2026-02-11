import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExamStyleDrillSession from '../components/technique/ExamStyleDrillSession';
import type { ExamStyleProblem } from '../types/technique';

const problems: ExamStyleProblem[] = [
  {
    problem: '$\\int_1^\\infty \\frac{1}{x^2} \\, dx$',
    context: 'Improper integral warmup',
    primaryTechnique: 'Improper Integrals',
    secondaryTechniques: ['P-Test'],
  },
];

describe('ExamStyleDrillSession', () => {
  it('completes with accurate score after one correct self-assessment', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(
      <ExamStyleDrillSession
        problems={problems}
        onComplete={onComplete}
        onExit={() => {}}
      />
    );

    await user.click(screen.getByRole('button', { name: /show strategy/i }));
    await user.click(screen.getByRole('button', { name: /got it right/i }));
    await user.click(screen.getByRole('button', { name: /finish/i }));

    expect(onComplete).toHaveBeenCalledWith(1);
  });

  it('supports guided coach MCQ flow before self-assessment', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();
    const guidedProblems: ExamStyleProblem[] = [
      {
        ...problems[0],
        coachSteps: [
          {
            prompt: 'Which first move is best?',
            options: [
              { text: 'Classify form and endpoint behavior', isCorrect: true, feedback: 'Correct first move.' },
              { text: 'Apply random substitution immediately', isCorrect: false, feedback: 'Too early.' },
            ],
          },
        ],
      },
    ];

    render(
      <ExamStyleDrillSession
        problems={guidedProblems}
        onComplete={onComplete}
        onExit={() => {}}
      />
    );

    await user.click(screen.getByRole('button', { name: /show strategy/i }));
    await user.click(screen.getByRole('button', { name: /classify form and endpoint behavior/i }));
    await user.click(screen.getByRole('button', { name: /continue to self-assessment/i }));
    await user.click(screen.getByRole('button', { name: /got it right/i }));
    await user.click(screen.getByRole('button', { name: /finish/i }));

    expect(onComplete).toHaveBeenCalledWith(1);
  });
});
