import { apiGet } from '../../../lib/api';
import { canonicalizeTechniqueTags } from '../../../lib/techniqueAliases';
import type { Pattern } from '../../../types/pattern';
import type { PatternTutorContent } from '../types';

export interface PublicQuestion {
  id: string;
  question_text: string;
  solution_steps: string;
  answer: string;
  difficulty?: number;
  points?: number;
  techniques?: string | string[];
}

export interface PatternPracticeQuestion extends PublicQuestion {
  relevanceScore: number;
  source: 'exam_archive' | 'generated';
  matchSignals: string[];
}

const SCORE_THRESHOLD_STRONG = 0.35;
const SCORE_THRESHOLD_WEAK = 0.2;

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'into',
  'then',
  'over',
  'only',
  'when',
  'what',
  'your',
  'have',
  'must',
  'show',
  'use',
  'using',
  'step',
  'steps',
  'find',
  'solve',
  'evaluate',
  'integral',
  'equation',
]);

const GENERATED_STEMS: Record<string, string[]> = {
  pattern_ibp_presub: [
    'Evaluate $\\int \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{\\sqrt{x}}\\,dx$ and identify the best first move.',
    'Choose the correct setup for $\\int \\frac{e^{2\\sqrt{x}}\\sin(\\sqrt{x})}{\\sqrt{x}}\\,dx$ before integration by parts.',
  ],
  pattern_improper_log_power: [
    'Determine convergence of $\\int_1^{\\infty} \\frac{\\ln(x)}{x^{5/2}}\\,dx$ and state the first required rewrite.',
    'For $\\int_1^{\\infty} \\frac{\\ln(x)}{x^p}\\,dx$, identify the step order that secures a valid conclusion.',
  ],
  pattern_pfd_form_only: [
    'Write the decomposition form (no constants solved) for $\\frac{x^3+1}{x(x-1)^2(x^2+1)}$.',
    'Set up only the partial-fraction template for $\\frac{2x^4+1}{x^2(x+3)(x^2+4)^2}$.',
  ],
  pattern_de_hidden_linear: [
    'Solve strategy checkpoints for $x y\' = y + x^2\\sin x$ after placing it in standard linear form.',
    'Identify the integrating-factor workflow for $x y\' = y + x^2\\cos x$.',
  ],
  pattern_improper_stealth: [
    'Classify and set up $\\int_0^2 \\frac{1}{x-1}\\,dx$ using proper improper-integral structure.',
    'For $\\int_0^3 \\frac{1}{\\sqrt{|x-2|}}\\,dx$, identify whether splitting is required and why.',
  ],
  pattern_trig_reduction: [
    'Choose the best reduction path for $\\int \\tan^4(x)\\,dx$.',
    'Set up the first two transformations for $\\int \\tan^6(x)\\sec^2(x)\\,dx$.',
  ],
  pattern_improper_comparison: [
    'Decide convergence of $\\int_1^{\\infty} \\frac{3+\\sin^2(x)}{x^2}\\,dx$ using comparison.',
    'Pick the valid comparison strategy for $\\int_1^{\\infty} \\frac{5+\\cos^2(x)}{x^{3/2}}\\,dx$.',
  ],
  pattern_trig_sub_complete_square: [
    'Choose the correct preprocessing for $\\int \\frac{1}{\\sqrt{4x^2+4x+5}}\\,dx$.',
    'Identify the substitution sequence for $\\int \\frac{1}{\\sqrt{9x^2-6x+10}}\\,dx$.',
  ],
  pattern_de_separable_grouping: [
    'Reveal and solve the hidden structure in $y\' = xy^2 + 3y^2 + 2x + 6$.',
    'Which grouping exposes separability in $y\' = xy^2 + ay^2 + bx + ab$?',
  ],
  pattern_ibp_half_angle: [
    'Select the first two moves for $\\int x\\sin^2(3x)\\,dx$.',
    'Solve structure choices for $\\int x\\cos^2(2x)\\,dx$ before IBP.',
  ],
};

function parseTechniques(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return canonicalizeTechniqueTags(raw.filter((item): item is string => typeof item === 'string'));
  }
  if (typeof raw !== 'string' || raw.length === 0) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return canonicalizeTechniqueTags(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // ignore parse errors and continue with comma-split fallback
  }

  return canonicalizeTechniqueTags(raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean));
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/\\[a-z]+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(input: string, maxTokens = 24): string[] {
  const tokens = normalizeText(input)
    .split(' ')
    .filter((token) => token.length >= 3 && !STOP_WORDS.has(token));

  const unique = [...new Set(tokens)];
  return unique.slice(0, maxTokens);
}

