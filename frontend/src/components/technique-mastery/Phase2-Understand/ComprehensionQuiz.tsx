import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Lightbulb } from 'lucide-react';
import WorkbenchTextBlock from '../../../components/pattern-workbench/WorkbenchTextBlock';

interface ComprehensionQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  insight: string;
}

interface ComprehensionQuizProps {
  questions: ComprehensionQuestion[];
  onComplete: (score: number, total: number) => void;
}

export default function ComprehensionQuiz({ questions, onComplete }: ComprehensionQuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const question = questions[currentQuestion];

  // Handle empty questions array
  if (!question) {
    return (
      <div className="w-full text-center py-8">
        <p className="text-pencil-gray">No comprehension questions available</p>
      </div>
    );
  }

  const isCorrect = selectedOption === question.correctIndex;

  const handleSelect = (index: number) => {
    if (hasAnswered) return;
    setSelectedOption(index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;

    const correct = selectedOption === question.correctIndex;
    setAnswers((prev) => [...prev, correct]);
    setHasAnswered(true);

    if (currentQuestion === questions.length - 1) {
      const finalScore = [...answers, correct].filter((a) => a).length;
      onComplete(finalScore, questions.length);
      setIsComplete(true);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
      setSelectedOption(null);
      setHasAnswered(false);
    }
  };

  const handleReset = () => {
    setCurrentQuestion(0);
    setSelectedOption(null);
    setHasAnswered(false);
    setAnswers([]);
    setIsComplete(false);
  };

  if (isComplete) {
    const score = answers.filter((a) => a).length;
    const percentage = Math.round((score / questions.length) * 100);

    return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        className="tm-surface tm-frame text-center p-6"
      >
        <div
          className={`
            w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center
            ${percentage >= 70 ? 'bg-forest-green/20 text-forest-green' : 'bg-amber-500/20 text-amber-600'}
          `}
        >
          {percentage >= 70 ? (
            <Check className="w-7 h-7" />
          ) : (
            <Lightbulb className="w-7 h-7" />
          )}
        </div>

        <h3 className="font-serif text-lg font-semibold text-ink-black mb-1">
          Comprehension Check Complete
        </h3>
        <p className="text-2xl font-bold text-blueprint-navy mb-1">{percentage}%</p>
        <p className="text-sm text-pencil-gray mb-4">
          You got {score} out of {questions.length} correct
        </p>

        {percentage >= 70 ? (
          <p className="text-forest-green font-medium text-sm">
            Excellent understanding! You're ready to practice.
          </p>
        ) : (
          <div className="space-y-3">
            <p className="text-amber-600 font-medium text-sm">
              Review the algorithm steps and try again.
            </p>
            <button
              type="button"
              onClick={handleReset}
              data-testid="tm-understand-retake"
              className="tm-btn-outline px-4 py-2 font-condensed text-xs uppercase tracking-[0.12em]"
            >
              Retake Check
            </button>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-4">
        <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
          Comprehension Check {currentQuestion + 1}/{questions.length}
        </span>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
        >
          <div className="rounded-sm border border-blueprint-navy/18 bg-paper-cream/80 p-3 mb-4">
            <h4 className="font-serif text-base text-ink-black">
              <WorkbenchTextBlock text={question.question} className="space-y-2 leading-relaxed" />
            </h4>
          </div>

          {/* Options */}
          <div className="space-y-2 mb-4">
            {question.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrectOption = index === question.correctIndex;

              let buttonClass = 'tm-choice-card hover:border-blueprint-navy/35';
              if (hasAnswered) {
                if (isCorrectOption) {
                  buttonClass = 'tm-choice-card border-forest-green bg-[#e6f2e8]';
                } else if (isSelected && !isCorrectOption) {
                  buttonClass = 'tm-choice-card border-stamp-red bg-[#f6e3de]';
                }
              } else if (isSelected) {
                buttonClass = 'tm-choice-card border-amber-800 bg-[#f2dfad] text-ink-black shadow-[0_0_0_1px_rgba(120,80,20,0.06)]';
              }

              return (
                <motion.button
                  key={index}
                  onClick={() => handleSelect(index)}
                  disabled={hasAnswered}
                  data-testid={`tm-understand-option-${index}`}
                  whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                  whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                  className={`
                    w-full p-3 text-left rounded-sm border-2 transition-all duration-200
                    ${buttonClass}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`
                        w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold flex-shrink-0
                        ${isSelected && !hasAnswered ? 'border-amber-600 bg-amber-600 text-white' : ''}
                        ${hasAnswered && isCorrectOption ? 'border-forest-green bg-forest-green text-white' : ''}
                        ${hasAnswered && isSelected && !isCorrectOption ? 'border-stamp-red bg-stamp-red text-white' : ''}
                        ${!isSelected && (!hasAnswered || !isCorrectOption) ? 'border-pencil-gray/30' : ''}
                      `}
                    >
                      {hasAnswered && isCorrectOption ? (
                        <Check className="w-3 h-3" />
                      ) : hasAnswered && isSelected && !isCorrectOption ? (
                        <X className="w-3 h-3" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <span className="text-sm text-ink-black"><WorkbenchTextBlock text={option} className="leading-relaxed" /></span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Explanation & Insight */}
          <AnimatePresence>
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 mb-4"
              >
                <div
                  className={`
                    p-3 rounded-sm
                    ${isCorrect ? 'tm-alert-success' : 'tm-alert-error'}
                  `}
                >
                  <p
                    className={`
                      font-medium text-sm mb-1
                      ${isCorrect ? 'text-forest-green' : 'text-stamp-red'}
                    `}
                  >
                    {isCorrect ? 'Correct!' : 'Not quite.'}
                  </p>
                  <p className="text-sm text-pencil-gray"><WorkbenchTextBlock text={question.explanation} className="leading-relaxed" /></p>
                </div>

                <div className="tm-alert-info p-3">
                  <div className="flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-condensed text-[10px] uppercase tracking-wider text-amber-700">
                        Key Insight
                      </span>
                      <p className="text-sm text-ink-black mt-0.5"><WorkbenchTextBlock text={question.insight} className="leading-relaxed" /></p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex justify-end">
            {!hasAnswered ? (
              <button
                onClick={handleSubmit}
                disabled={selectedOption === null}
                data-testid="tm-understand-submit"
                className="tm-btn-accent px-4 py-2 font-condensed uppercase tracking-wider text-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                data-testid="tm-understand-next-question"
                className="tm-btn-accent px-4 py-2 font-condensed uppercase tracking-wider text-xs transition-colors"
              >
                {currentQuestion < questions.length - 1 ? 'Next Question' : 'See Results'}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
