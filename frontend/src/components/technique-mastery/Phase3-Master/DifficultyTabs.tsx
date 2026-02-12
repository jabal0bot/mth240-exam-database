import { motion } from 'framer-motion';
import { Check, Lock } from 'lucide-react';

type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';
type DifficultyStatus = 'locked' | 'available' | 'completed';

interface Difficulty {
  level: DifficultyLevel;
  status: DifficultyStatus;
}

interface DifficultyTabsProps {
  difficulties: Difficulty[];
  activeDifficulty: DifficultyLevel;
  onSelect: (difficulty: DifficultyLevel) => void;
}

const difficultyColors: Record<DifficultyLevel, string> = {
  'Easy': 'text-forest-green border-forest-green/30 bg-forest-green/5',
  'Medium': 'text-amber-600 border-amber-600/30 bg-amber-50',
  'Hard': 'text-blueprint-navy border-blueprint-navy/30 bg-blueprint-light/30',
  'Tricky': 'text-purple-600 border-purple-600/30 bg-purple-50',
  'Exam-Style': 'text-stamp-red border-stamp-red/30 bg-red-50',
};

export default function DifficultyTabs({
  difficulties,
  activeDifficulty,
  onSelect,
}: DifficultyTabsProps) {
  return (
    <div className="w-full overflow-x-auto">
      <div className="flex gap-2 min-w-max pb-2">
        {difficulties.map((diff) => {
          const isActive = activeDifficulty === diff.level;
          const isLocked = diff.status === 'locked';
          const isCompleted = diff.status === 'completed';
          const colors = difficultyColors[diff.level];

          return (
            <motion.button
              key={diff.level}
              onClick={() => !isLocked && onSelect(diff.level)}
              disabled={isLocked}
              whileHover={!isLocked ? { scale: 1.02 } : {}}
              whileTap={!isLocked ? { scale: 0.98 } : {}}
              className={`
                relative px-4 py-2 rounded-sm border-2 font-condensed text-xs uppercase tracking-wider
                transition-all duration-200 flex items-center gap-2
                ${isActive
                  ? colors
                  : isLocked
                    ? 'border-pencil-gray/20 bg-pencil-gray/5 text-pencil-gray/50 cursor-not-allowed'
                    : isCompleted
                      ? 'border-forest-green/50 bg-forest-green/10 text-forest-green'
                      : 'border-pencil-gray/20 bg-white text-pencil-gray hover:border-pencil-gray/40'
                }
              `}
            >
              {isCompleted ? (
                <Check className="w-3 h-3" />
              ) : isLocked ? (
                <Lock className="w-3 h-3" />
              ) : null}
              {diff.level}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
