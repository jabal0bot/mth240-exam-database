// StrategyPhase.tsx - Clean step-by-step strategy with clear progression
import { BookOpen, CheckCircle2, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';

interface StrategyPhaseProps {
  pattern: Pattern;
  completedSteps: number[];
  onCompleteStep: (stepNumber: number) => void;
  onComplete: () => void;
  onBack: () => void;
}

interface StrategyStep {
  number: number;
  title: string;
  content: string;
}

function getStrategySteps(pattern: Pattern): StrategyStep[] {
  const steps: StrategyStep[] = [
    { number: 1, title: 'Initial Assessment', content: pattern.strategy.step_1 },
    { number: 2, title: 'Core Approach', content: pattern.strategy.step_2 },
  ];

  if (pattern.strategy.step_3) {
    steps.push({ number: 3, title: 'Execution', content: pattern.strategy.step_3 });
  }

  if (pattern.strategy.step_4) {
    steps.push({ number: 4, title: 'Finalization', content: pattern.strategy.step_4 });
  }

  return steps;
}

export default function StrategyPhase({
  pattern,
  completedSteps,
  onCompleteStep,
  onComplete,
  onBack,
}: StrategyPhaseProps) {
  const steps = getStrategySteps(pattern);
  const allStepsComplete = steps.every((step) => completedSteps.includes(step.number));

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        <div className="bg-blueprint-navy/5 px-6 py-4 border-b-2 border-blueprint-navy/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blueprint-navy flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-black">
                Step 3: Learn the Strategy
              </h3>
              <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                Work through each step to master the approach
              </p>
            </div>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="p-6">
          <div className="flex items-center gap-2 flex-wrap">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded flex items-center justify-center font-mono text-sm font-semibold transition-colors ${
                    completedSteps.includes(step.number)
                      ? 'bg-green-500 text-white'
                      : index === 0 || completedSteps.includes(steps[index - 1]?.number)
                        ? 'bg-blueprint-navy text-white'
                        : 'bg-pencil-gray/20 text-pencil-gray'
                  }`}
                >
                  {completedSteps.includes(step.number) ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    step.number
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 h-0.5 transition-colors ${
                      completedSteps.includes(step.number) ? 'bg-green-500' : 'bg-pencil-gray/20'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Cards */}
      <div className="space-y-4">
        {steps.map((step, index) => {
          const isUnlocked = index === 0 || completedSteps.includes(steps[index - 1]?.number);
          const isComplete = completedSteps.includes(step.number);

          return (
            <div
              key={step.number}
              className={`bg-white rounded-lg border-2 shadow-lg overflow-hidden transition-all ${
                isComplete
                  ? 'border-green-500/30'
                  : isUnlocked
                    ? 'border-blueprint-navy/20'
                    : 'border-pencil-gray/20 opacity-70'
              }`}
            >
              {!isUnlocked ? (
                // Locked State
                <div className="p-6 bg-pencil-gray/5">
                  <div className="flex items-center gap-3">
                    <Lock className="w-5 h-5 text-pencil-gray" />
                    <span className="font-mono text-sm text-pencil-gray">
                      Complete Step {step.number - 1} to unlock
                    </span>
                  </div>
                </div>
              ) : (
                // Unlocked State
                <div>
                  {/* Step Header */}
                  <div className="px-6 py-4 border-b-2 border-blueprint-navy/10 bg-blueprint-navy/5">
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded flex items-center justify-center font-mono text-sm font-semibold ${
                          isComplete
                            ? 'bg-green-500 text-white'
                            : 'bg-blueprint-navy text-white'
                        }`}
                      >
                        {isComplete ? <CheckCircle2 className="w-5 h-5" /> : step.number}
                      </div>
                      <div className="flex-1">
                        <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block">
                          Step {step.number} of {steps.length}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-ink-black">
                          {step.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Step Content */}
                  <div className="p-6">
                    <div className="prose prose-sm max-w-none text-ink-black mb-6">
                      <LatexRenderer tex={step.content} />
                    </div>

                    {/* Action Button */}
                    {!isComplete ? (
                      <button
                        onClick={() => onCompleteStep(step.number)}
                        className="w-full px-6 py-3 bg-blueprint-navy text-white rounded-lg font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors"
                      >
                        Complete Step {step.number}
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="font-mono text-sm font-semibold">Step Complete</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-3 bg-white border-2 border-pencil-gray/30 text-pencil-gray rounded-lg font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/60 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={!allStepsComplete}
          className={`
            flex-1 px-6 py-3 rounded-lg font-mono text-sm uppercase tracking-wider
            flex items-center justify-center gap-2 transition-colors
            ${allStepsComplete
              ? 'bg-blueprint-navy text-white hover:bg-blueprint-navy/90'
              : 'bg-pencil-gray/20 text-pencil-gray cursor-not-allowed'
            }
          `}
        >
          Continue to Practice
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
