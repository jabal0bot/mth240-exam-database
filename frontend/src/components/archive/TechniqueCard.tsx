/**
 * TechniqueCard Component
 *
 * Individual technique card for Technique Mastery mode.
 * Displays technique info with progress tracking and interactive hover effects.
 *
 * Design Reference: docs/plans/2026-02-08-archive-visual-design-spec.md Section 3
 */

import { useMemo } from 'react';
import {
  Calculator,
  Layers,
  ArrowRight,
  BookOpen,
  Zap,
  Sparkles,
  type LucideIcon
} from 'lucide-react';
import type { TechniqueMetadata } from '../../types/analysis';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

// =============================================================================
// TYPES
// =============================================================================

export interface TechniqueCardProps {
  technique: TechniqueMetadata;
  progress: number; // 0-100
  onClick: () => void;
}

// =============================================================================
// ICON MAPPING
// =============================================================================

const ICON_MAP: Record<string, LucideIcon> = {
  Calculator,
  Layers,
  ArrowRight,
  BookOpen,
  Zap,
  Sparkles
};

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Generate a random rotation between -0.5 and 0.5 degrees
 * Memoized per component instance for consistent render
 */
function useRandomRotation(): number {
  return useMemo(() => (Math.random() - 0.5), []);
}

/**
 * Get icon component for technique
 */
function getTechniqueIcon(iconName: string): LucideIcon {
  return ICON_MAP[iconName] || Calculator;
}

// =============================================================================
// COMPONENT
// =============================================================================

export function TechniqueCard({ technique, progress, onClick }: TechniqueCardProps) {
  const rotation = useRandomRotation();
  const Icon = getTechniqueIcon(technique.icon);

  // Calculate progress bar width
  const progressWidth = `${Math.min(100, Math.max(0, progress))}%`;

  // Determine difficulty color based on time estimate
  const getDifficultyColor = () => {
    const time = technique.timeEstimate;
    if (time.includes('15') || time.includes('18') || time.includes('20') || time.includes('25')) {
      return 'bg-stamp-red';
    }
    if (time.includes('10') || time.includes('12')) {
      return 'bg-amber-500';
    }
    return 'bg-green-500';
  };

  return (
    <button
      onClick={onClick}
      data-testid="technique-card"
      className="technique-card group relative w-full text-left"
      style={{
        '--card-rotation': `${rotation}deg`,
        transform: `rotate(var(--card-rotation))`,
      } as React.CSSProperties}
    >
      {/* Card Container */}
      <div
        className="relative overflow-hidden rounded bg-paper-cream border border-pencil-gray/20 border-l-4 border-l-blueprint-navy p-5 shadow-md transition-all duration-250 ease-out group-hover:-translate-y-1.5 group-hover:rotate-0 group-hover:border-blueprint-navy/40"
        style={{
          boxShadow: `
            1px 1px 0 rgba(0, 0, 0, 0.1),
            2px 2px 0 rgba(0, 0, 0, 0.05),
            4px 4px 8px rgba(0, 0, 0, 0.08)
          `,
        }}
      >
        {/* Hover shadow expansion */}
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-250 group-hover:opacity-100 pointer-events-none"
          style={{
            boxShadow: `
              1px 1px 0 rgba(0, 0, 0, 0.1),
              2px 2px 0 rgba(0, 0, 0, 0.08),
              4px 4px 0 rgba(0, 0, 0, 0.06),
              8px 12px 24px rgba(0, 0, 0, 0.15)
            `,
          }}
        />

        {/* Content */}
        <div className="relative z-10">
          {/* Header: Icon + Name */}
          <div className="flex items-start gap-4 mb-3">
            {/* Icon Circle */}
            <div
              className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-250 group-hover:scale-105"
              style={{
                background: `linear-gradient(135deg, rgba(30, 58, 95, 0.1) 0%, rgba(30, 58, 95, 0.05) 100%)`,
                border: '2px solid rgba(30, 58, 95, 0.2)',
              }}
            >
              <Icon className="w-6 h-6 text-blueprint-navy" strokeWidth={1.5} />
            </div>

            {/* Title & Description */}
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-lg font-semibold text-ink-black leading-tight mb-1 truncate">
                {technique.displayName}
              </h3>
              <WorkbenchTextBlock
                text={technique.description}
                className="text-sm text-pencil-gray line-clamp-2"
              />
            </div>
          </div>

          {/* Stats Row */}
          <div className="flex items-center justify-between mb-3">
            {/* Question Count */}
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Questions
              </span>
              <span className="font-mono text-sm font-semibold text-blueprint-navy">
                {technique.questionCount}
              </span>
            </div>

            {/* Time Estimate */}
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Time
              </span>
              <span className="font-mono text-sm text-ink-black">
                {technique.timeEstimate}
              </span>
            </div>
          </div>

          {/* Progress Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Mastery Progress
              </span>
              <span className="font-mono text-sm font-semibold text-blueprint-navy">
                {progress}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="relative h-1 bg-pencil-gray/20 rounded-full overflow-hidden">
              <div
                className={`absolute top-0 left-0 h-full rounded-full transition-all duration-600 ease-out ${getDifficultyColor()} group-hover:brightness-110`}
                style={{
                  width: progressWidth,
                  transitionTimingFunction: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                }}
              />
            </div>
          </div>

          {/* Action Hint (appears on hover) */}
          <div className="mt-4 pt-3 border-t border-pencil-gray/10 opacity-0 translate-y-2 transition-all duration-250 group-hover:opacity-100 group-hover:translate-y-0">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-blueprint-navy uppercase tracking-wider">
                View Patterns
              </span>
              <ArrowRight className="w-4 h-4 text-blueprint-navy transition-transform duration-250 group-hover:translate-x-1" />
            </div>
          </div>
        </div>

        {/* Subtle paper texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.015]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>
    </button>
  );
}

export default TechniqueCard;
