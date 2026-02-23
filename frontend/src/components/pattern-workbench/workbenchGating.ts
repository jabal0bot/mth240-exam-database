import type { WorkbenchPracticePhase, WorkbenchRecognitionPhase } from '../../types/pattern';

const DEFAULT_RECOGNITION_GATING = {
  spot_it_min_percent_to_unlock_quiz: 50,
  spot_it_weight_percent: 40,
  quiz_weight_percent: 60,
  pass_min_percent: 60,
};

export function percent(correct: number, total: number): number {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) {
    return 0;
  }

  const value = Math.round((Math.max(0, correct) / total) * 100);
  if (value < 0) return 0;
  if (value > 100) return 100;
  return value;
}

export function getRecognitionGating(phase: WorkbenchRecognitionPhase | undefined) {
  const source = phase?.gating ?? {};
  return {
    spot_it_min_percent_to_unlock_quiz:
      source.spot_it_min_percent_to_unlock_quiz ?? DEFAULT_RECOGNITION_GATING.spot_it_min_percent_to_unlock_quiz,
    spot_it_weight_percent:
      source.spot_it_weight_percent ?? DEFAULT_RECOGNITION_GATING.spot_it_weight_percent,
    quiz_weight_percent:
      source.quiz_weight_percent ?? DEFAULT_RECOGNITION_GATING.quiz_weight_percent,
    pass_min_percent:
      source.pass_min_percent ?? DEFAULT_RECOGNITION_GATING.pass_min_percent,
  };
}

export function isRecognitionQuizUnlocked(
  spotItPercent: number,
  phase: WorkbenchRecognitionPhase | undefined
): boolean {
  const gating = getRecognitionGating(phase);
  return spotItPercent >= gating.spot_it_min_percent_to_unlock_quiz;
}

export function computeRecognitionWeightedPercent(
  spotItPercent: number,
  quizPercent: number,
  phase: WorkbenchRecognitionPhase | undefined
): number {
  const gating = getRecognitionGating(phase);
  const weighted =
    (spotItPercent * gating.spot_it_weight_percent + quizPercent * gating.quiz_weight_percent) / 100;
  return Math.round(weighted);
}

export function isRecognitionPassed(
  spotItPercent: number,
  quizPercent: number,
  phase: WorkbenchRecognitionPhase | undefined
): boolean {
  const gating = getRecognitionGating(phase);
  const weighted = computeRecognitionWeightedPercent(spotItPercent, quizPercent, phase);
  return weighted >= gating.pass_min_percent;
}

export function canAccessStrategyStep(stepIndex: number, completedCount: number): boolean {
  if (stepIndex <= 0) return true;
  return completedCount >= stepIndex;
}

export function getPracticeCorrectRequired(phase: WorkbenchPracticePhase | undefined): number {
  return Math.max(1, phase?.pass_rule?.correct_required ?? 6);
}

export function isPracticePassed(correctCount: number, phase: WorkbenchPracticePhase | undefined): boolean {
  return correctCount >= getPracticeCorrectRequired(phase);
}
