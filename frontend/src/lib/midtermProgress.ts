import { useCallback, useEffect, useState } from 'react';

export const MIDTERM_PROGRESS_VERSION = 1;

export type ActivityCompletionStatus = 'NEW' | 'IN_PROGRESS' | 'MASTERED';
export type QuizCompletionStatus = 'NEW' | 'IN_PROGRESS' | 'COMPLETED';

export interface ActivityProgress {
  viewed: boolean;
  viewCount: number;
  markedMastered: boolean;
  lastViewedAt: string | null;
  completionStatus: ActivityCompletionStatus;
}

export interface QuizQuestionProgress {
  attempted: boolean;
  attemptCount: number;
  correctCount: number;
  incorrectCount: number;
  lastAnswer: string | null;
  lastAttemptAt: string | null;
  completionStatus: QuizCompletionStatus;
}

export interface MidtermProgressTotals {
  viewedActivities: number;
  masteredActivities: number;
  attemptedQuestions: number;
  totalAttempts: number;
  correctAttempts: number;
  accuracyPercent: number;
}

export interface MidtermProgressState {
  version: number;
  courseSlug: string;
  updatedAt: string;
  activities: Record<string, ActivityProgress>;
  quizQuestions: Record<string, QuizQuestionProgress>;
  totals: MidtermProgressTotals;
}

interface MidtermProgressActions {
  markActivityViewed: (activityId: string) => void;
  setActivityMastered: (activityId: string, mastered: boolean) => void;
  recordQuizAttempt: (questionId: string, selectedOption: string, isCorrect: boolean) => void;
  resetProgress: () => void;
}

export type MidtermProgressHook = {
  progress: MidtermProgressState;
} & MidtermProgressActions;

const DEFAULT_TOTALS: MidtermProgressTotals = {
  viewedActivities: 0,
  masteredActivities: 0,
  attemptedQuestions: 0,
  totalAttempts: 0,
  correctAttempts: 0,
  accuracyPercent: 0,
};

const STORAGE_PREFIX = 'arkived:midterm-progress';

const getStorageKey = (courseSlug: string) => `${STORAGE_PREFIX}:v${MIDTERM_PROGRESS_VERSION}:${courseSlug}`;

const nowIso = () => new Date().toISOString();

const emptyProgressState = (courseSlug: string): MidtermProgressState => ({
  version: MIDTERM_PROGRESS_VERSION,
  courseSlug,
  updatedAt: nowIso(),
  activities: {},
  quizQuestions: {},
  totals: DEFAULT_TOTALS,
});

const safeReadStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeWriteStorage = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Swallow storage failures to avoid breaking the review flow.
  }
};

const computeTotals = (
  activities: Record<string, ActivityProgress>,
  quizQuestions: Record<string, QuizQuestionProgress>
): MidtermProgressTotals => {
  const activityValues = Object.values(activities);
  const quizValues = Object.values(quizQuestions);
  const viewedActivities = activityValues.filter((activity) => activity.viewed).length;
  const masteredActivities = activityValues.filter((activity) => activity.markedMastered).length;
  const attemptedQuestions = quizValues.filter((question) => question.attempted).length;
  const totalAttempts = quizValues.reduce((sum, question) => sum + question.attemptCount, 0);
  const correctAttempts = quizValues.reduce((sum, question) => sum + question.correctCount, 0);
  const accuracyPercent = totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : 0;

  return {
    viewedActivities,
    masteredActivities,
    attemptedQuestions,
    totalAttempts,
    correctAttempts,
    accuracyPercent,
  };
};

const ensureActivityProgress = (existing?: ActivityProgress): ActivityProgress =>
  existing ?? {
    viewed: false,
    viewCount: 0,
    markedMastered: false,
    lastViewedAt: null,
    completionStatus: 'NEW',
  };

const ensureQuizProgress = (existing?: QuizQuestionProgress): QuizQuestionProgress =>
  existing ?? {
    attempted: false,
    attemptCount: 0,
    correctCount: 0,
    incorrectCount: 0,
    lastAnswer: null,
    lastAttemptAt: null,
    completionStatus: 'NEW',
  };

