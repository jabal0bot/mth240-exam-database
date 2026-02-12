import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, Trophy, ArrowRight, Lock } from 'lucide-react';
import { PhaseCard } from '../shared';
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
  onComplete: (score: number) => void;
}

export default function MasterPhase({
  techniqueName,
  difficulties: initialDifficulties,
  onComplete,
}: MasterPhaseProps) {
  const [difficulties, setDifficulties] = useState<Difficulty[]>(initialDifficulties);
  const [activeDifficulty, setActiveDifficulty] = useState<DifficultyLevel>(
    initialDifficulties.find((d) => d.status === 'available')?.level ?? 'Easy'
  );

  const activeProblem = difficulties.find((d) => d.level === activeDifficulty)?.problem;
  const completedCount = difficulties.filter((d) => d.status === 'completed').length;

  const handleProblemComplete = (correct: boolean) => {
    setDifficulties((prev) => {
      const updated = prev.map((d) =>
        d.level === activeDifficulty
          ? { ...d, status: 'completed' as DifficultyStatus, result: correct }
          : d
      );

      const completedNow = updated.filter((d) => d.status === 'completed').length;
      if (completedNow >= 3) {
        for (let i = 0; i < updated.length; i++) {
          if (updated[i].status === 'locked') {
            updated[i] = { ...updated[i], status: 'available' };
          }
        }
      }

      const finalCorrect = updated.filter(
        (d) => d.status === 'completed' && d.result === true
      ).length;
      const score = Math.round((finalCorrect / updated.length) * 100);

      const allCompleted = completedNow >= 3 && updated.every(
        (d) => d.status === 'completed' || d.status === 'locked'
      );
      if (allCompleted) {
        onComplete(score);
      }

      return updated;
    });
  };

  const handleDifficultySelect = (level: DifficultyLevel) => {
    setActiveDifficulty(level);
  };

  const problemIndex = difficulties.findIndex((d) => d.level === activeDifficulty) + 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-forest-green/10 rounded-sm mb-4">
          <Target className="w-4 h-4 text-forest-green" />
          <span className="font-condensed text-xs uppercase tracking-wider text-forest-green">
            Phase 3: Master
          </span>
        </div>
        <h2 className="font-serif text-2xl font-bold text-ink-black mb-2">
          Practice Problems
        </h2>
        <p className="text-pencil-gray max-w-lg mx-auto">
          Apply your {techniqueName} knowledge to progressive problems. Complete 3 problems to unlock Tricky and Exam-Style challenges.
        </p>
      </div>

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
              Finish 3 problems to unlock Tricky and Exam-Style challenges.
            </p>
            <button
              onClick={() => {
                const available = difficulties.find((d) => d.status === 'available');
                if (available) setActiveDifficulty(available.level);
              }}
              className="px-4 py-2 bg-forest-green text-white rounded-sm font-condensed uppercase tracking-wider text-xs hover:bg-forest-green/90 transition-colors flex items-center gap-2 mx-auto"
            >
              <ArrowRight className="w-4 h-4" />
              Go to Available Problem
            </button>
          </div>
        )}
      </PhaseCard>

      {/* Progress Bar */}
      <div className="bg-paper-aged border border-pencil-gray/20 rounded-sm p-4">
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
            className="h-full bg-gradient-to-r from-forest-green to-gold-stamp"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / difficulties.length) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
