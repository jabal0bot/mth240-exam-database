import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Lock, ArrowLeft, AlertCircle } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';
import ContinueButton, { ContinueButtonContainer } from './ContinueButton';

interface StrategyPhaseProps {
  pattern: Pattern;
  completedSteps: number[];
  onCompleteStep: (stepNumber: number) => void;
  onComplete: () => void;
  onBack: () => void;
}

interface ViewStep {
  number: number;
  title: string;
  prompt: string;
  examCue: string;
  duahAnchor: string;
  options: Array<{ id: string; text: string; isCorrect: boolean; whyCorrect: string; whyWrong: string }>;
}

function buildFallbackSteps(pattern: Pattern): ViewStep[] {
  const rawSteps = [pattern.strategy.step_1, pattern.strategy.step_2, pattern.strategy.step_3, pattern.strategy.step_4].filter(
    (step): step is string => Boolean(step)
  );

  return rawSteps.map((step, index) => ({
    number: index + 1,
    title: `Step ${index + 1}`,
    prompt: step,
    examCue: pattern.identification_signal,
    duahAnchor: 'Fallback strategy derived from legacy pattern data.',
    options: [
      {
        id: 'a',
      text: 'This should be my next step for this pattern.',
        isCorrect: true,
        whyCorrect: 'This follows the expected sequence for the pattern.',
        whyWrong: '',
      },
      {
        id: 'b',
      text: 'Skip this step and jump ahead.',
        isCorrect: false,
        whyCorrect: '',
        whyWrong: 'Skipping core steps creates avoidable mistakes on exams.',
      },
      {
        id: 'c',
      text: 'Switch to a different technique immediately.',
        isCorrect: false,
        whyCorrect: '',
        whyWrong: 'Pattern steps should be followed in order unless the form changes.',
      },
    ],
  }));
}

