import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Trophy, ArrowRight, Lock } from 'lucide-react';
import { LearningContract, PhaseCard } from '../shared';
import DifficultyTabs from './DifficultyTabs';
import ProblemCard from './ProblemCard';

type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';
type DifficultyStatus = 'locked' | 'available' | 'completed';

interface SolutionStep {
  step: number;
  content: string;
  latex?: string;
}

interface Problem {
  id: string;
  latex: string;
  difficulty: DifficultyLevel;
  solution: SolutionStep[];
  finalAnswer: string;
}

interface Difficulty {
  level: DifficultyLevel;
  status: DifficultyStatus;
  problem?: Problem;
  result?: boolean;
}

interface MasterPhaseProps {
  techniqueName: string;
  difficulties: Difficulty[];
  onAttempt?: (attempt: { difficulty: DifficultyLevel; correct: boolean }) => void;
  onComplete: (score: number) => void;
}

export default function MasterPhase({
  techniqueName,
  difficulties: initialDifficulties,
  onAttempt,
  onComplete,
}: MasterPhaseProps) {
  const [difficulties, setDifficulties] = useState<Difficulty[]>(initialDifficulties);
  const [activeDifficulty, setActiveDifficulty] = useState<DifficultyLevel>(
    initialDifficulties.find((d) => d.status === 'available')?.level ?? 'Easy'
  );

  const activeProblem = difficulties.find((d) => d.level === activeDifficulty)?.problem;
  const completedCount = difficulties.filter((d) => d.status === 'completed').length;

  const handleProblemComplete = (correct: boolean) => {
    onAttempt?.({ difficulty: activeDifficulty, correct });

    let nextActiveDifficulty: DifficultyLevel | null = null;
    let completionScore: number | null = null;

    setDifficulties((prev) => {
      const activeIndex = prev.findIndex((d) => d.level === activeDifficulty);
      const updated = prev.map((d) =>
        d.level === activeDifficulty
          ? { ...d, status: 'completed' as DifficultyStatus, result: correct }
          : d
      );

      // Progressive unlock: completing a problem unlocks the next locked one.
      if (activeIndex > -1) {
        const nextLockedIndex = updated.findIndex(
          (difficulty, index) => index > activeIndex && difficulty.status === 'locked'
        );
        if (nextLockedIndex > -1) {
          updated[nextLockedIndex] = { ...updated[nextLockedIndex], status: 'available' };
        }
      }

      const finalCorrect = updated.filter(
        (d) => d.problem && d.status === 'completed' && d.result === true
      ).length;
      const totalProblems = updated.filter((d) => d.problem).length;
      const completedProblems = updated.filter((d) => d.problem && d.status === 'completed').length;
      const score = totalProblems > 0 ? Math.round((finalCorrect / totalProblems) * 100) : 0;

      nextActiveDifficulty =
        updated.find((d) => d.status === 'available')?.level ??
        updated.find((d) => d.problem && d.status !== 'completed')?.level ??
        updated[activeIndex]?.level ??
        updated[0]?.level ??
        null;

      const allCompleted = totalProblems > 0 && completedProblems === totalProblems;
      if (allCompleted) {
        completionScore = score;
      }

      return updated;
    });

    if (nextActiveDifficulty) {
      setActiveDifficulty(nextActiveDifficulty);
    }

    if (completionScore !== null) {
      onComplete(completionScore);
    }
  };

  const handleDifficultySelect = (level: DifficultyLevel) => {
    setActiveDifficulty(level);
  };

  const problemIndex = difficulties.findIndex((d) => d.level === activeDifficulty) + 1;
  const nextAction = activeProblem
    ? 'Solve first, then reveal steps and self-assess honestly to unlock the next problem.'
    : 'Use Go to Available Problem to continue your progression.';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="tm-surface-soft inline-flex items-center gap-2 px-4 py-2 mb-4">
          <Target className="w-4 h-4 text-forest-green" />
          <span className="font-condensed text-xs uppercase tracking-wider text-forest-green">
            Phase 3: Master
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink-black mb-2">
          Practice Problems
        </h2>
        <p className="text-pencil-gray max-w-lg mx-auto">
          Apply your {techniqueName} strategy across progressive problems. Finish each one to unlock the next challenge.
        </p>
      </div>

      <LearningContract
        phaseLabel="master"
        whatYouAreDoing="You are executing full solutions and validating your own work under increasing difficulty."
        whyItMatters="Mastery comes from consistent execution, not pattern recognition alone."
        successLooksLike="You can finish the chain of problems with accurate structure and minimal errors."
        nextAction={nextAction}
      />

      {/* Progress */}
      <div className="flex items-center justify-center gap-2">
        <Trophy className="w-5 h-5 text-gold-stamp" />
        <span className="font-condensed text-sm uppercase tracking-wider text-pencil-gray">
          Progress: {completedCount} / {difficulties.length} Completed
        </span>
      </div>

      {/* Difficulty Tabs */}
      <DifficultyTabs
        difficulties={difficulties}
        activeDifficulty={activeDifficulty}
        onSelect={handleDifficultySelect}
      />

      {/* Problem Card */}
      <PhaseCard isActive={true}>
        {activeProblem ? (
          <ProblemCard
            problem={activeProblem}
            problemNumber={problemIndex}
            totalProblems={difficulties.length}
            onComplete={handleProblemComplete}
          />
        ) : (
          <div className="text-center py-12">
            <Lock className="w-12 h-12 text-pencil-gray/30 mx-auto mb-4" />
            <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
              Complete More Problems
            </h3>
            <p className="text-pencil-gray mb-4">
              Complete the current available problem to unlock the next level.
            </p>
            <button
              onClick={() => {
                const available = difficulties.find((d) => d.status === 'available');
                if (available) setActiveDifficulty(available.level);
              }}
              className="tm-btn-success px-4 py-2 font-condensed uppercase tracking-wider text-xs transition-colors flex items-center gap-2 mx-auto"
            >
              <ArrowRight className="w-4 h-4" />
              Go to Available Problem
            </button>
          </div>
        )}
      </PhaseCard>

      {/* Progress Bar */}
      <div className="tm-surface-soft tm-frame p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Mastery Progress
          </span>
          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            {Math.round((completedCount / difficulties.length) * 100)}%
          </span>
        </div>
        <div className="h-2 bg-pencil-gray/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-forest-green"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / difficulties.length) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
