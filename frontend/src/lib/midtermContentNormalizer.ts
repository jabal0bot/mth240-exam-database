import type {
  ActivityQuizQuestion,
  MidtermReviewLecture,
  MidtermReviewQuiz,
  QuizOption,
  QuizSolutionStep,
  WorkedExample,
} from '../types/midtermReview';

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
  return /\\[A-Za-z]+|\^|_|\{|\}|\int|\frac|\sqrt|\lim|\sum|\prod/.test(value);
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
  const normalizedQuestionLatex = sanitizeLatex(example.questionLatex);
  const normalizedFinalAnswer = sanitizeLatex(example.finalAnswerLatex);

  return {
    ...example,
    title: coerceText(example.title) || 'Not available',
    questionText: coerceText(example.questionText) || coerceText(example.prompt) || coerceText(example.stem),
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
  const prompt =
    coerceText(question.prompt) ||
    coerceText(question.stem) ||
    coerceText(question.title) ||
    'Not available';

  const promptLatex =
    sanitizeLatex(question.promptLatex) ||
    sanitizeLatex(question.questionLatex) ||
    sanitizeLatex(question.question);

  return {
    ...question,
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

export function normalizeMidtermLectureContent(lecture: MidtermReviewLecture): MidtermReviewLecture {
  return {
    ...lecture,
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
