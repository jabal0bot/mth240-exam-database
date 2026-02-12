import { describe, expect, it } from 'vitest';
import {
  validateTopicContent,
  normalizeTopicContent,
  safeValidateTopicContent,
  topicPatternSchema,
} from '../components/TopicBriefing/schemas';

describe('Topic Content Schema Validation', () => {
  const validTopicContent = {
    topic_id: 'test_topic',
    meta: {
      display_name: 'Test Topic',
      course_context: 'Test context',
      professor_methodology: 'Test methodology',
      core_formula: '\\int x \\, dx',
      description: 'Test description',
    },
    patterns: [
      {
        id: 'pattern_1',
        name: 'Test Pattern',
        recognition_signal: 'Look for x squared',
        canonical_forms: ['x^2', 'x^3'],
        logic: 'The logic is simple',
      },
    ],
    confidence_checklist: ['I can do this', 'I can do that'],
  };

  describe('validateTopicContent', () => {
    it('validates correct topic content', () => {
      const result = validateTopicContent(validTopicContent);
      expect(result.topic_id).toBe('test_topic');
      expect(result.patterns).toHaveLength(1);
    });

    it('throws on invalid content', () => {
      const invalidContent = { ...validTopicContent, topic_id: undefined };
      expect(() => validateTopicContent(invalidContent)).toThrow();
    });

    it('throws on missing required fields', () => {
      const incompleteContent = { topic_id: 'test' };
      expect(() => validateTopicContent(incompleteContent)).toThrow();
    });
  });

  describe('safeValidateTopicContent', () => {
    it('returns success for valid content', () => {
      const result = safeValidateTopicContent(validTopicContent);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.topic_id).toBe('test_topic');
      }
    });

    it('returns failure for invalid content', () => {
      const result = safeValidateTopicContent({ invalid: true });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors).toBeDefined();
      }
    });
  });

  describe('normalizeTopicContent', () => {
    it('normalizes patterns with common_pitfalls', () => {
      const contentWithCommonPitfalls = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            common_pitfalls: [
              { name: 'Mistake 1', description: 'Description 1' },
            ],
          },
        ],
      };

      const validated = validateTopicContent(contentWithCommonPitfalls);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.patterns[0].pitfalls).toHaveLength(1);
      expect(normalized.patterns[0].pitfalls?.[0].name).toBe('Mistake 1');
    });

    it('normalizes patterns with empty optional fields', () => {
      const validated = validateTopicContent(validTopicContent);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.patterns[0].related_questions).toEqual([]);
      expect(normalized.study_strategy?.decision_tree).toEqual([]);
    });

    it('preserves existing pitfalls when common_pitfalls is missing', () => {
      const contentWithPitfalls = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            pitfalls: [{ name: 'Pitfall 1', description: 'Description 1' }],
          },
        ],
      };

      const validated = validateTopicContent(contentWithPitfalls);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.patterns[0].pitfalls).toHaveLength(1);
    });
  });

  describe('pattern schema', () => {
    it('accepts valid pattern with all fields', () => {
      const validPattern = {
        id: 'test_pattern',
        name: 'Test Pattern',
        recognition_signal: 'Signal',
        canonical_forms: ['form1', 'form2'],
        logic: 'Logic here',
        efficiency_trick: {
          name: 'Quick Trick',
          trigger: 'When you see x',
          steps: ['Step 1', 'Step 2'],
        },
        pitfalls: [{ name: 'Mistake', description: 'Description' }],
        worked_example: {
          title: 'Example',
          problem_latex: 'x^2',
          solution_steps: [
            { action: 'Do this', latex: 'x^2' },
          ],
        },
        related_questions: [
          {
            question_id: 'q1',
            exam_year: '2024',
            question_number: 1,
            preview_latex: 'x^2',
            difficulty: 3,
          },
        ],
      };

      const result = topicPatternSchema.safeParse(validPattern);
      expect(result.success).toBe(true);
    });

    it('accepts valid pattern with minimal fields', () => {
      const minimalPattern = {
        id: 'minimal',
        name: 'Minimal',
        recognition_signal: 'Signal',
        canonical_forms: [],
        logic: 'Logic',
      };

      const result = topicPatternSchema.safeParse(minimalPattern);
      expect(result.success).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('handles empty arrays correctly', () => {
      const contentWithEmptyArrays = {
        ...validTopicContent,
        patterns: [],
        confidence_checklist: [],
      };

      const result = validateTopicContent(contentWithEmptyArrays);
      expect(result.patterns).toEqual([]);
      expect(result.confidence_checklist).toEqual([]);
    });

    it('handles difficulty values 1-5', () => {
      const patternWithDifficulty = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            related_questions: [
              {
                question_id: 'q1',
                exam_year: '2024',
                question_number: 1,
                preview_latex: 'x',
                difficulty: 5,
              },
            ],
          },
        ],
      };

      const result = validateTopicContent(patternWithDifficulty);
      expect(result.patterns[0].related_questions?.[0].difficulty).toBe(5);
    });

    it('rejects difficulty outside 1-5 range', () => {
      const patternWithInvalidDifficulty = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            related_questions: [
              {
                question_id: 'q1',
                exam_year: '2024',
                question_number: 1,
                preview_latex: 'x',
                difficulty: 10,
              },
            ],
          },
        ],
      };

      expect(() => validateTopicContent(patternWithInvalidDifficulty)).toThrow();
    });

    it('prefers pitfalls over common_pitfalls when both exist', () => {
      const contentWithBoth = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            pitfalls: [{ name: 'Primary Pitfall', description: 'Primary desc' }],
            common_pitfalls: [{ name: 'Common Pitfall', description: 'Common desc' }],
          },
        ],
      };

      const validated = validateTopicContent(contentWithBoth);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.patterns[0].pitfalls).toHaveLength(1);
      expect(normalized.patterns[0].pitfalls?.[0].name).toBe('Primary Pitfall');
    });

    it('handles null common_pitfalls gracefully', () => {
      const contentWithNullCommonPitfalls = {
        ...validTopicContent,
        patterns: [
          {
            ...validTopicContent.patterns[0],
            common_pitfalls: undefined,
          },
        ],
      };

      const validated = validateTopicContent(contentWithNullCommonPitfalls);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.patterns[0].pitfalls).toEqual([]);
    });
  });

  describe('study strategy normalization', () => {
    it('normalizes missing study_strategy with defaults', () => {
      const contentWithoutStrategy = {
        ...validTopicContent,
        study_strategy: undefined,
      };

      const validated = validateTopicContent(contentWithoutStrategy);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.study_strategy).toEqual({
        decision_tree: [],
        professor_tips: [],
      });
    });

    it('preserves existing study_strategy fields', () => {
      const contentWithStrategy = {
        ...validTopicContent,
        study_strategy: {
          decision_tree: [{ step: 1, question: 'Test?' }],
          professor_tips: ['Tip 1'],
        },
      };

      const validated = validateTopicContent(contentWithStrategy);
      const normalized = normalizeTopicContent(validated);

      expect(normalized.study_strategy?.decision_tree).toHaveLength(1);
      expect(normalized.study_strategy?.professor_tips).toHaveLength(1);
    });
  });
});
