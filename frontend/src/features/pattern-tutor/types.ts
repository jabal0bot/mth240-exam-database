export type TutorDecisionOption = {
  id: string;
  text: string;
  isCorrect: boolean;
  whyCorrect: string;
  whyWrong: string;
};

export type TutorDecisionStep = {
  id: string;
  prompt: string;
  examCue: string;
  options: TutorDecisionOption[];
  duahAnchor: string;
};

export type DuahSource = {
  lecture: string;
  section: string;
  notes: string;
};

export type PatternTutorContent = {
  pattern_id: string;
  duah_source: DuahSource;
  exam_cues: string[];
  decision_steps: TutorDecisionStep[];
  common_mistakes: string[];
  fast_checks: string[];
};

export type PatternTutorDataset = {
  schema_version: string;
  source_policy: 'duah-first';
  patterns: PatternTutorContent[];
};

export type SupplementalExample = {
  pattern_id: string;
  role: 'supplemental_only';
  override_allowed: false;
  source_name: string;
  source_url: string;
  examples: string[];
  conflict_check: string;
};

export type SupplementalDataset = {
  schema_version: string;
  source_policy: 'duah-first';
  patterns: SupplementalExample[];
};
