/**
 * Technique Mastery Content Types
 *
 * Comprehensive learning content for integration and DE techniques.
 * Content generated from docs/technique-content-generation/
 */

// =============================================================================
// RECOGNITION TRAINING
// =============================================================================

export interface TechniqueRecognition {
  visualSignals: string[];
  verbalTriggers: string[];
  nonExamples: string[];
}

// =============================================================================
// ALGORITHM
// =============================================================================

export interface DecisionTreeNode {
  question: string;
  ifYes: string;
  ifNo: string;
}

export interface AlgorithmStep {
  stepNumber: number;
  instruction: string;
  pitfall: string;
  check: string;
}

export interface TechniqueAlgorithm {
  decisionTree: DecisionTreeNode[];
  steps: AlgorithmStep[];
  timeEstimate: '3-5 min' | '5-8 min' | '8-12 min' | '12-18 min';
}

// =============================================================================
// COMMON ERRORS
// =============================================================================

export interface CommonError {
  symptom: string;
  diagnosis: string;
  fix: string;
  example: string;
}

// =============================================================================
// WORKED EXAMPLES
// =============================================================================

export interface SolutionStep {
  step: number;
  math: string;
  explanation: string;
}

export interface WorkedExample {
  difficulty: 'Easy' | 'Medium' | 'Hard';
  problem: string;
  solution: SolutionStep[];
  keyInsight: string;
  timeEstimate: string;
}

// =============================================================================
// DRILL SETS
// =============================================================================

export interface RecognitionQuestion {
  integral: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface ExecutionProblem {
  problem: string;
  answer: string;
  hint: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface ManipulationTool {
  id: string;
  label: string;
  trigger: string;
  move: string;
  before: string;
  after: string;
  whyItWorks: string;
  duahAnchor?: string;
}

export interface GuidedCoachOption {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface GuidedCoachStep {
  prompt: string;
  options: GuidedCoachOption[];
  hint?: string;
}

export interface ExamStyleProblem {
  problem: string;
  context: string;
  primaryTechnique: string;
  secondaryTechniques: string[];
  coachSteps?: GuidedCoachStep[];
}

export interface DrillSets {
  recognitionDrill: {
    title: string;
    questions: RecognitionQuestion[];
  };
  executionDrill: {
    title: string;
    problems: ExecutionProblem[];
  };
  examStyleDrill: {
    title: string;
    problems: ExamStyleProblem[];
  };
}

// =============================================================================
// CHEAT SHEET
// =============================================================================

export interface CheatSheet {
  oneLiner: string;
  whenToUse: string[];
  formula: string;
  quickCheck: string;
}

// =============================================================================
// MASTERY CRITERIA
// =============================================================================

export interface MasteryCriteria {
  recognitionSpeed: string;
  executionSpeed: string;
  accuracyTarget: string;
  selfCheckQuestions: string[];
}

// =============================================================================
// MAIN TECHNIQUE CONTENT
// =============================================================================

export interface TechniqueContent {
  id: string;
  displayName: string;
  recognition: TechniqueRecognition;
  algorithm: TechniqueAlgorithm;
  manipulationToolbox: ManipulationTool[];
  commonErrors: CommonError[];
  workedExamples: WorkedExample[];
  drillSets: DrillSets;
  cheatSheet: CheatSheet;
  patternConnections: string[];
  masteryCriteria: MasteryCriteria;
}

// =============================================================================
// USER PROGRESS
// =============================================================================

export interface TechniqueProgress {
  techniqueId: string;
  recognitionDrillCompleted: boolean;
  recognitionDrillScore: number;
  executionDrillCompleted: boolean;
  executionDrillScore: number;
  examStyleDrillCompleted: boolean;
  examStyleDrillScore: number;
  workedExamplesViewed: string[];
  cheatSheetViewed: boolean;
  lastPracticedAt: string | null;
  masteryLevel: 'not-started' | 'learning' | 'practicing' | 'mastered';
}

// =============================================================================
// COMPONENT PROPS
// =============================================================================

export interface TechniqueMasteryCardProps {
  content: TechniqueContent;
  progress: TechniqueProgress;
  onStartRecognitionDrill: () => void;
  onStartExecutionDrill: () => void;
  onViewWorkedExample: (difficulty: 'Easy' | 'Medium' | 'Hard') => void;
}

export interface RecognitionDrillProps {
  content: TechniqueContent;
  onComplete: (score: number) => void;
  onExit: () => void;
}

export interface ExecutionDrillProps {
  content: TechniqueContent;
  onComplete: (score: number) => void;
  onExit: () => void;
}