const normalizeLoadedState = (courseSlug: string, raw: unknown): MidtermProgressState => {
  if (!raw || typeof raw !== 'object') {
    return emptyProgressState(courseSlug);
  }

  const candidate = raw as Partial<MidtermProgressState>;
  if (candidate.version !== MIDTERM_PROGRESS_VERSION) {
    return emptyProgressState(courseSlug);
  }

  const activities = candidate.activities ?? {};
  const quizQuestions = candidate.quizQuestions ?? {};

  return {
    version: MIDTERM_PROGRESS_VERSION,
    courseSlug,
    updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : nowIso(),
    activities,
    quizQuestions,
    totals: computeTotals(activities, quizQuestions),
  };
};

export const loadMidtermProgress = (courseSlug: string): MidtermProgressState => {
  if (typeof window === 'undefined') {
    return emptyProgressState(courseSlug);
  }

  const key = getStorageKey(courseSlug);
  const stored = safeReadStorage(key);
  if (!stored) {
    return emptyProgressState(courseSlug);
  }

  try {
    const parsed = JSON.parse(stored) as unknown;
    return normalizeLoadedState(courseSlug, parsed);
  } catch {
    return emptyProgressState(courseSlug);
  }
};

const persistMidtermProgress = (courseSlug: string, state: MidtermProgressState): void => {
  if (typeof window === 'undefined') return;
  const key = getStorageKey(courseSlug);
  safeWriteStorage(
    key,
    JSON.stringify({
      ...state,
      updatedAt: nowIso(),
      totals: computeTotals(state.activities, state.quizQuestions),
    })
  );
};

const withTotalsAndTimestamp = (state: MidtermProgressState): MidtermProgressState => ({
  ...state,
  updatedAt: nowIso(),
  totals: computeTotals(state.activities, state.quizQuestions),
});

export function useMidtermProgress(courseSlug: string): MidtermProgressHook {
  const [progress, setProgress] = useState<MidtermProgressState>(() => loadMidtermProgress(courseSlug));

  useEffect(() => {
    setProgress(loadMidtermProgress(courseSlug));
  }, [courseSlug]);

  const commit = useCallback(
    (updater: (previous: MidtermProgressState) => MidtermProgressState) => {
      setProgress((previous) => {
        const next = withTotalsAndTimestamp(updater(previous));
        persistMidtermProgress(courseSlug, next);
        return next;
      });
    },
    [courseSlug]
  );

  const markActivityViewed = useCallback(
    (activityId: string) => {
      commit((previous) => {
        const existing = ensureActivityProgress(previous.activities[activityId]);
        const markedMastered = existing.markedMastered;
        const updated: ActivityProgress = {
          viewed: true,
          viewCount: existing.viewCount + 1,
          markedMastered,
          lastViewedAt: nowIso(),
          completionStatus: markedMastered ? 'MASTERED' : 'IN_PROGRESS',
        };

        return {
          ...previous,
          activities: {
            ...previous.activities,
            [activityId]: updated,
          },
        };
      });
    },
    [commit]
  );

  const setActivityMastered = useCallback(
    (activityId: string, mastered: boolean) => {
      commit((previous) => {
        const existing = ensureActivityProgress(previous.activities[activityId]);
        const updated: ActivityProgress = {
          ...existing,
          viewed: true,
          markedMastered: mastered,
          completionStatus: mastered ? 'MASTERED' : 'IN_PROGRESS',
          lastViewedAt: existing.lastViewedAt ?? nowIso(),
        };

        return {
          ...previous,
          activities: {
            ...previous.activities,
            [activityId]: updated,
          },
        };
      });
    },
    [commit]
  );

  const recordQuizAttempt = useCallback(
    (questionId: string, selectedOption: string, isCorrect: boolean) => {
      commit((previous) => {
        const existing = ensureQuizProgress(previous.quizQuestions[questionId]);
        const updated: QuizQuestionProgress = {
          attempted: true,
          attemptCount: existing.attemptCount + 1,
          correctCount: existing.correctCount + (isCorrect ? 1 : 0),
          incorrectCount: existing.incorrectCount + (isCorrect ? 0 : 1),
          lastAnswer: selectedOption,
          lastAttemptAt: nowIso(),
          completionStatus: 'COMPLETED',
        };

        return {
          ...previous,
          quizQuestions: {
            ...previous.quizQuestions,
            [questionId]: updated,
          },
        };
      });
    },
    [commit]
  );

  const resetProgress = useCallback(() => {
    const empty = emptyProgressState(courseSlug);
    setProgress(empty);
    persistMidtermProgress(courseSlug, empty);
  }, [courseSlug]);

  return {
    progress,
    markActivityViewed,
    setActivityMastered,
    recordQuizAttempt,
    resetProgress,
  };
}
