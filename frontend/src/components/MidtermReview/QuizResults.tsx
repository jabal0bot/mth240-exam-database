// ============================================================================
// QuizResults - Quiz Results and Analysis Component
// ============================================================================

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Target,
  Clock,
  RotateCcw,
  BookOpen,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import type { ActivityQuizQuestion, WeakPointAnalysis } from '../../types/midtermReview';
import LatexRenderer from '../LatexRenderer';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';

// ============================================================================
// Types & Interfaces
// ============================================================================

interface QuizResultsProps {
  totalQuestions: number;
  correctAnswers: number;
  weakPoints: WeakPointAnalysis[];
  timeSpent: string;
  questions: ActivityQuizQuestion[];
  answers: Record<string, string>;
  onRetry: () => void;
  onReviewAll?: () => void;
}

// ============================================================================
// Helper Functions
// ============================================================================

function getScoreMessage(percentage: number): { title: string; description: string } {
  if (percentage >= 90) {
    return {
      title: 'Outstanding!',
      description: 'You are consistently classifying and solving these concepts under exam conditions.',
    };
  }
  if (percentage >= 80) {
    return {
      title: 'Great Job!',
      description: 'Strong understanding with a short list of review targets.',
    };
  }
  if (percentage >= 70) {
    return {
      title: 'Good Progress',
      description: 'You are on track. Use the weak-point list below as your next drill plan.',
    };
  }
  if (percentage >= 60) {
    return {
      title: 'Keep Practicing',
      description: 'More practice is needed. Review the highlighted topics before another attempt.',
    };
  }
  return {
    title: 'Time to Study',
    description: 'These concepts need more attention. Rework the guided examples before retrying.',
  };
}

function getScoreColor(percentage: number): string {
  if (percentage >= 80) return 'text-green-600';
  if (percentage >= 60) return 'text-amber-600';
  return 'text-stamp-red';
}

function getScoreBgColor(percentage: number): string {
  if (percentage >= 80) return 'bg-green-50 border-green-200';
  if (percentage >= 60) return 'bg-amber-50 border-amber-200';
  return 'bg-red-50 border-red-200';
}

// ============================================================================
// Component
// ============================================================================