export default function StrategyPhase({
  pattern,
  completedSteps,
  onCompleteStep,
  onComplete,
  onBack,
}: StrategyPhaseProps) {
  const [selectedByStep, setSelectedByStep] = useState<Record<number, string>>({});
  const [feedbackByStep, setFeedbackByStep] = useState<Record<number, string>>({});

  const steps = useMemo(() => {
    const duah = pattern.tutor;

    if (!duah) {
      return buildFallbackSteps(pattern);
    }

    return duah.decision_steps.map((step, index) => ({
      number: index + 1,
      title: `Decision ${index + 1}`,
      prompt: step.prompt,
      examCue: step.examCue,
      duahAnchor: step.duahAnchor,
      options: step.options,
    }));
  }, [pattern]);

  const allStepsComplete = steps.every((step) => completedSteps.includes(step.number));

  const selectOption = (stepNumber: number, optionId: string) => {
    if (completedSteps.includes(stepNumber)) {
      return;
    }

    setSelectedByStep((previous) => ({
      ...previous,
      [stepNumber]: optionId,
    }));

    const step = steps.find((entry) => entry.number === stepNumber);
    const option = step?.options.find((entry) => entry.id === optionId);

    if (!option) {
      return;
    }

    if (option.isCorrect) {
      onCompleteStep(stepNumber);
      setFeedbackByStep((previous) => ({
        ...previous,
        [stepNumber]: option.whyCorrect,
      }));
      return;
    }

    setFeedbackByStep((previous) => ({
      ...previous,
      [stepNumber]: option.whyWrong,
    }));
  };

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card">
        <div className="workbench-header px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-paper-aged border border-pencil-gray/20 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-ink-black" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-black">Step 3: Strategy Checkpoints</h3>
              <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Each decision must be correct to unlock the next
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 workbench-subheader">
          <div className="flex items-center gap-2 flex-wrap">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center font-mono text-sm font-semibold transition-colors ${
                    completedSteps.includes(step.number)
                      ? 'bg-[#8b6f3a] text-[#f8f5ee]'
                      : index === 0 || completedSteps.includes(steps[index - 1]?.number)
                        ? 'bg-ink-black text-white'
                        : 'bg-pencil-gray/20 text-pencil-gray'
                  }`}
                >
                  {completedSteps.includes(step.number) ? <CheckCircle2 className="w-4 h-4" /> : step.number}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 h-0.5 transition-colors ${
                      completedSteps.includes(step.number) ? 'bg-[#8b6f3a]' : 'bg-pencil-gray/20'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, index) => {
          const isUnlocked = index === 0 || completedSteps.includes(steps[index - 1]?.number);
          const isComplete = completedSteps.includes(step.number);
          const selectedId = selectedByStep[step.number];
          const feedback = feedbackByStep[step.number];

          return (
            <div
              key={step.number}
              className={`workbench-card transition-all ${
                isComplete
                  ? 'border-[#8b6f3a]/40'
                  : isUnlocked
                    ? 'border-pencil-gray/30'
                    : 'border-pencil-gray/20 opacity-70'
              }`}
            >
              {!isUnlocked ? (
                <div className="p-6 bg-pencil-gray/5">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-pencil-gray" />
                    <span className="font-mono text-sm text-pencil-gray">Complete Decision {step.number - 1} to unlock</span>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="px-6 py-4 workbench-subheader">
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded flex items-center justify-center font-mono text-sm font-semibold ${
                          isComplete ? 'bg-[#8b6f3a] text-[#f8f5ee]' : 'bg-ink-black text-white'
                        }`}
                      >
                        {isComplete ? <CheckCircle2 className="w-5 h-5" /> : step.number}
                      </div>
                      <div className="flex-1">
                        <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block">
                          Decision {step.number} of {steps.length}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-ink-black">{step.title}</h4>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 space-y-4">
                    <p className="text-ink-black font-semibold">{step.prompt}</p>
                    <p className="text-sm text-pencil-gray">
                      <span className="workbench-badge mr-2">Exam Cue</span>
                      {toTeachingSentence(step.examCue, 'Check the cue before committing to a move.')}
                    </p>
                    <p className="text-xs text-pencil-gray/90 border-l-2 border-pencil-gray/40 pl-3">
                      {toTeachingLine(
                        'Instructional anchor',
                        step.duahAnchor,
                        'Instructional anchor: justify each move before you simplify.'
                      )}
                    </p>

                    <div className="space-y-2">
                      {step.options.map((option) => {
                        const isSelected = selectedId === option.id;
                        return (
                          <button
                            key={option.id}
                            onClick={() => selectOption(step.number, option.id)}
                            disabled={isComplete}
                            className={`w-full p-3 text-left transition-colors workbench-option ${
                              isSelected
                                ? option.isCorrect
                                  ? 'workbench-option-correct'
                                  : 'workbench-option-wrong'
                                : ''
                            } ${isComplete ? 'cursor-default' : ''}`}
                          >
                            <span className="text-ink-black text-sm">
                              {toTeachingSentence(option.text, 'Choose the next move that preserves the pattern.')}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {feedback && (
                      <div
                        className={`rounded-lg p-3 text-sm flex items-start gap-2 ${
                          isComplete
                            ? 'bg-[#f3ead5] text-[#3f2f17] border border-[#8b6f3a]/45'
                            : 'bg-[#f7e8e4] text-[#6a2f2a] border border-stamp-red/35'
                        }`}
                      >
                        {isComplete ? <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#5b461f]" /> : <AlertCircle className="w-4 h-4 mt-0.5 text-stamp-red" />}
                        <p>{toTeachingSentence(feedback, 'Review the cue and retry the current decision step.')}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 pt-4">
        <ContinueButton label="Back" onClick={onBack} variant="strategy" icon={<ArrowLeft className="w-4 h-4" />} />
        {allStepsComplete ? (
          <ContinueButtonContainer variant="success">
            <ContinueButton label="Continue to Practice" onClick={onComplete} variant="strategy" isFinal />
          </ContinueButtonContainer>
        ) : (
          <ContinueButton label="Complete All Decisions" onClick={() => {}} variant="strategy" disabled />
        )}
      </div>
    </div>
  );
}
