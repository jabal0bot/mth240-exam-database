// TopicPatternTab.tsx - Type detail with canonical forms, timeline, efficiency tricks
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Zap, ChevronDown, Info, Wrench } from 'lucide-react';
import type { TopicPattern, ColorScheme } from './types';
import LatexRenderer, { LatexDisplay } from '../LatexRenderer';
import { resolveQuestionSource } from './sourceAttribution';

interface TopicPatternTabProps {
  pattern: TopicPattern;
  colorScheme: ColorScheme;
  courseId: string;
}

// Canonical Forms Display
function CanonicalForms({ forms }: { forms: string[] }) {
  return (
    <div className="bg-paper-aged/60 border border-pencil-gray/25 rounded-sm p-5 relative overflow-hidden">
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

type WorkedExampleSource = NonNullable<TopicPattern['worked_example']>['source'];

function SourceBadge({ contextSource, source }: { contextSource?: string; source?: WorkedExampleSource }) {
  const badge = resolveQuestionSource(source, contextSource);
  const badgeClass = badge.kind === 'midterm'
    ? 'border-stamp-red/40 text-stamp-red bg-stamp-red/5'
    : badge.kind === 'prof'
      ? 'border-blueprint-navy/40 text-blueprint-navy bg-blueprint-navy/5'
      : 'border-amber-700/40 text-amber-800 bg-amber-100/30';

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-sm border font-mono text-[11px] uppercase tracking-wide ${badgeClass}`}>
      {badge.label}
    </span>
  );
}

// Efficiency Trick Section
function EfficiencyTrick({
  trick,
  colorScheme,
  manipulationHint,
  courseId,
}: {
  trick: NonNullable<TopicPattern['efficiency_trick']>;
  colorScheme: ColorScheme;
  manipulationHint?: TopicPattern['manipulation_hint'];
  courseId: string;
}) {
  const toolboxRoute = manipulationHint?.toolbox_route || `/course/${courseId}/technique/manipulation_toolbox`;

  return (
    <div className={`bg-paper-aged/70 border border-pencil-gray/25 ${colorScheme.borderColor} border-l-4 rounded-sm p-5 sparkle-effect relative`}>
      <div className="flex items-center gap-2 mb-3">
        <Zap className={`w-5 h-5 ${colorScheme.color}`} />
        <h3 className={`font-condensed text-sm uppercase tracking-wide ${colorScheme.color}`}>
          Efficiency Trick: {trick.name}
        </h3>
      </div>

      {trick.trigger && (
        <div className="mb-3">
          <span className="inline-block px-2 py-1 bg-paper-cream border border-pencil-gray/20 rounded-sm font-mono text-xs text-pencil-gray">
            Trigger: <LatexRenderer tex={trick.trigger} className="inline" />
          </span>
        </div>
      )}

      {trick.description && (
        <p className="font-sans text-sm text-ink-black mb-4">
          <LatexRenderer tex={trick.description} />
        </p>
      )}

      {trick.steps && (
        <ol className="space-y-2 mb-4">
          {trick.steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className={`font-mono text-sm ${colorScheme.color} font-bold flex-shrink-0`}>
                {idx + 1}.
              </span>
              <span className="font-sans text-sm text-ink-black">
                <LatexRenderer tex={step} className="inline" />
              </span>
            </li>
          ))}
        </ol>
      )}

      {manipulationHint && (
        <div className="pt-4 border-t border-pencil-gray/10">
          <div className="rounded-sm border border-amber-700/30 bg-amber-100/25 p-4">
            <div className="flex items-start gap-3">
              <Wrench className="w-4 h-4 text-amber-800 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-condensed text-xs uppercase tracking-wide text-amber-900 mb-1">
                  Manipulation Hint
                </p>
                <p className="font-sans text-sm text-ink-black mb-3">
                  <LatexRenderer tex={manipulationHint.reason} />
                </p>
                <Link
                  to={toolboxRoute}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-sm border border-blueprint-navy/30 text-xs text-blueprint-navy hover:bg-blueprint-navy/5 transition-colors"
                >
                  Open Manipulation Toolbox
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Pitfalls Section
function Pitfalls({ pitfalls, common_pitfalls }: { pitfalls?: TopicPattern['pitfalls']; common_pitfalls?: TopicPattern['common_pitfalls'] }) {
  // Use either pitfalls or common_pitfalls (JSONs use different field names)
  const items = pitfalls || common_pitfalls || [];

  if (items.length === 0) return null;

  return (
    <div className="bg-red-50/30 border border-stamp-red/20 rounded-sm p-5 warning-shake">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-5 h-5 text-stamp-red" />
        <h3 className="font-condensed text-xs uppercase tracking-wide text-stamp-red">
          Common Pitfalls
        </h3>
      </div>
      <ul className="space-y-3">
        {items.map((pitfall, idx) => (
          <li
            key={idx}
            className="flex items-start gap-3 p-3 bg-paper-aged/70 rounded-sm border border-stamp-red/20"
          >
            <span className="font-mono text-stamp-red text-sm font-bold flex-shrink-0">!</span>
            <div>
              <p className="font-sans font-semibold text-sm text-ink-black mb-1">
                <LatexRenderer tex={pitfall.name} />
              </p>
              <p className="font-sans text-sm text-pencil-gray">
                <LatexRenderer tex={pitfall.description} />
              </p>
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
  colorScheme,
}: {
  example: NonNullable<TopicPattern['worked_example']>;
  colorScheme: ColorScheme;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-paper-aged/40 border border-pencil-gray/20 rounded-sm overflow-hidden">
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
          <div className="mt-2">
            <SourceBadge contextSource={example.context_source} source={example.source} />
          </div>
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
          <div className="p-4 bg-paper-cream rounded-sm border border-pencil-gray/20 mb-5 text-center">
            <p className="font-condensed text-xs uppercase text-pencil-gray mb-2">Problem</p>
            <LatexDisplay tex={`$$${example.problem_latex}$$`} />
            {example.context_source ? (
              <p className="mt-3 text-[11px] font-mono text-pencil-gray uppercase tracking-wide">
                Source Context: {example.context_source}
              </p>
            ) : null}
          </div>

          {/* Solution Timeline */}
          <div className="space-y-0">
            {example.solution_steps.map((step, idx) => (
              <div key={idx} className="timeline-step flex gap-4">
                {/* Step indicator and connector */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm text-white flex-shrink-0 ${colorScheme.bgColor.replace('/80', '')}`}
                    style={{ backgroundColor: colorScheme.id === 'red' ? '#C53030' : colorScheme.id === 'navy' ? '#1E3A5F' : colorScheme.id === 'brass' ? '#92400E' : '#334155' }}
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
                    <LatexRenderer tex={step.action} />
                  </p>
                  {step.reasoning && (
                    <p className="font-sans text-xs text-pencil-gray mb-2">
                      <LatexRenderer tex={step.reasoning} />
                    </p>
                  )}
                  <div className="p-3 bg-paper-cream rounded-sm border border-pencil-gray/20">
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

export default function TopicPatternTab({ pattern, colorScheme, courseId }: TopicPatternTabProps) {
  return (
    <div className="space-y-8 tab-content">
      {/* Pattern Header */}
      <div className="border-b-2 border-pencil-gray/10 pb-6">
        <div className="flex items-center gap-4">
          <div
            className={`w-16 h-16 rounded-xl flex items-center justify-center ${colorScheme.bgLight} border-2 ${colorScheme.borderColor}`}
          >
            <span className={`font-mono text-2xl font-bold ${colorScheme.color}`}>#</span>
          </div>
          <div>
            <h1 className="font-serif font-bold text-2xl md:text-3xl text-ink-black">
              {pattern.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Recognition Signal */}
      <div
        className={`p-5 rounded-sm border-l-4 ${colorScheme.borderColor}`}
        style={{ backgroundColor: colorScheme.id === 'red' ? 'rgba(197, 48, 48, 0.06)' : colorScheme.id === 'navy' ? 'rgba(30, 58, 95, 0.06)' : colorScheme.id === 'brass' ? 'rgba(146, 64, 14, 0.08)' : 'rgba(51, 65, 85, 0.08)' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-8 h-8 rounded-full ${colorScheme.bgLight} flex items-center justify-center`}>
            <Info className={`w-4 h-4 ${colorScheme.color}`} />
          </div>
          <h2 className="font-condensed text-sm uppercase tracking-wide text-blueprint-navy">
            Recognition Signal
          </h2>
        </div>
        <div className="font-sans text-lg text-ink-black">
          <LatexRenderer tex={pattern.recognition_signal} />
        </div>
      </div>

      {/* Canonical Forms */}
      <CanonicalForms forms={pattern.canonical_forms} />

      {/* The Logic */}
      <div className="bg-paper-aged/50 border border-pencil-gray/20 rounded-sm p-5">
        <h2 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-3">
          The Logic
        </h2>
        <div className="font-sans text-lg text-ink-black leading-relaxed">
          <LatexRenderer tex={pattern.logic} />
        </div>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <EfficiencyTrick
          trick={pattern.efficiency_trick}
          colorScheme={colorScheme}
          manipulationHint={pattern.manipulation_hint ?? pattern.worked_example?.manipulation_hint}
          courseId={courseId}
        />
      )}

      {/* Pitfalls */}
      <Pitfalls pitfalls={pattern.pitfalls} common_pitfalls={pattern.common_pitfalls} />

      {/* Worked Example */}
      {pattern.worked_example && (
        <WorkedExample example={pattern.worked_example} colorScheme={colorScheme} />
      )}
    </div>
  );
}
