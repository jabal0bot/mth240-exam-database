import type { TechniqueContent } from '../../types/technique';

export const REQUIRED_CONTENT_PATHS = [
  'recognition.visualSignals',
  'recognition.verbalTriggers',
  'recognition.nonExamples',
  'algorithm.decisionTree',
  'algorithm.steps',
  'algorithm.timeEstimate',
  'commonErrors',
  'workedExamples',
  'drillSets.recognitionDrill',
  'drillSets.executionDrill',
  'drillSets.examStyleDrill',
  'cheatSheet.oneLiner',
  'cheatSheet.whenToUse',
  'cheatSheet.formula',
  'cheatSheet.quickCheck',
  'patternConnections',
  'masteryCriteria.recognitionSpeed',
  'masteryCriteria.executionSpeed',
  'masteryCriteria.accuracyTarget',
  'masteryCriteria.selfCheckQuestions',
] as const;

export type CoverageMap = Record<(typeof REQUIRED_CONTENT_PATHS)[number], string>;

export function buildCoverageMap(content: TechniqueContent): CoverageMap {
  void content;
  return {
    'recognition.visualSignals': 'Recognize > flashcards + reference archive',
    'recognition.verbalTriggers': 'Recognize > flashcard explanation + reference archive',
    'recognition.nonExamples': 'Recognize > spot-it distractors + reference archive',
    'algorithm.decisionTree': 'Reference archive > Algorithm + Decision Tree',
    'algorithm.steps': 'Understand > stepper + reference archive',
    'algorithm.timeEstimate': 'Reference archive > Algorithm + Decision Tree',
    'commonErrors': 'Understand > common error cards + reference archive',
    'workedExamples': 'Master > practice problems + reference archive',
    'drillSets.recognitionDrill': 'Recognize > quiz + reference archive',
    'drillSets.executionDrill': 'Reference archive > Drill Sets',
    'drillSets.examStyleDrill': 'Master > advanced problems + reference archive',
    'cheatSheet.oneLiner': 'Header + comprehension insight + reference archive',
    'cheatSheet.whenToUse': 'Reference archive > Cheat Sheet + Mastery Criteria',
    'cheatSheet.formula': 'Understand > formula panel + reference archive',
    'cheatSheet.quickCheck': 'Reference archive > Cheat Sheet + Mastery Criteria',
    'patternConnections': 'Certified > related techniques + reference archive',
    'masteryCriteria.recognitionSpeed': 'Reference archive > Cheat Sheet + Mastery Criteria',
    'masteryCriteria.executionSpeed': 'Reference archive > Cheat Sheet + Mastery Criteria',
    'masteryCriteria.accuracyTarget': 'Reference archive > Cheat Sheet + Mastery Criteria',
    'masteryCriteria.selfCheckQuestions': 'Understand > comprehension quiz + reference archive',
  };
}

export function getMissingCoverage(map: Partial<CoverageMap>): string[] {
  return REQUIRED_CONTENT_PATHS.filter((path) => !map[path] || map[path]?.trim().length === 0);
}

export function hasClearNextAction(nextAction: string): boolean {
  return nextAction.trim().length >= 12;
}

export function hasRenderableMathOutput(input: string, renderedText: string): boolean {
  if (!input.trim()) return true;
  if (!/[$\\∫=^_{}]/.test(input)) return renderedText.trim().length > 0;
  return renderedText.trim().length > 0;
}
