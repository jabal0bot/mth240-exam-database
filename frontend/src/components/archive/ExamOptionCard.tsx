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

import { Zap, ClipboardCheck, BookOpen, Clock, HelpCircle } from 'lucide-react';
import type { PresetConfig } from '../../types/midterm';

interface ExamOptionCardProps {
  preset: PresetConfig;
  userCredits: number;
  onStart: () => void;
  onCustomize: () => void;
}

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

export default function ExamOptionCard({
  preset,
  userCredits,
  onStart,
  onCustomize,
}: ExamOptionCardProps) {
  const hasEnoughCredits = userCredits >= preset.creditCost;
  const Icon = iconMap[preset.icon] || <HelpCircle className="w-6 h-6" />;

  // Calculate difficulty bar widths (max 10 segments for visual)
  const maxSegments = 10;
  const easySegments = Math.round((preset.difficultyDistribution.easy / 100) * maxSegments);
  const mediumSegments = Math.round((preset.difficultyDistribution.medium / 100) * maxSegments);
  const hardSegments = Math.round((preset.difficultyDistribution.hard / 100) * maxSegments);

  return (
    <div
      className="
        relative bg-paper-cream border-2 border-stamp-red/30 rounded
        transition-all duration-250 ease-out
        hover:translate-y-[-6px] hover:shadow-index-hover hover:border-stamp-red/50
      "
    >
      {/* Corner registration marks - technical drawing aesthetic */}
      <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-blueprint-navy/20" />
      <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-blueprint-navy/20" />
      <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-blueprint-navy/20" />
      <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-blueprint-navy/20" />

      <div className="p-6">
        {/* Header: Icon + Title + Credit Badge */}
        <div className="flex items-start gap-4 mb-4">
          {/* Icon in colored square */}
          <div
            className={`
              w-12 h-12 rounded flex items-center justify-center flex-shrink-0
              ${preset.color} text-white shadow-sm
            `}
          >
            {Icon}
          </div>

          {/* Title and Credit Badge */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-semibold text-ink-black truncate">
                {preset.name}
              </h3>
              <span
                className={`
                  font-mono text-xs px-2 py-1 rounded flex-shrink-0
                  ${hasEnoughCredits ? 'bg-stamp-red/10 text-stamp-red' : 'bg-pencil-gray/20 text-pencil-gray'}
                `}
              >
                {preset.creditCost} CR
              </span>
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
              <div className="flex h-full gap-px">
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <div
                    key={`easy-${i}`}
                    className={`flex-1 ${i < easySegments ? difficultyColors.easy : 'bg-transparent'}`}
                  />
                ))}
              </div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.easy}%
            </span>
          </div>

          {/* Medium bar */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-pencil-gray w-12">Med</span>
            <div className="flex-1 h-2 bg-paper-aged rounded-full overflow-hidden">
              <div className="flex h-full gap-px">
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <div
                    key={`medium-${i}`}
                    className={`flex-1 ${i < mediumSegments ? difficultyColors.medium : 'bg-transparent'}`}
                  />
                ))}
              </div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.medium}%
            </span>
          </div>

          {/* Hard bar */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-pencil-gray w-12">Hard</span>
            <div className="flex-1 h-2 bg-paper-aged rounded-full overflow-hidden">
              <div className="flex h-full gap-px">
                {Array.from({ length: maxSegments }).map((_, i) => (
                  <div
                    key={`hard-${i}`}
                    className={`flex-1 ${i < hardSegments ? difficultyColors.hard : 'bg-transparent'}`}
                  />
                ))}
              </div>
            </div>
            <span className="font-mono text-xs text-pencil-gray w-8 text-right">
              {preset.difficultyDistribution.hard}%
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onStart}
            disabled={!hasEnoughCredits}
            className={`
              flex-1 font-condensed text-sm uppercase tracking-wide
              py-2.5 px-4 rounded transition-all duration-200
              ${hasEnoughCredits
                ? 'bg-stamp-red text-white hover:bg-stamp-red/90 hover:shadow-md'
                : 'bg-pencil-gray/20 text-pencil-gray cursor-not-allowed'
              }
            `}
          >
            {hasEnoughCredits ? 'Start' : 'Insufficient Credits'}
          </button>

          <button
            onClick={onCustomize}
            className="
              font-condensed text-sm uppercase tracking-wide
              py-2.5 px-4 rounded border-2 border-blueprint-navy/30
              text-blueprint-navy bg-transparent
              hover:border-blueprint-navy hover:bg-blueprint-navy/5
              transition-all duration-200
            "
          >
            Customize
          </button>
        </div>
      </div>
    </div>
  );
}

export type { ExamOptionCardProps };
