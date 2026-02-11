// RecognitionPhase.tsx - Complete rewrite

import { useState, useEffect } from 'react';
import { Lightbulb, Eye, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { useReducedMotion } from '../../lib/animations';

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
  const reducedMotion = useReducedMotion();

  // Initialize quiz options only when attemptCount changes
  useEffect(() => {
    const correct = { latex: pattern.canonical_form_latex, isCorrect: true };
    const shuffledDistractors = shuffleArray(DISTRACTOR_OPTIONS).slice(0, 3);
    setQuizOptions(shuffleArray([correct, ...shuffledDistractors]));
  }, [pattern.canonical_form_latex, attemptCount]);

  const handleOptionSelect = (index: number) => {
    if (quizComplete || selectedOption !== null) return;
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
    <div className={`space-y-8 ${reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Identification Signal Card - Premium Blueprint Style */}
      <div className="relative blueprint-card blueprint-premium">
        {/* Corner registration marks */}
        <div className="blueprint-corner-tl" />
        <div className="blueprint-corner-tr" />
        <div className="blueprint-corner-bl" />
        <div className="blueprint-corner-br" />

        {/* Drawing number */}
        <div className="drawing-number">DWG-{pattern.id.toUpperCase().slice(0, 8)}-A</div>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded bg-highlighter-yellow/30 border border-highlighter-yellow/50">
            <Eye className="w-5 h-5 text-ink-black" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-ink-black">
              Identification Signal
            </h3>
            <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
              How to recognize this pattern on exams
            </p>
          </div>
        </div>

        {/* Heat Reveal Area - Always visible with CSS fallback */}
        <div
          className="relative cursor-pointer group heat-reveal-container"
          onClick={() => setSignalRevealed(true)}
        >
          <div
            className={`p-4 bg-highlighter-yellow/20 rounded border-2 transition-all duration-500 ${
              signalRevealed
                ? 'border-highlighter-yellow/50'
                : 'border-highlighter-yellow/30'
            }`}
            style={{
              filter: signalRevealed ? 'none' : 'blur(4px)',
              opacity: signalRevealed ? 1 : 0.6,
            }}
          >
            <div className="text-ink-black text-lg leading-relaxed">
              <LatexRenderer tex={pattern.identification_signal} />
            </div>
          </div>

          {!signalRevealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-blueprint-navy text-white px-6 py-3 rounded font-mono text-sm uppercase tracking-wider shadow-lg hover:bg-blueprint-navy/90 transition-colors">
                Click to Reveal
              </div>
            </div>
          )}
        </div>

        {/* Canonical Form Reference */}
        <div className="mt-4 p-4 bg-paper-cream rounded border-2 border-blueprint-navy/20">
          <span className="font-mono text-xs text-blueprint-navy uppercase tracking-wider block mb-2 font-semibold">
            Look for this form:
          </span>
          <div className="text-ink-black font-mono text-xl">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>

        {/* Scale indicator */}
        <div className="scale-indicator">SCALE: 1:1</div>
      </div>

      {/* Pattern Matching Quiz */}
      {signalRevealed && (
        <div className="blueprint-card blueprint-premium">
          <div className="blueprint-corner-tl" />
          <div className="blueprint-corner-tr" />
          <div className="blueprint-corner-bl" />
          <div className="blueprint-corner-br" />

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded bg-blueprint-navy/20 border border-blueprint-navy/30">
              <Lightbulb className="w-5 h-5 text-blueprint-navy" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-ink-black">
                Pattern Recognition Quiz
              </h3>
              <p className="font-mono text-xs text-blueprint-navy uppercase tracking-wider">
                Which integral matches the {pattern.name} pattern?
              </p>
            </div>
          </div>

          <p className="text-ink-black mb-4 font-medium">
            Select the integral that follows the identification signal you just learned.
          </p>

          <div className="space-y-3">
            {quizOptions.map((option, index) => (
              <button
                key={`${attemptCount}-${index}`}
                onClick={() => handleOptionSelect(index)}
                disabled={selectedOption !== null}
                className={`
                  w-full p-4 rounded border-2 text-left transition-all duration-200
                  ${selectedOption === index
                    ? option.isCorrect
                      ? 'bg-green-50 border-green-500 shadow-md'
                      : 'bg-red-50 border-red-500 shadow-md'
                    : selectedOption !== null && option.isCorrect
                      ? 'bg-green-50 border-green-500'
                      : 'bg-white border-blueprint-navy/40 hover:border-blueprint-navy hover:bg-blueprint-navy/5'
                  }
                  ${selectedOption !== null && index !== selectedOption && !option.isCorrect ? 'opacity-50' : ''}
                `}
                style={{ willChange: selectedOption === index ? 'transform' : 'auto' }}
              >
                <div className="flex items-center justify-between">
                  <div className="text-ink-black text-lg font-semibold">
                    <LatexRenderer tex={option.latex} />
                  </div>
                  {selectedOption === index && (
                    <div className="flex-shrink-0 ml-4">
                      {option.isCorrect ? (
                        <CheckCircle2 className="w-7 h-7 text-green-600" />
                      ) : (
                        <XCircle className="w-7 h-7 text-red-600" />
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
                <div className="p-4 bg-green-100 border-2 border-green-600 rounded">
                  <p className="text-green-900 font-bold text-lg">
                    Correct! You recognized the {pattern.name} pattern.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-red-100 border-2 border-red-600 rounded">
                  <p className="text-red-900 font-bold mb-2">Not quite. Look for:</p>
                  <div className="text-red-800 font-medium">
                    <LatexRenderer tex={pattern.identification_signal} />
                  </div>
                  <button
                    onClick={handleTryAgain}
                    className="mt-4 px-6 py-3 bg-red-600 text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-red-700 transition-colors shadow-md font-bold"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Complete Button */}
          {quizComplete && (
            <div className="mt-6">
              <button
                onClick={onComplete}
                className="w-full px-6 py-4 bg-blueprint-navy text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2 shadow-lg font-bold"
              >
                Continue to Strategy
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="scale-indicator">REF: P-{pattern.id.toUpperCase().slice(0, 8)}</div>
        </div>
      )}
    </div>
  );
}
