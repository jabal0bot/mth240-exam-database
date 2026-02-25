import { describe, expect, it } from 'vitest';
import lecture from '../data/midtermReviewLecture.json';
import lectureMock from '../data/mockMidtermReviewLecture_premium_v2.json';
import quiz from '../data/midtermReviewQuizzes.json';
import quizMock from '../data/mockMidtermReviewQuizzes.json';

type UnknownRecord = Record<string, unknown>;

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

describe('midterm content contract', () => {
  const lectureFiles = [
    { name: 'midtermReviewLecture.json', data: lecture },
    { name: 'mockMidtermReviewLecture_premium_v2.json', data: lectureMock },
  ];

  const quizFiles = [
    { name: 'midtermReviewQuizzes.json', data: quiz },
    { name: 'mockMidtermReviewQuizzes.json', data: quizMock },
  ];

  it('requires canonical worked example question fields', () => {
    for (const entry of lectureFiles) {
      const worked = Array.isArray((entry.data as UnknownRecord).workedExamples)
        ? ((entry.data as UnknownRecord).workedExamples as UnknownRecord[])
        : [];
      expect(worked.length, `${entry.name} must contain workedExamples`).toBeGreaterThan(0);

      worked.forEach((example, index) => {
        expect(asTrimmedString(example.id), `${entry.name} workedExamples[${index}].id`).not.toBe('');
        expect(asTrimmedString(example.title), `${entry.name} workedExamples[${index}].title`).not.toBe('');
        expect(asTrimmedString(example.questionText), `${entry.name} workedExamples[${index}].questionText`).not.toBe('');
        expect(asTrimmedString(example.questionLatex), `${entry.name} workedExamples[${index}].questionLatex`).not.toBe('');
        expect(asTrimmedString(example.finalAnswerLatex), `${entry.name} workedExamples[${index}].finalAnswerLatex`).not.toBe('');

        const steps = Array.isArray(example.steps) ? (example.steps as UnknownRecord[]) : [];
        expect(steps.length, `${entry.name} workedExamples[${index}].steps`).toBeGreaterThan(0);
        steps.forEach((step, stepIndex) => {
          expect(asTrimmedString(step.action), `${entry.name} workedExamples[${index}].steps[${stepIndex}].action`).not.toBe('');
          expect(asTrimmedString(step.explanation), `${entry.name} workedExamples[${index}].steps[${stepIndex}].explanation`).not.toBe('');
        });
      });
    }
  });

  it('requires canonical quiz prompt fields', () => {
    for (const entry of quizFiles) {
      const questions = (((entry.data as UnknownRecord).activitiesQuiz as UnknownRecord)?.quiz as UnknownRecord)
        ?.questions as UnknownRecord[] | undefined;
      const list = Array.isArray(questions) ? questions : [];
      expect(list.length, `${entry.name} must contain quiz questions`).toBeGreaterThan(0);

      list.forEach((question, index) => {
        expect(asTrimmedString(question.id), `${entry.name} questions[${index}].id`).not.toBe('');
        expect(asTrimmedString(question.prompt), `${entry.name} questions[${index}].prompt`).not.toBe('');
        expect(asTrimmedString(question.promptLatex), `${entry.name} questions[${index}].promptLatex`).not.toBe('');

        const options = Array.isArray(question.options) ? (question.options as UnknownRecord[]) : [];
        expect(options.length, `${entry.name} questions[${index}].options`).toBeGreaterThan(1);
      });
    }
  });
});
