import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MasteryPhase from '../components/pattern-workbench/MasteryPhase';

describe('MasteryPhase', () => {
  it('renders mastery heading', () => {
    render(
      <MasteryPhase
        pattern={{
          id: 'p',
          name: 'Pattern',
          description: 'd',
          canonical_form_latex: '$x$',
          identification_signal: 'sig',
          frequency: 'High',
          strategy: { step_1: 'a', step_2: 'b' },
          exam_references: [],
        }}
        timeSpentSeconds={10}
        practiceScore={1}
        questionsAnswered={1}
        onPracticeAgain={() => {}}
        onNextPattern={() => {}}
      />
    );

    expect(screen.getByText(/Pattern Mastered!/i)).toBeInTheDocument();
  });
});
