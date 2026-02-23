import { useCallback, useEffect, useMemo, useState } from 'react';

export type PatternPhase = 'recognition' | 'strategy' | 'practice' | 'mastery';

const STORAGE_VERSION = 2;
const STORAGE_KEY = 'arkived_pattern_progress_v2';
const LEGACY_STORAGE_KEY = 'arkived_pattern_progress';

export interface RecognitionProgress {
  spotItPercent: number;
  quizPercent: number;
  weightedPercent: number;
  quizUnlocked: boolean;
  passed: boolean;
}

export interface StrategyProgress {
  completedStepIds: string[];
  passed: boolean;
}

export interface PracticeProgress {
  answersByCard: Record<string, boolean>;
  answered: number;
  correct: number;
  correctRequired: number;
  unlockedDifficultyIndex: number;
  passed: boolean;
}

export interface PatternProgress {
  version: number;
  patternId: string;
  currentPhase: PatternPhase;
  recognition: RecognitionProgress;
  strategy: StrategyProgress;
  practice: PracticeProgress;
  masteryAchieved: boolean;
  startedAt: string;
  completedAt?: string;
  timeSpentSeconds: number;
}

type LegacyProgress = {
  patternId?: string;
  currentPhase?: PatternPhase;
  recognitionComplete?: boolean;
  strategyStepsCompleted?: number[];
  practiceScore?: number;
  practiceQuestionsAnswered?: number;
  masteryAchieved?: boolean;
  startedAt?: string;
  completedAt?: string;
  timeSpentSeconds?: number;
};

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return Math.round(value);
}

function createDefaultProgress(patternId: string): PatternProgress {
  return {
    version: STORAGE_VERSION,
    patternId,
    currentPhase: 'recognition',
    recognition: {
      spotItPercent: 0,
      quizPercent: 0,
      weightedPercent: 0,
      quizUnlocked: false,
      passed: false,
    },
    strategy: {
      completedStepIds: [],
      passed: false,
    },
    practice: {
      answersByCard: {},
      answered: 0,
      correct: 0,
      correctRequired: 6,
      unlockedDifficultyIndex: 0,
      passed: false,
    },
    masteryAchieved: false,
    startedAt: new Date().toISOString(),
    timeSpentSeconds: 0,
  };
}

function migrateLegacyProgress(patternId: string, legacy: LegacyProgress): PatternProgress {
  const base = createDefaultProgress(patternId);
  const practiceCorrect = Math.max(0, legacy.practiceScore ?? 0);
  const practiceAnswered = Math.max(0, legacy.practiceQuestionsAnswered ?? 0);
  const recognitionPassed = Boolean(legacy.recognitionComplete);
  const strategyPassed = (legacy.strategyStepsCompleted?.length ?? 0) > 0;

  return {
    ...base,
    currentPhase: legacy.currentPhase ?? base.currentPhase,
    recognition: {
      ...base.recognition,
      passed: recognitionPassed,
      quizUnlocked: recognitionPassed,
      spotItPercent: recognitionPassed ? 100 : 0,
      quizPercent: recognitionPassed ? 100 : 0,
      weightedPercent: recognitionPassed ? 100 : 0,
    },
    strategy: {
      completedStepIds: (legacy.strategyStepsCompleted ?? []).map((value) => String(value)),
      passed: strategyPassed,
    },
    practice: {
      ...base.practice,
      answered: practiceAnswered,
      correct: practiceCorrect,
      passed: practiceCorrect >= base.practice.correctRequired,
      unlockedDifficultyIndex: practiceAnswered > 0 ? 1 : 0,
    },
    masteryAchieved: Boolean(legacy.masteryAchieved),
    startedAt: legacy.startedAt ?? base.startedAt,
    completedAt: legacy.completedAt,
    timeSpentSeconds: legacy.timeSpentSeconds ?? 0,
  };
}

function sanitizeProgress(patternId: string, raw: unknown): PatternProgress {
  if (!raw || typeof raw !== 'object') {
    return createDefaultProgress(patternId);
  }

  const source = raw as Partial<PatternProgress> & LegacyProgress;

  if ((source.version ?? 0) < STORAGE_VERSION) {
    return migrateLegacyProgress(patternId, source);
  }

  const base = createDefaultProgress(patternId);

  return {
    version: STORAGE_VERSION,
    patternId,
    currentPhase: source.currentPhase ?? base.currentPhase,
    recognition: {
      spotItPercent: clampPercent(source.recognition?.spotItPercent ?? base.recognition.spotItPercent),
      quizPercent: clampPercent(source.recognition?.quizPercent ?? base.recognition.quizPercent),
      weightedPercent: clampPercent(source.recognition?.weightedPercent ?? base.recognition.weightedPercent),
      quizUnlocked: Boolean(source.recognition?.quizUnlocked),
      passed: Boolean(source.recognition?.passed),
    },
    strategy: {
      completedStepIds: Array.isArray(source.strategy?.completedStepIds)
        ? source.strategy.completedStepIds.filter((stepId): stepId is string => typeof stepId === 'string')
        : [],
      passed: Boolean(source.strategy?.passed),
    },
    practice: {
      answersByCard: typeof source.practice?.answersByCard === 'object' && source.practice?.answersByCard
        ? source.practice.answersByCard
        : {},
      answered: Math.max(0, source.practice?.answered ?? 0),
      correct: Math.max(0, source.practice?.correct ?? 0),
      correctRequired: Math.max(1, source.practice?.correctRequired ?? base.practice.correctRequired),
      unlockedDifficultyIndex: Math.max(0, source.practice?.unlockedDifficultyIndex ?? 0),
      passed: Boolean(source.practice?.passed),
    },
    masteryAchieved: Boolean(source.masteryAchieved),
    startedAt: source.startedAt ?? base.startedAt,
    completedAt: source.completedAt,
    timeSpentSeconds: Math.max(0, source.timeSpentSeconds ?? 0),
  };
}

