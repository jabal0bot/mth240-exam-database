import lectureData from '../data/midtermReviewLecture.json';
import quizData from '../data/midtermReviewQuizzes.json';
import mockLectureData from '../data/mockMidtermReviewLecture.json';
import mockQuizData from '../data/mockMidtermReviewQuizzes.json';
import { getAllPatterns } from '../data/patternsData';
import { getTechniquesForMastery } from '../data/techniqueMetadata';
import { getAllPatternProgress } from '../hooks/usePatternProgress';
import { loadMidtermProgress } from './midtermProgress';

const TOPIC_BRIEFINGS_KEY_PREFIX = 'arkived:topic-briefings:v1';

interface MidtermReviewProgressMetrics {
  readonly viewedActivities: number;
  readonly masteredActivities: number;
  readonly attemptedQuestions: number;
  readonly accuracyPercent: number;
  readonly totalActivities: number;
  readonly totalQuestions: number;
  readonly completed: boolean;
}

export interface StudyProgressSnapshot {
  readonly topicBriefingsRead: number;
  readonly topicBriefingsTotal: number;
  readonly topicBriefingsCompleted: boolean;
  readonly techniquesMastered: number;
  readonly techniquesTotal: number;
  readonly techniquesCompleted: boolean;
  readonly patternsMastered: number;
  readonly patternsTotal: number;
  readonly patternsCompleted: boolean;
  readonly hasMidtermGenerated: boolean;
  readonly midtermsGenerated: number;
  readonly midtermAnalysisCompleted: boolean;
  readonly midtermReview: MidtermReviewProgressMetrics;
  readonly goalsCompleted: number;
  readonly goalsTotal: number;
  readonly completionPercent: number;
  readonly questionsAnswered: number;
}

const getTopicBriefingsStorageKey = (courseSlug: string): string =>
  `${TOPIC_BRIEFINGS_KEY_PREFIX}:${courseSlug}`;

const safeReadTopicBriefings = (courseSlug: string): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(getTopicBriefingsStorageKey(courseSlug));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
  } catch {
    return [];
  }
};

const safeWriteTopicBriefings = (courseSlug: string, topicIds: string[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(getTopicBriefingsStorageKey(courseSlug), JSON.stringify(topicIds));
  } catch {
    // Ignore storage write failures.
  }
};

export const markTopicBriefingRead = (courseSlug: string, topicId: string): void => {
  if (!courseSlug || !topicId) return;
  const existing = new Set(safeReadTopicBriefings(courseSlug));
  existing.add(topicId);
  safeWriteTopicBriefings(courseSlug, Array.from(existing));
};

export const getTopicBriefingsReadCount = (courseSlug: string): number =>
  safeReadTopicBriefings(courseSlug).length;

