// ============================================================================
// Midterm Review Lecture Analysis - TypeScript Types
// Generated from midtermReviewLecture.json and midtermReviewQuizzes.json
// ============================================================================

// ----------------------------------------------------------------------------
// Metadata & Educational Design
// ----------------------------------------------------------------------------

export interface LectureMetadata {
  course: string;
  document: string;
  totalActivities: number;
  topicsCovered: string[];
  sources: string[];
}

export interface EducationalDesign {
  learningObjectives: string[];
  reviewAndPrereqs: ReviewPrereqItem[];
  conceptMap: ConceptMapV2;
}

// ----------------------------------------------------------------------------
// Prerequisites & Calculus I Review
// ----------------------------------------------------------------------------

export interface CalculusOneIntegralTemplate {
  label: string;
  katex: string;
  notes?: string;
  whenStudentsNeedIt: string;
}

export interface DerivativeRecallItem {
  functionLatex: string;
  derivativeLatex: string;
}

export interface StudentQuestion {
  question: string;
  answer: string;
}

export interface CalculusOneDerivativeRecall {
  purpose: string;
  derivatives: DerivativeRecallItem[];
  commonStudentQuestionsToPreempt: StudentQuestion[];
}

export interface IntegralRecallItem {
  label: string;
  katex: string;
}

export interface ActivityConnection {
  connectsTo: string;
  explain: string;
}

export interface CalculusOneIntegralRecall {
  purpose: string;
  integrals: IntegralRecallItem[];
  highValueConnectionsToActivities: ActivityConnection[];
}

export interface PrerequisiteKnowledge {
  calculusOneIntegralsExpected: CalculusOneIntegralTemplate[];
  calculusOneDerivativeRecall: CalculusOneDerivativeRecall;
  calculusOneIntegralRecall: CalculusOneIntegralRecall;
}

export interface ReviewAndPrereqs {
  sourceSection: {
    title: string;
    locationInPdf: {
      withoutAnswersPdf: {
        sectionNames: string[];
        pageHints: string[];
      };
    };
  };
  studentPurpose: {
    plainEnglish: string;
    whyItMatters: string[];
    howToUseOnArkived: string[];
  };
  prerequisiteKnowledge: PrerequisiteKnowledge;
}

// NEW: Review prerequisite item (array format for v2)
export interface ReviewPrereqItem {
  topic: string;
  whatToKnow: string[];  // LaTeX formulas
  whyItMatters: string;
}

// NEW: Concept map is now Record<string, string[]>
export type ConceptMapV2 = Record<string, string[]>;

export interface ConceptMapEntry {
  summary: string;
  whyItMatters: string;
  prerequisites: string[];
  connectedTo: string[];
  professorTips: string[];
}

// ----------------------------------------------------------------------------
// Worked Examples (Activities)
// ----------------------------------------------------------------------------

export interface PatternHint {
  title: string;
  katex: string;
}

export interface EducationalNotes {
  conceptDemonstrated: string;
  keyInsight: string;
  commonMisconception: string;
  professorEmphasis: string;
}

export interface SolutionStep {
  stepNumber: number;
  action: string;
  latex: string;
  explanation: string;
  keyConcept: string;
  watchOutFor: string;
}

export interface WorkedExample {
  id: string;
  activityNumber: number;
  title: string;
  patternHint?: PatternHint;
  topics: string[];
  questionLatex: string;
  questionText?: string;
  prompt?: string;
  stem?: string;
  educationalNotes: EducationalNotes;
  solutionStrategy: string;
  steps: SolutionStep[];
  finalAnswerLatex: string;
  commonPitfalls: string[];
  professorSolution: string;
  tricksToMakeItFaster: string[];
  part?: string; // For activities with multiple parts (e.g., 9a, 9b)
}

// ----------------------------------------------------------------------------
// Algebraic Manipulation
// ----------------------------------------------------------------------------

export interface AlgebraicTechnique {
  name: string;
  whenToUse: string;
  howItWorks: string[];
  whyStudentsStruggle: string;
  practiceRecommendation: string;
}

export interface CommonMistake {
  mistake: string;
  whyItsWrong: string;
  fix: string;
  preventionStrategy: string;
}

export interface AlgebraicManipulation {
  techniques: AlgebraicTechnique[];
  commonMistakes: Array<CommonMistake | string>;
}

// ----------------------------------------------------------------------------
// Exam Strategy
// ----------------------------------------------------------------------------

export interface ExamStrategy {
  timeManagement: string[];
  questionPrioritization: string[];
  checkingWork: string[];
}

// ----------------------------------------------------------------------------
// Main Lecture Data Interface
// ----------------------------------------------------------------------------

export interface MidtermReviewLecture {
  metadata: LectureMetadata;
  educationalDesign: EducationalDesign;
  workedExamples: WorkedExample[];
  algebraicManipulation: AlgebraicManipulation;
  examStrategy: ExamStrategy;
}

// ----------------------------------------------------------------------------
// Quiz Types
// ----------------------------------------------------------------------------

export interface QuizOption {
  label: string;
  latex: string;
  distractorReason?: string | null;
  isCorrect?: boolean;
  mistakeModel?: string;
}

export interface QuizSolutionStep {
  step: number;
  latex: string;
  explanation: string;
  keyConcept?: string;
  watchOutFor?: string;
}

export interface ActivityQuizQuestion {
  id: string;
  activity: number;
  questionType: string;
  prompt: string;
  promptLatex: string;
  questionLatex?: string;
  question?: string;
  stem?: string;
  title?: string;
  options: QuizOption[];
  correctOption: string;
  solutionSteps: QuizSolutionStep[];
  finalAnswerLatex: string;
}

export interface ActivityQuiz {
  title: string;
  instructions: string[];
  questions: ActivityQuizQuestion[];
}

export interface PreReqQuestion {
  id: string;
  questionNumber: number;
  questionLatex: string;
  promptLatex: string;
  options: QuizOption[];
  correctAnswer: string;
  solutionSteps: Array<{
    stepNumber: number;
    latex: string;
    explanation: string;
  }>;
  commonPitfalls: string[];
}

export interface PreReqWarmupQuiz {
  metadata: {
    title: string;
    purpose: string;
    recommendedTiming: string;
    skillsTested: string[];
  };
  questions: PreReqQuestion[];
}

export interface MidtermReviewQuiz {
  activitiesQuiz: {
    quiz: ActivityQuiz;
  };
  preReqWarmupQuiz: PreReqWarmupQuiz;
}

// ----------------------------------------------------------------------------
// Quiz State Management (for React components)
// ----------------------------------------------------------------------------

export interface QuizState {
  answers: Record<string, string>; // questionId -> selectedOptionId
  submitted: Record<string, boolean>; // questionId -> has been submitted
  showingResults: boolean;
  currentQuestionIndex: number;
  score: number;
}

export interface QuizResults {
  totalQuestions: number;
  correctAnswers: number;
  score: string; // e.g., "18/20"
  weakPoints: WeakPointAnalysis[];
}

export interface WeakPointAnalysis {
  topic: string;
  wrongCount: number;
  questions: string[]; // question IDs
}

// ----------------------------------------------------------------------------
// Topic Mapping (for navigation)
// ----------------------------------------------------------------------------

export interface TopicMapping {
  topicName: string;
  activityNumbers: number[];
  route: string; // e.g., "/course/:slug/topic/integration-by-parts"
}
