// TopicOverviewTab.tsx - Overview with pattern cards, study strategy, checklist
import { useState, useEffect } from 'react';
import { Target, ArrowRight, Layers, Zap, BookOpen, CheckCircle2 } from 'lucide-react';
import type { TopicContent, TopicPattern } from './types';
import { getColorScheme } from './types';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

interface TopicOverviewTabProps {
  content: TopicContent;
  onPatternSelect: (patternId: string) => void;
}

// Pattern card with rotation effect
function PatternCard({
  pattern,
  index,
  onSelect,
}: {
  pattern: TopicPattern;
  index: number;
  onSelect: () => void;
}) {
  const colorScheme = getColorScheme(index);

  // Rotation values for scattered effect
  const rotations = [-1, 0.5, -0.5, 1];
  const yOffsets = [0, 8, -4, 6];
  const rotation = rotations[index % rotations.length];
  const yOffset = yOffsets[index % yOffsets.length];

  return (
    <button
      onClick={onSelect}
      className={`
        type-card text-left w-full rounded-sm p-5
        border border-pencil-gray/20 ${colorScheme.borderColor.replace('border-', 'border-t-')} border-t-4
        ${colorScheme.bgLight}
      `}
      style={{
        transform: `rotate(${rotation}deg) translateY(${yOffset}px)`,
      }}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-12 h-12 rounded-lg ${colorScheme.bgColor} flex items-center justify-center flex-shrink-0`}>
          <span className={`font-mono text-lg font-bold ${colorScheme.color}`}>
            {index + 1}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif font-semibold text-lg text-ink-black leading-tight">
            {pattern.name}
          </h3>
        </div>
      </div>

      {/* Recognition Signal */}
      <div className="font-sans text-sm text-pencil-gray mb-4 leading-relaxed">
        <WorkbenchTextBlock text={pattern.recognition_signal} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-pencil-gray/10">
        <span className="font-mono text-xs text-pencil-gray/60">
          {pattern.canonical_forms.length} canonical form{pattern.canonical_forms.length > 1 ? 's' : ''}
        </span>
        <ArrowRight className="w-4 h-4 text-blueprint-navy transition-transform group-hover:translate-x-1" />
      </div>
    </button>
  );
}

// Confidence Checklist Component
function ConfidenceChecklist({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const storageKey = `checklist-${items.join('').slice(0, 20)}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setChecked(new Set(JSON.parse(saved)));
    }
  }, [storageKey]);

  const toggleItem = (idx: number) => {
    const newChecked = new Set(checked);
    if (newChecked.has(idx)) {
      newChecked.delete(idx);
    } else {
      newChecked.add(idx);
    }
    setChecked(newChecked);
    localStorage.setItem(storageKey, JSON.stringify([...newChecked]));
  };

  return (
    <div className="index-card-premium p-6">
      <div className="flex items-center gap-3 mb-5">
        <CheckCircle2 className="w-5 h-5 text-green-600" />
        <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
          Confidence Checklist
        </h2>
      </div>
      <p className="font-sans text-pencil-gray text-sm mb-4">
        Before moving on, verify you can:
      </p>
      <ul className="space-y-3">
        {items.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 cursor-pointer group"
            onClick={() => toggleItem(idx)}
          >
            <div
              className={`w-5 h-5 border rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-200 ${
                checked.has(idx)
                  ? 'bg-green-500 border-green-500'
                  : 'border-pencil-gray/30 group-hover:border-pencil-gray/50'
              }`}
            >
              {checked.has(idx) && (
                <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2 6L5 9L10 3"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
            <span
              className={`font-sans text-sm transition-colors ${
                checked.has(idx) ? 'text-pencil-gray line-through' : 'text-ink-black'
              }`}
            >
              <WorkbenchTextBlock text={item} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function TopicOverviewTab({ content, onPatternSelect }: TopicOverviewTabProps) {
  const hasDecisionTree = content.study_strategy?.decision_tree && content.study_strategy.decision_tree.length > 0;
  const hasProfessorTips = content.study_strategy?.professor_tips && content.study_strategy.professor_tips.length > 0;
  const normalizeSignal = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
  const uniquePatterns = content.patterns.filter((pattern, index, all) => (
    index === all.findIndex((candidate) => normalizeSignal(candidate.recognition_signal) === normalizeSignal(pattern.recognition_signal))
  ));
  const uniqueProfessorTips = (content.study_strategy?.professor_tips ?? []).filter((tip, index, all) => (
    index === all.findIndex((candidate) => normalizeSignal(candidate) === normalizeSignal(tip))
  ));

  return (
    <div className="space-y-10 tab-content">
      {/* Study Strategy - Engineering Checklist Card */}
      {(hasDecisionTree || hasProfessorTips) && (
        <div className="relative">
          {/* Card shadow layers for depth */}
          <div className="absolute inset-0 bg-ink-black/5 translate-x-1.5 translate-y-1.5 rounded-sm" />
          <div className="absolute inset-0 bg-ink-black/10 translate-x-3 translate-y-3 rounded-sm" />

          <div className="relative bg-paper-cream border-2 border-blueprint-navy rounded-sm p-6">
            {/* Corner marks - technical drawing style */}
            <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-blueprint-navy/40" />
            <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-blueprint-navy/40" />
            <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-blueprint-navy/40" />
            <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-blueprint-navy/40" />

            {/* Header with stamp-like styling */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b-2 border-blueprint-navy/10">
              <div className="w-10 h-10 rounded-sm bg-blueprint-navy flex items-center justify-center flex-shrink-0">
                <Target className="w-5 h-5 text-paper-cream" />
              </div>
              <div>
                <p className="font-mono text-xs text-blueprint-navy/60 uppercase tracking-wider">PROCEDURE</p>
                <h2 className="font-serif font-bold text-xl text-ink-black">
                  Study Strategy
                </h2>
              </div>
              <div className="ml-auto hidden sm:block">
                <span className="font-mono text-xs text-stamp-red border border-stamp-red/30 px-2 py-1 rounded-sm">
                  PRIORITY
                </span>
              </div>
            </div>

            {/* Decision Tree Steps */}
            {hasDecisionTree && (
              <div className="space-y-4 mb-6">
                {content.study_strategy!.decision_tree!.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 p-4 bg-white/60 border border-pencil-gray/10 rounded-sm"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-sm bg-blueprint-navy/10 border-2 border-blueprint-navy/20 flex items-center justify-center">
                      <span className="font-mono text-sm font-bold text-blueprint-navy">
                        {String(step.step).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="font-sans text-sm text-ink-black leading-relaxed mb-2">
                        <WorkbenchTextBlock text={step.question} />
                      </div>
                      <div className="flex gap-4 text-xs">
                        {step.yes && (
                          <span className="text-green-700">
                            <span className="font-mono font-bold">YES:</span> <WorkbenchTextBlock text={step.yes} />
                          </span>
                        )}
                        {step.no && (
                          <span className="text-stamp-red">
                            <span className="font-mono font-bold">NO:</span> <WorkbenchTextBlock text={step.no} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Professor Tips */}
            {hasProfessorTips && (
              <div className="space-y-3">
                <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy/70">
                  Professor Tips
                </h3>
                {uniqueProfessorTips.map((tip, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-yellow-50/50 border border-yellow-200/50 rounded-sm">
                    <Zap className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="font-sans text-sm text-ink-black"><WorkbenchTextBlock text={tip} /></div>
                  </div>
                ))}
              </div>
            )}

            {/* Footer note */}
            <div className="mt-6 pt-4 border-t border-blueprint-navy/10 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blueprint-navy" />
              <p className="font-mono text-xs text-pencil-gray">
                Master this sequence for exam efficiency
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Pattern Cards Grid */}
      <div>
        <h2 className="font-serif font-semibold text-xl text-ink-black mb-6 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blueprint-navy" />
          Pattern Types
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {uniquePatterns.map((pattern, idx) => (
            <PatternCard
              key={pattern.id}
              pattern={pattern}
              index={idx}
              onSelect={() => onPatternSelect(pattern.id)}
            />
          ))}
        </div>
      </div>

      {/* Quick Reference */}
      <div className="bg-paper-aged/30 border border-pencil-gray/20 rounded-sm p-6">
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-4">
          Quick Reference: Recognition Signals
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {uniquePatterns.map((pattern, idx) => {
            const colorScheme = getColorScheme(idx);
            return (
              <div
                key={pattern.id}
                className="flex items-start gap-3 p-3 bg-white rounded-sm border border-pencil-gray/20"
              >
                <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 ${colorScheme.bgLight}`}>
                  <span className={`font-mono text-sm font-bold ${colorScheme.color}`}>
                    {idx + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0 overflow-hidden">
                  <p className="font-condensed text-xs uppercase tracking-wide text-pencil-gray">
                    {pattern.name}
                  </p>
                  <div className="font-sans text-sm text-ink-black leading-snug break-words">
                    <WorkbenchTextBlock text={pattern.recognition_signal} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Confidence Checklist */}
      <ConfidenceChecklist items={content.confidence_checklist} />
    </div>
  );
}
