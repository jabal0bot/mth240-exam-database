import type {
  ActivityQuizQuestion,
  MidtermReviewLecture,
  MidtermReviewQuiz,
  QuizOption,
  QuizSolutionStep,
  WorkedExample,
} from '../types/midtermReview';

function requireField(value: string, field: string, context: string): string {
  if (!value.trim()) {
    throw new Error(`[midterm-content] Missing required field "${field}" in ${context}`);
  }
  return value.trim();
}

function coerceText(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value === null || value === undefined) return '';
  try {
    return String(value).trim();
  } catch {
    return '';
  }
}

function countUnescapedDollars(input: string): number {
  let count = 0;
  for (let i = 0; i < input.length; i += 1) {
    if (input[i] !== '$') continue;
    const prev = i > 0 ? input[i - 1] : '';
    const prevPrev = i > 1 ? input[i - 2] : '';
    if (prev === '\\' && prevPrev !== '\\') continue;
    count += 1;
  }
  return count;
}

function looksLikeMath(value: string): boolean {
  return /\\[A-Za-z]+|\^|_|\{|\}|\\int|\\frac|\\sqrt|\\lim|\\sum|\\prod/.test(value);
}

function unwrapSingleMathDelimiter(value: string): string {
  const trimmed = value.trim();

  const displayDollar = trimmed.match(/^\$\$([\s\S]+)\$\$$/);
  if (displayDollar) return displayDollar[1].trim();

  const inlineDollar = trimmed.match(/^\$([\s\S]+)\$$/);
  if (inlineDollar) return inlineDollar[1].trim();

  const displayBracket = trimmed.match(/^\\\[([\s\S]+)\\\]$/);
  if (displayBracket) return displayBracket[1].trim();

  const inlineParen = trimmed.match(/^\\\(([\s\S]+)\\\)$/);
  if (inlineParen) return inlineParen[1].trim();

  // Handle malformed sign-outside-wrapper forms like -$x^2$
  const signWrapped = trimmed.match(/^([+-])\$(.+)\$$/);
  if (signWrapped) return `${signWrapped[1]}${signWrapped[2].trim()}`;

  return trimmed;
}

function sanitizeLatex(value: unknown): string {
  const text = coerceText(value);
  if (!text) return '';
  const canonical = unwrapSingleMathDelimiter(text);

  const dollarCount = countUnescapedDollars(canonical);
  if (dollarCount % 2 === 1 && looksLikeMath(canonical)) {
    return canonical.replace(/(?<!\\)\$/g, '').trim();
  }

  return canonical;
}

function normalizeQuizOption(option: QuizOption): QuizOption {
  return {
    ...option,
    latex: sanitizeLatex(option.latex),
    distractorReason: option.distractorReason ?? null,
  };
}

function normalizeQuizStep(step: QuizSolutionStep): QuizSolutionStep {
  return {
    ...step,
    latex: sanitizeLatex(step.latex),
    explanation: coerceText(step.explanation),
    keyConcept: coerceText(step.keyConcept),
    watchOutFor: coerceText(step.watchOutFor),
  };
}

function normalizeWorkedExample(example: WorkedExample): WorkedExample {
  const exampleContext = `workedExamples[id=${coerceText(example.id) || 'unknown'}]`;
  const rawExample = example as unknown as Record<string, unknown>;
  const normalizedQuestionLatex =
    sanitizeLatex(example.questionLatex) ||
    sanitizeLatex(example.prompt ?? rawExample.question ?? '');
  const normalizedFinalAnswer = sanitizeLatex(example.finalAnswerLatex);
  const normalizedQuestionText =
    coerceText(example.questionText) ||
    coerceText(example.prompt) ||
    coerceText(example.stem) ||
    coerceText(rawExample.question) ||
    'Not available';

  return {
    ...example,
    id: requireField(coerceText(example.id), 'id', exampleContext),
    title: coerceText(example.title) || 'Not available',
    questionText: normalizedQuestionText,
    questionLatex: normalizedQuestionLatex,
    solutionStrategy: coerceText(example.solutionStrategy),
    finalAnswerLatex: normalizedFinalAnswer,
    commonPitfalls: (example.commonPitfalls ?? []).map((pitfall) => coerceText(pitfall)).filter(Boolean),
    professorSolution: coerceText(example.professorSolution),
    tricksToMakeItFaster: (example.tricksToMakeItFaster ?? []).map((tip) => coerceText(tip)).filter(Boolean),
    steps: (example.steps ?? []).map((step) => ({
      ...step,
      action: coerceText(step.action),
      latex: sanitizeLatex(step.latex),
      explanation: coerceText(step.explanation),
      keyConcept: coerceText(step.keyConcept),
      watchOutFor: coerceText(step.watchOutFor),
    })),
    educationalNotes: {
      ...example.educationalNotes,
      conceptDemonstrated: coerceText(example.educationalNotes?.conceptDemonstrated),
      keyInsight: coerceText(example.educationalNotes?.keyInsight),
      commonMisconception: coerceText(example.educationalNotes?.commonMisconception),
      professorEmphasis: coerceText(example.educationalNotes?.professorEmphasis),
    },
  };
}

