import { describe, expect, it } from 'vitest';
import {
  computeRecognitionWeightedPercent,
  getPracticeCorrectRequired,
  isPracticePassed,
  isRecognitionPassed,
  isRecognitionQuizUnlocked,
} from '../components/pattern-workbench/workbenchGating';

describe('pattern workbench gating logic', () => {
  const recognition = {
    gating: {
      spot_it_min_percent_to_unlock_quiz: 50,
      spot_it_weight_percent: 40,
      quiz_weight_percent: 60,
      pass_min_percent: 60,
    },
  };

  it('keeps recognition quiz locked until spot-it threshold is reached', () => {
    expect(isRecognitionQuizUnlocked(49, recognition)).toBe(false);
    expect(isRecognitionQuizUnlocked(50, recognition)).toBe(true);
  });

  it('requires weighted recognition threshold to pass', () => {
    const weightedFail = computeRecognitionWeightedPercent(50, 60, recognition);
    const weightedPass = computeRecognitionWeightedPercent(80, 80, recognition);

    expect(weightedFail).toBe(56);
    expect(isRecognitionPassed(50, 60, recognition)).toBe(false);
    expect(weightedPass).toBe(80);
    expect(isRecognitionPassed(80, 80, recognition)).toBe(true);
  });

  it('enforces practice correct_required pass rule for mastery unlock', () => {
    const practice = { pass_rule: { correct_required: 6 } };
    expect(getPracticeCorrectRequired(practice)).toBe(6);
    expect(isPracticePassed(5, practice)).toBe(false);
    expect(isPracticePassed(6, practice)).toBe(true);
  });
});
