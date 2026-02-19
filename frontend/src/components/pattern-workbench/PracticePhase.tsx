import { useEffect, useMemo, useState } from 'react';
import { Calculator, CheckCircle2, XCircle, ArrowLeft, RotateCcw, AlertTriangle } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';
import { getPatternPracticeQuestions } from '../../features/pattern-tutor';

interface PracticePhaseProps {
  pattern: Pattern;
  courseId: string;
  practiceScore: number;
  questionsAnswered: number;
  onAnswer: (isCorrect: boolean) => void;
  onComplete: () => void;
  onBack: () => void;
}

interface GuidedQuestion {
  id: string;
  questionText: string;
  solutionSteps: string;
  difficulty: number;
  points: number;
  source: 'exam_archive' | 'generated';
  relevanceScore: number;
  matchSignals: string[];
  steps: Array<{
    id: string;
    prompt: string;
    examCue: string;
    options: Array<{ id: string; text: string; isCorrect: boolean; whyCorrect: string; whyWrong: string }>;
  }>;
}

const REQUIRED_CORRECT_DECISIONS = 6;
const FETCH_LIMIT = 3;

function fallbackQuestion(pattern: Pattern): GuidedQuestion {
  const duah = pattern.tutor;

  return {
    id: 'fallback',
    questionText: `Evaluate and classify: ${pattern.canonical_form_latex}`,
    solutionSteps: [pattern.strategy.step_1, pattern.strategy.step_2, pattern.strategy.step_3, pattern.strategy.step_4]
      .filter(Boolean)
      .join('\n\n'),
    difficulty: 3,
    points: 10,
    source: 'generated',
    relevanceScore: 1,
    matchSignals: ['generated-pattern-locked'],
    steps:
      duah?.decision_steps.map((step) => ({
        id: step.id,
        prompt: step.prompt,
        examCue: step.examCue,
        options: step.options,
      })) || [],
  };
}

