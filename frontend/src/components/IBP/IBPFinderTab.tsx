// IBPFinderTab.tsx - Interactive decision tree with stamp-style buttons
import { useState } from 'react';
import { Target, RotateCcw, CheckCircle2, Lightbulb, ArrowRight } from 'lucide-react';
import type { IBPTypeId } from '../../data/ibpTypes';
import { IBP_TYPES } from '../../data/ibpTypes';
import TypeIcon from './components/TypeIcon';

interface IBPFinderTabProps {
  onTypeSelect: (typeId: IBPTypeId) => void;
}

interface Question {
  id: number;
  text: string;
  yesResult?: IBPTypeId | 'next';
  noResult?: IBPTypeId | 'next' | 'other';
}

export default function IBPFinderTab({ onTypeSelect }: IBPFinderTabProps) {
  const [step, setStep] = useState(0);
  const [userPath, setUserPath] = useState<string[]>([]);
  const [result, setResult] = useState<IBPTypeId | 'other' | null>(null);

  const questions: Question[] = [
    {
      id: 1,
      text: "Is there a Logarithm (ln x) or Inverse Trig (arctan, arcsin) function?",
      yesResult: 'type_2_creation',
      noResult: 'next',
    },
    {
      id: 2,
      text: "Is there a Polynomial xⁿ (where n ≥ 1)?",
      yesResult: 'type_1_reduction',
      noResult: 'next',
    },
    {
      id: 3,
      text: "Is it eˣ times sin or cos?",
      yesResult: 'type_3_cyclic',
      noResult: 'other',
    },
  ];

  const currentQuestion = questions[step];

  const handleAnswer = (answer: 'yes' | 'no') => {
    const newPath = [...userPath, answer];
    setUserPath(newPath);

    if (answer === 'yes' && currentQuestion.yesResult && currentQuestion.yesResult !== 'next') {
      setResult(currentQuestion.yesResult as IBPTypeId);
    } else if (answer === 'no' && currentQuestion.noResult) {
      if (currentQuestion.noResult === 'next') {
        setStep(step + 1);
      } else {
        setResult(currentQuestion.noResult as IBPTypeId | 'other');
      }
    }
  };

  const reset = () => {
    setStep(0);
    setUserPath([]);
    setResult(null);
  };

  const getTypeLabel = (typeId: IBPTypeId): string => {
    return IBP_TYPES[typeId].name;
  };

  const getTypeShortName = (typeId: IBPTypeId): string => {
    return IBP_TYPES[typeId].shortName;
  };

  return (
    <div className="max-w-2xl mx-auto tab-content">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
            <Target className="w-6 h-6 text-blueprint-navy" />
          </div>
          <h1 className="font-serif font-bold text-3xl text-ink-black">Type Finder</h1>
        </div>
        <p className="font-sans text-pencil-gray mb-3">
          Answer 3 quick questions to identify your IBP problem type
        </p>
        <button
          onClick={reset}
          className="text-xs text-blueprint-navy hover:text-ink-black inline-flex items-center gap-1 transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {result ? (
        /* Result View */
        <div className="decision-node bg-paper-cream border-2 border-blueprint-navy rounded-sm p-8 text-center relative overflow-hidden">
          {result === 'other' ? (
            <div>
              <div className="w-16 h-16 rounded-full bg-pencil-gray/10 flex items-center justify-center mx-auto mb-4">
                <Lightbulb className="w-8 h-8 text-pencil-gray" />
              </div>
              <p className="font-serif text-xl text-ink-black mb-2">Other Technique</p>
              <p className="font-sans text-pencil-gray mb-6">
                Check for simple U-Substitution or other integration techniques.
              </p>
              <button
                onClick={reset}
                className="stamp-button inline-flex items-center gap-2 px-6 py-3 border-2 border-pencil-gray/30 text-ink-black font-condensed text-sm uppercase tracking-wide hover:bg-paper-cream"
              >
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 border border-green-200 rounded-sm">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span className="font-condensed text-xs uppercase tracking-wide text-green-700">
                  Identified Type
                </span>
              </div>

              <div className="flex items-center justify-center gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${IBP_TYPES[result].bgLight} border-2 ${IBP_TYPES[result].borderColor}`}>
                  <TypeIcon typeId={result} size="lg" className={IBP_TYPES[result].iconColor} />
                </div>
                <div className="text-left">
                  <p className="font-serif text-2xl text-ink-black">{getTypeLabel(result)}</p>
                  <p className={`font-condensed text-sm uppercase tracking-wide ${IBP_TYPES[result].color}`}>
                    {getTypeShortName(result)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => onTypeSelect(result)}
                className="stamp-button inline-flex items-center gap-2 px-8 py-4 bg-blueprint-navy text-paper-cream font-condensed text-sm uppercase tracking-wide hover:bg-ink-black"
              >
                Study {getTypeShortName(result)}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quiz View */
        <div className="space-y-6">
          {/* Progress Indicator */}
          <div className="flex items-center gap-3">
            {[0, 1, 2].map((qIdx) => {
              const isCompleted = qIdx < step;
              const isActive = qIdx === step;

              return (
                <div key={qIdx} className="flex-1 flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm transition-all duration-300 ${
                      isCompleted
                        ? 'bg-blueprint-navy text-white'
                        : isActive
                        ? 'bg-blueprint-navy/20 text-blueprint-navy border-2 border-blueprint-navy progress-dot-active'
                        : 'bg-pencil-gray/10 text-pencil-gray border-2 border-pencil-gray/20'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      qIdx + 1
                    )}
                  </div>
                  {qIdx < 2 && (
                    <div
                      className={`flex-1 h-0.5 transition-all duration-500 ${
                        isCompleted ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Question Card */}
          <div className="decision-node bg-white border-2 border-blueprint-navy rounded-sm p-8 relative">
            {/* Corner marks */}
            <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-blueprint-navy/30" />
            <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-blueprint-navy/30" />
            <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-blueprint-navy/30" />
            <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-blueprint-navy/30" />

            <p className="font-sans text-xl text-ink-black mb-8 text-center leading-relaxed">
              {currentQuestion.text}
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => handleAnswer('yes')}
                className="stamp-button stamp-button-yes px-10 py-4 bg-blueprint-navy text-paper-cream font-condensed text-sm uppercase tracking-wide"
                style={{ transform: 'rotate(-1deg)' }}
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer('no')}
                className="stamp-button stamp-button-no px-10 py-4 border-2 border-pencil-gray/40 text-ink-black font-condensed text-sm uppercase tracking-wide bg-white"
                style={{ transform: 'rotate(1deg)' }}
              >
                No
              </button>
            </div>
          </div>

          {/* Tip */}
          <div className="flex items-start gap-3 p-4 bg-blueprint-navy/5 rounded-sm border border-blueprint-navy/20">
            <Lightbulb className="w-5 h-5 text-blueprint-navy flex-shrink-0 mt-0.5" />
            <p className="font-sans text-sm text-blueprint-navy">
              This mirrors the Study Strategy — learn to identify types in &lt;5 seconds for exam efficiency.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
