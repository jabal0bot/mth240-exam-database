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

export interface TopicPattern {
  id: string;
  name: string;
  recognition_signal: string;
  canonical_forms: string[];
  logic: string;
  efficiency_trick?: {
    name: string;
    trigger: string;
    steps?: string[];
    description?: string;
    manipulation_toolbox?: string[];
  };
  pitfalls?: Array<{
    name: string;
    description: string;
  }>;
  // Some JSONs use common_pitfalls instead of pitfalls
  common_pitfalls?: Array<{
    name: string;
    description: string;
  }>;
  worked_example?: {
    title: string;
    problem_latex: string;
    context_source?: string;
    source?: QuestionSource;
    manipulation_hint?: ManipulationHint;
    solution_steps: Array<{
      step?: number;
      action: string;
      reasoning?: string;
      latex: string;
      source?: QuestionSource;
    }>;
  };
  manipulation_hint?: ManipulationHint;
}

export interface ManipulationHint {
  reason: string;
  toolbox_route?: string;
}

export type QuestionSourceType = 'midterm' | 'prof' | 'generated';

export interface QuestionSource {
  type: QuestionSourceType;
  exam_ref?: string;
  lecture_ref?: string;
  professor_name?: string;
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
    id: 'brass',
    color: 'text-amber-800',
    borderColor: 'border-amber-700',
    bgColor: 'bg-amber-100/70',
    bgLight: 'bg-amber-100/40',
    iconColor: 'text-amber-800',
  },
  {
    id: 'graphite',
    color: 'text-slate-700',
    borderColor: 'border-slate-600',
    bgColor: 'bg-slate-100/70',
    bgLight: 'bg-slate-100/40',
    iconColor: 'text-slate-700',
  },
];

export function getColorScheme(index: number): ColorScheme {
  return COLOR_SCHEMES[index % COLOR_SCHEMES.length];
}
