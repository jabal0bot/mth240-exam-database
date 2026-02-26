import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle } from 'lucide-react';
import LatexRenderer from '../../LatexRenderer';

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface RecognitionQuizProps {
  questions: QuizQuestion[];
  onComplete: (score: number, total: number) => void;
}

export default function RecognitionQuiz({ questions, onComplete }: RecognitionQuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const question = questions[currentQuestion];

  // Handle empty questions array
  if (!question) {
    return (
      <div className="mx-auto w-full max-w-3xl text-center py-8">
        <p className="text-pencil-gray">No quiz questions available</p>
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
    setAnswers(prev => [...prev, correct]);
    setHasAnswered(true);

    if (currentQuestion === questions.length - 1) {
      const finalScore = [...answers, correct].filter(a => a).length;
      onComplete(finalScore, questions.length);
      setIsComplete(true);
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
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
    const score = answers.filter(a => a).length;
    const percentage = Math.round((score / questions.length) * 100);

    return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        className="tm-surface tm-frame text-center p-8"
      >
        <div className={`
          w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center
          ${percentage >= 70 ? 'bg-forest-green/20 text-forest-green' : 'bg-amber-500/20 text-amber-600'}
        `}>
          {percentage >= 70 ? (
            <Check className="w-8 h-8" />
          ) : (
            <AlertCircle className="w-8 h-8" />
          )}
        </div>

        <h3 className="font-serif text-xl font-semibold text-ink-black mb-2">
          Quiz Complete!
        </h3>
        <p className="mb-2 text-3xl font-bold text-[#294a72]">
          {percentage}%
        </p>
        <p className="text-sm text-pencil-gray mb-6">
          You got {score} out of {questions.length} correct
        </p>

        {percentage >= 70 ? (
          <p className="text-forest-green font-medium mb-6">
            Great job! You're ready to move on.
          </p>
        ) : (
          <p className="text-amber-600 font-medium mb-6">
            Review the flashcards and try again!
          </p>
        )}

        <button
          onClick={handleReset}
          className="tm-btn-outline px-6 py-2 font-condensed uppercase tracking-wider text-sm transition-colors"
        >
          Retake Quiz
        </button>
      </motion.div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-condensed uppercase tracking-wider text-pencil-gray">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-xs font-condensed uppercase tracking-wider text-pencil-gray">
            {Math.round((currentQuestion / questions.length) * 100)}% Complete
          </span>
        </div>
        <div className="h-1 bg-pencil-gray/20 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-blueprint-navy"
            initial={{ width: 0 }}
            animate={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <LatexRenderer
            tex={question.question}
            className="mb-6 block text-center font-serif text-lg text-ink-black"
          />

          {/* Options */}
          <div className="mx-auto mb-6 max-w-2xl space-y-3">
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
                buttonClass = 'tm-choice-card border-blueprint-navy bg-[#e8ddc8]';
              }

              return (
                <motion.button
                  key={index}
                  onClick={() => handleSelect(index)}
                  disabled={hasAnswered}
                  data-testid={`tm-recognition-option-${index}`}
                  data-selected={isSelected ? 'true' : 'false'}
                  whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                  whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                  className={`
                    w-full p-4 text-left rounded-sm border-2 transition-all duration-200
                    ${buttonClass}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span className={`
                      w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold
                      ${isSelected && !hasAnswered ? 'border-blueprint-navy bg-blueprint-navy text-white' : ''}
                      ${hasAnswered && isCorrectOption ? 'border-forest-green bg-forest-green text-white' : ''}
                      ${hasAnswered && isSelected && !isCorrectOption ? 'border-stamp-red bg-stamp-red text-white' : ''}
                      ${!isSelected && (!hasAnswered || !isCorrectOption) ? 'border-pencil-gray/30' : ''}
                    `}>
                      {hasAnswered && isCorrectOption ? (
                        <Check className="w-3 h-3" />
                      ) : hasAnswered && isSelected && !isCorrectOption ? (
                        <X className="w-3 h-3" />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <LatexRenderer
                      tex={option}
                      className="text-sm text-ink-black"
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Explanation */}
          <AnimatePresence>
            {hasAnswered && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`
                  p-4 rounded-sm mb-6
                  ${isCorrect ? 'tm-alert-success' : 'tm-alert-error'}
                `}
              >
                <p className={`
                  font-medium mb-1
                  ${isCorrect ? 'text-forest-green' : 'text-stamp-red'}
                `}>
                  {isCorrect ? 'Correct!' : 'Not quite.'}
                </p>
                <LatexRenderer tex={question.explanation} className="text-sm text-pencil-gray" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex justify-end">
            {!hasAnswered ? (
              <button
                onClick={handleSubmit}
                disabled={selectedOption === null}
                data-testid="tm-recognition-submit"
                className="tm-btn-primary px-6 py-2 font-condensed uppercase tracking-wider text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                data-testid="tm-recognition-next-question"
                className="tm-btn-primary px-6 py-2 font-condensed uppercase tracking-wider text-sm transition-colors"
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
