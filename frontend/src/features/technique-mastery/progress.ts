export type TechniquePhase = 'recognize' | 'understand' | 'master' | 'certified';

export interface PhaseProgressSnapshot {
  viewed: boolean;
  completed: boolean;
  attempts: number;
  correctAttempts: number;
  accuracy: number;
  lastAttemptAt: string | null;
  struggleTags: string[];
  masteryState: 'not-started' | 'in-progress' | 'mastered';
}

export interface TechniqueMasteryProgressSnapshot {
  version: 2;
  currentPhase: TechniquePhase;
  completedPhases: TechniquePhase[];
  phaseScores: {
    recognition: number;
    understanding: number;
    mastery: number;
  };
  phaseProgress: Record<TechniquePhase, PhaseProgressSnapshot>;
  firstVisitGuideDismissed: boolean;
}

const PHASES: TechniquePhase[] = ['recognize', 'understand', 'master', 'certified'];

function createDefaultPhaseProgress(): PhaseProgressSnapshot {
  return {
    viewed: false,
    completed: false,
    attempts: 0,
    correctAttempts: 0,
    accuracy: 0,
    lastAttemptAt: null,
    struggleTags: [],
    masteryState: 'not-started',
  };
}

export function createDefaultPhaseProgressMap(): Record<TechniquePhase, PhaseProgressSnapshot> {
  return {
    recognize: createDefaultPhaseProgress(),
    understand: createDefaultPhaseProgress(),
    master: createDefaultPhaseProgress(),
    certified: createDefaultPhaseProgress(),
  };
}

export function createDefaultMasterySnapshot(): TechniqueMasteryProgressSnapshot {
  return {
    version: 2,
    currentPhase: 'recognize',
    completedPhases: [],
    phaseScores: {
      recognition: 0,
      understanding: 0,
      mastery: 0,
    },
    phaseProgress: createDefaultPhaseProgressMap(),
    firstVisitGuideDismissed: false,
  };
}

function coercePhaseList(raw: unknown): TechniquePhase[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((phase): phase is TechniquePhase => PHASES.includes(phase as TechniquePhase));
}

function toRecord(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
}

export function hydrateMasterySnapshot(raw: unknown): TechniqueMasteryProgressSnapshot {
  const defaults = createDefaultMasterySnapshot();
  const parsed = toRecord(raw);
  const parsedPhaseProgress = toRecord(parsed.phaseProgress);

  const phaseProgress = PHASES.reduce<Record<TechniquePhase, PhaseProgressSnapshot>>((acc, phase) => {
    const rawPhase = toRecord(parsedPhaseProgress[phase]);
    const attempts = typeof rawPhase.attempts === 'number' ? rawPhase.attempts : 0;
    const correctAttempts = typeof rawPhase.correctAttempts === 'number' ? rawPhase.correctAttempts : 0;
    const accuracy = attempts > 0 ? Math.round((correctAttempts / attempts) * 100) : 0;

    acc[phase] = {
      viewed: Boolean(rawPhase.viewed),
      completed: Boolean(rawPhase.completed),
      attempts,
      correctAttempts,
      accuracy,
      lastAttemptAt: typeof rawPhase.lastAttemptAt === 'string' ? rawPhase.lastAttemptAt : null,
      struggleTags: Array.isArray(rawPhase.struggleTags)
        ? rawPhase.struggleTags.filter((tag): tag is string => typeof tag === 'string')
        : [],
      masteryState: rawPhase.masteryState === 'mastered'
        ? 'mastered'
        : rawPhase.masteryState === 'in-progress'
          ? 'in-progress'
          : 'not-started',
    };

    return acc;
  }, createDefaultPhaseProgressMap());

  const currentPhase = PHASES.includes(parsed.currentPhase as TechniquePhase)
    ? parsed.currentPhase as TechniquePhase
    : defaults.currentPhase;
  const completedPhases = coercePhaseList(parsed.completedPhases);
  const masterCompleted = completedPhases.includes('master') || phaseProgress.master.completed;
  const resolvedCurrentPhase =
    currentPhase === 'master' && masterCompleted
      ? 'certified'
      : currentPhase;

  const phaseScoresRaw = toRecord(parsed.phaseScores);
  const phaseScores = {
    recognition: typeof phaseScoresRaw.recognition === 'number' ? phaseScoresRaw.recognition : 0,
    understanding: typeof phaseScoresRaw.understanding === 'number' ? phaseScoresRaw.understanding : 0,
    mastery: typeof phaseScoresRaw.mastery === 'number' ? phaseScoresRaw.mastery : 0,
  };

  return {
    version: 2,
    currentPhase: resolvedCurrentPhase,
    completedPhases,
    phaseScores,
    phaseProgress,
    firstVisitGuideDismissed: Boolean(parsed.firstVisitGuideDismissed),
  };
}

export function markPhaseViewed(
  progress: Record<TechniquePhase, PhaseProgressSnapshot>,
  phase: TechniquePhase
): Record<TechniquePhase, PhaseProgressSnapshot> {
  const current = progress[phase];
  if (current.viewed && current.masteryState !== 'not-started') {
    return progress;
  }

  return {
    ...progress,
    [phase]: {
      ...current,
      viewed: true,
      masteryState: current.completed ? 'mastered' : 'in-progress',
    },
  };
}

export function recordPhaseAttempt(
  progress: Record<TechniquePhase, PhaseProgressSnapshot>,
  phase: TechniquePhase,
  params: { passed: boolean; attemptedAt: string; struggleTags: string[]; }
): Record<TechniquePhase, PhaseProgressSnapshot> {
  const current = progress[phase];
  const attempts = current.attempts + 1;
  const correctAttempts = current.correctAttempts + (params.passed ? 1 : 0);
  const mergedTags = Array.from(new Set([...current.struggleTags, ...params.struggleTags]));

  return {
    ...progress,
    [phase]: {
      ...current,
      viewed: true,
      completed: current.completed || params.passed,
      attempts,
      correctAttempts,
      accuracy: Math.round((correctAttempts / attempts) * 100),
      lastAttemptAt: params.attemptedAt,
      struggleTags: mergedTags,
      masteryState: params.passed ? 'mastered' : 'in-progress',
    },
  };
}

export function deriveStruggleTags(phase: TechniquePhase, score: number): string[] {
  if (phase === 'recognize') {
    if (score < 50) return ['pattern-recognition', 'low-confidence'];
    if (score < 70) return ['recognition-speed'];
    return [];
  }

  if (phase === 'understand') {
    if (score < 60) return ['algorithm-sequencing', 'error-checking'];
    if (score < 75) return ['algorithm-recall'];
    return [];
  }

  if (phase === 'master') {
    if (score < 60) return ['execution-accuracy', 'algebra-errors'];
    if (score < 80) return ['step-consistency'];
    return [];
  }

  return [];
}
