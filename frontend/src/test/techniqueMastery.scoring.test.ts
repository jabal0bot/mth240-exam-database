import { describe, expect, it } from 'vitest';
import {
  scoreRecognitionAnswer,
  scoreExecutionAssessment,
  finalizeDrillScore,
} from '../features/technique-mastery/scoring';

describe('technique mastery scoring', () => {
  it('increments recognition score only on correct answer', () => {
    expect(scoreRecognitionAnswer(0, 2, 2)).toBe(1);
    expect(scoreRecognitionAnswer(1, 0, 2)).toBe(1);
  });

  it('increments execution score only when self-assessed correct', () => {
    expect(scoreExecutionAssessment(0, true)).toBe(1);
    expect(scoreExecutionAssessment(1, false)).toBe(1);
  });

  it('does not mutate score at drill completion', () => {
    expect(finalizeDrillScore(3)).toBe(3);
  });
});
