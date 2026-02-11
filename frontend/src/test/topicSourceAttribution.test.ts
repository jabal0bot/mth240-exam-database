import { describe, expect, it } from 'vitest';
import { resolveQuestionSource } from '../components/TopicBriefing/sourceAttribution';

describe('topic source attribution', () => {
  it('uses explicit midterm reference labels', () => {
    const result = resolveQuestionSource({
      type: 'midterm',
      exam_ref: 'Winter 2025 Midterm 1',
    });

    expect(result).toEqual({
      kind: 'midterm',
      label: 'Winter 2025 Midterm 1',
    });
  });

  it('infers Duah lecture badge from LN context', () => {
    const result = resolveQuestionSource(undefined, 'LN_07 Example');

    expect(result).toEqual({
      kind: 'prof',
      label: 'Lecture 7 · Prof. F. K. Duah',
    });
  });

  it('falls back to Practice Question for generated content', () => {
    const result = resolveQuestionSource(undefined, 'Standard Even Case');

    expect(result).toEqual({
      kind: 'generated',
      label: 'Practice Question',
    });
  });
});

