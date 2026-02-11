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
});
