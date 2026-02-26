import { describe, expect, it } from 'vitest';
import { normalizeQuestionRecord, normalizeQuestionText } from '../lib/questionContentNormalizer';

describe('questionContentNormalizer', () => {
  it('maps legacy question keys to frontend canonical keys', () => {
    const normalized = normalizeQuestionRecord({
      id: 'q-1',
      text: 'Evaluate \\[x^2\\]',
      solution: 'Use \\$x^2\\$',
      answer: 'x^2',
      topic: 'integration_by_parts',
      question_num: '3',
      subparts: [{ num: 'a', text: 'part text', solution: 'part sol' }],
    });

    expect(normalized.question_text).toContain('$$x^2$$');
    expect(normalized.solution_steps).toContain('$x^2$');
    expect(normalized.topic_id).toBe('integration_by_parts');
    expect(normalized.question_number).toBe('3');
    expect(normalized.subparts_json).toContain('"number":"a"');
  });

  it('normalizes escaped newlines without breaking latex commands', () => {
    const normalized = normalizeQuestionText('Line 1\\\\nLine 2 with \\\\neq 0');
    expect(normalized).toContain('Line 1\nLine 2');
    expect(normalized).toContain('\\neq 0');
  });
});

