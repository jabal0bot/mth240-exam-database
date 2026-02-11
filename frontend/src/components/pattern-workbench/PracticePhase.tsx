// PracticePhase.tsx - Clean multiple choice quiz with clear feedback
import { useState, useEffect } from 'react';
import { Calculator, CheckCircle2, XCircle, ArrowRight, ArrowLeft, RotateCcw, Eye } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';

interface PracticePhaseProps {
  pattern: Pattern;
  practiceScore: number;
  questionsAnswered: number;
  onAnswer: (isCorrect: boolean) => void;
  onComplete: () => void;
  onBack: () => void;
}

interface Question {
  id: string;
  question_text: string;
  solution_steps: string;
  answer: string;
  difficulty: number;
  points: number;
}

const REQUIRED_CORRECT = 3;
const TOTAL_QUESTIONS = 4;

// Fixed options - no shuffling to prevent re-rendering issues
const OPTIONS = [
  { text: 'Use the strategy from this pattern', isCorrect: true },
  { text: 'Try a different approach', isCorrect: false },
  { text: 'Skip and come back later', isCorrect: false },
  { text: 'Use integration by parts directly', isCorrect: false },
];

export default function PracticePhase({
  pattern,
  practiceScore,
  questionsAnswered,
  onAnswer,
  onComplete,
  onBack,
}: PracticePhaseProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch questions on mount
  useEffect(() => {
    async function fetchQuestions() {
      try {
        setIsLoading(true);
        // Mock questions based on pattern
        const mockQuestions: Question[] = [
          {
            id: 'q1',
            question_text: pattern.exam_references?.length > 0
              ? `From ${pattern.exam_references[0].split(',')[0]}: Evaluate ${pattern.canonical_form_latex}`
              : `Evaluate ${pattern.canonical_form_latex}`,
            solution_steps: pattern.strategy.step_1 + '\n\n' + pattern.strategy.step_2,
            answer: 'See solution steps',
            difficulty: 3,
            points: 10,
          },
          {
            id: 'q2',
            question_text: 'Practice: Apply the strategy to a similar problem.',
            solution_steps: pattern.strategy.step_1,
            answer: 'Solution varies',
            difficulty: 2,
            points: 8,
          },
          {
            id: 'q3',
            question_text: 'Challenge: Solve with a variation.',
            solution_steps: pattern.strategy.step_2 + '\n\n' + (pattern.strategy.step_3 || ''),
            answer: 'See solution',
            difficulty: 4,
            points: 12,
          },
          {
            id: 'q4',
            question_text: 'Final check: Master the pattern.',
            solution_steps: 'Use all steps of the strategy.',
            answer: 'Complete solution',
            difficulty: 3,
            points: 10,
          },
        ];

        setQuestions(mockQuestions);
      } catch (err) {
        setError('Failed to load practice questions');
      } finally {
        setIsLoading(false);
      }
    }

    fetchQuestions();
  }, [pattern]);

  const currentQuestion = questions[currentIndex];
  const canComplete = practiceScore >= REQUIRED_CORRECT;
  const isLastQuestion = currentIndex >= questions.length - 1;
  const progress = ((questionsAnswered) / TOTAL_QUESTIONS) * 100;

  const handleOptionSelect = (index: number) => {
    if (showSolution) return;
    setSelectedOption(index);
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    const isCorrect = selectedOption === 0; // First option is always correct in our mock
    setShowSolution(true);
    onAnswer(isCorrect);
  };

  const handleNextQuestion = () => {
    if (isLastQuestion) {
      if (canComplete) {
        onComplete();
      }
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setShowSolution(false);
    }
  };

  const handleRetry = () => {
    setSelectedOption(null);
    setShowSolution(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="font-serif text-lg text-pencil-gray">
          Loading practice questions...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border-2 border-red-200 rounded-lg text-center">
        <p className="text-red-800 mb-4">{error}</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-blueprint-navy text-white rounded font-mono text-sm"
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        <div className="bg-blueprint-navy/5 px-6 py-4 border-b-2 border-blueprint-navy/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-stamp-red flex items-center justify-center">
                <Calculator className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-ink-black">
                  Step 4: Practice Quiz
                </h3>
                <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                  Question {Math.min(currentIndex + 1, questions.length)} of {questions.length}
                </p>
              </div>
            </div>

            {/* Score */}
            <div className="text-right">
              <div className="font-mono text-sm text-pencil-gray">Score</div>
              <div className={`font-serif text-2xl font-bold ${
                canComplete ? 'text-green-600' : 'text-ink-black'
              }`}>
                {practiceScore}/{questionsAnswered}
              </div>
              <div className="font-mono text-xs text-pencil-gray">
                Need {REQUIRED_CORRECT} correct
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="p-4">
          <div className="h-2 bg-pencil-gray/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-blueprint-navy transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        <div className="p-6">
          {/* Question Text */}
          <div className="mb-6">
            <div className="text-ink-black text-lg mb-4">
              <LatexRenderer tex={currentQuestion.question_text} />
            </div>
            <div className="flex items-center gap-4 text-sm text-pencil-gray">
              <span>Difficulty: {'★'.repeat(currentQuestion.difficulty)}</span>
              <span>Points: {currentQuestion.points}</span>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {OPTIONS.map((option, index) => (
              <button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={showSolution}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all duration-200 ${
                  selectedOption === index
                    ? showSolution
                      ? index === 0
                        ? 'bg-green-50 border-green-500'
                        : 'bg-red-50 border-red-500'
                      : 'bg-blueprint-navy/5 border-blueprint-navy'
                    : 'bg-paper-cream border-pencil-gray/20 hover:border-blueprint-navy/40'
                } ${showSolution && index === 0 ? 'bg-green-50 border-green-500' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-ink-black font-medium">{option.text}</span>
                  {showSolution && (
                    <div>
                      {index === 0 ? (
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      ) : selectedOption === index ? (
                        <XCircle className="w-5 h-5 text-red-500" />
                      ) : null}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Solution */}
          {showSolution && (
            <div className="mt-6 p-4 bg-paper-cream rounded-lg border-2 border-pencil-gray/20">
              <div className="flex items-center gap-2 mb-3">
                <Eye className="w-4 h-4 text-blueprint-navy" />
                <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider font-semibold">
                  Solution
                </span>
              </div>
              <div className="prose prose-sm max-w-none text-ink-black">
                <LatexRenderer tex={currentQuestion.solution_steps} />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex gap-3">
            {!showSolution ? (
              <button
                onClick={handleCheckAnswer}
                disabled={selectedOption === null}
                className={`flex-1 px-6 py-3 rounded-lg font-mono text-sm uppercase tracking-wider transition-colors ${
                  selectedOption !== null
                    ? 'bg-blueprint-navy text-white hover:bg-blueprint-navy/90'
                    : 'bg-pencil-gray/20 text-pencil-gray cursor-not-allowed'
                }`}
              >
                Check Answer
              </button>
            ) : (
              <>
                <button
                  onClick={handleRetry}
                  className="px-4 py-3 bg-white border-2 border-pencil-gray/30 text-pencil-gray rounded-lg font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/60 transition-colors flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                <button
                  onClick={handleNextQuestion}
                  className="flex-1 px-6 py-3 bg-blueprint-navy text-white rounded-lg font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2"
                >
                  {isLastQuestion ? (canComplete ? 'Complete Practice' : 'Finish') : 'Next Question'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-3 bg-white border-2 border-pencil-gray/30 text-pencil-gray rounded-lg font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/60 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Strategy
        </button>
      </div>
    </div>
  );
}
