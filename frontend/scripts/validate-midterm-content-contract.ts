#!/usr/bin/env tsx
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

interface ValidationIssue {
  file: string;
  path: string;
  message: string;
}

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..', 'src', 'data');
const FILES = {
  lecture: path.join(ROOT, 'midtermReviewLecture.json'),
  lectureMock: path.join(ROOT, 'mockMidtermReviewLecture_premium_v2.json'),
  quiz: path.join(ROOT, 'midtermReviewQuizzes.json'),
  quizMock: path.join(ROOT, 'mockMidtermReviewQuizzes.json'),
};

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8')) as unknown;
}

function isNonEmpty(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

function assertField(issues: ValidationIssue[], file: string, jsonPath: string, value: unknown): void {
  if (!isNonEmpty(value)) {
    issues.push({
      file: path.relative(process.cwd(), file),
      path: jsonPath,
      message: 'required non-empty string',
    });
  }
}

function validateLectureFile(file: string, issues: ValidationIssue[]): void {
  const data = readJson(file) as { workedExamples?: Array<Record<string, unknown>> };
  const worked = Array.isArray(data.workedExamples) ? data.workedExamples : [];

  if (worked.length === 0) {
    issues.push({ file: path.relative(process.cwd(), file), path: 'workedExamples', message: 'must contain at least one worked example' });
    return;
  }

  worked.forEach((example, index) => {
    const base = `workedExamples[${index}]`;
    assertField(issues, file, `${base}.id`, example.id);
    assertField(issues, file, `${base}.title`, example.title);
    assertField(issues, file, `${base}.questionText`, example.questionText);
    assertField(issues, file, `${base}.questionLatex`, example.questionLatex);
    assertField(issues, file, `${base}.solutionStrategy`, example.solutionStrategy);
    assertField(issues, file, `${base}.finalAnswerLatex`, example.finalAnswerLatex);

    const steps = Array.isArray(example.steps) ? (example.steps as Array<Record<string, unknown>>) : [];
    if (steps.length === 0) {
      issues.push({ file: path.relative(process.cwd(), file), path: `${base}.steps`, message: 'must contain at least one step' });
    }

    steps.forEach((step, stepIndex) => {
      const stepBase = `${base}.steps[${stepIndex}]`;
      assertField(issues, file, `${stepBase}.action`, step.action);
      assertField(issues, file, `${stepBase}.explanation`, step.explanation);
      assertField(issues, file, `${stepBase}.keyConcept`, step.keyConcept);
      assertField(issues, file, `${stepBase}.watchOutFor`, step.watchOutFor);
    });
  });
}

function validateQuizFile(file: string, issues: ValidationIssue[]): void {
  const data = readJson(file) as {
    activitiesQuiz?: { quiz?: { questions?: Array<Record<string, unknown>> } };
  };

  const questions = data.activitiesQuiz?.quiz?.questions;
  const list = Array.isArray(questions) ? questions : [];

  if (list.length === 0) {
    issues.push({ file: path.relative(process.cwd(), file), path: 'activitiesQuiz.quiz.questions', message: 'must contain at least one question' });
    return;
  }

  list.forEach((question, index) => {
    const base = `activitiesQuiz.quiz.questions[${index}]`;
    assertField(issues, file, `${base}.id`, question.id);
    assertField(issues, file, `${base}.prompt`, question.prompt);
    assertField(issues, file, `${base}.promptLatex`, question.promptLatex);
    assertField(issues, file, `${base}.correctOption`, question.correctOption);
    assertField(issues, file, `${base}.finalAnswerLatex`, question.finalAnswerLatex);

    const options = Array.isArray(question.options) ? (question.options as Array<Record<string, unknown>>) : [];
    if (options.length < 2) {
      issues.push({ file: path.relative(process.cwd(), file), path: `${base}.options`, message: 'must contain at least two options' });
    }

    options.forEach((option, optionIndex) => {
      assertField(issues, file, `${base}.options[${optionIndex}].label`, option.label);
      assertField(issues, file, `${base}.options[${optionIndex}].latex`, option.latex);
    });

    const steps = Array.isArray(question.solutionSteps)
      ? (question.solutionSteps as Array<Record<string, unknown>>)
      : [];
    if (steps.length === 0) {
      issues.push({ file: path.relative(process.cwd(), file), path: `${base}.solutionSteps`, message: 'must contain at least one solution step' });
    }
  });
}

function main(): void {
  const issues: ValidationIssue[] = [];

  validateLectureFile(FILES.lecture, issues);
  validateLectureFile(FILES.lectureMock, issues);
  validateQuizFile(FILES.quiz, issues);
  validateQuizFile(FILES.quizMock, issues);

  if (issues.length > 0) {
    console.error('Midterm content contract validation failed:\n');
    for (const issue of issues) {
      console.error(`- ${issue.file} :: ${issue.path} -> ${issue.message}`);
    }
    process.exit(1);
  }

  console.log('Midterm content contract validation passed.');
}

main();
