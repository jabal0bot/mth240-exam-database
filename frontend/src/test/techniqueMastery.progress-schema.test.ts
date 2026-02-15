import { describe, expect, it } from 'vitest';
import {
  createDefaultMasterySnapshot,
  hydrateMasterySnapshot,
  recordPhaseAttempt,
} from '../features/technique-mastery/progress';

describe('technique mastery progress schema', () => {
  it('hydrates legacy/incomplete payloads into versioned schema', () => {
    const hydrated = hydrateMasterySnapshot({
      currentPhase: 'master',
      completedPhases: ['recognize', 'understand'],
      phaseScores: { recognition: 80, understanding: 75, mastery: 0 },
    });

    expect(hydrated.version).toBe(2);
    expect(hydrated.currentPhase).toBe('master');
    expect(hydrated.phaseProgress.recognize).toBeDefined();
    expect(hydrated.phaseProgress.master.attempts).toBe(0);
  });

  it('tracks attempts, accuracy, and struggle tags per phase', () => {
    const defaults = createDefaultMasterySnapshot();
    const withFail = recordPhaseAttempt(defaults.phaseProgress, 'recognize', {
      passed: false,
      attemptedAt: '2026-02-14T00:00:00.000Z',
      struggleTags: ['recognition-quiz'],
    });
    const withPass = recordPhaseAttempt(withFail, 'recognize', {
      passed: true,
      attemptedAt: '2026-02-14T00:10:00.000Z',
      struggleTags: [],
    });

    expect(withPass.recognize.attempts).toBe(2);
    expect(withPass.recognize.correctAttempts).toBe(1);
    expect(withPass.recognize.accuracy).toBe(50);
    expect(withPass.recognize.struggleTags).toContain('recognition-quiz');
  });
});
