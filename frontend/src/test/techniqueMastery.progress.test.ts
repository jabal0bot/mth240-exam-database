import { describe, expect, it } from 'vitest';
import { calculateMasteryLevel } from '../data/techniques';
import type { TechniqueProgress } from '../types/technique';

const baseProgress: TechniqueProgress = {
  techniqueId: 'integration_by_parts',
  recognitionDrillCompleted: false,
  recognitionDrillScore: 0,
  executionDrillCompleted: false,
  executionDrillScore: 0,
  examStyleDrillCompleted: false,
  examStyleDrillScore: 0,
  workedExamplesViewed: [],
  cheatSheetViewed: false,
  lastPracticedAt: null,
  masteryLevel: 'not-started',
};

describe('calculateMasteryLevel', () => {
  it('returns learning when only examples are viewed', () => {
    const level = calculateMasteryLevel({
      ...baseProgress,
      workedExamplesViewed: ['Easy'],
    });

    expect(level).toBe('learning');
  });

  it('returns practicing when any drill is completed', () => {
    const level = calculateMasteryLevel({
      ...baseProgress,
      recognitionDrillCompleted: true,
    });

    expect(level).toBe('practicing');
  });

  it('returns mastered only after all drill modes and enough examples', () => {
    const level = calculateMasteryLevel({
      ...baseProgress,
      recognitionDrillCompleted: true,
      executionDrillCompleted: true,
      examStyleDrillCompleted: true,
      workedExamplesViewed: ['Easy', 'Medium'],
    });

    expect(level).toBe('mastered');
  });
});
