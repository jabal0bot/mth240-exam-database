import fs from 'node:fs';
import path from 'node:path';

interface QuizOption {
  label: string;
  latex: string;
  isCorrect?: boolean;
}

interface QuizQuestion {
  id: string;
  options: QuizOption[];
  correctOption?: string;
  correctAnswer?: string;
  finalAnswerLatex?: string;
  solutionSteps?: Array<unknown>;
}

interface MidtermQuizData {
  activitiesQuiz: {
    quiz: {
      questions: QuizQuestion[];
    };
  };
  preReqWarmupQuiz: {
    questions: QuizQuestion[];
  };
}

const DATA_FILE = path.join(process.cwd(), 'src', 'data', 'midtermReviewQuizzes.json');

function normalizeLatex(value: string): string {
  return value
    .replace(/\s+/g, '')
    .replace(/\\,/g, '')
    .replace(/\+C$/i, '')
    .toLowerCase();
}

function assertQuestionIntegrity(question: QuizQuestion, context: string): string[] {
  const issues: string[] = [];
  const correctLabel = question.correctOption ?? question.correctAnswer;

  if (!Array.isArray(question.options) || question.options.length === 0) {
    issues.push(`${context}: options must be a non-empty array`);
    return issues;
  }

  const labels = question.options.map((option) => option.label);
  const uniqueLabels = new Set(labels);
  if (labels.length !== uniqueLabels.size) {
    issues.push(`${context}: option labels must be unique`);
  }

  if (!correctLabel) {
    issues.push(`${context}: missing correct option label`);
  } else if (!uniqueLabels.has(correctLabel)) {
    issues.push(`${context}: correct label "${correctLabel}" does not exist in options`);
  }

  const flaggedOptions = question.options.filter((option) => option.isCorrect === true);
  if (flaggedOptions.length > 0) {
    if (flaggedOptions.length !== 1) {
      issues.push(`${context}: expected exactly one option with isCorrect=true`);
    } else if (flaggedOptions[0].label !== correctLabel) {
      issues.push(
        `${context}: isCorrect option "${flaggedOptions[0].label}" does not match correct label "${correctLabel}"`
      );
    }
  }

  if (question.finalAnswerLatex && correctLabel) {
    const option = question.options.find((item) => item.label === correctLabel);
    if (!option) {
      issues.push(`${context}: missing option data for correct label "${correctLabel}"`);
    } else {
      const optionNormalized = normalizeLatex(option.latex);
      const finalNormalized = normalizeLatex(question.finalAnswerLatex);
      const bothDivergence =
        optionNormalized.includes('diverge') && finalNormalized.includes('diverge');
      if (!bothDivergence && optionNormalized !== finalNormalized) {
        issues.push(
          `${context}: finalAnswerLatex does not match correct option (${correctLabel})`
        );
      }
    }
  }

  if (!Array.isArray(question.solutionSteps) || question.solutionSteps.length === 0) {
    issues.push(`${context}: solutionSteps must be present and non-empty`);
  }

  return issues;
}

function main() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  const data = JSON.parse(raw) as MidtermQuizData;

  const allQuestions: Array<{ context: string; question: QuizQuestion }> = [];

  data.activitiesQuiz.quiz.questions.forEach((question, index) => {
    allQuestions.push({
      context: `activitiesQuiz.questions[${index}] (${question.id})`,
      question,
    });
  });

  data.preReqWarmupQuiz.questions.forEach((question, index) => {
    allQuestions.push({
      context: `preReqWarmupQuiz.questions[${index}] (${question.id})`,
      question,
    });
  });

  const seenIds = new Set<string>();
  const issues: string[] = [];

  for (const { context, question } of allQuestions) {
    if (!question.id) {
      issues.push(`${context}: missing question id`);
    } else if (seenIds.has(question.id)) {
      issues.push(`${context}: duplicate question id "${question.id}"`);
    } else {
      seenIds.add(question.id);
    }

    issues.push(...assertQuestionIntegrity(question, context));
  }

  if (issues.length > 0) {
    console.error(`Quiz integrity validation failed (${issues.length} issues):`);
    issues.forEach((issue) => console.error(`- ${issue}`));
    process.exit(1);
  }

  console.log(`Quiz integrity validation passed (${allQuestions.length} questions checked).`);
}

main();
