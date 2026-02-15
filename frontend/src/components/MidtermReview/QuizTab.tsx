import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, AlertTriangle } from 'lucide-react';
import type {
  ActivityQuiz,
  QuizState,
  WeakPointAnalysis,
} from '../../types/midtermReview';
import type { MidtermProgressState } from '../../lib/midtermProgress';
import QuizQuestion from './QuizQuestion';
import QuizResults from './QuizResults';

const QUESTION_TOPIC_MAP: Record<string, string[]> = {
  'q-activity-1': ['Improper Integrals', 'FTC Conditions', 'Discontinuities'],
  'q-activity-2': ['Integration by Parts', 'Cyclic Integration', 'Exponential-Trig'],
  'q-activity-3': ['Trigonometric Integrals', 'Odd Power Strategy', 'u-Substitution'],
  'q-activity-4': ['Weierstrass Substitution', 'Rational Trig Integrals'],
  'q-activity-5': ['Partial Fractions', 'Distinct Linear Factors'],
  'q-activity-6': ['Completing the Square', 'Arctan Integration'],
  'q-activity-7': ['Separable Differential Equations', 'Initial Value Problems'],
  'q-activity-8': ['Linear Differential Equations', 'Integrating Factor'],
  'q-activity-9a': ['Applied DEs', 'Velocity with Drag', 'Linear DEs'],
  'q-activity-9b': ['Terminal Velocity', 'Limiting Behavior', 'Applied DEs'],
  'q-activity-10': ['Learning Curve DE', 'Separable/Linear DEs'],
};

interface QuizTabProps {
  quiz: ActivityQuiz;
  progress: MidtermProgressState;
  onRecordAttempt: (questionId: string, selectedOption: string, isCorrect: boolean) => void;
}

