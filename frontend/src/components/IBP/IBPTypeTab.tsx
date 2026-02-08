// IBPTypeTab.tsx - Type detail with canonical forms, timeline, efficiency tricks
import { useState } from 'react';
import { AlertTriangle, Zap, ChevronDown, Info } from 'lucide-react';
import { type IBPTypeId, IBP_TYPES, type IBPTypePattern } from '../../data/ibpTypes';
import { LatexDisplay } from '../LatexRenderer';
import TypeIcon from './components/TypeIcon';

interface IBPTypeTabProps {
  typeId: IBPTypeId;
  pattern: IBPTypePattern;
}

// Canonical Forms Display
function CanonicalForms({ forms }: { forms: string[] }) {
  return (
    <div className="bg-white border border-pencil-gray/20 rounded-sm p-5 relative overflow-hidden">
      {/* Corner marks */}
      <div className="absolute top-2 left-2 w-3 h-3 border-t border-l border-blueprint-navy/30" />
      <div className="absolute top-2 right-2 w-3 h-3 border-t border-r border-blueprint-navy/30" />
      <div className="absolute bottom-2 left-2 w-3 h-3 border-b border-l border-blueprint-navy/30" />
      <div className="absolute bottom-2 right-2 w-3 h-3 border-b border-r border-blueprint-navy/30" />

      <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-4">
        Canonical Forms
      </h3>
      <div className="space-y-3">
        {forms.map((form, idx) => (
          <div
            key={idx}
            className="p-4 bg-paper-cream rounded-sm border border-pencil-gray/20 text-center formula-reveal"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            <LatexDisplay tex={`$$${form}$$`} />
          </div>
        ))}
      </div>
    </div>
  );
}

