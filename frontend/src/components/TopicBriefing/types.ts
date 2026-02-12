// types.ts - Generic TypeScript interfaces for topic briefing content
// Mirrors the structure used by IBP but generalized for all topics

export interface TopicContent {
  topic_id: string;
  meta: TopicMeta;
  patterns: TopicPattern[];
  study_strategy?: {
    decision_tree?: DecisionTreeStep[];
    professor_tips?: string[];
  };
  confidence_checklist: string[];
}

export interface TopicMeta {
  display_name: string;
  course_context: string;
  professor_methodology: string;
  core_formula: string;
  description: string;
}

export interface Pitfall {
  name: string;
  description: string;
}

export interface EfficiencyTrick {
  name: string;
  trigger: string;
  steps?: string[];
  description?: string;
  manipulation_toolbox?: string[];
}

export interface WorkedExample {
  title: string;
  problem_latex: string;
  context_source?: string;
  solution_steps: Array<{
    step?: number;
    action: string;
    reasoning?: string;
    latex: string;
  }>;
}

export interface RelatedQuestion {
  question_id: string;
  exam_year: string;
  question_number: number;
  preview_latex: string;
  difficulty: number; // 1-5, validated at runtime by Zod schema
}

/**
 * TopicPattern represents a single pattern within a topic.
 *
 * NOTE: When using with raw JSON data, always pass through normalizePattern()
 * from schemas.ts first. This ensures:
 * - pitfalls/common_pitfalls are normalized to pitfalls
 * - Optional arrays have consistent defaults
 */
export interface TopicPattern {
  id: string;
  name: string;
  recognition_signal: string;
  canonical_forms: string[];
  logic: string;
  efficiency_trick?: EfficiencyTrick;
  /**
   * Pitfalls for this pattern. After normalization via normalizePattern(),
   * this will contain both 'pitfalls' and 'common_pitfalls' from source data.
   */
  pitfalls?: Pitfall[];
  /**
   * @deprecated Use 'pitfalls' instead. This field is normalized into 'pitfalls'
   * by the normalizePattern() function in schemas.ts.
   */
  common_pitfalls?: Pitfall[];
  worked_example?: WorkedExample;
  related_questions?: RelatedQuestion[];
}

export interface DecisionTreeStep {
  step: number;
  question: string;
  yes?: string;
  no?: string;
}

export interface ColorScheme {
  id: string;
  color: string;
  borderColor: string;
  bgColor: string;
  bgLight: string;
  iconColor: string;
}

// Rotating color schemes for patterns (supports up to 4 patterns)
export const COLOR_SCHEMES: ColorScheme[] = [
  {
    id: 'red',
    color: 'text-stamp-red',
    borderColor: 'border-stamp-red',
    bgColor: 'bg-red-50',
    bgLight: 'bg-red-50/80',
    iconColor: 'text-stamp-red',
  },
  {
    id: 'navy',
    color: 'text-blueprint-navy',
    borderColor: 'border-blueprint-navy',
    bgColor: 'bg-blue-50',
    bgLight: 'bg-blue-50/80',
    iconColor: 'text-blueprint-navy',
  },
  {
    id: 'yellow',
    color: 'text-yellow-700',
    borderColor: 'border-yellow-600',
    bgColor: 'bg-yellow-50',
    bgLight: 'bg-yellow-50/80',
    iconColor: 'text-yellow-700',
  },
  {
    id: 'purple',
    color: 'text-purple-700',
    borderColor: 'border-purple-600',
    bgColor: 'bg-purple-50',
    bgLight: 'bg-purple-50/80',
    iconColor: 'text-purple-700',
  },
];

export function getColorScheme(index: number): ColorScheme {
  return COLOR_SCHEMES[index % COLOR_SCHEMES.length];
}
