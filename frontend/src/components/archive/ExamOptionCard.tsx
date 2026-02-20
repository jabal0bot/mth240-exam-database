/**
 * ExamOptionCard.tsx - Exam simulation preset card with Engineering Library aesthetic
 *
 * Displays a preset exam configuration with:
 * - Icon in colored square
 * - Title with credit cost badge
 * - Description
 * - Stats (question count, duration)
 * - Difficulty visualization (horizontal bars)
 * - Start and Customize buttons
 */

import { motion } from 'framer-motion';
import { Zap, ClipboardCheck, BookOpen, Clock, HelpCircle } from 'lucide-react';
import type { PresetConfig } from '../../types/midterm';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface ExamOptionCardProps {
  readonly preset: PresetConfig;
  readonly userCredits: number;
  readonly isUnlimited?: boolean;
  readonly isCreditLoading?: boolean;
  readonly quickReviewFreeToday?: boolean;
  readonly onStart: () => void;
  readonly onCustomize: () => void;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const cardVariants = {
  rest: {
    y: 0,
    boxShadow: '0 0 0 rgba(0, 0, 0, 0)',
  },
  hover: {
    y: -6,
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
    transition: {
      duration: DURATION.micro,
      ease: EASING.smooth,
    },
  },
};

const iconVariants = {
  rest: { rotate: 0, scale: 1 },
  hover: {
    rotate: [0, -5, 5, 0],
    scale: 1.1,
    transition: {
      duration: 0.5,
      ease: EASING.smooth,
    },
  },
};

// Icon mapping based on preset icon name
const iconMap: Record<string, React.ReactNode> = {
  Zap: <Zap className="w-6 h-6" />,
  ClipboardCheck: <ClipboardCheck className="w-6 h-6" />,
  BookOpen: <BookOpen className="w-6 h-6" />,
};

// Color mapping for difficulty bars
const difficultyColors = {
  easy: 'bg-green-500',
  medium: 'bg-yellow-500',
  hard: 'bg-red-500',
};

const presetSurfaceColor = (presetId: string): string => {
  if (presetId === 'quick') return '#d97706'; // amber-600
  if (presetId === 'deep') return '#c53030'; // stamp-red
  return '#1e3a5f'; // blueprint-navy
};

export default function ExamOptionCard({
  preset,
  userCredits,
  isUnlimited = false,
  isCreditLoading = false,
  quickReviewFreeToday = false,
  onStart,
  onCustomize,
}: ExamOptionCardProps) {
  const numericCredits = Number(userCredits);
  const effectiveCost = preset.id === 'quick' && quickReviewFreeToday ? 0 : preset.creditCost;
  const hasEnoughCredits =
    isUnlimited || (Number.isFinite(numericCredits) && numericCredits >= effectiveCost);
  const canStart = !isCreditLoading && hasEnoughCredits;
  const Icon = iconMap[preset.icon] || <HelpCircle className="w-6 h-6" />;

  // Calculate difficulty bar widths (max 10 segments for visual)
  const maxSegments = 10;
  const easySegments = Math.round((preset.difficultyDistribution.easy / 100) * maxSegments);
  const mediumSegments = Math.round((preset.difficultyDistribution.medium / 100) * maxSegments);
  const hardSegments = Math.round((preset.difficultyDistribution.hard / 100) * maxSegments);

  return (
    <motion.div
      className="
        relative bg-paper-cream border-2 border-stamp-red/30 rounded
        cursor-pointer
      "
      initial="rest"
      whileHover="hover"
      animate="rest"
      variants={cardVariants}
    >
      {/* Corner registration marks - technical drawing aesthetic */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-blueprint-navy/20" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-blueprint-navy/20" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-blueprint-navy/20" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-blueprint-navy/20" />

      <div className="p-6">
        {/* Header: Icon + Title + Credit Badge */}
        <div className="flex items-start gap-4 mb-4">
          {/* Icon in colored square with wiggle animation */}
          <motion.div
            className={`
              w-12 h-12 rounded flex items-center justify-center flex-shrink-0
              shadow-sm
            `}
            style={{ backgroundColor: presetSurfaceColor(preset.id), color: '#f5f1e8' }}
            variants={iconVariants}
          >
            {Icon}
          </motion.div>

          {/* Title and Credit Badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-semibold text-ink-black truncate">
                {preset.name}
              </h3>
              <motion.span
                className={`
                  font-mono text-xs px-2 py-1 rounded flex-shrink-0 font-semibold
                  ${hasEnoughCredits
                    ? 'bg-stamp-red text-paper-cream shadow-sm'
                    : 'bg-pencil-gray/30 text-ink-black border border-pencil-gray/40'
                }
                `}
                whileHover={{ scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                {effectiveCost === 0 ? 'FREE' : `${effectiveCost} CR`}
              </motion.span>
            </div>
          </div>
        </div>

        {/* Description */}
        <p className="font-sans text-sm text-pencil-gray mb-4 leading-relaxed">
          {preset.description}
        </p>

        {/* Stats Row */}
        <div className="flex items-center gap-6 mb-5 text-sm">
          <div className="flex items-center gap-2 text-ink-black">
            <HelpCircle className="w-4 h-4 text-blueprint-navy" />
            <span className="font-mono">{preset.questionCount} questions</span>
          </div>
          <div className="flex items-center gap-2 text-ink-black">
            <Clock className="w-4 h-4 text-blueprint-navy" />
            <span className="font-mono">{preset.targetDuration} min</span>
          </div>
        </div>

        {/* Difficulty Visualization */}
        <div className="mb-6 space-y-2">
          <p className="font-condensed text-xs uppercase tracking-wide text-pencil-gray">
            Difficulty Distribution
          </p>

          {/* Easy bar */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-pencil-gray w-12">Easy</span>
            <div className="flex-1 h-2 bg-paper-aged rounded-full overflow-hidden">
              <motion.div
                className="flex h-full gap-px"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <motion.div
                    key={`easy-${i}`}
                    className={`flex-1 ${i < easySegments ? difficultyColors.easy : 'bg-transparent'}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                  />
                ))}
              </motion.div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.easy}%
            </span>
          </div>

          {/* Medium bar */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-pencil-gray w-12">Med</span>
            <div className="flex-1 h-2 bg-paper-aged rounded-full overflow-hidden">
              <motion.div
                className="flex h-full gap-px"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <motion.div
                    key={`medium-${i}`}
                    className={`flex-1 ${i < mediumSegments ? difficultyColors.medium : 'bg-transparent'}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.3 + i * 0.03, duration: 0.2 }}
                  />
                ))}
              </motion.div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.medium}%
            </span>
          </div>

          {/* Hard bar */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-pencil-gray w-12">Hard</span>
            <div className="flex-1 h-2 bg-paper-aged rounded-full overflow-hidden">
              <motion.div
                className="flex h-full gap-px"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <motion.div
                    key={`hard-${i}`}
                    className={`flex-1 ${i < hardSegments ? difficultyColors.hard : 'bg-transparent'}`}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: 0.4 + i * 0.03, duration: 0.2 }}
                  />
                ))}
              </motion.div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.hard}%
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <motion.button
            onClick={onStart}
            disabled={!canStart}
            className={`
              flex-1 font-condensed text-sm uppercase tracking-wide
              py-2.5 px-4 rounded border
              ${canStart
                ? 'border-transparent'
                : 'bg-paper-aged text-pencil-gray border-pencil-gray/30 cursor-not-allowed'
              }
            `}
            style={canStart ? { backgroundColor: 'var(--stamp-red)', color: 'var(--paper-cream)' } : undefined}
            whileHover={canStart ? { scale: 1.02 } : {}}
            whileTap={canStart ? { scale: 0.98 } : {}}
          >
            {isCreditLoading ? 'Loading...' : canStart ? 'Start' : `Need ${effectiveCost} CR`}
          </motion.button>

          <motion.button
            onClick={onCustomize}
            className="
              font-condensed text-sm uppercase tracking-wide
              py-2.5 px-4 rounded border-2 border-blueprint-navy/30
              text-blueprint-navy bg-transparent
              hover:border-blueprint-navy hover:bg-blueprint-navy/5
            "
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Customize
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export type { ExamOptionCardProps };