function normalizeActivityQuizQuestion(question: ActivityQuizQuestion): ActivityQuizQuestion {
  const questionContext = `activitiesQuiz.questions[id=${coerceText(question.id) || 'unknown'}]`;
  const prompt = requireField(coerceText(question.prompt), 'prompt', questionContext);
  const promptLatex = requireField(
    sanitizeLatex(question.promptLatex),
    'promptLatex',
    questionContext
  );

  return {
    ...question,
    id: requireField(coerceText(question.id), 'id', questionContext),
    prompt,
    promptLatex,
    questionLatex: sanitizeLatex(question.questionLatex),
    question: sanitizeLatex(question.question),
    stem: coerceText(question.stem),
    title: coerceText(question.title),
    options: (question.options ?? []).map(normalizeQuizOption),
    solutionSteps: (question.solutionSteps ?? []).map(normalizeQuizStep),
    finalAnswerLatex: sanitizeLatex(question.finalAnswerLatex),
  };
}

function normalizePrereqFormula(raw: string): string {
  const trimmed = sanitizeLatex(raw);
  if (!trimmed) return '';
  if (trimmed.includes('$')) return trimmed;
  if (/\\[A-Za-z]+|∫|\\int|\\frac|\\sqrt|[=^_{}]/.test(trimmed)) {
    return `$${trimmed}$`;
  }
  return trimmed;
}

function uniqueText(items: string[]): string[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function normalizeMidtermLectureContent(lecture: MidtermReviewLecture): MidtermReviewLecture {
  return {
    ...lecture,
    educationalDesign: {
      ...lecture.educationalDesign,
      reviewAndPrereqs: (lecture.educationalDesign?.reviewAndPrereqs ?? []).map((item) => ({
        ...item,
        topic: coerceText(item.topic) || 'Reference',
        whatToKnow: uniqueText((item.whatToKnow ?? []).map((entry) => normalizePrereqFormula(coerceText(entry))).filter(Boolean)),
        whyItMatters: coerceText(item.whyItMatters),
      })),
      conceptMap: Object.fromEntries(
        Object.entries(lecture.educationalDesign?.conceptMap ?? {}).map(([topic, rules]) => [
          coerceText(topic),
          uniqueText((rules ?? []).map((rule) => coerceText(rule)).filter(Boolean)),
        ])
      ),
    },
    workedExamples: (lecture.workedExamples ?? []).map(normalizeWorkedExample),
  };
}

export function normalizeMidtermQuizContent(quiz: MidtermReviewQuiz): MidtermReviewQuiz {
  return {
    ...quiz,
    activitiesQuiz: {
      ...quiz.activitiesQuiz,
      quiz: {
        ...quiz.activitiesQuiz.quiz,
        questions: (quiz.activitiesQuiz.quiz.questions ?? []).map(normalizeActivityQuizQuestion),
      },
    },
    preReqWarmupQuiz: {
      ...quiz.preReqWarmupQuiz,
      questions: (quiz.preReqWarmupQuiz.questions ?? []).map((question) => ({
        ...question,
        questionLatex: sanitizeLatex(question.questionLatex),
        promptLatex: sanitizeLatex(question.promptLatex),
        options: (question.options ?? []).map(normalizeQuizOption),
        solutionSteps: (question.solutionSteps ?? []).map((step) => ({
          ...step,
          latex: sanitizeLatex(step.latex),
          explanation: coerceText(step.explanation),
        })),
      })),
    },
  };
}
