import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useMidtermProgress } from '../lib/midtermProgress';

describe('midterm progress scope isolation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('stores lecture and mock progress in separate scoped keys', () => {
    const { result: lecture } = renderHook(() => useMidtermProgress('mth240', 'lecture-midterm'));
    const { result: mock } = renderHook(() => useMidtermProgress('mth240', 'mock-midterm-2026'));

    act(() => {
      lecture.current.markActivityViewed('activity-1');
      lecture.current.recordQuizAttempt('q-1', 'A', true);
    });

    expect(lecture.current.progress.totals.viewedActivities).toBe(1);
    expect(lecture.current.progress.totals.attemptedQuestions).toBe(1);

    expect(mock.current.progress.totals.viewedActivities).toBe(0);
    expect(mock.current.progress.totals.attemptedQuestions).toBe(0);

    act(() => {
      mock.current.markActivityViewed('mock-activity-1');
    });

    expect(lecture.current.progress.activities['mock-activity-1']).toBeUndefined();
    expect(mock.current.progress.activities['mock-activity-1']?.viewed).toBe(true);
    expect(window.localStorage.getItem('arkived:midterm-progress:v1:mth240:lecture-midterm')).toBeTruthy();
    expect(window.localStorage.getItem('arkived:midterm-progress:v1:mth240:mock-midterm-2026')).toBeTruthy();
  });
});
