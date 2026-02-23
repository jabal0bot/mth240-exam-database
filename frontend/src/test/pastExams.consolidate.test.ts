import { describe, expect, it } from 'vitest';
import { consolidateExams } from '../components/archive/PastExamsSection';

describe('past exam consolidation', () => {
  it('keeps mock exams separate from merged real midterms', () => {
    const consolidated = consolidateExams([
      {
        id: 'm1',
        year: 2025,
        semester: 'Winter',
        exam_type: 'Midterm 1',
        total_points: 30,
        question_count: 3,
      },
      {
        id: 'm2',
        year: 2025,
        semester: 'Winter',
        exam_type: 'Midterm 2',
        total_points: 35,
        question_count: 4,
      },
      {
        id: 'mock-2026',
        year: 2026,
        semester: 'Winter',
        exam_type: 'Mock Midterm',
        total_points: 100,
        question_count: 10,
        is_mock: 1,
      },
    ]);

    const mergedRealMidterm = consolidated.find((exam) => exam.year === 2025);
    const mockMidterm = consolidated.find((exam) => exam.id === 'mock-2026');

    expect(consolidated).toHaveLength(2);
    expect(mergedRealMidterm?.question_count).toBe(7);
    expect(mergedRealMidterm?.total_points).toBe(65);
    expect(mockMidterm?.question_count).toBe(10);
    expect(mockMidterm?.exam_type).toBe('Mock Midterm');
  });
});
