// IBPOverviewTab.tsx - Overview with rotated index cards, study strategy, checklist
import { IBP_TYPES, type IBPTypeId, type IBPTypeContent, type IBPTypePattern } from '../../data/ibpTypes';
import TypeIcon from './components/TypeIcon';
import Checklist from './components/Checklist';
import { Lightbulb, ArrowRight, Layers } from 'lucide-react';

interface IBPOverviewTabProps {
  content: IBPTypeContent;
  onTypeSelect: (typeId: IBPTypeId) => void;
}

// Rotated index card for each type
function TypeCard({
  pattern,
  typeId,
  index,
  onSelect,
}: {
  pattern: IBPTypePattern;
  typeId: IBPTypeId;
  index: number;
  onSelect: () => void;
}) {
  const type = IBP_TYPES[typeId];

  // Rotation values for scattered effect
  const rotations = [-1, 0.5, -0.5];
  const yOffsets = [0, 8, -4];
  const rotation = rotations[index % rotations.length];
  const yOffset = yOffsets[index % yOffsets.length];

  // Card border colors based on type
  const borderColors = {
    type_1_reduction: 'border-t-stamp-red',
    type_2_creation: 'border-t-blueprint-navy',
    type_3_cyclic: 'border-t-yellow-600',
  };

  // Background colors based on type
  const bgColors = {
    type_1_reduction: 'bg-red-50/50',
    type_2_creation: 'bg-blue-50/50',
    type_3_cyclic: 'bg-yellow-50/50',
  };

  // Icon bg colors
  const iconBgColors = {
    type_1_reduction: 'bg-stamp-red/10',
    type_2_creation: 'bg-blueprint-navy/10',
    type_3_cyclic: 'bg-yellow-600/10',
  };

  return (
    <button
      onClick={onSelect}
      className={`
        type-card text-left w-full rounded-sm p-5
        border border-pencil-gray/20 ${borderColors[typeId]} border-t-4
        ${bgColors[typeId]}
        card-stagger-${index + 1}
      `}
      style={{
        '--rotation': `${rotation}deg`,
        transform: `rotate(${rotation}deg) translateY(${yOffset}px)`,
      } as React.CSSProperties}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className={`w-12 h-12 rounded-lg ${iconBgColors[typeId]} flex items-center justify-center flex-shrink-0`}>
          <TypeIcon typeId={typeId} size="lg" className={type.color} />
        </div>
        <div className="flex-1 min-w-0">
          <span className={`font-condensed text-xs uppercase tracking-wide ${type.color} block mb-0.5`}>
            {type.shortName}
          </span>
          <h3 className="font-serif font-semibold text-lg text-ink-black leading-tight">
            {type.name}
          </h3>
        </div>
      </div>

      {/* Recognition Signal */}
      <p className="font-sans text-sm text-pencil-gray mb-4 leading-relaxed">
        {pattern.recognition_signal}
      </p>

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

export default function IBPOverviewTab({ content, onTypeSelect }: IBPOverviewTabProps) {
  return (
    <div className="space-y-10 tab-content">
      {/* Study Strategy */}
      <div className="bg-white border border-pencil-gray/20 rounded-sm p-6 relative overflow-hidden">
        {/* Left accent */}
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blueprint-navy" />

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-blueprint-navy/10 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-6 h-6 text-blueprint-navy" />
          </div>
          <div className="flex-1">
            <h2 className="font-serif font-semibold text-xl text-ink-black mb-4">
              Study Strategy
            </h2>
            <ol className="space-y-3">
              {content.study_strategy.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blueprint-navy text-white font-mono text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="font-sans text-sm text-ink-black leading-relaxed pt-0.5">{tip}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Type Cards Grid */}
      <div>
        <h2 className="font-serif font-semibold text-xl text-ink-black mb-6 flex items-center gap-2">
          <Layers className="w-5 h-5 text-blueprint-navy" />
          The Three Types
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.patterns.map((pattern, idx) => (
            <TypeCard
              key={pattern.id}
              pattern={pattern}
              typeId={pattern.id as IBPTypeId}
              index={idx}
              onSelect={() => onTypeSelect(pattern.id as IBPTypeId)}
            />
          ))}
        </div>
      </div>

      {/* Quick Reference */}
      <div className="bg-paper-aged/30 border border-pencil-gray/20 rounded-sm p-6">
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-4">
          Quick Reference: Recognition Signals
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {content.patterns.map((pattern) => {
            const type = IBP_TYPES[pattern.id as IBPTypeId];
            return (
              <div
                key={pattern.id}
                className="flex items-center gap-3 p-3 bg-white rounded-sm border border-pencil-gray/20"
              >
                <div className={`w-8 h-8 rounded flex items-center justify-center ${type.bgLight}`}>
                  <TypeIcon typeId={pattern.id as IBPTypeId} size="sm" className={type.iconColor} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-condensed text-xs uppercase tracking-wide text-pencil-gray">
                    {type.shortName}
                  </p>
                  <p className="font-sans text-sm text-ink-black truncate">
                    {pattern.recognition_signal}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Confidence Checklist */}
      <Checklist
        items={content.confidence_checklist}
        title="Confidence Checklist"
        subtitle="Before moving on, verify you can:"
        storageKey="ibp-confidence-checklist"
      />
    </div>
  );
}
