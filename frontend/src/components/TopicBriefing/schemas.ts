// schemas.ts - Zod schemas for runtime validation of topic content
import { z } from 'zod';
import type { TopicContent, TopicPattern } from './types';

// Related question schema
export const relatedQuestionSchema = z.object({
  question_id: z.string(),
  exam_year: z.string(),
  question_number: z.number(),
  preview_latex: z.string(),
  difficulty: z.number().min(1).max(5),
});

// Pitfall schema (normalized - handles both pitfalls and common_pitfalls)
export const pitfallSchema = z.object({
  name: z.string(),
  description: z.string(),
});

// Solution step schema
export const solutionStepSchema = z.object({
  step: z.number().optional(),
  action: z.string(),
  reasoning: z.string().optional(),
  latex: z.string(),
});

// Worked example schema
export const workedExampleSchema = z.object({
  title: z.string(),
  problem_latex: z.string(),
  context_source: z.string().optional(),
  solution_steps: z.array(solutionStepSchema),
});

// Efficiency trick schema
export const efficiencyTrickSchema = z.object({
  name: z.string(),
  trigger: z.string(),
  steps: z.array(z.string()).optional(),
  description: z.string().optional(),
  manipulation_toolbox: z.array(z.string()).optional(),
});

// Pattern schema (with normalized pitfalls)
export const topicPatternSchema = z.object({
  id: z.string(),
  name: z.string(),
  recognition_signal: z.string(),
  canonical_forms: z.array(z.string()),
  logic: z.string(),
  efficiency_trick: efficiencyTrickSchema.optional(),
  // Support both pitfalls and common_pitfalls, normalize to pitfalls
  pitfalls: z.array(pitfallSchema).optional(),
  common_pitfalls: z.array(pitfallSchema).optional(),
  worked_example: workedExampleSchema.optional(),
  related_questions: z.array(relatedQuestionSchema).optional(),
});

// Meta schema
export const topicMetaSchema = z.object({
  display_name: z.string(),
  course_context: z.string(),
  professor_methodology: z.string(),
  core_formula: z.string(),
  description: z.string(),
});

// Decision tree step schema
const decisionTreeBranchSchema = z.string().nullable().optional().transform((value) => value ?? undefined);

export const decisionTreeStepSchema = z.object({
  step: z.number(),
  question: z.string(),
  yes: decisionTreeBranchSchema,
  no: decisionTreeBranchSchema,
});

// Study strategy schema (supports both object and string array formats)
export const studyStrategySchema = z.union([
  z.object({
    decision_tree: z.array(decisionTreeStepSchema).optional(),
    professor_tips: z.array(z.string()).optional(),
  }),
  z.array(z.string()),
]);

// Main topic content schema
export const topicContentSchema = z.object({
  topic_id: z.string(),
  meta: topicMetaSchema,
  patterns: z.array(topicPatternSchema),
  study_strategy: studyStrategySchema.optional(),
  confidence_checklist: z.array(z.string()),
});

// Type inference from schemas
export type ValidatedTopicContent = z.infer<typeof topicContentSchema>;
export type ValidatedTopicPattern = z.infer<typeof topicPatternSchema>;
export type ValidatedTopicMeta = z.infer<typeof topicMetaSchema>;
export type ValidatedRelatedQuestion = z.infer<typeof relatedQuestionSchema>;

/**
 * Validate topic content at runtime
 * @param data - Raw JSON data to validate
 * @returns Validated data or throws error
 */
export function validateTopicContent(data: unknown): ValidatedTopicContent {
  return topicContentSchema.parse(data);
}

/**
 * Safe validation that returns result object
 * @param data - Raw JSON data to validate
 * @returns Object with success flag and either data or errors
 */
export function safeValidateTopicContent(
  data: unknown
): { success: true; data: ValidatedTopicContent } | { success: false; errors: z.ZodError } {
  const result = topicContentSchema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, errors: result.error };
}

/**
 * Normalize a pattern to use consistent property names
 * - Merges common_pitfalls into pitfalls
 * - Ensures all optional arrays have default values
 */
export function normalizePattern(pattern: ValidatedTopicPattern): TopicPattern {
  return {
    ...pattern,
    // Normalize pitfalls: use common_pitfalls as fallback, ensure array exists
    pitfalls: pattern.pitfalls ?? pattern.common_pitfalls ?? [],
    // Ensure optional fields have defaults
    efficiency_trick: pattern.efficiency_trick,
    worked_example: pattern.worked_example,
    related_questions: pattern.related_questions ?? [],
  };
}

/**
 * Normalize entire topic content
 * - Normalizes all patterns
 * - Ensures consistent structure
 */
export function normalizeTopicContent(content: ValidatedTopicContent): TopicContent {
  const normalizedStudyStrategy = Array.isArray(content.study_strategy)
    ? {
        decision_tree: [],
        professor_tips: content.study_strategy,
      }
    : content.study_strategy ?? { decision_tree: [], professor_tips: [] };

  return {
    ...content,
    patterns: content.patterns.map(normalizePattern),
    study_strategy: normalizedStudyStrategy,
  };
}
