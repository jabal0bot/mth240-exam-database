import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Send,
  Lightbulb,
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import type { ActivityQuizQuestion } from '../../types/midtermReview';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';

interface QuizQuestionProps {
  question: ActivityQuizQuestion;
  selectedOption: string | null;
  hasSubmitted: boolean;
  onSelectOption: (optionLabel: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  onResetQuestion: () => void;
  isLastQuestion: boolean;
  questionNumber: number;
}

export default function QuizQuestion({
  question,
  selectedOption,
  hasSubmitted,
  onSelectOption,
  onSubmit,
  onNext,
  onResetQuestion,
  isLastQuestion,
  questionNumber,
}: QuizQuestionProps) {
  const [showSolution, setShowSolution] = useState(false);
  const [showStepByStep, setShowStepByStep] = useState(false);
  const questionText =
    question.prompt?.trim() ||
    question.stem?.trim() ||
    question.title?.trim() ||
    'Not available';
  const questionMath =
    question.promptLatex?.trim() ||
    question.questionLatex?.trim() ||
    question.question?.trim() ||
    '';

  useEffect(() => {
    setShowSolution(false);
    setShowStepByStep(false);
  }, [question.id]);

  const isCorrect = selectedOption === question.correctOption;
  const canSubmit = selectedOption !== null && !hasSubmitted;
  const selectedOptionMeta = useMemo(
    () => question.options.find((option) => option.label === selectedOption) ?? null,
    [question.options, selectedOption]
  );

  const getOptionStatus = (optionLabel: string): 'correct' | 'incorrect' | 'neutral' => {
    if (!hasSubmitted) return 'neutral';
    if (optionLabel === question.correctOption) return 'correct';
    if (optionLabel === selectedOption) return 'incorrect';
    return 'neutral';
  };

  return (
    <div className="workbench-card" data-testid={`activity-quiz-question-${question.id}`}>
      <div className="workbench-header px-6 py-4 border-b border-[rgba(74,85,104,0.26)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="workbench-badge">Q{questionNumber}</span>
            <span className="workbench-chip">Activity {question.activity}</span>
          </div>
          <span className="font-mono text-xs text-pencil-gray/70 uppercase tracking-wider">{question.questionType}</span>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-6 rounded-sm border border-ink-black/10 bg-paper-cream p-4 lg:p-5" data-testid={`activity-question-stem-${question.id}`}>
          <p className="font-condensed text-[10px] uppercase tracking-[0.2em] text-pencil-gray">Question to Solve</p>
          <WorkbenchTextBlock text={questionText} className="mt-2 font-serif text-lg text-ink-black leading-relaxed space-y-2" />
          {questionMath ? (
            <div className="mt-3 overflow-x-auto rounded-sm border border-pencil-gray/20 bg-white p-4">
              <LatexRenderer tex={questionMath} />
            </div>
          ) : (
            <WorkbenchTextBlock text="Not available" className="mt-3 font-sans text-sm text-pencil-gray" />
          )}
        </div>

        <div className="grid gap-3 mb-6">
          {question.options.map((option, index) => {
            const status = getOptionStatus(option.label);
            const isSelected = selectedOption === option.label;

            return (
              <motion.button
                key={option.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                onClick={() => !hasSubmitted && onSelectOption(option.label)}
                disabled={hasSubmitted}
                data-testid={`activity-option-${question.id}-${option.label}`}
                data-selected={isSelected ? 'true' : 'false'}
                className={`
                  workbench-option relative p-4 text-left transition-all duration-200
                  ${isSelected && !hasSubmitted ? 'border-blueprint-navy bg-blueprint-navy/5 ring-1 ring-blueprint-navy/20' : ''}
                  ${status === 'correct' ? 'workbench-option-correct' : ''}
                  ${status === 'incorrect' ? 'workbench-option-wrong' : ''}
                  ${hasSubmitted ? 'cursor-default' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`
                      flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                      font-mono font-bold text-sm
                      ${isSelected && !hasSubmitted
                        ? 'bg-blueprint-navy text-paper-cream'
                        : status === 'correct'
                          ? 'bg-green-600 text-white'
                          : status === 'incorrect'
                            ? 'bg-stamp-red text-white'
                            : 'bg-paper-aged text-pencil-gray'
                      }
                    `}
                  >
                    {option.label}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-ink-black">
                      <LatexRenderer tex={option.latex} />
                    </div>

                    {hasSubmitted && option.distractorReason && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-2 text-sm text-amber-700 bg-amber-50 p-2 rounded">
                        <div className="flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <WorkbenchTextBlock text={option.distractorReason} className="leading-relaxed" />
                        </div>
                      </motion.div>
                    )}
                  </div>

                  {hasSubmitted && status !== 'neutral' && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex-shrink-0">
                      {status === 'correct' ? (
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-stamp-red" />
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        {!hasSubmitted && (
          <div className="flex justify-center">
            <motion.button
              whileHover={canSubmit ? { scale: 1.02 } : {}}
              whileTap={canSubmit ? { scale: 0.98 } : {}}
              onClick={onSubmit}
              disabled={!canSubmit}
              data-testid={`activity-submit-${question.id}`}
              className={`
                flex items-center gap-2 px-8 py-3 rounded-lg font-condensed font-semibold
                transition-all duration-200
                ${canSubmit
                  ? 'workbench-btn-primary'
                  : 'bg-pencil-gray/20 text-pencil-gray/50 cursor-not-allowed'
                }
              `}
            >
              <Send className="w-4 h-4" />
              Submit Answer
            </motion.button>
          </div>
        )}

        {hasSubmitted && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6 border-t border-[rgba(74,85,104,0.22)] pt-6">
            <div
              className={`
                p-4 rounded-lg mb-4 flex items-center gap-3
                ${isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}
              `}
              data-testid={`activity-feedback-${question.id}`}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-800">Correct.</p>
                    <p className="text-sm text-green-700">Your selection matches the expected method and result.</p>
                  </div>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-stamp-red" />
                  <div>
                    <p className="font-semibold text-red-800">Not correct yet.</p>
                    <p className="text-sm text-red-700">
                      You selected {selectedOption ?? 'none'}; the correct option is {question.correctOption}.
                    </p>
                  </div>
                </>
              )}
            </div>

            {!isCorrect && selectedOptionMeta?.distractorReason && (
              <div className="mb-4 p-3 border border-stamp-red/20 bg-stamp-red/5 rounded-sm">
                <p className="font-mono text-[10px] uppercase tracking-widest text-stamp-red mb-1">Mistake Model</p>
                <WorkbenchTextBlock text={selectedOptionMeta.distractorReason} className="font-sans text-sm text-ink-black leading-relaxed" />
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 mb-4">
              <button
                type="button"
                onClick={() => setShowSolution((prev) => !prev)}
                className="font-mono text-xs uppercase tracking-widest text-blueprint-navy hover:underline inline-flex items-center gap-1.5"
                data-testid={`activity-solution-toggle-${question.id}`}
              >
                {showSolution ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    Hide solution
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    Show solution
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowStepByStep((prev) => !prev)}
                className="font-mono text-xs uppercase tracking-widest text-blueprint-navy hover:underline inline-flex items-center gap-1.5"
                data-testid={`activity-steps-toggle-${question.id}`}
              >
                {showStepByStep ? 'Hide step-by-step' : 'Reveal step-by-step'}
              </button>
              <button
                type="button"
                onClick={onResetQuestion}
                className="font-mono text-xs uppercase tracking-widest text-pencil-gray hover:text-ink-black inline-flex items-center gap-1.5"
                data-testid={`activity-try-again-${question.id}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Try again
              </button>
            </div>

            {showSolution && (
              <div className="bg-paper-cream rounded-lg p-5 border border-pencil-gray/20" data-testid={`activity-solution-${question.id}`}>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-blueprint-navy" />
                  <h3 className="font-serif text-lg text-ink-black">Solution Summary</h3>
                </div>
                <div className="p-4 bg-white rounded-lg border-2 border-green-200">
                  <WorkbenchTextBlock text={question.finalAnswerLatex} className="text-ink-black" />
                </div>
              </div>
            )}

            {showStepByStep && (
              <div className="mt-4 bg-paper-cream rounded-lg p-5 border border-pencil-gray/20" data-testid={`activity-step-by-step-${question.id}`}>
                <div className="space-y-4">
                  {question.solutionSteps.map((step, idx) => (
                    <motion.div
                      key={`${question.id}-step-${step.step}`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.08 }}
                      className="pl-4 border-l-2 border-blueprint-navy/30"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blueprint-navy/10 text-blueprint-navy font-mono text-xs flex items-center justify-center">
                          {step.step}
                        </span>
                        <div className="flex-1">
                          {step.latex && (
                            <div className="mb-2 p-3 bg-white rounded border border-pencil-gray/10">
                              <WorkbenchTextBlock text={step.latex} className="text-ink-black" />
                            </div>
                          )}
                          <WorkbenchTextBlock text={step.explanation} className="text-sm text-pencil-gray mb-2 leading-relaxed space-y-1" />
                          <div className="flex flex-wrap gap-2">
                            {step.keyConcept && (
                              <span className="inline-flex items-center gap-1 text-xs text-blueprint-navy bg-blueprint-navy/10 px-2 py-1 rounded">
                                <Lightbulb className="w-3 h-3" />
                                <LatexRenderer tex={step.keyConcept} />
                              </span>
                            )}
                            {step.watchOutFor && (
                              <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded">
                                <AlertCircle className="w-3 h-3" />
                                <LatexRenderer tex={step.watchOutFor} />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end mt-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onNext}
                className="workbench-btn-primary flex items-center gap-2 px-6 py-3"
                data-testid={`activity-next-${question.id}`}
              >
                {isLastQuestion ? 'View Results' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
