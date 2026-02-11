import { describe, expect, it } from 'vitest';
import type { Pattern } from '../types/pattern';
import {
  buildGeneratedPatternQuestions,
  scorePatternQuestion,
  type PublicQuestion,
} from '../features/pattern-tutor/services/questionService';

const pattern: Pattern = {
  id: 'pattern_ibp_presub',
  name: 'Pre-Sub Integration by Parts',
  description: 'test',
  canonical_form_latex: '\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{\\sqrt{x}}dx',
  identification_signal: 'Transcendental expression contains sqrt(x)',
  frequency: 'High',
  strategy: {
    step_1: 'Set w = sqrt(x)',
    step_2: 'Rewrite and apply integration by parts',
  },
  exam_references: ['Exam A'],
  related_techniques: ['integration_by_parts'],
};

describe('question relevance scoring', () => {
  it('scores pattern-aligned questions higher than unrelated ones', () => {
    const aligned: PublicQuestion = {
      id: 'q-aligned',
      question_text: 'Evaluate integral with sqrt(x) and exponential terms',
      solution_steps: 'Use substitution w=sqrt(x), then integration by parts.',
      answer: 'ans',
      techniques: ['integration_by_parts'],
    };

    const unrelated: PublicQuestion = {
      id: 'q-unrelated',
      question_text: 'Compute a geometric series convergence interval.',
      solution_steps: 'Apply ratio test only.',
      answer: 'ans',
      techniques: ['series_ratio_test'],
    };

    const alignedScore = scorePatternQuestion(aligned, pattern);
    const unrelatedScore = scorePatternQuestion(unrelated, pattern);

    expect(alignedScore.relevanceScore).toBeGreaterThan(unrelatedScore.relevanceScore);
    expect(alignedScore.matchSignals).toContain('technique');
  });

  it('builds pattern-locked generated fallback questions', () => {
    const generated = buildGeneratedPatternQuestions(pattern, 'calc2', 2);
    expect(generated).toHaveLength(2);
    for (const question of generated) {
      expect(question.source).toBe('generated');
      expect(question.relevanceScore).toBe(1);
      expect(question.id).toContain('generated-pattern_ibp_presub');
    }
  });
});
