// frontend/src/components/IBPTypeContent.tsx
import { type IBPTypeId, IBP_TYPES, type IBPTypePattern } from '../data/ibpTypes';
import LatexRenderer from './LatexRenderer';
import { AlertTriangle, Zap, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface IBPTypeContentProps {
  typeId: IBPTypeId;
  pattern: IBPTypePattern;
}

export default function IBPTypeContent({ typeId, pattern }: IBPTypeContentProps) {
  const type = IBP_TYPES[typeId];
  const [expandedExample, setExpandedExample] = useState(false);
  const [expandedTrick, setExpandedTrick] = useState(false);

  return (
    <div className={`space-y-6 ${type.borderColor} border-l-4 border-r-0 bg-white`}>
      {/* Header */}
      <div className={`p-4 ${type.bgColor}`}>
        <h2 className="font-serif font-semibold text-2xl text-ink-black flex items-center gap-3">
          <span>{pattern.name}</span>
          <span className={`text-sm font-mono px-2 py-1 ${type.color} ${type.borderColor} rounded`}>
            {pattern.id === 'type_1_reduction' ? 'n ≥ 2' : ''}
            {pattern.id === 'type_2_creation' ? 'Swap' : ''}
            {pattern.id === 'type_3_cyclic' ? 'Cyclic' : ''}
          </span>
        </h2>
      </div>

      {/* Recognition Signal */}
      <div className="p-4 bg-paper-aged border-y border-pencil-gray/20">
        <p className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-2">
          Recognition Signal
        </p>
        <p className="font-sans text-ink-black">{pattern.recognition_signal}</p>
      </div>

      {/* Canonical Forms */}
      <div className="p-4">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
          Canonical Forms
        </h3>
        <ul className="space-y-1">
          {pattern.canonical_forms.map((form, idx) => (
            <li key={idx} className="font-mono text-sm text-ink-black bg-paper-cream px-3 py-1 rounded">
              <LatexRenderer tex={form} />
            </li>
          ))}
        </ul>
      </div>

      {/* The Logic */}
      <div className="p-4 bg-paper-cream/50">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-2">
          The Logic
        </h3>
        <p className="font-sans text-ink-black text-sm">{pattern.logic}</p>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <div className="p-4 bg-highlighter-yellow/20 border-l-2 border-yellow-600">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-yellow-700" />
            <h3 className="font-condensed text-xs uppercase tracking-widest text-yellow-800">
              Efficiency Trick: {pattern.efficiency_trick.name}
            </h3>
          </div>
          {pattern.efficiency_trick.trigger && (
            <p className="font-sans text-xs text-pencil-gray mb-2">
              <span className="inline-block px-2 py-0.5 bg-white border border-pencil-gray/30 rounded text-xs">
                Trigger: {pattern.efficiency_trick.trigger}
              </span>
            </p>
          )}
          {pattern.efficiency_trick.description && (
            <p className="font-sans text-sm text-ink-black mb-3">
              {pattern.efficiency_trick.description}
            </p>
          )}
          {pattern.efficiency_trick.steps && (
            <ol className="space-y-1">
              {pattern.efficiency_trick.steps.map((step, idx) => (
                <li key={idx} className="font-sans text-sm text-ink-black pl-4">
                  {step}
                </li>
              ))}
            </ol>
          )}
          {/* Manipulation Toolbox for Type 2 */}
          {pattern.efficiency_trick.manipulation_toolbox && (
            <div className="mt-3 pt-3 border-t border-yellow-600/30">
              <button
                onClick={() => setExpandedTrick(!expandedTrick)}
                className="flex items-center gap-2 text-sm font-mono text-blueprint-navy hover:underline"
              >
                {expandedTrick ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Manipulation Toolbox ({pattern.efficiency_trick.manipulation_toolbox.length} tools)
              </button>
              {expandedTrick && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {pattern.efficiency_trick.manipulation_toolbox.map((tool, idx) => (
                    <div key={idx} className="p-3 bg-white border border-pencil-gray/30 rounded">
                      <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                        {tool.split(':')[0]}
                      </p>
                      <p className="font-sans text-xs text-pencil-gray">
                        {tool.split(':').slice(1).join(':')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pitfalls */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-stamp-red" />
          <h3 className="font-condensed text-xs uppercase tracking-widest text-stamp-red">
            Common Pitfalls
          </h3>
        </div>
        <ul className="space-y-2">
          {pattern.pitfalls.map((pitfall, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono text-stamp-red text-xs mt-0.5">!</span>
              <div>
                <p className="font-sans font-semibold text-sm text-ink-black">{pitfall.name}</p>
                <p className="font-sans text-xs text-pencil-gray">{pitfall.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Worked Example */}
      {pattern.worked_example && (
        <div className="p-4 bg-paper-cream border border-pencil-gray/20">
          <button
            onClick={() => setExpandedExample(!expandedExample)}
            className="w-full flex items-center justify-between text-left"
          >
            <div>
              <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy mb-1">
                Worked Example
              </h3>
              <p className="font-serif text-sm text-ink-black">{pattern.worked_example.title}</p>
            </div>
            {expandedExample ? <ChevronDown className="w-4 h-4 text-pencil-gray" /> : <ChevronRight className="w-4 h-4 text-pencil-gray" />}
          </button>
          {expandedExample && (
            <div className="mt-4 space-y-3">
              <div className="font-mono text-sm bg-white p-3 rounded border border-pencil-gray/30">
                <LatexRenderer tex={pattern.worked_example.problem_latex} />
              </div>
              {pattern.worked_example.solution_steps.map((step, idx) => (
                <div key={idx} className="border-l-2 border-pencil-gray/30 pl-3">
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                    {step.action}
                  </p>
                  <LatexRenderer tex={step.latex} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
