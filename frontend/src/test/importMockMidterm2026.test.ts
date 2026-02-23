import { describe, expect, it } from 'vitest';
import {
  normalizeMockMidtermRows,
  type MockMidtermQuestionRow,
} from '../../../worker/scripts/import-mock-midterm-2026';

describe('mock midterm importer normalization', () => {
  it('preserves source labels and maps difficulty/topic/sections', () => {
    const rows: MockMidtermQuestionRow[] = [
      {
        exam: 'Mock Midterm ECE',
        question_num: '1',
        text: 'Evaluate $$\\int_0^1 x^2 \\, dx$$',
        solution: 'Step 1: Setup\nStep 2: Integrate',
        answer: '$$1/3$$',
        section: 'Trig Integrals',
        topic: 'Trig Integrals',
        techniques: ['trig_sub'],
        points: 8,
        difficulty: 'Hard',
      },
      {
        exam: 'Mock Midterm ECE',
        question_num: 'Bonus 1',
        text: 'Solve for y',
        solution: 'Use substitution',
        answer: 'y=2',
        section: 'Differential Equations',
        topic: 'Linear DE',
        points: 5,
        difficulty: 'Very Hard',
      },
    ];

    const normalized = normalizeMockMidtermRows(rows);

    expect(normalized.questions).toHaveLength(2);
    expect(normalized.questions[0].difficulty).toBe(4);
    expect(normalized.questions[1].difficulty).toBe(5);
    expect(normalized.questions[0].section).toBe('3.2');
    expect(normalized.questions[1].section).toBe('4.2');
    expect(normalized.questions[0].sourceSectionLabel).toBe('Trig Integrals');
    expect(normalized.questions[0].sourceTopicLabel).toBe('Trig Integrals');
    expect(normalized.questions[0].sourceDifficultyLabel).toBe('Hard');
    expect(normalized.questions[1].questionNumber).toBe('Bonus 1');
    expect(normalized.questions[1].id).toContain('bonus_01');
    expect(normalized.topics.length).toBeGreaterThanOrEqual(2);
  });
});