const getMidtermReviewProgress = (courseSlug: string): MidtermReviewProgressMetrics => {
  const lecture = lectureData as { metadata?: { totalActivities?: number } };
  const quizzes = quizData as { activitiesQuiz?: { quiz?: { questions?: unknown[] } } };
  const mockLecture = mockLectureData as { metadata?: { totalActivities?: number } };
  const mockQuizzes = mockQuizData as { activitiesQuiz?: { quiz?: { questions?: unknown[] } } };

  const moduleTotals = {
    'lecture-midterm': {
      totalActivities: Math.max(0, Number(lecture.metadata?.totalActivities ?? 0)),
      totalQuestions: Math.max(0, Number(quizzes.activitiesQuiz?.quiz?.questions?.length ?? 0)),
    },
    'mock-midterm-2026': {
      totalActivities: Math.max(0, Number(mockLecture.metadata?.totalActivities ?? 0)),
      totalQuestions: Math.max(0, Number(mockQuizzes.activitiesQuiz?.quiz?.questions?.length ?? 0)),
    },
  } as const;

  const aliases = Array.from(new Set([courseSlug, 'calc2', 'mth240'].filter(Boolean)));
  const scopes: Array<keyof typeof moduleTotals> = ['lecture-midterm', 'mock-midterm-2026'];

  const candidates = aliases.flatMap((alias) =>
    scopes.map((scope) => {
      const state = loadMidtermProgress(alias, scope);
      const totals = moduleTotals[scope];
      const viewedRatio =
        totals.totalActivities > 0
          ? Math.min(state.totals.viewedActivities / totals.totalActivities, 1)
          : 0;
      const attemptedRatio =
        totals.totalQuestions > 0
          ? Math.min(state.totals.attemptedQuestions / totals.totalQuestions, 1)
          : 0;
      return {
        scope,
        state,
        totals,
        score: viewedRatio + attemptedRatio,
        engagement: state.totals.viewedActivities + state.totals.attemptedQuestions,
      };
    })
  );

  const best = candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.engagement - a.engagement;
  })[0];

  const totalActivities = best?.totals.totalActivities ?? 0;
  const totalQuestions = best?.totals.totalQuestions ?? 0;

  const viewedActivities = best?.state.totals.viewedActivities ?? 0;
  const masteredActivities = best?.state.totals.masteredActivities ?? 0;
  const attemptedQuestions = best?.state.totals.attemptedQuestions ?? 0;
  const accuracyPercent = best?.state.totals.accuracyPercent ?? 0;

  const completed =
    totalActivities > 0 &&
    totalQuestions > 0 &&
    viewedActivities >= totalActivities &&
    attemptedQuestions >= totalQuestions;

  return {
    viewedActivities,
    masteredActivities,
    attemptedQuestions,
    accuracyPercent,
    totalActivities,
    totalQuestions,
    completed,
  };
};

interface CreateStudyProgressSnapshotInput {
  readonly courseSlug: string;
  readonly topicBriefingsTotal: number;
  readonly techniquesMastered: number;
  readonly midtermsGenerated: number;
  readonly questionsAnswered?: number;
}

export const createStudyProgressSnapshot = ({
  courseSlug,
  topicBriefingsTotal,
  techniquesMastered,
  midtermsGenerated,
  questionsAnswered = 0,
}: CreateStudyProgressSnapshotInput): StudyProgressSnapshot => {
  const topicBriefingsRead = getTopicBriefingsReadCount(courseSlug);
  const topicBriefingsCompleted = topicBriefingsTotal > 0 && topicBriefingsRead >= topicBriefingsTotal;

  const techniquesTotal = getTechniquesForMastery().length;
  const normalizedTechniquesMastered = Math.max(0, techniquesMastered);
  const techniquesCompleted = techniquesTotal > 0 && normalizedTechniquesMastered >= techniquesTotal;

  const patterns = getAllPatterns();
  const patternsTotal = patterns.length;
  const patternProgress = getAllPatternProgress();
  const patternsMastered = patterns.reduce((count, pattern) => {
    const progress = patternProgress[pattern.id];
    return progress?.masteryAchieved ? count + 1 : count;
  }, 0);
  const patternsCompleted = patternsTotal > 0 && patternsMastered >= patternsTotal;

  const hasMidtermGenerated = midtermsGenerated >= 1;
  const midtermReview = getMidtermReviewProgress(courseSlug);
  const midtermAnalysisCompleted = midtermReview.completed;

  const goals = [
    topicBriefingsCompleted,
    techniquesCompleted,
    patternsCompleted,
    hasMidtermGenerated,
    midtermAnalysisCompleted,
  ];

  const goalsCompleted = goals.filter(Boolean).length;
  const goalsTotal = goals.length;
  const completionPercent = Math.round((goalsCompleted / goalsTotal) * 100);

  return {
    topicBriefingsRead,
    topicBriefingsTotal,
    topicBriefingsCompleted,
    techniquesMastered: normalizedTechniquesMastered,
    techniquesTotal,
    techniquesCompleted,
    patternsMastered,
    patternsTotal,
    patternsCompleted,
    hasMidtermGenerated,
    midtermsGenerated,
    midtermAnalysisCompleted,
    midtermReview,
    goalsCompleted,
    goalsTotal,
    completionPercent,
    questionsAnswered,
  };
};
