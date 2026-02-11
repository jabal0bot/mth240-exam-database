// RecognitionPhase.tsx - Clean, premium design with clear visual hierarchy
import { useState, useEffect } from 'react';
import { Lightbulb, Eye, CheckCircle2, XCircle, ArrowRight, EyeOff } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';

interface RecognitionPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
}

const DISTRACTOR_OPTIONS = [
  { latex: '$\\int \\frac{1}{x^2 + 1} \\, dx$', isCorrect: false },
  { latex: '$\\int e^{x} \\sin(x) \\, dx$', isCorrect: false },
  { latex: '$\\int \\ln(x) \\, dx$', isCorrect: false },
  { latex: '$\\int x^2 e^{x} \\, dx$', isCorrect: false },
  { latex: '$\\int \\frac{\\ln(x)}{x} \\, dx$', isCorrect: false },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function RecognitionPhase({ pattern, onComplete }: RecognitionPhaseProps) {
  const [signalRevealed, setSignalRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizComplete, setQuizComplete] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [quizOptions, setQuizOptions] = useState<Array<{latex: string, isCorrect: boolean}>>([]);

  // Initialize quiz options only when attemptCount changes
  useEffect(() => {
    const correct = { latex: pattern.canonical_form_latex, isCorrect: true };
    const shuffledDistractors = shuffleArray(DISTRACTOR_OPTIONS).slice(0, 3);
    setQuizOptions(shuffleArray([correct, ...shuffledDistractors]));
  }, [pattern.canonical_form_latex, attemptCount]);

  const handleOptionSelect = (index: number) => {
    if (quizComplete || selectedOption !== null) return;
    if (index < 0 || index >= quizOptions.length) return;
    setSelectedOption(index);
    if (quizOptions[index]?.isCorrect) {
      setQuizComplete(true);
    }
  };

  const handleTryAgain = () => {
    setSelectedOption(null);
    setAttemptCount(prev => prev + 1);
  };

  return (
    <div className="space-y-6">
      {/* Phase 1: Recognition - Clean Card Design */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        {/* Card Header */}
        <div className="bg-blueprint-navy/5 px-6 py-4 border-b-2 border-blueprint-navy/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blueprint-navy flex items-center justify-center">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-black">
                Step 1: Learn the Identification Signal
              </h3>
              <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Recognize this pattern on exams
              </p>
            </div>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-6">
          {/* Hidden Signal - Click to Reveal */}
          {!signalRevealed ? (
            <button
              onClick={() => setSignalRevealed(true)}
              className="w-full bg-paper-cream rounded-lg border-2 border-dashed border-blueprint-navy/30 p-8 text-center hover:border-blueprint-navy/50 hover:bg-paper-cream/80 transition-all group"
            >
              <EyeOff className="w-8 h-8 text-blueprint-navy/40 mx-auto mb-3" />
              <p className="font-mono text-sm text-blueprint-navy/60 uppercase tracking-wider mb-2">
                Hidden Identification Signal
              </p>
              <p className="text-pencil-gray text-sm mb-4">
                Click to reveal how to spot this pattern
              </p>
              <span className="inline-block px-6 py-2 bg-blueprint-navy text-white rounded font-mono text-sm uppercase tracking-wider group-hover:bg-blueprint-navy/90 transition-colors">
                Reveal Signal
              </span>
            </button>
          ) : (
            <div className="bg-highlighter-yellow/20 rounded-lg border-2 border-highlighter-yellow/50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-5 h-5 text-ink-black" />
                <span className="font-mono text-xs text-ink-black uppercase tracking-wider font-semibold">
                  Identification Signal
                </span>
              </div>
              <div className="text-ink-black text-lg leading-relaxed">
                <LatexRenderer tex={pattern.identification_signal} />
              </div>
            </div>
          )}

          {/* Canonical Form - Always Visible */}
          <div className="bg-paper-cream rounded-lg border border-pencil-gray/20 p-5">
            <span className="font-mono text-xs text-blueprint-navy uppercase tracking-wider block mb-3 font-semibold">
              Canonical Form (What to Look For)
            </span>
            <div className="text-ink-black font-mono text-xl bg-white p-4 rounded border border-pencil-gray/10">
              <LatexRenderer tex={pattern.canonical_form_latex} />
            </div>
          </div>
        </div>
      </div>

      {/* Pattern Matching Quiz - Only shown after reveal */}
      {signalRevealed && (
        <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
          {/* Quiz Header */}
          <div className="bg-green-50 px-6 py-4 border-b-2 border-green-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-ink-black">
                  Step 2: Pattern Recognition Quiz
                </h3>
                <p className="font-mono text-xs text-green-700 uppercase tracking-wider">
                  Select the matching pattern
                </p>
              </div>
            </div>
          </div>

          {/* Quiz Body */}
          <div className="p-6 space-y-4">
            <p className="text-ink-black font-medium">
              Which integral follows the identification signal you just learned?
            </p>

            {/* Quiz Options */}
            <div className="space-y-3">
              {quizOptions.map((option, index) => (
                <button
                  key={`${attemptCount}-${index}`}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={`
                    w-full p-4 rounded-lg border-2 text-left transition-all duration-200
                    ${selectedOption === index
                      ? option.isCorrect
                        ? 'bg-green-50 border-green-500 shadow-md'
                        : 'bg-red-50 border-red-500 shadow-md'
                      : selectedOption !== null && option.isCorrect
                        ? 'bg-green-50 border-green-500'
                        : 'bg-white border-pencil-gray/30 hover:border-blueprint-navy hover:bg-blueprint-navy/5'
                    }
                    ${selectedOption !== null && index !== selectedOption && !option.isCorrect ? 'opacity-40' : ''}
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="text-ink-black text-lg">
                      <LatexRenderer tex={option.latex} />
                    </div>
                    {selectedOption === index && (
                      <div className="flex-shrink-0 ml-4">
                        {option.isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-green-600" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600" />
                        )}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Feedback */}
            {selectedOption !== null && (
              <div className="mt-4">
                {quizOptions[selectedOption]?.isCorrect ? (
                  <div className="p-4 bg-green-100 border-2 border-green-500 rounded-lg">
                    <p className="text-green-900 font-bold">
                      Correct! You recognized the {pattern.name} pattern.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-red-100 border-2 border-red-500 rounded-lg">
                    <p className="text-red-900 font-bold mb-2">Not quite. Remember:</p>
                    <div className="text-red-800">
                      <LatexRenderer tex={pattern.identification_signal} />
                    </div>
                    <button
                      onClick={handleTryAgain}
                      className="mt-4 px-6 py-2 bg-red-600 text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-red-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Complete Button - Prominent and always visible when complete */}
            {quizComplete && (
              <div className="mt-6 pt-6 border-t-2 border-green-200 bg-green-50/50 -mx-6 -mb-6 px-6 pb-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-serif text-lg font-bold text-green-800">
                    Recognition Complete!
                  </span>
                </div>
                <button
                  onClick={onComplete}
                  className="w-full px-6 py-4 bg-blueprint-navy text-white rounded-lg font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2 shadow-lg border-2 border-blueprint-navy"
                >
                  Continue to Strategy Phase
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