// Efficiency Trick Section
function EfficiencyTrick({
  trick,
  typeId,
}: {
  trick: NonNullable<IBPTypePattern['efficiency_trick']>;
  typeId: IBPTypeId;
}) {
  const [expandedToolbox, setExpandedToolbox] = useState(false);
  const type = IBP_TYPES[typeId];

  const accentColors = {
    type_1_reduction: 'border-l-stamp-red',
    type_2_creation: 'border-l-blueprint-navy',
    type_3_cyclic: 'border-l-yellow-600',
  };

  return (
    <div className={`bg-white border border-pencil-gray/20 ${accentColors[typeId]} border-l-4 rounded-sm p-5 sparkle-effect relative`}>
      <div className="flex items-center gap-2 mb-3">
        <Zap className={`w-5 h-5 ${type.color}`} />
        <h3 className={`font-condensed text-sm uppercase tracking-wide ${type.color}`}>
          Efficiency Trick: {trick.name}
        </h3>
      </div>

      {trick.trigger && (
        <div className="mb-3">
          <span className="inline-block px-2 py-1 bg-paper-cream border border-pencil-gray/20 rounded-sm font-mono text-xs text-pencil-gray">
            Trigger: {trick.trigger}
          </span>
        </div>
      )}

      {trick.description && (
        <p className="font-sans text-sm text-ink-black mb-4">{trick.description}</p>
      )}

      {trick.steps && (
        <ol className="space-y-2 mb-4">
          {trick.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className={`font-mono text-sm ${type.color} font-bold flex-shrink-0`}>
                {idx + 1}.
              </span>
              <span className="font-sans text-sm text-ink-black">{step}</span>
            </li>
          ))}
        </ol>
      )}

      {trick.manipulation_toolbox && trick.manipulation_toolbox.length > 0 && (
        <div className="pt-4 border-t border-pencil-gray/10">
          <button
            onClick={() => setExpandedToolbox(!expandedToolbox)}
            className="flex items-center gap-2 text-sm font-mono text-blueprint-navy hover:text-ink-black transition-colors"
          >
            <span className={`chevron-icon ${expandedToolbox ? 'expanded' : ''}`}>
              <ChevronDown className="w-4 h-4" />
            </span>
            Manipulation Toolbox ({trick.manipulation_toolbox.length} tools)
          </button>
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 overflow-hidden transition-all duration-300 ${
              expandedToolbox ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            {trick.manipulation_toolbox.map((tool, idx) => {
              const [title, ...rest] = tool.split(':');
              return (
                <div
                  key={idx}
                  className="p-3 bg-paper-cream rounded-sm border border-pencil-gray/20"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                    {title}
                  </p>
                  <p className="font-sans text-xs text-pencil-gray">
                    {rest.join(':').trim()}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// Pitfalls Section
function Pitfalls({ pitfalls }: { pitfalls: IBPTypePattern['pitfalls'] }) {
  return (
    <div className="bg-red-50/30 border border-stamp-red/20 rounded-sm p-5 warning-shake">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-5 h-5 text-stamp-red" />
        <h3 className="font-condensed text-xs uppercase tracking-wide text-stamp-red">
          Common Pitfalls
        </h3>
      </div>
      <ul className="space-y-3">
        {pitfalls.map((pitfall, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 p-3 bg-white rounded-sm border border-stamp-red/20"
          >
            <span className="font-mono text-stamp-red text-sm font-bold flex-shrink-0">!</span>
            <div>
              <p className="font-sans font-semibold text-sm text-ink-black mb-1">
                {pitfall.name}
              </p>
              <p className="font-sans text-sm text-pencil-gray">{pitfall.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Worked Example with Timeline
function WorkedExample({
  example,
  typeId,
}: {
  example: NonNullable<IBPTypePattern['worked_example']>;
  typeId: IBPTypeId;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-paper-cream border border-pencil-gray/20 rounded-sm overflow-hidden">
      {/* Header - Click to expand */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-paper-cream/80 transition-colors"
      >
        <div>
          <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-1">
            Worked Example
          </h3>
          <p className="font-serif font-semibold text-lg text-ink-black">{example.title}</p>
        </div>
        <span className={`chevron-icon ${expanded ? 'expanded' : ''} text-pencil-gray`}>
          <ChevronDown className="w-5 h-5" />
        </span>
      </button>

      {/* Expandable Content */}
      <div
        className={`accordion-content ${expanded ? 'expanded' : 'collapsed'}`}
        style={{ maxHeight: expanded ? '2000px' : '0' }}
      >
        <div className="px-5 pb-5">
          {/* Problem */}
          <div className="p-4 bg-white rounded-sm border border-pencil-gray/20 mb-5 text-center">
            <p className="font-condensed text-xs uppercase text-pencil-gray mb-2">Problem</p>
            <LatexDisplay tex={`$$${example.problem_latex}$$`} />
          </div>

          {/* Solution Timeline */}
          <div className="space-y-0">
            {example.solution_steps.map((step, idx) => (
              <div key={idx} className="timeline-step flex gap-4">
                {/* Step indicator and connector */}
                <div className="flex flex-col items-center">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm text-white flex-shrink-0"
                    style={{ backgroundColor: typeId === 'type_1_reduction' ? '#C53030' : typeId === 'type_2_creation' ? '#1E3A5F' : '#B7791F' }}
                  >
                    {idx + 1}
                  </div>
                  {idx < example.solution_steps.length - 1 && (
                    <div className="w-px flex-1 bg-pencil-gray/20 my-2 min-h-[40px]" />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 pb-5">
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-2">
                    {step.action}
                  </p>
                  <div className="p-3 bg-white rounded-sm border border-pencil-gray/20">
                    <LatexDisplay tex={`$$${step.latex}$$`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function IBPTypeTab({ typeId, pattern }: IBPTypeTabProps) {
  const type = IBP_TYPES[typeId];

  return (
    <div className="space-y-8 tab-content">
      {/* Type Header */}
      <div className="border-b-2 border-pencil-gray/10 pb-6">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-xl flex items-center justify-center ${type.bgLight} border-2 ${type.borderColor}`}
          >
            <TypeIcon typeId={typeId} size="xl" className={type.iconColor} />
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl md:text-3xl text-ink-black">
              {pattern.name}
            </h1>
            <p className={`font-condensed text-sm uppercase tracking-wide ${type.color} mt-1`}>
              {type.shortName}
            </p>
          </div>
        </div>
      </div>

      {/* Recognition Signal */}
      <div
        className={`p-5 rounded-sm border-l-4 ${type.borderColor}`}
        style={{
          backgroundColor: typeId === 'type_1_reduction' ? 'rgba(197, 48, 48, 0.06)' : typeId === 'type_2_creation' ? 'rgba(30, 58, 95, 0.06)' : 'rgba(183, 121, 31, 0.06)',
        }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-8 h-8 rounded-full ${type.bgLight} flex items-center justify-center`}>
            <Info className={`w-4 h-4 ${type.color}`} />
          </div>
          <h2 className="font-condensed text-sm uppercase tracking-wide text-blueprint-navy">
            Recognition Signal
          </h2>
        </div>
        <p className="font-sans text-lg text-ink-black">{pattern.recognition_signal}</p>
      </div>

      {/* Canonical Forms */}
      <CanonicalForms forms={pattern.canonical_forms} />

      {/* The Logic */}
      <div className="bg-paper-cream border border-pencil-gray/20 rounded-sm p-5">
        <h2 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-3">
          The Logic
        </h2>
        <p className="font-sans text-lg text-ink-black leading-relaxed">{pattern.logic}</p>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <EfficiencyTrick trick={pattern.efficiency_trick} typeId={typeId} />
      )}

      {/* Pitfalls */}
      <Pitfalls pitfalls={pattern.pitfalls} />

      {/* Worked Example */}
      {pattern.worked_example && (
        <WorkedExample example={pattern.worked_example} typeId={typeId} />
      )}
    </div>
  );
}