export default function QuizTab({ quiz, progress, onRecordAttempt }: QuizTabProps) {
  const questions = quiz.questions;

  const [quizState, setQuizState] = useState<QuizState>({
    answers: {},
    submitted: {},
    showingResults: false,
    currentQuestionIndex: 0,
    score: 0,
  });

  const currentQuestion = questions[quizState.currentQuestionIndex];
  const totalQuestions = questions.length;
  const isLastQuestion = quizState.currentQuestionIndex === totalQuestions - 1;
  const hasSubmittedCurrent = quizState.submitted[currentQuestion?.id] || false;

  const handleSelectOption = useCallback((questionId: string, optionLabel: string) => {
    setQuizState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [questionId]: optionLabel,
      },
    }));
  }, []);

  const handleSubmit = useCallback(
    (questionId: string) => {
      const question = questions.find((item) => item.id === questionId);
      if (!question) return;

      const selectedAnswer = quizState.answers[questionId];
      if (!selectedAnswer) return;
      if (quizState.submitted[questionId]) return;

      const isCorrect = selectedAnswer === question.correctOption;

      setQuizState((prev) => ({
        ...prev,
        submitted: {
          ...prev.submitted,
          [questionId]: true,
        },
        score: isCorrect ? prev.score + 1 : prev.score,
      }));
      onRecordAttempt(questionId, selectedAnswer, isCorrect);
    },
    [onRecordAttempt, questions, quizState.answers, quizState.submitted]
  );

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      setQuizState((prev) => ({
        ...prev,
        showingResults: true,
      }));
      return;
    }
    setQuizState((prev) => ({
      ...prev,
      currentQuestionIndex: prev.currentQuestionIndex + 1,
    }));
  }, [isLastQuestion]);

  const handleRetry = useCallback(() => {
    setQuizState({
      answers: {},
      submitted: {},
      showingResults: false,
      currentQuestionIndex: 0,
      score: 0,
    });
  }, []);

  const handleReviewAll = useCallback(() => {
    setQuizState((prev) => ({
      ...prev,
      showingResults: true,
    }));
  }, []);

  const handleResetCurrentQuestion = useCallback(
    (questionId: string) => {
      setQuizState((prev) => {
        const wasSubmitted = Boolean(prev.submitted[questionId]);
        const wasCorrect = prev.answers[questionId] === questions.find((q) => q.id === questionId)?.correctOption;
        const { [questionId]: removedAnswer, ...answers } = prev.answers;
        const { [questionId]: removedSubmitted, ...submitted } = prev.submitted;
        void removedAnswer;
        void removedSubmitted;
        return {
          ...prev,
          answers,
          submitted,
          score: wasSubmitted && wasCorrect ? Math.max(prev.score - 1, 0) : prev.score,
        };
      });
    },
    [questions]
  );

  const weakPoints: WeakPointAnalysis[] = useMemo(() => {
    const topicWrongCounts: Record<string, { count: number; questions: string[] }> = {};

    questions.forEach((question) => {
      const answer = quizState.answers[question.id];
      if (answer && answer !== question.correctOption) {
        const topics = QUESTION_TOPIC_MAP[question.id] || ['General'];
        topics.forEach((topic) => {
          if (!topicWrongCounts[topic]) {
            topicWrongCounts[topic] = { count: 0, questions: [] };
          }
          topicWrongCounts[topic].count += 1;
          topicWrongCounts[topic].questions.push(question.id);
        });
      }
    });

    return Object.entries(topicWrongCounts)
      .map(([topic, data]) => ({
        topic,
        wrongCount: data.count,
        questions: data.questions,
      }))
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 3);
  }, [questions, quizState.answers]);

  if (quizState.showingResults) {
    return (
      <QuizResults
        totalQuestions={totalQuestions}
        correctAnswers={quizState.score}
        weakPoints={weakPoints}
        timeSpent="--:--"
        questions={questions}
        answers={quizState.answers}
        onRetry={handleRetry}
        onReviewAll={handleReviewAll}
      />
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto" data-testid="activity-quiz-tab">
      <div className="mb-4 p-4 border border-ink-black/12 bg-paper-aged/30 rounded-sm" data-testid="activity-quiz-ledger">
        <h2 className="font-serif text-xl text-ink-black">{quiz.title}</h2>
        <p className="font-sans text-sm text-pencil-gray mt-1 leading-relaxed">
          Persisted progress: {progress.totals.attemptedQuestions} questions completed with {progress.totals.accuracyPercent}% accuracy.
        </p>
        <div className="mt-2 space-y-1">
          {quiz.instructions.map((instruction, index) => (
            <p key={`${instruction}-${index}`} className="font-sans text-sm text-pencil-gray leading-relaxed">
              {instruction}
            </p>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-5 h-5 text-blueprint-navy" />
            <h3 className="font-serif text-xl text-ink-black">Activity Quiz</h3>
          </div>
          <div className="font-mono text-sm text-pencil-gray" data-testid="quiz-question-counter">
            Question {quizState.currentQuestionIndex + 1} of {totalQuestions}
          </div>
        </div>

        <div className="workbench-progress-track">
          <motion.div
            className="workbench-progress-fill"
            initial={{ width: 0 }}
            animate={{
              width: `${((quizState.currentQuestionIndex + 1) / totalQuestions) * 100}%`,
            }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            data-testid="quiz-progress-fill"
          />
        </div>

        <div className="flex justify-between mt-3">
          {questions.map((question, idx) => {
            const isCompleted = idx < quizState.currentQuestionIndex;
            const isCurrent = idx === quizState.currentQuestionIndex;
            const isSubmitted = quizState.submitted[question.id];
            const isCorrect = quizState.answers[question.id] === question.correctOption;

            return (
              <motion.div
                key={question.id}
                data-testid={`quiz-progress-dot-${question.id}`}
                className={`w-2 h-2 rounded-full ${
                  isCurrent
                    ? 'bg-blueprint-navy'
                    : isCompleted
                      ? isCorrect
                        ? 'bg-green-600'
                        : 'bg-stamp-red'
                      : isSubmitted
                        ? isCorrect
                          ? 'bg-green-600'
                          : 'bg-stamp-red'
                        : 'bg-pencil-gray/30'
                }`}
                animate={isCurrent ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 1, repeat: isCurrent ? Infinity : 0 }}
              />
            );
          })}
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800">
          <p className="font-medium mb-1">Submission rule</p>
          <p className="text-amber-700">
            Select an option before submit. If you need to revise, use “Try again” on that question.
          </p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <QuizQuestion
            question={currentQuestion}
            selectedOption={quizState.answers[currentQuestion.id] || null}
            hasSubmitted={hasSubmittedCurrent}
            onSelectOption={(option) => handleSelectOption(currentQuestion.id, option)}
            onSubmit={() => handleSubmit(currentQuestion.id)}
            onNext={handleNext}
            onResetQuestion={() => handleResetCurrentQuestion(currentQuestion.id)}
            isLastQuestion={isLastQuestion}
            questionNumber={quizState.currentQuestionIndex + 1}
          />
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 text-center" data-testid="quiz-score-preview">
        <span className="font-mono text-sm text-pencil-gray/70">
          Current Score: {quizState.score}/{Object.keys(quizState.submitted).length} answered
        </span>
      </div>
    </div>
  );
}