function getStoredProgress(): Record<string, PatternProgress> {
  if (typeof window === 'undefined') return {};
  const stored = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!stored) return {};

  try {
    const parsed = JSON.parse(stored) as Record<string, unknown>;
    const normalized: Record<string, PatternProgress> = {};
    for (const [patternId, value] of Object.entries(parsed)) {
      normalized[patternId] = sanitizeProgress(patternId, value);
    }
    return normalized;
  } catch {
    return {};
  }
}

function setStoredProgress(progress: Record<string, PatternProgress>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}

function getPhaseLockReason(progress: PatternProgress, phase: PatternPhase): string | null {
  if (phase === 'recognition') return null;
  if (phase === 'strategy') {
    if (!progress.recognition.passed) {
      return 'Complete Recognition with a passing weighted score to unlock Strategy.';
    }
    return null;
  }
  if (phase === 'practice') {
    if (!progress.strategy.passed) {
      return 'Pass all Strategy checkpoints to unlock Practice.';
    }
    return null;
  }
  if (!progress.practice.passed) {
    return 'Meet the Practice pass rule to unlock Mastery.';
  }
  return null;
}

export function usePatternProgress(patternId: string) {
  const [progress, setProgress] = useState<PatternProgress>(() => {
    const stored = getStoredProgress();
    return sanitizeProgress(patternId, stored[patternId] ?? createDefaultProgress(patternId));
  });

  useEffect(() => {
    const stored = getStoredProgress();
    stored[patternId] = progress;
    setStoredProgress(stored);
  }, [progress, patternId]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((previous) => ({
        ...previous,
        timeSpentSeconds: previous.timeSpentSeconds + 1,
      }));
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const lockReasons = useMemo(
    () => ({
      recognition: getPhaseLockReason(progress, 'recognition'),
      strategy: getPhaseLockReason(progress, 'strategy'),
      practice: getPhaseLockReason(progress, 'practice'),
      mastery: getPhaseLockReason(progress, 'mastery'),
    }),
    [progress]
  );

  const setPhase = useCallback((phase: PatternPhase) => {
    setProgress((previous) => {
      const reason = getPhaseLockReason(previous, phase);
      if (reason) return previous;
      return {
        ...previous,
        currentPhase: phase,
      };
    });
  }, []);

  const updateRecognition = useCallback((next: RecognitionProgress) => {
    setProgress((previous) => {
      const passed = Boolean(next.passed);
      return {
        ...previous,
        recognition: {
          spotItPercent: clampPercent(next.spotItPercent),
          quizPercent: clampPercent(next.quizPercent),
          weightedPercent: clampPercent(next.weightedPercent),
          quizUnlocked: Boolean(next.quizUnlocked),
          passed,
        },
      };
    });
  }, []);

  const completeStrategyStep = useCallback((stepId: string) => {
    setProgress((previous) => {
      if (previous.strategy.completedStepIds.includes(stepId)) {
        return previous;
      }
      return {
        ...previous,
        strategy: {
          ...previous.strategy,
          completedStepIds: [...previous.strategy.completedStepIds, stepId],
        },
      };
    });
  }, []);

  const completeStrategy = useCallback(() => {
    setProgress((previous) => ({
      ...previous,
      strategy: {
        ...previous.strategy,
        passed: true,
      },
      currentPhase: 'practice',
    }));
  }, []);

  const setPracticeProgress = useCallback((next: PracticeProgress) => {
    setProgress((previous) => {
      const passed = Boolean(next.passed);
      return {
        ...previous,
        practice: {
          answersByCard: next.answersByCard,
          answered: Math.max(0, next.answered),
          correct: Math.max(0, next.correct),
          correctRequired: Math.max(1, next.correctRequired),
          unlockedDifficultyIndex: Math.max(0, next.unlockedDifficultyIndex),
          passed,
        },
      };
    });
  }, []);

  const completeMastery = useCallback(() => {
    setProgress((previous) => ({
      ...previous,
      masteryAchieved: true,
      completedAt: new Date().toISOString(),
      currentPhase: 'mastery',
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createDefaultProgress(patternId));
  }, [patternId]);

  return {
    progress,
    lockReasons,
    setPhase,
    updateRecognition,
    completeStrategyStep,
    completeStrategy,
    setPracticeProgress,
    completeMastery,
    resetProgress,
  };
}

export function getAllPatternProgress(): Record<string, PatternProgress> {
  return getStoredProgress();
}

export function clearAllPatternProgress(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}