export default function PracticePhase({
  pattern,
  courseId,
  practiceScore,
  questionsAnswered,
  onAnswer,
  onComplete,
  onBack,
}: PracticePhaseProps) {
  const [questions, setQuestions] = useState<GuidedQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrectSelection, setIsCorrectSelection] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadQuestions() {
      try {
        setIsLoading(true);
        setError(null);

        const apiQuestions = await getPatternPracticeQuestions(
          courseId,
          pattern,
          FETCH_LIMIT
        );

        const duah = pattern.tutor;
        const decisionSteps =
          duah?.decision_steps.map((step) => ({
            id: step.id,
            prompt: step.prompt,
            examCue: step.examCue,
            options: step.options,
          })) ?? [];

        const mapped: GuidedQuestion[] = apiQuestions.map((question, index) => ({
          id: question.id,
          questionText: question.question_text,
          solutionSteps: question.solution_steps,
          difficulty: question.difficulty ?? 3,
          points: question.points ?? 10,
          source: question.source,
          relevanceScore: question.relevanceScore,
          matchSignals: question.matchSignals,
          steps: decisionSteps.length
            ? decisionSteps
            : [
                {
                  id: `fallback-${index + 1}`,
                  prompt: 'What is your next best solving move for this pattern?',
                  examCue: pattern.identification_signal,
                  options: [
                    {
                      id: 'a',
                      text: 'Follow the pattern strategy in order.',
                      isCorrect: true,
                      whyCorrect: 'This keeps your method aligned with the known exam pattern.',
                      whyWrong: '',
                    },
                    {
                      id: 'b',
                      text: 'Ignore pattern cues and start random manipulation.',
                      isCorrect: false,
                      whyCorrect: '',
                      whyWrong: 'Random manipulations increase exam-time errors.',
                    },
                    {
                      id: 'c',
                      text: 'Jump to final answer form without setup.',
                      isCorrect: false,
                      whyCorrect: '',
                      whyWrong: 'Skipping setup causes avoidable grading penalties.',
                    },
                  ],
                },
              ],
        }));

        const payload = mapped.length ? mapped : [fallbackQuestion(pattern)];

        if (!cancelled) {
          setQuestions(payload);
        }
      } catch {
        if (!cancelled) {
          setQuestions([fallbackQuestion(pattern)]);
          setError('Loaded fallback practice set because live question fetch failed.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [courseId, pattern]);

  const currentQuestion = questions[currentQuestionIndex];
  const currentStep = currentQuestion?.steps[currentStepIndex];

  const totalDecisions = useMemo(
    () => questions.reduce((total, question) => total + question.steps.length, 0),
    [questions]
  );

  const progress = totalDecisions > 0 ? Math.min(100, (questionsAnswered / totalDecisions) * 100) : 0;
  const canComplete = practiceScore >= REQUIRED_CORRECT_DECISIONS;

  const isLastQuestion = currentQuestionIndex >= questions.length - 1;
  const isLastStep = Boolean(currentQuestion && currentStepIndex >= currentQuestion.steps.length - 1);

  const resetStepFeedback = () => {
    setSelectedOptionId(null);
    setFeedback(null);
    setShowFeedback(false);
    setIsCorrectSelection(false);
  };

  const handleCheckDecision = () => {
    if (!currentStep || !selectedOptionId || showFeedback) {
      return;
    }

    const selected = currentStep.options.find((option) => option.id === selectedOptionId);
    if (!selected) {
      return;
    }

    const isCorrect = selected.isCorrect;
    setIsCorrectSelection(isCorrect);
    setFeedback(isCorrect ? selected.whyCorrect : selected.whyWrong);
    setShowFeedback(true);
    onAnswer(isCorrect);
  };

  const handleRetryDecision = () => {
    resetStepFeedback();
  };

  const handleAdvance = () => {
    if (!currentQuestion || !currentStep || !showFeedback || !isCorrectSelection) {
      return;
    }

    if (!isLastStep) {
      setCurrentStepIndex((previous) => previous + 1);
      resetStepFeedback();
      return;
    }

    if (!isLastQuestion) {
      setCurrentQuestionIndex((previous) => previous + 1);
      setCurrentStepIndex(0);
      resetStepFeedback();
      return;
    }

    if (canComplete) {
      onComplete();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="font-serif text-lg text-pencil-gray">Loading guided practice...</div>
      </div>
    );
  }

  if (!currentQuestion || !currentStep) {
    return (
      <div className="p-6 bg-red-50 border-2 border-red-200 rounded-lg text-center">
        <p className="text-red-800 mb-4">No guided practice data available.</p>
        <ContinueButton label="Back" onClick={onBack} variant="practice" />
      </div>
    );
  }

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card">
        <div className="workbench-header px-6 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-paper-aged border border-pencil-gray/20 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-ink-black" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-ink-black">Step 4: Guided Solver</h3>
                <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                  Question {currentQuestionIndex + 1}/{questions.length} · Decision {currentStepIndex + 1}/
                  {currentQuestion.steps.length}
                </p>
              </div>
            </div>

            <div className="text-right">
              <div className="font-mono text-sm text-pencil-gray">Correct Decisions</div>
              <div className={`font-serif text-2xl font-bold ${canComplete ? 'text-[#5b461f]' : 'text-ink-black'}`}>
                {practiceScore}/{questionsAnswered}
              </div>
              <div className="font-mono text-xs text-pencil-gray">Need {REQUIRED_CORRECT_DECISIONS} correct</div>
            </div>
          </div>
        </div>

        <div className="p-4">
          <div className="workbench-progress-track">
            <div className="workbench-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="workbench-card">
        <div className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5" />
              <p>{toTeachingSentence(error, 'Loaded fallback questions while live stems were unavailable.')}</p>
            </div>
          )}

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-pencil-gray mb-2">Live Exam Stem</p>
            <div className="text-ink-black text-lg">
              <LatexRenderer tex={currentQuestion.questionText} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="workbench-chip">
                {currentQuestion.source === 'exam_archive' ? 'Real Archive Stem' : 'Pattern-Locked Generated Stem'}
              </span>
              <span className="workbench-badge">
                Relevance {(currentQuestion.relevanceScore * 100).toFixed(0)}%
              </span>
              {currentQuestion.matchSignals.map((signal) => (
                <span key={`${currentQuestion.id}-${signal}`} className="workbench-badge">
                  {signal}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-pencil-gray/25 bg-paper-aged/60 p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-black mb-1">Decision Prompt</p>
            <p className="font-semibold text-ink-black">
              {toTeachingSentence(currentStep.prompt, 'Choose the next move that keeps the setup consistent.')}
            </p>
            <p className="text-sm text-pencil-gray mt-2">
              <span className="workbench-badge mr-2">Exam Cue</span>
              {toTeachingSentence(currentStep.examCue, 'Use the cue to verify your next decision.')}
            </p>
          </div>

          <div className="space-y-3">
            {currentStep.options.map((option) => {
              const selected = option.id === selectedOptionId;
              return (
                <button
                  key={option.id}
                  onClick={() => setSelectedOptionId(option.id)}
                  disabled={showFeedback}
                  className={`w-full p-4 text-left transition-all workbench-option ${
                    selected
                      ? showFeedback
                        ? option.isCorrect
                          ? 'workbench-option-correct'
                          : 'workbench-option-wrong'
                        : 'bg-paper-aged border-pencil-gray'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-ink-black font-medium">
                      {toTeachingSentence(option.text, 'Select the option that preserves pattern structure.')}
                    </span>
                    {showFeedback && selected &&
                      (option.isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-[#5b461f]" />
                      ) : (
                        <XCircle className="w-5 h-5 text-stamp-red" />
                      ))}
                  </div>
                </button>
              );
            })}
          </div>

          {showFeedback && feedback && (
            <div
              className={`p-4 rounded-lg border-2 ${
                isCorrectSelection
                  ? 'bg-[#f3ead5] border-[#8b6f3a] text-[#3f2f17]'
                  : 'bg-[#f7e8e4] border-stamp-red/45 text-[#6a2f2a]'
              }`}
            >
              <p className="font-semibold">{isCorrectSelection ? 'Correct decision.' : 'Incorrect decision.'}</p>
              <p className="mt-1 text-sm">
                {toTeachingSentence(
                  feedback,
                  isCorrectSelection
                    ? 'Correct move. Continue with the next decision.'
                    : 'Review the cue and retry this decision.'
                )}
              </p>
            </div>
          )}

          {showFeedback && isCorrectSelection && (
            <div className="p-4 rounded-lg border border-pencil-gray/20 bg-paper-cream">
              <p className="font-mono text-xs uppercase tracking-wider text-pencil-gray mb-2">Reference Solution</p>
              <div className="text-sm text-ink-black">
                <LatexRenderer tex={currentQuestion.solutionSteps || pattern.strategy.step_1} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {!showFeedback ? (
              <ContinueButton
                label="Check Decision"
                onClick={handleCheckDecision}
                variant="practice"
                disabled={selectedOptionId === null}
              />
            ) : isCorrectSelection ? (
              <>
                {isLastQuestion && isLastStep && canComplete ? (
                  <ContinueButtonContainer variant="success">
                    <ContinueButton label="Complete Practice" onClick={handleAdvance} variant="practice" isFinal />
                  </ContinueButtonContainer>
                ) : (
                  <ContinueButton
                    label={isLastStep ? 'Next Question' : 'Next Decision'}
                    onClick={handleAdvance}
                    variant="practice"
                  />
                )}
              </>
            ) : (
              <ContinueButton
                label="Retry Decision"
                onClick={handleRetryDecision}
                variant="practice"
                icon={<RotateCcw className="w-4 h-4" />}
              />
            )}
          </div>

          {isLastQuestion && isLastStep && showFeedback && isCorrectSelection && !canComplete && (
            <div className="rounded-lg p-4 border border-amber-300 bg-amber-50 text-amber-900 text-sm">
              {toTeachingLine(
                'Mastery gate',
                'need more correct decisions before mastery, so retry this pattern to improve readiness',
                'Mastery gate: continue practicing until you clear the required decision threshold.'
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <ContinueButton label="Back to Strategy" onClick={onBack} variant="practice" icon={<ArrowLeft className="w-4 h-4" />} />
      </div>
    </div>
  );
}
