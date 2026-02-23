import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import RecognitionPhase from '../components/pattern-workbench/RecognitionPhase';
import type { Pattern } from '../types/pattern';

describe('pattern workbench missing fields', () => {
  it('shows Not available for missing JSON fields instead of blank content', () => {
    const pattern: Pattern = {
      id: 'p1',
      name: 'Pattern',
      description: 'desc',
      canonical_form_latex: '\\int x dx',
      identification_signal: 'signal',
      frequency: 'High',
      strategy: { step_1: 'a', step_2: 'b' },
      exam_references: [],
      workbench: {
        phase_1_recognition: {
          purpose: undefined,
          flashcards: [],
          spot_it: { items: [] },
          recognition_quiz: { items: [] },
        },
      },
    };

    const { getAllByText } = render(
      <RecognitionPhase
        pattern={pattern}
        currentProgress={{
          spotItPercent: 0,
          quizPercent: 0,
          weightedPercent: 0,
          quizUnlocked: false,
          passed: false,
        }}
        onProgressChange={vi.fn()}
        onComplete={vi.fn()}
      />
    );

    expect(getAllByText('Not available').length).toBeGreaterThan(0);
  });
});
