import type { PatternTutorContent } from './patternTutor';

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
