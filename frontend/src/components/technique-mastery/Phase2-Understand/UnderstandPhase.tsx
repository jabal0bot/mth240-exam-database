import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, CheckCircle } from 'lucide-react';
import { PhaseCard } from '../shared';
import AlgorithmStep from './AlgorithmStep';
import AlgorithmStepper from './AlgorithmStepper';
import ComprehensionQuiz from './ComprehensionQuiz';

interface AlgorithmStepData {
  id: number;
  title: string;
  instruction: string;
  latexContent?: string;
  commonError: {
    title: string;
    description: string;
    latexExample?: string;
  };
  verification: string;
}

interface ComprehensionQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  insight: string;
}

interface UnderstandPhaseProps {
  techniqueName: string;
  algorithmSteps: AlgorithmStepData[];
  comprehensionQuestions: ComprehensionQuestion[];
  onComplete: (score: number) => void;
}

export default function UnderstandPhase({
  techniqueName,
  algorithmSteps,
  comprehensionQuestions,
  onComplete,
}: UnderstandPhaseProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);

  const handleNext = () => {
    if (currentStep < algorithmSteps.length) {
      setCompletedSteps((prev) => [...new Set([...prev, currentStep])]);
      setCurrentStep((prev) => prev + 1);
    } else {
      setCompletedSteps((prev) => [...new Set([...prev, currentStep])]);
      setShowQuiz(true);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleStepClick = (step: number) => {
    setCurrentStep(step);
  };

  const handleQuizComplete = (score: number, total: number) => {
    const percentage = Math.round((score / total) * 100);
    setHasCompleted(true);
    onComplete(percentage);
  };

  const currentStepData = algorithmSteps.find((s) => s.id === currentStep);
  const allStepsCompleted = completedSteps.length >= algorithmSteps.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100/50 rounded-sm mb-4">
          <BookOpen className="w-4 h-4 text-amber-700" />
          <span className="font-condensed text-xs uppercase tracking-wider text-amber-700">
            Phase 2: Understand
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink-black mb-2">
          The {techniqueName} Algorithm
        </h2>
        <p className="text-pencil-gray max-w-lg mx-auto">
          Learn the step-by-step process. Each step includes common errors to watch for and verification checks to ensure you're on track.
        </p>
      </div>

      {/* Stepper */}
      <AlgorithmStepper
        steps={algorithmSteps.map((s) => ({ id: s.id, title: s.title }))}
        currentStep={currentStep}
        completedSteps={completedSteps}
        onStepClick={handleStepClick}
      />

      {/* Main Content */}
      <PhaseCard isActive={true}>
        {!showQuiz && currentStepData ? (
          <AlgorithmStep
            stepNumber={currentStepData.id}
            totalSteps={algorithmSteps.length}
            title={currentStepData.title}
            instruction={currentStepData.instruction}
            latexContent={currentStepData.latexContent}
            commonError={currentStepData.commonError}
            verification={currentStepData.verification}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />
        ) : showQuiz && !hasCompleted ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-6">
              <h3 className="font-serif text-xl font-semibold text-ink-black mb-2">
                Comprehension Check
              </h3>
              <p className="text-sm text-pencil-gray">
                Answer these questions to verify your understanding of the algorithm.
              </p>
            </div>
            <ComprehensionQuiz
              questions={comprehensionQuestions}
              onComplete={handleQuizComplete}
            />
          </motion.div>
        ) : hasCompleted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full bg-forest-green/20 text-forest-green flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-ink-black mb-2">
              Algorithm Mastered!
            </h3>
            <p className="text-pencil-gray mb-6">
              You've completed the understanding phase. You're ready to practice with real problems.
            </p>
          </motion.div>
        ) : null}
      </PhaseCard>

      {/* Continue Button */}
      {allStepsCompleted && !showQuiz && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <button
            onClick={() => setShowQuiz(true)}
            className="px-6 py-3 bg-amber-600 text-white rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-amber-700 transition-colors flex items-center gap-2"
          >
            Take Comprehension Quiz
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
