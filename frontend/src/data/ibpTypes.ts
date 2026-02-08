// frontend/src/data/ibpTypes.ts

export interface IBPTypeContent {
  topic_id: string;
  meta: {
    display_name: string;
    course_context: string;
    professor_methodology: string;
    core_formula: string;
    description: string;
  };
  patterns: IBPTypePattern[];
  study_strategy: string[];
  confidence_checklist: string[];
}

export interface IBPTypePattern {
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
  pitfalls: Array<{
    name: string;
    description: string;
  }>;
  worked_example?: {
    title: string;
    problem_latex: string;
    solution_steps: Array<{
      action: string;
      latex: string;
    }>;
  };
}

export type IBPTypeId = 'type_1_reduction' | 'type_2_creation' | 'type_3_cyclic';

export const IBP_TYPES: Record<IBPTypeId, {
  id: IBPTypeId;
  shortName: string;
  name: string;
  icon: 'down-arrow' | 'swap' | 'circular';
  color: string;
  borderColor: string;
  bgColor: string;
  bgLight: string;
  iconColor: string;
}> = {
  type_1_reduction: {
    id: 'type_1_reduction',
    shortName: 'Type 1',
    name: 'Power Reduction',
    icon: 'down-arrow',
    color: 'text-stamp-red',
    borderColor: 'border-stamp-red',
    bgColor: 'bg-red-50',
    bgLight: 'bg-red-50/80',
    iconColor: 'text-stamp-red',
  },
  type_2_creation: {
    id: 'type_2_creation',
    shortName: 'Type 2',
    name: 'Algebraic Creation',
    icon: 'swap',
    color: 'text-blueprint-navy',
    borderColor: 'border-blueprint-navy',
    bgColor: 'bg-blue-50',
    bgLight: 'bg-blue-50/80',
    iconColor: 'text-blueprint-navy',
  },
  type_3_cyclic: {
    id: 'type_3_cyclic',
    shortName: 'Type 3',
    name: 'Cyclic (The Phoenix)',
    icon: 'circular',
    color: 'text-yellow-700',
    borderColor: 'border-yellow-600',
    bgColor: 'bg-yellow-50',
    bgLight: 'bg-yellow-50/80',
    iconColor: 'text-yellow-700',
  },
};

