import { useMemo } from 'react';
import { Eye, Brain, ArrowRight, Zap } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { getPatternProgress, getFrequencyBadgeColor } from '../../data/patternsData';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

export interface PatternCardProps {
  pattern: Pattern;
  onClick: () => void;
}

export function PatternCard({ pattern, onClick }: PatternCardProps) {
  const rotation = useMemo(() => (Math.random() - 0.5) * 0.8, []);
  const progress = getPatternProgress(pattern.id);

  const frequencyColor = getFrequencyBadgeColor(pattern.frequency);
  const hasPracticed = progress.practiceCount > 0;

  return (
    <button
      onClick={onClick}
      data-testid="pattern-card"
      className="pattern-card group relative w-full text-left"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="relative overflow-hidden rounded-lg bg-paper-cream border-2 border-pencil-gray/20 p-5 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-0 group-hover:border-blueprint-navy/40 group-hover:shadow-lg">

        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-wider text-pencil-gray">Pattern</span>
          <span className={`inline-flex max-w-full items-center px-2 py-1 rounded text-xs font-mono font-semibold leading-tight ${frequencyColor}`}>
            {pattern.frequency.includes('Very High') ? '★ ' : ''}
            {pattern.frequency}
          </span>
        </div>

        {/* Header: Pattern Name */}
        <div className="mb-4">
          <h3 className="font-serif text-lg font-semibold text-ink-black leading-tight">
            {pattern.name}
          </h3>
          <WorkbenchTextBlock text={pattern.description} className="text-sm text-pencil-gray mt-1 line-clamp-2" />
        </div>

        {/* Canonical Form */}
        <div className="bg-white/80 rounded p-3 mb-4 border border-pencil-gray/10">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Canonical Form
          </span>
          <div className="text-blueprint-navy font-mono text-sm overflow-x-auto">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>

        {/* Recognition Signal Preview */}
        <div className="flex items-start gap-2 mb-4">
          <Eye className="w-4 h-4 text-stamp-red flex-shrink-0 mt-0.5" />
          <WorkbenchTextBlock text={pattern.identification_signal} className="text-sm text-ink-black line-clamp-2" />
        </div>

        {/* Progress & Stats */}
        <div className="flex items-center justify-between pt-3 border-t border-pencil-gray/10">
          <div className="flex items-center gap-4">
            {hasPracticed ? (
              <>
                <div className="flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-mono text-xs text-pencil-gray">
                    {progress.recognitionAccuracy}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="font-mono text-xs text-pencil-gray">
                    {progress.practiceCount} practiced
                  </span>
                </div>
              </>
            ) : (
              <span className="font-mono text-xs text-pencil-gray">
                Not practiced yet
              </span>
            )}
          </div>

          {/* Action Hint */}
          <div className="flex items-center gap-1 text-blueprint-navy opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="font-mono text-xs uppercase tracking-wider">
              Open Workbench
            </span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

      </div>
    </button>
  );
}

export default PatternCard;
