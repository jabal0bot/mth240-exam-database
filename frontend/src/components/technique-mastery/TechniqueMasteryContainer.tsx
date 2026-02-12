import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import PhaseStepper from './shared/PhaseStepper';
import { RecognizePhase } from './Phase1-Recognize';
import { UnderstandPhase } from './Phase2-Understand';
import { MasterPhase } from './Phase3-Master';
import { CertifiedPhase } from './Phase4-Certified';
import type { Phase } from './shared/PhaseStepper';

// Type definitions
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
}

type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';

interface Problem {
  id: string;
  latex: string;
  difficulty: DifficultyLevel;
  solution: SolutionStep[];
  finalAnswer: string;
}

interface Difficulty {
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
  relatedTechniques?: RelatedTechnique[];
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
  relatedTechniques = [],
  onBack,
  onDashboardClick,
  onWorkbenchClick,
  onTechniqueClick,
  onMasteryComplete,
}: TechniqueMasteryContainerProps) {
  const [currentPhase, setCurrentPhase] = useState<Phase>('recognize');
  const [completedPhases, setCompletedPhases] = useState<Phase[]>([]);
  const [phaseScores, setPhaseScores] = useState<PhaseStats>({
    recognition: 0,
    understanding: 0,
    mastery: 0,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [startTime] = useState<number>(Date.now());

  // Load progress from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`technique-mastery-${techniqueId}`);
      if (!saved) return;

      const data = JSON.parse(saved);
      setCurrentPhase(data.currentPhase || 'recognize');
      setCompletedPhases(data.completedPhases || []);
      setPhaseScores(data.phaseScores || { recognition: 0, understanding: 0, mastery: 0 });
    } catch {
      // Ignore malformed/blocked storage and start fresh
    }
  }, [techniqueId]);

  // Save progress to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        `technique-mastery-${techniqueId}`,
        JSON.stringify({
          currentPhase,
          completedPhases,
          phaseScores,
        })
      );
    } catch {
      // Ignore storage write failures (e.g. private mode/quota)
    }
  }, [techniqueId, currentPhase, completedPhases, phaseScores]);

  const handleRecognizeComplete = useCallback((score: number) => {
    setPhaseScores((prev) => ({ ...prev, recognition: score }));
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'recognize'])));
    setCurrentPhase('understand');
  }, []);

  const handleUnderstandComplete = useCallback((score: number) => {
    setPhaseScores((prev) => ({ ...prev, understanding: score }));
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'understand'])));
    setCurrentPhase('master');
  }, []);

  const handleMasterComplete = useCallback(async (score: number) => {
    setPhaseScores((prev) => ({ ...prev, mastery: score }));
    setCompletedPhases((prev) => Array.from(new Set<Phase>([...prev, 'master'])));
    setCurrentPhase('certified');

    // Call API to save mastery status
    if (onMasteryComplete) {
      setIsSaving(true);
      setSaveError(null);
      try {
        await onMasteryComplete(techniqueId, {
          recognition: phaseScores.recognition,
          understanding: phaseScores.understanding,
          mastery: score,
        });
      } catch (err) {
        setSaveError('Failed to save mastery status. Your progress is saved locally.');
      } finally {
        setIsSaving(false);
      }
    }
  }, [onMasteryComplete, techniqueId, phaseScores]);

  const handlePhaseClick = useCallback((phase: Phase) => {
    if (completedPhases.includes(phase) || phase === currentPhase) {
      setCurrentPhase(phase);
    }
  }, [completedPhases, currentPhase]);

  const handleRestart = useCallback(() => {
    setCurrentPhase('recognize');
    setCompletedPhases([]);
    setPhaseScores({ recognition: 0, understanding: 0, mastery: 0 });
    try {
      localStorage.removeItem(`technique-mastery-${techniqueId}`);
    } catch {
      // Ignore storage failures
    }
  }, [techniqueId]);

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
    <div className="min-h-screen bg-paper-cream">
      {/* Header */}
      <div className="bg-white border-b border-pencil-gray/20 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {onBack && (
                <button
                  onClick={onBack}
                  className="p-2 hover:bg-paper-cream rounded-sm transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-pencil-gray" />
                </button>
              )}
              <div>
                <h1 className="font-serif text-xl font-bold text-ink-black">
                  {techniqueName}
                </h1>
                <p className="text-sm text-pencil-gray">{description}</p>
              </div>
            </div>
            {isSaving && (
              <div className="flex items-center gap-2 text-sm text-pencil-gray">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {saveError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2">
          <div className="max-w-4xl mx-auto">
            <p className="text-sm text-stamp-red">{saveError}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Phase Stepper */}
        <PhaseStepper
          currentPhase={currentPhase}
          completedPhases={completedPhases}
          onPhaseClick={handlePhaseClick}
        />

        {/* Phase Content */}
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
                onComplete={handleRecognizeComplete}
              />
            )}

            {currentPhase === 'understand' && (
              <UnderstandPhase
                techniqueName={techniqueName}
                algorithmSteps={algorithmSteps}
                comprehensionQuestions={comprehensionQuiz}
                onComplete={handleUnderstandComplete}
              />
            )}

            {currentPhase === 'master' && (
              <MasterPhase
                techniqueName={techniqueName}
                difficulties={practiceProblems}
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
