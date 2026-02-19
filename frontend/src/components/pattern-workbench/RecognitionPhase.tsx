import { useMemo, useState } from 'react';
import { Eye, CheckCircle2, XCircle, EyeOff, Sparkles, RotateCcw, BookOpenCheck } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';

interface RecognitionPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
}

const DEFAULT_DISTRACTOR_CUES = [
  'Need identity conversion before direct integration',
  'Denominator becomes zero at endpoint or interior point',
  'Rational function with factorized denominator',
  'Equation must be rewritten in standard linear form',
  'Square-complete inside radical before choosing substitution',
  'Bound trig term first, then compare to p-integral',
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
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

  const duahPattern = pattern.tutor;

  const cueOptions = useMemo(() => {
    void attemptCount;
    const correctCue = duahPattern?.exam_cues[0] || pattern.identification_signal;
    const allCues = DEFAULT_DISTRACTOR_CUES.filter((cue) => cue !== correctCue);

    const distractors = shuffleArray(allCues).slice(0, 3);
    const options = [{ text: correctCue, isCorrect: true }, ...distractors.map((text) => ({ text, isCorrect: false }))];

    return shuffleArray(options);
  }, [attemptCount, duahPattern?.exam_cues, pattern.identification_signal]);

  const selected = selectedOption !== null ? cueOptions[selectedOption] : null;

  const handleOptionSelect = (index: number) => {
    if (quizComplete || selectedOption !== null) {
      return;
    }
    if (index < 0 || index >= cueOptions.length) {
      return;
    }

    setSelectedOption(index);
    if (cueOptions[index]?.isCorrect) {
      setQuizComplete(true);
    }
  };

  const handleTryAgain = () => {
    setSelectedOption(null);
    setAttemptCount((previous) => previous + 1);
  };

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card">
        <div className="workbench-header px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-paper-aged border border-pencil-gray/20 flex items-center justify-center">
              <Eye className="w-5 h-5 text-ink-black" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-black">Step 1: Duah Signal Recognition</h3>
              <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Detect the professor cue before solving
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {!signalRevealed ? (
            <button
              onClick={() => setSignalRevealed(true)}
              className="w-full rounded-lg border-2 border-dashed border-pencil-gray/35 bg-paper-aged p-8 text-center hover:border-pencil-gray hover:bg-paper-cream transition-all group"
            >
              <EyeOff className="w-10 h-10 text-ink-black/60 mx-auto mb-3" />
              <p className="font-mono text-sm text-ink-black uppercase tracking-wider mb-2 font-semibold">
                Hidden Cue
              </p>
              <p className="text-[#333333] text-sm mb-4">
                {toTeachingSentence(
                  'reveal the exact trigger to identify this exam pattern',
                  'Reveal the trigger so you can classify the stem correctly.'
                )}
              </p>
              <span className="inline-flex items-center gap-2 px-6 py-3 workbench-btn-primary font-mono text-sm uppercase tracking-wider shadow-md">
                <Sparkles className="w-4 h-4" />
                Reveal Cue
              </span>
            </button>
          ) : (
            <div className="workbench-cue p-6">
              <div className="flex items-center gap-2 mb-3">
                <BookOpenCheck className="w-5 h-5 text-ink-black" />
                <span className="font-mono text-xs text-ink-black uppercase tracking-wider font-bold">Duah Cue</span>
              </div>
              <p className="text-[#1a1a1a] text-lg leading-relaxed">
                {toTeachingLine(
                  'Cue',
                  duahPattern?.exam_cues[0] || pattern.identification_signal,
                  'Cue: identify the stem before deciding the method.'
                )}
              </p>
              {duahPattern?.duah_source && (
                <p className="text-pencil-gray mt-3 font-mono text-xs uppercase tracking-wider">
                  Source: {duahPattern.duah_source.lecture} · {duahPattern.duah_source.section}
                </p>
              )}
            </div>
          )}

          <div className="bg-paper-aged rounded-lg border border-[#333333]/20 p-5">
            <span className="font-mono text-xs text-ink-black uppercase tracking-wider block mb-3 font-bold">
              Canonical Form
            </span>
            <div className="text-[#1a1a1a] font-mono text-xl bg-white p-4 rounded border border-[#333333]/10">
              <LatexRenderer tex={pattern.canonical_form_latex} />
            </div>
          </div>
        </div>
      </div>

      {signalRevealed && (
        <div className="workbench-card">
          <div className="workbench-header px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-paper-aged border border-pencil-gray/20 flex items-center justify-center">
                <Eye className="w-5 h-5 text-ink-black" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-ink-black">Step 2: Cue Classification</h3>
                <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                  Pick the cue that matches this pattern
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-[#1a1a1a] font-medium text-lg">
              {toTeachingSentence(
                'which cue best signals this pattern on an exam',
                'Choose the cue that matches this exam pattern.'
              )}
            </p>

            <div className="space-y-3">
              {cueOptions.map((option, index) => (
                <button
                  key={`${attemptCount}-${index}`}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                  className={`
                    w-full p-4 text-left transition-all duration-200 workbench-option
                    ${selectedOption === index
                      ? option.isCorrect
                        ? 'workbench-option-correct shadow-md'
                        : 'workbench-option-wrong shadow-md'
                      : selectedOption !== null && option.isCorrect
                        ? 'workbench-option-correct'
                        : ''
                    }
                    ${selectedOption !== null && index !== selectedOption && !option.isCorrect ? 'opacity-40' : ''}
                  `}
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-[#1a1a1a] text-base">
                      {toTeachingSentence(option.text, 'Pick the cue that preserves the identified structure.')}
                    </p>
                    {selectedOption === index && (
                      <div className="flex-shrink-0">
                        {option.isCorrect ? (
                          <CheckCircle2 className="w-6 h-6 text-[#5b461f]" />
                        ) : (
                          <XCircle className="w-6 h-6 text-stamp-red" />
                        )}
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {selected && !selected.isCorrect && (
              <div className="p-4 bg-[#f7e8e4] border-2 border-stamp-red/40 rounded-lg">
                <p className="text-[#6a2f2a] font-bold mb-2 text-lg">Not quite.</p>
                <p className="text-[#6a2f2a]">
                  {toTeachingSentence(
                    're-focus on the main Duah cue before moving forward',
                    'Refocus on the primary cue before selecting again.'
                  )}
                </p>
                <button
                  onClick={handleTryAgain}
                  className="mt-4 px-6 py-3 workbench-btn-secondary font-mono text-sm uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Try Again
                </button>
              </div>
            )}

            {quizComplete && (
              <ContinueButtonContainer title="Recognition Complete!" variant="success">
                <ContinueButton
                  label="Continue to Strategy Phase"
                  onClick={onComplete}
                  variant="recognition"
                  isFinal
                />
              </ContinueButtonContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
