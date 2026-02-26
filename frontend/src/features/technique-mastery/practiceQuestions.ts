import { normalizeQuestionText } from '../../lib/questionContentNormalizer';

type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';
type DifficultyStatus = 'locked' | 'available' | 'completed';

export interface TechniquePracticeQuestionApi {
  readonly id: string;
  readonly question_text?: string | null;
  readonly solution_steps?: string | null;
  readonly answer?: string | null;
  readonly difficulty?: number | null;
}

export interface TechniquePracticeSolutionStep {
  readonly step: number;
  readonly content: string;
  readonly latex: string;
  readonly questionId: string;
}

export interface TechniquePracticeProblem {
  readonly id: string;
  readonly questionText: string;
  readonly latex: string;
  readonly difficulty: DifficultyLevel;
  readonly solution: TechniquePracticeSolutionStep[];
  readonly finalAnswer: string;
}

export interface TechniquePracticeDifficulty {
  readonly id: string;
  readonly level: DifficultyLevel;
  readonly status: DifficultyStatus;
  readonly problem: TechniquePracticeProblem;
}

const DIFFICULTY_ORDER: readonly DifficultyLevel[] = ['Easy', 'Medium', 'Hard', 'Tricky', 'Exam-Style'];

const normalizeWhitespace = (value: string): string => value.replace(/\s+/g, ' ').trim();

const forceWrapMath = (value: string): string => {
  const normalized = normalizeWhitespace(value).replace(/\\n/g, ' ');
  if (!normalized) return '';
  if (normalized.includes('$')) return normalized;

  const proseWordCount = normalized
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;

  if (proseWordCount >= 6) return normalized;
  return /\\[A-Za-z]+|[\\^_{}=∫]|(?:\b[dD][a-zA-Z]\s*\/\s*d[a-zA-Z]\b)/.test(normalized)
    ? `$${normalized}$`
    : normalized;
};

const stripStepPrefix = (value: string): string => value.replace(/^step\s*\d+[:.)-]?\s*/i, '').trim();

function extractPrimaryMath(value: string): string {
  const normalized = normalizeWhitespace(value).replace(/\\n/g, ' ');
  if (!normalized) return '';

  const delimited = normalized.match(/\$\$?([^$]+)\$\$?/);
  if (delimited?.[1]) {
    return forceWrapMath(delimited[1]);
  }

  const withoutDollars = normalized.replace(/\$/g, '');
  const integral = withoutDollars.match(/(\\int[\s\S]*|∫[\s\S]*)$/);
  if (integral?.[1]) {
    return forceWrapMath(integral[1]);
  }

  const proseWordCount = withoutDollars
    .replace(/\\[A-Za-z]+/g, ' ')
    .replace(/[$^_{}()[\]=+\-/*<>|]/g, ' ')
    .split(/\s+/)
    .filter((token) => /^[A-Za-z]{3,}$/.test(token)).length;

  if (proseWordCount >= 5) return '';
  return forceWrapMath(withoutDollars);
}

export function parseSolutionSteps(raw: string | null | undefined, questionId: string): TechniquePracticeSolutionStep[] {
  const source = normalizeQuestionText(raw ?? '');
  const chunks = source
    .split(/\n|\\n/)
    .map((line) => normalizeWhitespace(stripStepPrefix(line)))
    .filter((line) => line.length > 0);

  if (chunks.length === 0) {
    return [
      {
        step: 1,
        content: 'Work this question line-by-line, then compare with the official final answer.',
        latex: '',
        questionId,
      },
    ];
  }

  return chunks.map((chunk, index) => {
    const mathCandidate = extractPrimaryMath(chunk);

    return {
      step: index + 1,
      content: chunk,
      latex: mathCandidate,
      questionId,
    };
  });
}

function asPracticeProblem(question: TechniquePracticeQuestionApi, index: number): TechniquePracticeDifficulty | null {
  if (!question.id) return null;
  const questionText = normalizeQuestionText(question.question_text ?? '');
  if (!questionText) return null;

  const normalizedLevel = DIFFICULTY_ORDER[Math.min(index, DIFFICULTY_ORDER.length - 1)];
  const fallbackLatex = extractPrimaryMath(questionText);
  const finalAnswer = normalizeQuestionText(question.answer ?? '');

  return {
    id: question.id,
    level: normalizedLevel,
    status: index === 0 ? 'available' : 'locked',
    problem: {
      id: question.id,
      questionText,
      latex: fallbackLatex,
      difficulty: normalizedLevel,
      solution: parseSolutionSteps(question.solution_steps, question.id),
      finalAnswer: finalAnswer ? extractPrimaryMath(finalAnswer) || finalAnswer : 'Not available',
    },
  };
}

export function buildPracticeDifficultiesFromQuestions(
  questions: readonly TechniquePracticeQuestionApi[]
): TechniquePracticeDifficulty[] {
  const dedupedQuestions = new Map<string, TechniquePracticeQuestionApi>();
  questions
    .filter((question) => question?.id)
    .forEach((question) => {
      const dedupeKey = `${normalizeWhitespace(question.question_text ?? '')}::${normalizeWhitespace(question.answer ?? '')}`;
      const key = dedupeKey || question.id;
      if (!dedupedQuestions.has(key)) {
        dedupedQuestions.set(key, question);
      }
    });

  const uniqueQuestions = Array.from(dedupedQuestions.values());

  return uniqueQuestions
    .slice(0, DIFFICULTY_ORDER.length)
    .map((question, index) => asPracticeProblem(question, index))
    .filter((value): value is TechniquePracticeDifficulty => value !== null);
}

export function hasSolutionQuestionMismatch(problem: TechniquePracticeProblem): boolean {
  return problem.solution.some((step) => step.questionId !== problem.id);
}