function overlapScore(candidateTokens: Set<string>, patternTokens: string[], divisorCap = 8): number {
  if (!patternTokens.length) {
    return 0;
  }

  let hits = 0;
  for (const token of patternTokens) {
    if (candidateTokens.has(token)) {
      hits += 1;
    }
  }

  const divisor = Math.max(1, Math.min(divisorCap, patternTokens.length));
  return Math.min(1, hits / divisor);
}

function buildPatternTokenBundle(pattern: Pattern, duah?: PatternTutorContent) {
  const cueTokens = tokenize(
    `${pattern.identification_signal} ${(duah?.exam_cues ?? []).join(' ')}`,
    20
  );

  const formTokens = tokenize(
    `${pattern.canonical_form_latex} ${pattern.strategy.step_1} ${pattern.strategy.step_2} ${pattern.strategy.step_3 ?? ''} ${pattern.strategy.step_4 ?? ''}`,
    26
  );

  return { cueTokens, formTokens };
}

export function scorePatternQuestion(
  question: PublicQuestion,
  pattern: Pattern,
  duah?: PatternTutorContent
): PatternPracticeQuestion {
  const questionText = `${question.question_text ?? ''} ${question.solution_steps ?? ''}`;
  const questionTokens = new Set(tokenize(questionText, 60));

  const questionTechniques = parseTechniques(question.techniques);
  const patternTechniques = new Set(canonicalizeTechniqueTags(pattern.related_techniques));

  const techniqueHits = questionTechniques.filter((technique) => patternTechniques.has(technique)).length;
  const techniqueScore = patternTechniques.size
    ? Math.min(1, techniqueHits / Math.min(2, patternTechniques.size))
    : 0;

  const { cueTokens, formTokens } = buildPatternTokenBundle(pattern, duah);
  const cueScore = overlapScore(questionTokens, cueTokens, 6);
  const formScore = overlapScore(questionTokens, formTokens, 7);

  const relevanceScore = 0.5 * techniqueScore + 0.3 * cueScore + 0.2 * formScore;
  const matchSignals: string[] = [];

  if (techniqueScore > 0) {
    matchSignals.push('technique');
  }
  if (cueScore > 0.2) {
    matchSignals.push('cue');
  }
  if (formScore > 0.2) {
    matchSignals.push('form');
  }

  return {
    ...question,
    relevanceScore,
    source: 'exam_archive',
    matchSignals,
  };
}

export function buildGeneratedPatternQuestions(pattern: Pattern, _courseId: string, limit: number): PatternPracticeQuestion[] {
  const duah = pattern.tutor;
  const stems = GENERATED_STEMS[pattern.id] ?? [];
  const target = Math.max(1, limit);

  const generated: PatternPracticeQuestion[] = [];
  for (let index = 0; index < target; index += 1) {
    const stem = stems[index] ?? `Pattern checkpoint: ${pattern.canonical_form_latex}. What is the next best solving decision?`;
    const steps = duah?.decision_steps.map((step) => `- ${step.prompt}`).join('\n')
      || [pattern.strategy.step_1, pattern.strategy.step_2, pattern.strategy.step_3, pattern.strategy.step_4].filter(Boolean).join('\n');

    generated.push({
      id: `generated-${pattern.id}-${index + 1}`,
      question_text: stem,
      solution_steps: steps,
      answer: 'Use guided decision checkpoints.',
      difficulty: 3,
      points: 10,
      techniques: pattern.related_techniques ?? [],
      relevanceScore: 1,
      source: 'generated',
      matchSignals: ['generated-pattern-locked'],
    });
  }

  return generated;
}

export async function getPatternPracticeQuestions(
  courseId: string,
  pattern: Pattern,
  limit = 3
): Promise<PatternPracticeQuestion[]> {
  const response = await apiGet<{ questions: PublicQuestion[] }>(
    `/api/questions/public?course_id=${encodeURIComponent(courseId)}&limit=120`
  );

  const questions = response.questions ?? [];
  if (!questions.length) {
    return buildGeneratedPatternQuestions(pattern, courseId, limit);
  }

  const duah = pattern.tutor;
  const scored = questions
    .map((question) => scorePatternQuestion(question, pattern, duah))
    .sort((a, b) => b.relevanceScore - a.relevanceScore);

  const strong = scored.filter((question) => question.relevanceScore >= SCORE_THRESHOLD_STRONG);
  const weak = scored.filter((question) => question.relevanceScore >= SCORE_THRESHOLD_WEAK);

  const selectedBase = (strong.length ? strong : weak.length ? weak : scored).slice(0, limit);

  if (selectedBase.length >= limit) {
    return selectedBase;
  }

  const generated = buildGeneratedPatternQuestions(pattern, courseId, limit - selectedBase.length);
  return [...selectedBase, ...generated];
}
