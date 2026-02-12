// Shared components
export { default as PhaseCard } from './shared/PhaseCard';
export { default as PhaseStepper } from './shared/PhaseStepper';
export type { Phase } from './shared/PhaseStepper';

// Phase 1: Recognize
export {
  Flashcard,
  FlashcardCarousel,
  SpotItGrid,
  RecognitionQuiz,
  RecognizePhase,
} from './Phase1-Recognize';

// Phase 2: Understand
export {
  AlgorithmStep,
  AlgorithmStepper,
  ComprehensionQuiz,
  UnderstandPhase,
} from './Phase2-Understand';

// Phase 3: Master
export {
  DifficultyTabs,
  ProblemCard,
  SelfAssessment,
  MasterPhase,
} from './Phase3-Master';

// Phase 4: Certified
export {
  MasteryStamp,
  StatsSummary,
  NextStepsPanel,
  CertifiedPhase,
} from './Phase4-Certified';

// Main Container
export { default as TechniqueMasteryContainer } from './TechniqueMasteryContainer';
