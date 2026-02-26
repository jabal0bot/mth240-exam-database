import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';
import BlueprintHero from '../../components/pattern-workbench/BlueprintHero';
import MasteryPhase from '../../components/pattern-workbench/MasteryPhase';
import PracticePhase from '../../components/pattern-workbench/PracticePhase';
import RecognitionPhase from '../../components/pattern-workbench/RecognitionPhase';
import StrategyPhase from '../../components/pattern-workbench/StrategyPhase';
import { fetchPatternWorkbenchPattern } from '../../features/pattern-tutor';
import { usePatternProgress, type PatternPhase } from '../../hooks/usePatternProgress';
import { apiPost } from '../../lib/api';
import { getEntitlementError } from '../../lib/entitlements';
import type { Pattern } from '../../types/pattern';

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
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
        <AlertCircle className="w-12 h-12 mx-auto mb-4 text-stamp-red" />
        <h2 className="font-serif text-xl text-ink-black mb-2">Pattern Not Found</h2>
        <button onClick={onBack} className="px-4 py-2 workbench-btn-primary font-mono text-sm uppercase tracking-wider">
          Go Back
        </button>
      </motion.div>
    </div>
  );
}

export default function PatternWorkbench() {
  const { slug, patternId } = useParams<{ slug: string; patternId: string }>();
  const navigate = useNavigate();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const {
    progress,
    lockReasons,
    setPhase,
    updateRecognition,
    completeStrategyStep,
    completeStrategy,
    setPracticeProgress,
    completeMastery,
    resetProgress,
  } = usePatternProgress(patternId || '');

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

  const handlePhaseChange = (newPhase: PatternPhase) => {
    setPhase(newPhase);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) return <LoadingState />;
  if (!pattern) return <ErrorState onBack={() => navigate(-1)} />;

  return (
    <div className="min-h-screen bg-paper-cream workbench-stage">
      <BlueprintHero
        pattern={pattern}
        currentPhase={progress.currentPhase}
        onPhaseChange={handlePhaseChange}
        recognitionComplete={progress.recognition.passed}
        strategyComplete={progress.strategy.passed}
        practiceComplete={progress.practice.passed}
        lockReasons={lockReasons}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <AnimatePresence mode="wait">
          {progress.currentPhase === 'recognition' && (
            <RecognitionPhase
              key="recognition"
              pattern={pattern}
              currentProgress={progress.recognition}
              onProgressChange={updateRecognition}
              onComplete={() => handlePhaseChange('strategy')}
            />
          )}

          {progress.currentPhase === 'strategy' && (
            <StrategyPhase
              key="strategy"
              pattern={pattern}
              completedStepIds={progress.strategy.completedStepIds}
              onCompleteStep={completeStrategyStep}
              onComplete={completeStrategy}
              onBack={() => handlePhaseChange('recognition')}
            />
          )}

          {progress.currentPhase === 'practice' && (
            <PracticePhase
              key="practice"
              pattern={pattern}
              currentProgress={progress.practice}
              onProgressChange={setPracticeProgress}
              onComplete={() => {
                completeMastery();
                handlePhaseChange('mastery');
              }}
              onBack={() => handlePhaseChange('strategy')}
            />
          )}

          {progress.currentPhase === 'mastery' && (
            <MasteryPhase
              key="mastery"
              pattern={pattern}
              timeSpentSeconds={progress.timeSpentSeconds}
              recognitionWeightedPercent={progress.recognition.weightedPercent}
              strategyCompletedCount={progress.strategy.completedStepIds.length}
              practiceCorrect={progress.practice.correct}
              practiceAnswered={progress.practice.answered}
              onPracticeAgain={() => {
                resetProgress();
                handlePhaseChange('recognition');
              }}
              onNextPattern={() => navigate(`/course/${slug || 'calc2'}/archive?mode=patterns`)}
            />
          )}
        </AnimatePresence>
      </div>

      <footer className="border-t-2 border-pencil-gray/15 py-8 mt-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-pencil-gray/60">
            <div className="flex items-center gap-4">
              <span>DOC-ID: PATTERN-{pattern.id.toUpperCase()}-{new Date().getFullYear()}</span>
              <span className="text-pencil-gray/30">|</span>
              <span>Rev. B</span>
            </div>
            <div className="flex items-center gap-4">
              <button onClick={resetProgress} className="text-pencil-gray/40 hover:text-stamp-red transition-colors">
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
