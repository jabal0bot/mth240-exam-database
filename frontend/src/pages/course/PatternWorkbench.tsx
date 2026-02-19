// PatternWorkbench.tsx - Full implementation with Blueprint Table aesthetic
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { usePatternProgress, type PatternPhase } from '../../hooks/usePatternProgress';
import { fetchPatternWorkbenchPattern } from '../../features/pattern-tutor';
import { apiPost } from '../../lib/api';
import { getEntitlementError } from '../../lib/entitlements';

// Phase components
import BlueprintHero from '../../components/pattern-workbench/BlueprintHero';
import RecognitionPhase from '../../components/pattern-workbench/RecognitionPhase';
import StrategyPhase from '../../components/pattern-workbench/StrategyPhase';
import PracticePhase from '../../components/pattern-workbench/PracticePhase';
import MasteryPhase from '../../components/pattern-workbench/MasteryPhase';

// =============================================================================
// LOADING & ERROR STATES
// =============================================================================

function LoadingState() {
  return (
    <div className="min-h-screen bg-paper-cream flex items-center justify-center">
      <motion.div
        className="font-serif text-lg text-pencil-gray"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        Loading Pattern...
      </motion.div>
    </div>
  );
}

function ErrorState({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-paper-cream flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
        >
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-stamp-red" />
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="font-serif text-xl text-ink-black mb-2"
        >
          Pattern Not Found
        </motion.h2>
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={onBack}
          className="px-4 py-2 workbench-btn-primary font-mono text-sm uppercase tracking-wider"
        >
          Go Back
        </motion.button>
      </motion.div>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function PatternWorkbench() {
  const { slug, patternId } = useParams<{ slug: string; patternId: string }>();
  const navigate = useNavigate();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Use the progress hook for persistent state
  const {
    progress,
    completeRecognition,
    completeStrategyStep,
    completeStrategy,
    recordPracticeAnswer,
    completePractice,
    completeMastery,
    resetProgress,
    resetPractice,
    setPhase,
  } = usePatternProgress(patternId || '');

  // Load pattern data
  useEffect(() => {
    let cancelled = false;

    async function loadPattern() {
      if (!patternId) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        await apiPost('/api/usage/track', {
          feature_type: 'pattern',
          feature_id: patternId,
        });
      } catch (err) {
        const entitlement = getEntitlementError(err);
        if (entitlement?.code === 'FEATURE_LOCKED') {
          navigate(entitlement.upgrade_path || '/upgrade?reason=usage-limit');
          return;
        }
      }
      const found = await fetchPatternWorkbenchPattern(slug || 'calc2', patternId);
      if (cancelled) return;

      if (found) {
        setPattern(found);
      }
      setIsLoading(false);
    }

    loadPattern();

    return () => {
      cancelled = true;
    };
  }, [navigate, patternId, slug]);

  // Handle phase navigation
  const handlePhaseChange = (newPhase: PatternPhase) => {
    setPhase(newPhase);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Phase completion handlers
  const handleRecognitionComplete = () => {
    completeRecognition();
    handlePhaseChange('strategy');
  };

  const handleStrategyStepComplete = (stepNumber: number) => {
    completeStrategyStep(stepNumber);
  };

  const handleStrategyComplete = () => {
    completeStrategy();
    handlePhaseChange('practice');
  };

  const handleStrategyBack = () => {
    handlePhaseChange('recognition');
  };

  const handlePracticeAnswer = (isCorrect: boolean) => {
    recordPracticeAnswer(isCorrect);
  };

  const handlePracticeComplete = () => {
    completePractice();
    completeMastery();
    handlePhaseChange('mastery');
  };

  const handlePracticeBack = () => {
    handlePhaseChange('strategy');
  };

  const handlePracticeAgain = () => {
    resetPractice();
  };

  const handleNextPattern = () => {
    navigate(`/course/${slug}/archive`);
  };

  const handleReset = () => {
    resetProgress();
    handlePhaseChange('recognition');
  };

  if (isLoading) return <LoadingState />;
  if (!pattern) return <ErrorState onBack={() => navigate(-1)} />;

  const duahPattern = pattern.tutor;
  const strategyStepTarget = duahPattern?.decision_steps.length ?? [pattern.strategy.step_1, pattern.strategy.step_2, pattern.strategy.step_3, pattern.strategy.step_4].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-paper-cream workbench-stage">
      {/* Hero with Phase Navigation */}
      <BlueprintHero
        pattern={pattern}
        currentPhase={progress.currentPhase}
        onPhaseChange={handlePhaseChange}
        recognitionComplete={progress.recognitionComplete}
        strategyComplete={progress.strategyStepsCompleted.length >= strategyStepTarget}
        practiceComplete={progress.practiceScore >= 6}
      />

      {/* Content Area */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <AnimatePresence mode="wait">
          {progress.currentPhase === 'recognition' && (
            <RecognitionPhase
              key="recognition"
              pattern={pattern}
              onComplete={handleRecognitionComplete}
            />
          )}
          {progress.currentPhase === 'strategy' && (
            <StrategyPhase
              key="strategy"
              pattern={pattern}
              completedSteps={progress.strategyStepsCompleted}
              onCompleteStep={handleStrategyStepComplete}
              onComplete={handleStrategyComplete}
              onBack={handleStrategyBack}
            />
          )}
          {progress.currentPhase === 'practice' && (
            <PracticePhase
              key="practice"
              pattern={pattern}
              courseId={slug || 'calc2'}
              practiceScore={progress.practiceScore}
              questionsAnswered={progress.practiceQuestionsAnswered}
              onAnswer={handlePracticeAnswer}
              onComplete={handlePracticeComplete}
              onBack={handlePracticeBack}
            />
          )}
          {progress.currentPhase === 'mastery' && (
            <MasteryPhase
              key="mastery"
              pattern={pattern}
              timeSpentSeconds={progress.timeSpentSeconds}
              practiceScore={progress.practiceScore}
              questionsAnswered={progress.practiceQuestionsAnswered}
              onPracticeAgain={handlePracticeAgain}
              onNextPattern={handleNextPattern}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="border-t-2 border-pencil-gray/15 py-8 mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-pencil-gray/60">
            <div className="flex items-center gap-4">
              <span>DOC-ID: PATTERN-{pattern.id.toUpperCase()}-{new Date().getFullYear()}</span>
              <span className="text-pencil-gray/30">|</span>
              <span>Rev. A</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={handleReset}
                className="text-pencil-gray/40 hover:text-stamp-red transition-colors"
              >
                Reset Progress
              </button>
              <span className="text-pencil-gray/30">|</span>
              <span>Engineering Library Archive</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
