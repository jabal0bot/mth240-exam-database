import type { PatternTutorContent } from './patternTutor';

export interface WorkbenchRecognitionFlashcardFace {
  type?: string;
  text?: string;
  latex?: string;
}

export interface WorkbenchRecognitionFlashcard {
  front?: WorkbenchRecognitionFlashcardFace;
  back?: {
    title?: string;
    explanation?: string;
  };
}

export interface WorkbenchSpotItItem {
  prompt_latex?: string;
  is_match?: boolean;
  key_cue?: string;
  explanation?: string;
}

export interface WorkbenchRecognitionQuizItem {
  question?: string;
  choices?: string[];
  answer_index?: number;
  explanation?: string;
}

export interface WorkbenchRecognitionPhase {
  purpose?: string;
  gating?: {
    spot_it_min_percent_to_unlock_quiz?: number;
    spot_it_weight_percent?: number;
    quiz_weight_percent?: number;
    pass_min_percent?: number;
  };
  flashcards?: WorkbenchRecognitionFlashcard[];
  spot_it?: {
    instructions?: string;
    items?: WorkbenchSpotItItem[];
  };
  recognition_quiz?: {
    instructions?: string;
    items?: WorkbenchRecognitionQuizItem[];
  };
}

export interface WorkbenchStrategyStep {
  title?: string;
  instruction?: string;
  why?: string;
  how_to?: string[];
  common_errors?: string[];
  checkpoint?: {
    question?: string;
    answer?: string;
    explanation?: string;
  };
}

export interface WorkbenchStrategyPhase {
  purpose?: string;
  steps?: WorkbenchStrategyStep[];
}

export interface WorkbenchPracticeProblem {
  id?: string;
  difficulty?: string;
  source?: string;
  task?: string;
  prompt_latex?: string;
  solution?: {
    steps?: string[];
    final_answer_latex?: string;
    verification?: string;
  };
}

export interface WorkbenchPracticePhase {
  purpose?: string;
  pass_rule?: {
    correct_required?: number;
    unlock_progressive?: boolean;
  };
  difficulty_order?: string[];
  problem_cards?: WorkbenchPracticeProblem[];
}

export interface WorkbenchMasteryPhase {
  mastery_stamp?: {
    title?: string;
    pattern_id?: string;
  };
  unlock?: string;
  what_mastery_means?: string[];
  stats_shown_to_student?: string[];
}

export interface PatternWorkbenchContent {
  flow_alignment?: Record<string, unknown> | string;
  generated_content_notice?: string;
  phase_1_recognition?: WorkbenchRecognitionPhase;
  phase_2_strategy?: WorkbenchStrategyPhase;
  phase_3_practice?: WorkbenchPracticePhase;
  phase_4_mastery?: WorkbenchMasteryPhase;
}

export interface PatternVariantDrill {
  id?: string;
  type?: string;
  question_variant_1?: string;
  question_variant_2?: string;
  significance?: string;
  action_item?: string;
  workbench_drill_plan?: {
    use_in_phase_1_spot_it?: Array<{
      prompt?: string;
      label?: string;
      note?: string;
    }>;
    use_in_phase_2_strategy?: string;
    use_in_phase_3_practice?: string;
    student_check?: string;
  };
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: 'Very High' | 'High' | 'Medium' | 'Low' | string;
  estimated_time?: string;
  strategy: {
    step_1: string;
    step_2: string;
    step_3?: string;
    step_4?: string;
  };
  exam_references: string[];
  related_techniques?: string[];
  workbench?: PatternWorkbenchContent;
  variant_drills?: PatternVariantDrill[];
  tutor?: PatternTutorContent;
  source_meta?: {
    from_db_patterns: boolean;
    from_db_batch2: boolean;
    from_frontend_legacy: boolean;
    duah_mapped: boolean;
    conflicts: string[];
  };
}

export interface PatternWithProgress extends Pattern {
  recognitionAccuracy: number; // 0-100
  practiceCount: number;
  lastPracticed: string | null;
}

export type PatternPhase = 'recognition' | 'strategy' | 'practice' | 'mastery';
