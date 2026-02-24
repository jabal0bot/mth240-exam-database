import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, RotateCcw, Trophy, ChevronLeft, ChevronRight, Eye, EyeOff, Compass, Ruler } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';
import type { PreReqWarmupQuiz, PreReqQuestion, QuizOption } from '../../types/midtermReview';

interface Calc1QuizProps {
  quiz: PreReqWarmupQuiz;
  className?: string;
  onRecordAttempt?: (questionId: string, selectedOption: string, isCorrect: boolean) => void;
}

interface QuizState {
  answers: Record<string, string>;
  submitted: Record<string, boolean>;
  showingSolution: Record<string, boolean>;
}

export default function Calc1Quiz({ quiz, className = '', onRecordAttempt }: Calc1QuizProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [state, setState] = useState<QuizState>({
    answers: {},
    submitted: {},
    showingSolution: {},
  });
  const solutionRef = useRef<HTMLDivElement>(null);

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;

  const handleSelectOption = useCallback((questionId: string, optionLabel: string) => {
    setState((prev) => {
      if (prev.submitted[questionId]) return prev;
      return {
        ...prev,
        answers: { ...prev.answers, [questionId]: optionLabel },
      };
    });
  }, []);

  const handleSubmit = useCallback(
    (questionId: string) => {
      const selected = state.answers[questionId];
      if (!selected) return;
      const question = quiz.questions.find((item) => item.id === questionId);
      if (!question) return;
      const isCorrectAnswer = selected === question.correctAnswer;

      setState((prev) => ({
        ...prev,
        submitted: { ...prev.submitted, [questionId]: true },
        showingSolution: { ...prev.showingSolution, [questionId]: true },
      }));
      onRecordAttempt?.(questionId, selected, isCorrectAnswer);
    },
    [onRecordAttempt, quiz.questions, state.answers]
  );

  const handleTryAgainCurrent = useCallback(() => {
    const questionId = currentQuestion.id;
    setState((prev) => {
      const answers = { ...prev.answers };
      const submitted = { ...prev.submitted };
      const showingSolution = { ...prev.showingSolution };
      delete answers[questionId];
      delete submitted[questionId];
      delete showingSolution[questionId];
      return {
        ...prev,
        answers,
        submitted,
        showingSolution,
      };
    });
  }, [currentQuestion.id]);

  const handleToggleSolution = () => {
    setState((prev) => ({
      ...prev,
      showingSolution: {
        ...prev.showingSolution,
        [currentQuestion.id]: !prev.showingSolution[currentQuestion.id],
      },
    }));
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
  };

  const handleReset = useCallback(() => {
    setState({ answers: {}, submitted: {}, showingSolution: {} });
    setCurrentIndex(0);
  }, []);

  // Calculate score
  const answeredQuestions = Object.keys(state.submitted).length;
  const correctAnswers = quiz.questions.filter(
    (q) => state.answers[q.id] === q.correctAnswer
  ).length;
  const allAnswered = answeredQuestions === quiz.questions.length;
  const score = allAnswered ? Math.round((correctAnswers / quiz.questions.length) * 100) : null;

  const getOptionStatus = (question: PreReqQuestion, option: QuizOption) => {
    const isSelected = state.answers[question.id] === option.label;
    const isSubmitted = state.submitted[question.id];
    const isCorrect = option.label === question.correctAnswer;

    if (!isSubmitted) return isSelected ? 'selected' : 'default';
    if (isCorrect) return 'correct';
    if (isSelected && !isCorrect) return 'incorrect';
    return 'default';
  };

  const isSubmitted = state.submitted[currentQuestion.id];
  const isCorrect = state.answers[currentQuestion.id] === currentQuestion.correctAnswer;
  const selectedOption = state.answers[currentQuestion.id];
  const showSolution = state.showingSolution[currentQuestion.id];
  const questionText =
    currentQuestion.questionLatex?.trim() ||
    currentQuestion.promptLatex?.trim() ||
    'Not available';
  const questionMath =
    currentQuestion.promptLatex?.trim() ||
    currentQuestion.questionLatex?.trim() ||
    '';

  // Parse solution steps
  const steps = currentQuestion.solutionSteps || [];

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Blueprint Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(30, 58, 95, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(30, 58, 95, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      {/* Corner Registration Marks */}
      <svg className="absolute top-6 left-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M0 16 L0 0 L16 0" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="8" cy="8" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute top-6 right-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M32 0 L48 0 L48 16" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="40" cy="8" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute bottom-6 left-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M0 32 L0 48 L16 48" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="8" cy="40" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute bottom-6 right-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M32 48 L48 48 L48 32" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="40" cy="40" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>

      <div className="relative z-10">
        {/* Drawing Title Block */}
        <div className="mb-8 border-2 border-blueprint-navy/20 bg-paper-cream">
          <div className="flex flex-col lg:flex-row">
            {/* Main Title Area */}
            <div className="flex-1 p-6 border-b lg:border-b-0 lg:border-r border-blueprint-navy/20">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-blueprint-navy/60" />
                <span className="font-mono text-[10px] text-blueprint-navy/60 uppercase tracking-widest">
                  {quiz.metadata.title}
                </span>
              </div>
              <h1 className="font-serif text-3xl lg:text-4xl text-ink-black mb-2">
                Problem {currentQuestion.questionNumber}
                <span className="text-pencil-gray text-xl"> / {totalQuestions}</span>
              </h1>
              <p className="font-sans text-pencil-gray">
                {quiz.metadata.purpose}
              </p>
            </div>

            {/* Technical Data Grid */}
            <div className="lg:w-72 grid grid-cols-2 text-xs">
              <div className="p-3 border-b border-r border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Progress</span>
                <span className="font-sans text-ink-black">
                  {answeredQuestions} / {totalQuestions} answered
                </span>
              </div>
              <div className="p-3 border-b border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Score</span>
                <span className="font-sans text-ink-black">
                  {score !== null ? `${score}%` : '—'}
                </span>
              </div>
              <div className="p-3 border-r border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Skills</span>
                <span className="font-sans text-ink-black truncate block">
                  {quiz.metadata.skillsTested.slice(0, 2).join(', ')}
                </span>
              </div>
              <div className="p-3">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Status</span>
                <span className={`font-sans ${isSubmitted ? (isCorrect ? 'text-green-600' : 'text-stamp-red') : 'text-ink-black'}`}>
                  {isSubmitted ? (isCorrect ? 'Correct' : 'Incorrect') : 'Unanswered'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {quiz.questions.map((q, idx) => {
            const qSubmitted = state.submitted[q.id];
            const qCorrect = state.answers[q.id] === q.correctAnswer;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                data-testid={`prereq-progress-dot-${q.id}`}
                className={`
                  w-2 h-2 rounded-full transition-all duration-300
                  ${idx === currentIndex
                    ? 'bg-blueprint-navy w-6'
                    : qSubmitted
                      ? qCorrect
                        ? 'bg-green-600'
                        : 'bg-stamp-red'
                      : 'bg-blueprint-navy/20'
                  }
                `}
              />
            );
          })}
        </div>

        {/* Main Drawing Area - The Question */}
        <div className="relative mb-6">
          {/* Drawing Border with Dimension Lines */}
          <div className="absolute -left-4 top-0 bottom-0 w-px bg-blueprint-navy/20">
            <div className="absolute top-1/2 -left-1.5 -translate-y-1/2">
              <Ruler className="w-3 h-3 text-blueprint-navy/40 rotate-90" />
            </div>
          </div>

          <div className="bg-paper-aged border-2 border-dashed border-blueprint-navy/20 p-8 lg:p-12 relative">
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
              <span className="font-serif text-[200px] text-blueprint-navy rotate-[-15deg]">&int;</span>
            </div>

            {/* Question Content */}
            <div className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestion.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Question Text */}
                  <div
                    className="mb-6 rounded-sm border border-ink-black/10 bg-white/70 p-4 lg:p-5"
                    data-testid={`prereq-question-stem-${currentQuestion.id}`}
                  >
                    <p className="font-condensed text-[10px] uppercase tracking-[0.2em] text-pencil-gray">Question to Solve</p>
                    <p className="mt-2 font-sans text-sm text-pencil-gray">
                      {toTeachingLine(
                        'Prompt context',
                        questionText,
                        'Prompt context: identify what must be solved before choosing an option.'
                      )}
                    </p>
                    <div className="mt-4 overflow-x-auto rounded-sm border border-ink-black/10 bg-paper-cream py-4 px-3 text-center font-serif text-xl text-ink-black leading-relaxed lg:px-5 lg:py-6 lg:text-2xl">
                      <LatexRenderer tex={questionMath || 'Not available'} />
                    </div>
                  </div>

                  {/* Options */}
                  <div className="grid gap-3 max-w-2xl mx-auto">
                    {currentQuestion.options.map((option, oIndex) => {
                      const status = getOptionStatus(currentQuestion, option);
                      const isSelectedOption = state.answers[currentQuestion.id] === option.label;
                      const showMistakeModel = isSubmitted && state.answers[currentQuestion.id] === option.label && !option.isCorrect;

                      return (
                        <motion.button
                          key={option.label}
                          onClick={() => handleSelectOption(currentQuestion.id, option.label)}
                          disabled={isSubmitted}
                          data-testid={`prereq-option-${currentQuestion.id}-${option.label}`}
                          data-selected={isSelectedOption ? 'true' : 'false'}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: oIndex * 0.05 }}
                          className={`
                            flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-sm border-2 text-left
                            transition-all duration-200 min-h-[48px]
                            ${status === 'default' && !isSubmitted && 'border-ink-black/10 hover:border-blueprint-navy/50 bg-white'}
                            ${status === 'selected' && !isSubmitted && 'border-blueprint-navy bg-blueprint-navy/5'}
                            ${status === 'correct' && 'border-green-600 bg-green-50'}
                            ${status === 'incorrect' && 'border-stamp-red bg-stamp-red/5'}
                            ${isSubmitted && status === 'default' && 'border-ink-black/5 opacity-40'}
                          `}
                        >
                          {/* Option Label */}
                          <span
                            className={`
                              flex-shrink-0
                              w-11 h-11
                              flex items-center justify-center
                              font-mono text-sm font-semibold
                              rounded-sm
                              ${status === 'correct' ? 'bg-green-600 text-white' : ''}
                              ${status === 'incorrect' ? 'bg-stamp-red text-white' : ''}
                              ${status === 'selected' && !isSubmitted ? 'bg-blueprint-navy text-paper-cream' : ''}
                              ${status === 'default' ? 'bg-paper-aged text-pencil-gray' : ''}
                            `}
                          >
                            {option.label}
                          </span>

                          {/* Option Content */}
                          <div className="flex-grow min-w-0 overflow-x-auto">
                            <LatexRenderer tex={option.latex} className="text-sm sm:text-base" />
                            {showMistakeModel && option.mistakeModel && (
                              <p className="mt-2 text-xs text-stamp-red/90">
                                {toTeachingLine(
                                  'Why this distractor fails',
                                  option.mistakeModel,
                                  'Why this distractor fails: it breaks the setup logic.'
                                )}
                              </p>
                            )}
                          </div>

                          {/* Status Icon */}
                          {status === 'correct' && <Check className="w-5 h-5 text-green-600 flex-shrink-0" />}
                          {status === 'incorrect' && <X className="w-5 h-5 text-stamp-red flex-shrink-0" />}
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Submit Button */}
                  {!isSubmitted && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center mt-6"
                    >
                      <button
                        onClick={() => handleSubmit(currentQuestion.id)}
                        disabled={!selectedOption}
                        data-testid={`prereq-submit-${currentQuestion.id}`}
                        className={`
                          px-8 py-3
                          font-condensed text-sm uppercase tracking-widest
                          border-2 transition-colors
                          ${selectedOption
                            ? 'bg-blueprint-navy text-paper-cream border-blueprint-navy hover:bg-ink-black hover:border-ink-black'
                            : 'bg-pencil-gray/20 text-pencil-gray/60 border-pencil-gray/30 cursor-not-allowed'}
                        `}
                      >
                        Check Answer
                      </button>
                    </motion.div>
                  )}

                  {/* Result Message */}
                  <AnimatePresence>
                    {isSubmitted && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        data-testid={`prereq-feedback-${currentQuestion.id}`}
                        className={`mt-6 p-4 rounded-sm flex items-center justify-center gap-3 ${
                          isCorrect ? 'bg-green-50 border border-green-200' : 'bg-stamp-red/5 border border-stamp-red/20'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <Check className="w-6 h-6 text-green-600" />
                            <span className="font-serif text-lg text-green-700">Correct!</span>
                          </>
                        ) : (
                          <>
                            <X className="w-6 h-6 text-stamp-red" />
                            <span className="font-serif text-lg text-stamp-red">
                              {toTeachingSentence(
                                `incorrect, the correct answer is ${currentQuestion.correctAnswer}`,
                                `Incorrect. The correct answer is ${currentQuestion.correctAnswer}.`
                              )}
                            </span>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Solution Toggle - Technical Control */}
        {isSubmitted && (
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={handleToggleSolution}
              data-testid={`prereq-solution-toggle-${currentQuestion.id}`}
              className={`
                group flex items-center gap-3 px-6 py-3 font-condensed text-sm uppercase tracking-widest
                transition-all duration-300 border-2
                ${showSolution
                  ? 'bg-blueprint-navy text-paper-cream border-blueprint-navy'
                  : 'bg-transparent text-blueprint-navy border-blueprint-navy/30 hover:border-blueprint-navy'
                }
              `}
            >
              {showSolution ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Hide Solution
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Show Solution
                </>
              )}
            </button>

            {steps.length > 0 && (
              <span className="font-mono text-xs text-pencil-gray">
                {steps.length} step{steps.length !== 1 ? 's' : ''}
              </span>
            )}

            <button
              type="button"
              onClick={handleTryAgainCurrent}
              className="font-mono text-xs uppercase tracking-widest text-pencil-gray hover:text-ink-black"
              data-testid={`prereq-try-again-${currentQuestion.id}`}
            >
              Try again
            </button>
          </div>
        )}

        {/* Solution Panel - Blueprint Unfold */}
        <AnimatePresence>
          {showSolution && isSubmitted && (
            <motion.div
              ref={solutionRef}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="overflow-hidden"
              data-testid={`prereq-solution-${currentQuestion.id}`}
            >
              <div className="bg-blueprint-navy/5 border border-blueprint-navy/20 p-4 lg:p-8 relative mb-8">
                {/* Solution Header Stamp */}
                <div className="absolute top-4 right-4">
                  <div className="border-2 border-stamp-red/40 px-3 py-1 rotate-[-8deg]">
                    <span className="font-mono text-[10px] text-stamp-red/60 uppercase tracking-widest">Solution</span>
                  </div>
                </div>

                <h3 className="font-serif text-lg text-blueprint-navy mb-6 flex items-center gap-2">
                  Step-by-Step Analysis
                </h3>

                {steps.length > 0 ? (
                  <div className="space-y-0">
                    {steps.map((step, idx) => (
                      <motion.div
                        key={step.stepNumber}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative pl-12 py-4 border-b border-blueprint-navy/10 last:border-b-0"
                      >
                        {/* Step Number - Technical Callout */}
                        <div className="absolute left-0 top-4 w-8 h-8 bg-blueprint-navy flex items-center justify-center">
                          <span className="font-mono text-xs text-paper-cream font-bold">{step.stepNumber}</span>
                        </div>

                        {/* Leader Line */}
                        <div className="absolute left-8 top-6 w-3 h-px bg-blueprint-navy/20" />

                        {/* Step Content */}
                        <div className="space-y-2">
                          {step.latex && (
                            <div className="bg-paper-cream border border-ink-black/10 rounded-sm p-3 overflow-x-auto">
                              <LatexRenderer tex={step.latex} className="text-ink-black text-base" />
                            </div>
                          )}
                          <WorkbenchTextBlock
                            text={step.explanation}
                            className="text-sm text-pencil-gray leading-relaxed space-y-1"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="font-sans text-pencil-gray">
                      Guided solution steps are not available for this item yet.
                    </p>
                  </div>
                )}

                {/* Common Pitfalls */}
                {currentQuestion.commonPitfalls && currentQuestion.commonPitfalls.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-blueprint-navy/10">
                    <div className="border-2 border-stamp-red/30 bg-stamp-red/5 p-4">
                      <h4 className="font-condensed text-xs uppercase tracking-widest text-stamp-red mb-3">
                        Common Pitfalls to Avoid
                      </h4>
                      <ul className="space-y-2">
                        {currentQuestion.commonPitfalls.map((pitfall, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm text-ink-black">
                            <span className="text-stamp-red mt-1">&bull;</span>
                            <WorkbenchTextBlock text={toTeachingSentence(pitfall, 'Check signs and setup before moving to the next line.')} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-blueprint-navy/10">
          <button
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="group flex items-center gap-3 font-sans text-pencil-gray hover:text-blueprint-navy disabled:opacity-30 disabled:hover:text-pencil-gray transition-colors"
          >
            <div className="w-10 h-10 border border-blueprint-navy/20 flex items-center justify-center group-hover:border-blueprint-navy group-hover:bg-blueprint-navy/5 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </div>
            <div className="text-left hidden sm:block">
              <span className="font-mono text-[10px] uppercase tracking-widest block">Previous</span>
              <span className="text-sm">Problem</span>
            </div>
          </button>

          {/* Reset Button */}
          {answeredQuestions > 0 && (
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 font-mono text-sm uppercase tracking-wider text-pencil-gray border border-ink-black/20 hover:bg-paper-aged transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Restart
            </button>
          )}

          {currentIndex >= totalQuestions - 1 ? (
            <div className="flex items-center gap-3">
              {allAnswered && score !== null && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex items-center gap-2 px-4 py-2 bg-highlighter-yellow/30 border border-highlighter-yellow"
                >
                  <Trophy className="w-5 h-5 text-ink-black" />
                  <span className="font-mono text-lg font-semibold text-ink-black">{score}%</span>
                </motion.div>
              )}
              <button
                onClick={handleReset}
                className="group flex items-center gap-3 font-sans text-blueprint-navy hover:text-stamp-red transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <span className="font-mono text-[10px] uppercase tracking-widest block">Restart</span>
                  <span className="text-sm">Quiz</span>
                </div>
                <div className="w-10 h-10 border border-blueprint-navy flex items-center justify-center group-hover:border-stamp-red group-hover:bg-stamp-red/5 transition-all">
                  <RotateCcw className="w-5 h-5" />
                </div>
              </button>
            </div>
          ) : (
            <button
              onClick={handleNext}
              className="group flex items-center gap-3 font-sans text-pencil-gray hover:text-blueprint-navy transition-colors"
            >
              <div className="text-right hidden sm:block">
                <span className="font-mono text-[10px] uppercase tracking-widest block">Next</span>
                <span className="text-sm">Problem</span>
              </div>
              <div className="w-10 h-10 border border-blueprint-navy/20 flex items-center justify-center group-hover:border-blueprint-navy group-hover:bg-blueprint-navy/5 transition-all">
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
