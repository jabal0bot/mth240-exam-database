import { describe, expect, it } from 'vitest';
import { normalizeMidtermLectureContent, normalizeMidtermQuizContent } from '../lib/midtermContentNormalizer';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../types/midtermReview';

describe('midterm content normalizer strict contract', () => {
  it('falls back when worked example is missing questionText', () => {
    const bad = {
      workedExamples: [
        {
          id: 'x',
          activityNumber: 1,
          title: 'Bad',
          topics: ['A'],
          questionText: '',
          questionLatex: '\\int x dx',
          educationalNotes: {
            conceptDemonstrated: 'a',
            keyInsight: 'b',
            commonMisconception: 'c',
            professorEmphasis: 'd',
          },
          solutionStrategy: 's',
          steps: [
            {
              stepNumber: 1,
              action: 'Do',
              latex: 'x',
              explanation: 'why',
              keyConcept: 'k',
              watchOutFor: 'w',
            },
          ],
          finalAnswerLatex: 'x',
          commonPitfalls: [],
          professorSolution: 'p',
          tricksToMakeItFaster: [],
        },
      ],
    } as unknown as MidtermReviewLecture;

    const normalized = normalizeMidtermLectureContent(bad);
    expect(normalized.workedExamples[0]?.questionText).toBe('Not available');
  });

  it('throws when quiz question is missing required promptLatex', () => {
    const bad = {
      activitiesQuiz: {
        quiz: {
          questions: [
            {
              id: 'q1',
              activity: 1,
              questionType: 'MCQ',
              prompt: 'Choose',
              promptLatex: '',
              options: [
                { label: 'A', latex: '1' },
                { label: 'B', latex: '2' },
              ],
              correctOption: 'A',
              solutionSteps: [{ step: 1, latex: '1', explanation: 'ok' }],
              finalAnswerLatex: '1',
            },
          ],
        },
      },
      preReqWarmupQuiz: { questions: [] },
    } as unknown as MidtermReviewQuiz;

    expect(() => normalizeMidtermQuizContent(bad)).toThrow(/promptLatex/i);
  });
});
