import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import LatexRenderer from '../../components/LatexRenderer';
import { HowToUsePanel, PhaseStepper } from './shared';
import { RecognizePhase } from './Phase1-Recognize';
import { UnderstandPhase } from './Phase2-Understand';
import { MasterPhase } from './Phase3-Master';
import { CertifiedPhase } from './Phase4-Certified';
import {
  createDefaultPhaseProgressMap,
  createDefaultMasterySnapshot,
  deriveStruggleTags,
  hydrateMasterySnapshot,
  markPhaseViewed,
  recordPhaseAttempt,
} from '../../features/technique-mastery/progress';
import type { TechniqueContent } from '../../types/technique';
import type { Phase } from './shared/PhaseStepper';

interface FlashcardData {
  id: string;
  front: string;
  back: string;
}

interface SpotItem {
  id: string;
  latex: string;
  isMatch: boolean;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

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

interface SolutionStep {
  step: number;
  content: string;
  latex?: string;
  questionId?: string;
}

type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';

interface Problem {
  id: string;
  questionText?: string;
  latex: string;
  difficulty: DifficultyLevel;
  solution: SolutionStep[];
  finalAnswer: string;
}

interface Difficulty {
  id?: string;
  level: DifficultyLevel;
  status: 'locked' | 'available' | 'completed';
  problem?: Problem;
}

interface RelatedTechnique {
  id: string;
  name: string;
  description: string;
}

interface PhaseStats {
  recognition: number;
  understanding: number;
  mastery: number;
}

interface TechniqueMasteryContainerProps {
  techniqueId: string;
  techniqueName: string;
  description: string;
  flashcards: FlashcardData[];
  spotItItems: SpotItem[];
  recognitionQuiz: QuizQuestion[];
  algorithmSteps: AlgorithmStepData[];
  comprehensionQuiz: ComprehensionQuestion[];
  practiceProblems: Difficulty[];
  practiceGate?: {
    code: 'FEATURE_LOCKED' | 'INSUFFICIENT_CREDITS';
    message: string;
    upgradePath: string;
  } | null;
  relatedTechniques?: RelatedTechnique[];
  sourceContent?: TechniqueContent;
  onBack?: () => void;
  onDashboardClick?: () => void;
  onWorkbenchClick?: () => void;
  onTechniqueClick?: (id: string) => void;
  onMasteryComplete?: (techniqueId: string, stats: PhaseStats) => Promise<void>;
}

export default function TechniqueMasteryContainer({
  techniqueId,
  techniqueName,
  description,
  flashcards,
  spotItItems,
  recognitionQuiz,
  algorithmSteps,
  comprehensionQuiz,
  practiceProblems,
  practiceGate = null,
  relatedTechniques = [],
  onBack,
  onDashboardClick,
  onWorkbenchClick,
  onTechniqueClick,
  onMasteryComplete,
}: TechniqueMasteryContainerProps) {
  const storageKey = `technique-mastery-${techniqueId}`;
  const [currentPhase, setCurrentPhase] = useState<Phase>('recognize');
  const [completedPhases, setCompletedPhases] = useState<Phase[]>([]);
  const [phaseScores, setPhaseScores] = useState<PhaseStats>({
    recognition: 0,
    understanding: 0,
    mastery: 0,
  });
  const [phaseProgress, setPhaseProgress] = useState(createDefaultPhaseProgressMap());
  const [isGuideDismissed, setIsGuideDismissed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [startTime] = useState<number>(Date.now());
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) {
        const defaults = createDefaultMasterySnapshot();
        setCurrentPhase(defaults.currentPhase);
        setCompletedPhases(defaults.completedPhases);
        setPhaseScores(defaults.phaseScores);
        setPhaseProgress(defaults.phaseProgress);
        setIsGuideDismissed(defaults.firstVisitGuideDismissed);
        return;
      }

      const hydrated = hydrateMasterySnapshot(JSON.parse(saved));
      setCurrentPhase(hydrated.currentPhase);
      setCompletedPhases(hydrated.completedPhases);
      setPhaseScores(hydrated.phaseScores);
      setPhaseProgress(hydrated.phaseProgress);
      setIsGuideDismissed(hydrated.firstVisitGuideDismissed);
    } catch {
      const defaults = createDefaultMasterySnapshot();
      setCurrentPhase(defaults.currentPhase);
      setCompletedPhases(defaults.completedPhases);
      setPhaseScores(defaults.phaseScores);
      setPhaseProgress(defaults.phaseProgress);
      setIsGuideDismissed(defaults.firstVisitGuideDismissed);
    } finally {
      setHasHydrated(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!hasHydrated) return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          version: 2,
          currentPhase,
          completedPhases,
          phaseScores,
          phaseProgress,
          firstVisitGuideDismissed: isGuideDismissed,
        })
      );
    } catch {
      // Ignore storage write failures.
    }
  }, [storageKey, currentPhase, completedPhases, phaseScores, phaseProgress, isGuideDismissed, hasHydrated]);

  useEffect(() => {
    if (!hasHydrated) return;
    setPhaseProgress((prev) => {
      const viewed = markPhaseViewed(prev, currentPhase);
      if (currentPhase !== 'certified') return viewed;
      return {
        ...viewed,
        certified: {
          ...viewed.certified,
          viewed: true,
          completed: true,
          masteryState: 'mastered',
        },
      };
    });
  }, [currentPhase, hasHydrated]);

  const markPhaseCompleted = useCallback((phase: Phase) => {
    setPhaseProgress((prev) => ({
      ...prev,
      [phase]: {
        ...prev[phase],
        viewed: true,
        completed: true,
        masteryState: 'mastered',
      },
    }));
  }, []);

  const trackPhaseAttempt = useCallback(
    (phase: Phase, score: number, passed: boolean, extraTags: string[] = []) => {
      const attemptedAt = new Date().toISOString();
      const autoTags = deriveStruggleTags(phase, score);
      setPhaseProgress((prev) => recordPhaseAttempt(prev, phase, {
        passed,
        attemptedAt,
        struggleTags: [...autoTags, ...extraTags],
      }));
    },
    []
  );

  const handleRecognizeComplete = useCallback((score: number) => {
    setPhaseScores((prev) => ({ ...prev, recognition: score }));
    markPhaseCompleted('recognize');
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'recognize'])));
    setCurrentPhase('understand');
  }, [markPhaseCompleted]);

  const handleUnderstandComplete = useCallback((score: number) => {
    setPhaseScores((prev) => ({ ...prev, understanding: score }));
    markPhaseCompleted('understand');
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'understand'])));
    setCurrentPhase('master');
  }, [markPhaseCompleted]);

  const handleMasterComplete = useCallback(async (score: number) => {
    setPhaseScores((prev) => ({ ...prev, mastery: score }));
    markPhaseCompleted('master');
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'master'])));
    setCurrentPhase('certified');

    if (onMasteryComplete) {
      setIsSaving(true);
      setSaveError(null);
      try {
        await onMasteryComplete(techniqueId, {
          recognition: phaseScores.recognition,
          understanding: phaseScores.understanding,
          mastery: score,
        });
      } catch {
        setSaveError('Failed to save mastery status. Your progress is saved locally.');
      } finally {
        setIsSaving(false);
      }
    }
  }, [markPhaseCompleted, onMasteryComplete, phaseScores.recognition, phaseScores.understanding, techniqueId]);

  const handlePhaseClick = useCallback((phase: Phase) => {
    if (completedPhases.includes(phase) || phase === currentPhase) {
      setCurrentPhase(phase);
    }
  }, [completedPhases, currentPhase]);

  const handleRestart = useCallback(() => {
    const defaults = createDefaultMasterySnapshot();
    setCurrentPhase(defaults.currentPhase);
    setCompletedPhases(defaults.completedPhases);
    setPhaseScores(defaults.phaseScores);
    setPhaseProgress(defaults.phaseProgress);
    setIsGuideDismissed(false);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage failures.
    }
  }, [storageKey]);

  const timeSpentMinutes = Math.floor((Date.now() - startTime) / 60000);
  const overallScore = Math.round(
    (phaseScores.recognition + phaseScores.understanding + phaseScores.mastery) / 3
  );
  const statsForCertified = [
    { name: 'Recognition', score: phaseScores.recognition, color: 'bg-blueprint-navy' },
    { name: 'Understanding', score: phaseScores.understanding, color: 'bg-amber-600' },
    { name: 'Practice', score: phaseScores.mastery, color: 'bg-forest-green' },
  ];

  return (
    <div className="tm-graph-paper min-h-screen paper-texture" data-testid="tm-page">
      <div className="tm-graph-paper-soft sticky top-0 z-50 border-b border-blueprint-navy/20 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 md:px-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button
                  onClick={onBack}
                  className="rounded-sm border border-blueprint-navy/20 bg-white/70 p-2 transition-colors hover:bg-blueprint-light/40"
                  data-testid="tm-back-button"
                >
                  <ArrowLeft className="h-5 w-5 text-pencil-gray" />
                </button>
              )}
              <div>
                <p className="mb-1 font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/80">
                  Technique Mastery Codex
                </p>
                <h1 className="font-serif text-xl font-bold text-ink-black">
                  {techniqueName}
                </h1>
                <p className="text-sm text-pencil-gray">
                  <LatexRenderer tex={description} />
                </p>
              </div>
            </div>
            {isSaving && (
              <div className="flex items-center gap-2 text-sm text-pencil-gray">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </div>
            )}
          </div>
        </div>
      </div>

      {saveError && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm text-stamp-red">{saveError}</p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
        <PhaseStepper
          currentPhase={currentPhase}
          completedPhases={completedPhases}
          onPhaseClick={handlePhaseClick}
        />

        {!isGuideDismissed && (
          <HowToUsePanel onDismiss={() => setIsGuideDismissed(true)} />
        )}

        <section className="tm-surface-soft tm-frame mb-6 p-4" data-testid="tm-progress-ledger">
          <h2 className="mb-2 font-condensed text-xs uppercase tracking-[0.14em] text-blueprint-navy">
            Progress Ledger
          </h2>
          <div className="grid gap-2 md:grid-cols-4">
            {(['recognize', 'understand', 'master', 'certified'] as Phase[]).map((phase) => {
              const snapshot = phaseProgress[phase];
              return (
                <article key={phase} className="rounded-sm border border-blueprint-navy/15 bg-white/60 p-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">
                    {phase}
                  </p>
                  <p className="text-sm text-ink-black">
                    {snapshot.completed ? 'Completed' : snapshot.viewed ? 'In progress' : 'Not started'}
                  </p>
                  <p className="text-xs text-pencil-gray">
                    Attempts: {snapshot.attempts} • Accuracy: {snapshot.accuracy}%
                  </p>
                  <p className="text-xs text-pencil-gray">
                    Last: {snapshot.lastAttemptAt ? new Date(snapshot.lastAttemptAt).toLocaleString() : '—'}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentPhase}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {currentPhase === 'recognize' && (
              <RecognizePhase
                techniqueName={techniqueName}
                flashcards={flashcards}
                spotItItems={spotItItems}
                quizQuestions={recognitionQuiz}
                onAttempt={(attempt) => {
                  trackPhaseAttempt('recognize', attempt.score, attempt.passed, attempt.struggleTags);
                }}
                onComplete={handleRecognizeComplete}
              />
            )}

            {currentPhase === 'understand' && (
              <UnderstandPhase
                techniqueName={techniqueName}
                algorithmSteps={algorithmSteps}
                comprehensionQuestions={comprehensionQuiz}
                onAttempt={(attempt) => {
                  trackPhaseAttempt('understand', attempt.score, attempt.passed, attempt.struggleTags);
                }}
                onComplete={handleUnderstandComplete}
              />
            )}

            {currentPhase === 'master' && (
              <MasterPhase
                techniqueName={techniqueName}
                difficulties={practiceProblems}
                practiceGate={practiceGate}
                onAttempt={(attempt) => {
                  const struggleTags = attempt.correct
                    ? []
                    : [`${attempt.difficulty.toLowerCase()}-accuracy`];
                  trackPhaseAttempt('master', attempt.correct ? 100 : 0, attempt.correct, struggleTags);
                }}
                onComplete={handleMasterComplete}
              />
            )}

            {currentPhase === 'certified' && (
              <CertifiedPhase
                techniqueName={techniqueName}
                stats={statsForCertified}
                overallScore={overallScore}
                timeSpentMinutes={timeSpentMinutes}
                relatedTechniques={relatedTechniques}
                onDashboardClick={onDashboardClick}
                onWorkbenchClick={onWorkbenchClick}
                onTechniqueClick={onTechniqueClick}
                onRestart={handleRestart}
              />
            )}
          </motion.div>
        </AnimatePresence>

      </div>
    </div>
  );
}