export default function QuizResults({
  totalQuestions,
  correctAnswers,
  weakPoints,
  timeSpent,
  questions,
  answers,
  onRetry,
}: QuizResultsProps) {
  const [showAllQuestions, setShowAllQuestions] = useState(false);
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});

  const percentage = Math.round((correctAnswers / totalQuestions) * 100);
  const scoreMessage = getScoreMessage(percentage);
  const scoreColor = getScoreColor(percentage);
  const scoreBgColor = getScoreBgColor(percentage);

  // Toggle individual question expansion
  const toggleQuestion = (questionId: string) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Score Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`workbench-card ${scoreBgColor}`}
      >
        <div className="p-8 text-center">
          {/* Trophy Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-lg mb-6"
          >
            <Trophy className={`w-10 h-10 ${scoreColor}`} />
          </motion.div>

          {/* Score Display */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="font-serif text-3xl text-ink-black mb-2">
              {correctAnswers}/{totalQuestions}
            </h2>
            <p className={`font-mono text-5xl font-bold ${scoreColor} mb-4`}>
              {percentage}%
            </p>
          </motion.div>

          {/* Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h3 className="font-serif text-xl text-ink-black mb-2">
              {scoreMessage.title}
            </h3>
            <p className="text-pencil-gray max-w-md mx-auto">
              {scoreMessage.description}
            </p>
          </motion.div>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex justify-center gap-8 mt-8"
          >
            <div className="flex items-center gap-2 text-pencil-gray">
              <Clock className="w-5 h-5" />
              <span className="font-mono text-sm">{timeSpent}</span>
            </div>
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-mono text-sm">{correctAnswers} correct</span>
            </div>
            <div className="flex items-center gap-2 text-stamp-red">
              <XCircle className="w-5 h-5" />
              <span className="font-mono text-sm">{totalQuestions - correctAnswers} incorrect</span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Weak Points Analysis */}
      {weakPoints.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="workbench-card"
        >
          <div className="workbench-header px-6 py-4 border-b border-[rgba(74,85,104,0.26)]">
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-stamp-red" />
              <h3 className="font-serif text-lg text-ink-black">Topics to Review</h3>
            </div>
          </div>

          <div className="p-6">
            <p className="text-sm text-pencil-gray mb-4">
              {toTeachingSentence(
                'based on your answers, focus on these areas',
                'Based on your answers, focus on these areas.'
              )}
            </p>

            <div className="space-y-3">
              {weakPoints.map((point, index) => (
                <motion.div
                  key={point.topic}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="flex items-center gap-4 p-4 bg-red-50 border border-red-100 rounded-lg"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-stamp-red/10 flex items-center justify-center">
                    <span className="font-mono font-bold text-stamp-red text-sm">
                      {point.wrongCount}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-ink-black">{point.topic}</p>
                    <p className="text-sm text-pencil-gray">
                      {toTeachingLine(
                        'Missed count',
                        `${point.wrongCount} question${point.wrongCount > 1 ? 's' : ''}`,
                        'Missed count: review this topic in your next practice block.'
                      )}
                    </p>
                  </div>
                  <AlertTriangle className="w-5 h-5 text-stamp-red/50" />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Review All Questions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="workbench-card"
      >
        <button
          onClick={() => setShowAllQuestions(!showAllQuestions)}
          className="w-full workbench-header px-6 py-4 flex items-center justify-between hover:bg-[#e8e0cc] transition-colors"
        >
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-blueprint-navy" />
            <h3 className="font-serif text-lg text-ink-black">Review All Questions</h3>
          </div>
          {showAllQuestions ? (
            <ChevronUp className="w-5 h-5 text-pencil-gray" />
          ) : (
            <ChevronDown className="w-5 h-5 text-pencil-gray" />
          )}
        </button>

        {showAllQuestions && (
          <div className="p-6 space-y-4">
            {questions.map((question, index) => {
              const userAnswer = answers[question.id];
              const isCorrect = userAnswer === question.correctOption;
              const isExpanded = expandedQuestions[question.id];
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

              return (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`border rounded-lg overflow-hidden ${
                    isCorrect
                      ? 'border-green-200 bg-green-50/30'
                      : 'border-red-200 bg-red-50/30'
                  }`}
                >
                  {/* Question Header */}
                  <button
                    onClick={() => toggleQuestion(question.id)}
                    className="w-full p-4 flex items-start gap-4 text-left hover:bg-black/5 transition-colors"
                  >
                    <div
                      className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                        isCorrect ? 'bg-green-100' : 'bg-red-100'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-stamp-red" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs text-pencil-gray">
                          Q{index + 1}
                        </span>
                        <span className="workbench-chip text-xs">
                          Activity {question.activity}
                        </span>
                      </div>
                      <p className="font-serif text-ink-black line-clamp-2">
                        {questionText}
                      </p>
                      {questionMath && (
                        <div className="mt-2 text-sm">
                          <LatexRenderer tex={questionMath} />
                        </div>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-pencil-gray flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-pencil-gray flex-shrink-0" />
                    )}
                  </button>

                  {/* Expanded Solution */}
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="border-t border-inherit bg-white/50"
                    >
                      <div className="p-4 space-y-4">
                        {/* User's Answer */}
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-pencil-gray">Your answer:</span>
                          <span
                            className={`font-mono font-bold ${
                              isCorrect ? 'text-green-600' : 'text-stamp-red'
                            }`}
                          >
                            {userAnswer || 'Not answered'}
                          </span>
                        </div>

                        {/* Correct Answer */}
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-pencil-gray">Correct answer:</span>
                          <span className="font-mono font-bold text-green-600">
                            {question.correctOption}
                          </span>
                        </div>

                        {/* Solution Steps */}
                        <div className="pt-4 border-t border-pencil-gray/20">
                          <p className="font-condensed text-sm text-pencil-gray uppercase tracking-wider mb-3">
                            Solution
                          </p>
                          <div className="space-y-3">
                            {question.solutionSteps.map((step) => (
                              <div
                                key={step.step}
                                className="pl-3 border-l-2 border-blueprint-navy/30"
                              >
                                <div className="p-3 bg-white rounded border border-pencil-gray/10 mb-2">
                                  <WorkbenchTextBlock text={step.latex} className="text-ink-black" />
                                </div>
                                <WorkbenchTextBlock
                                  text={step.explanation}
                                  className="text-sm text-pencil-gray leading-relaxed space-y-1"
                                />
                              </div>
                            ))}
                          </div>
                          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                            <span className="font-condensed text-xs text-green-700 uppercase tracking-wider">
                              Final Answer:{' '}
                            </span>
                            <WorkbenchTextBlock text={question.finalAnswerLatex} className="text-ink-black" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col sm:flex-row gap-4 justify-center"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onRetry}
          className="workbench-btn-primary flex items-center justify-center gap-2 px-8 py-4"
        >
          <RotateCcw className="w-5 h-5" />
          Try Again
        </motion.button>
      </motion.div>

      {/* Help Text */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <p className="text-sm text-pencil-gray/60 flex items-center justify-center gap-2">
          <HelpCircle className="w-4 h-4" />
          {toTeachingSentence(
            'retaking the quiz will reset all answers and shuffle the experience',
            'Retaking the quiz resets answers and shuffles question order.'
          )}
        </p>
      </motion.div>
    </div>
  );
}
