// StrategyPhase.tsx - Blueprint unfolding step-by-step strategy
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CheckCircle2, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { safeFadeInUp, safeStaggerContainer, safeBlueprintUnfold, useReducedMotion } from '../../lib/animations';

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

// Using safeBlueprintUnfold from animations.ts - never hides content

export default function StrategyPhase({
  pattern,
  completedSteps,
  onCompleteStep,
  onComplete,
  onBack,
}: StrategyPhaseProps) {
  const steps = getStrategySteps(pattern);
  const allStepsComplete = steps.every((step) => completedSteps.includes(step.number));
  const reducedMotion = useReducedMotion();

  // Use safe variants that start visible
  const containerVariants = reducedMotion ? undefined : safeStaggerContainer();
  const itemVariants = reducedMotion ? undefined : safeFadeInUp;
  const panelVariants = reducedMotion ? undefined : safeBlueprintUnfold;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className={`space-y-6 ${reducedMotion ? 'reduced-motion' : ''}`}
    >
      {/* Strategy Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <div className="p-2 rounded bg-blueprint-navy/10">
          <BookOpen className="w-5 h-5 text-blueprint-navy" />
        </div>
        <div>
          <h3 className="font-serif text-xl font-semibold text-ink-black">
            Step-by-Step Strategy
          </h3>
          <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
            Unfold each blueprint panel to learn the approach
          </p>
        </div>
      </motion.div>

      {/* Progress Indicator */}
      <motion.div variants={itemVariants} className="flex items-center gap-2">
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
      </motion.div>

      {/* Blueprint Panels */}
      <div className="space-y-4" style={{ perspective: '1000px' }}>
        {steps.map((step, index) => {
          const isUnlocked = index === 0 || completedSteps.includes(steps[index - 1]?.number);
          const isComplete = completedSteps.includes(step.number);
          const isNext = isUnlocked && !isComplete;

          return (
            <motion.div
              key={step.number}
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              className={`relative blueprint-card ${isComplete ? 'border-green-500/30' : ''}`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <AnimatePresence mode="wait">
                {!isUnlocked ? (
                  // Locked Panel
                  <motion.div
                    key="locked"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 state-locked rounded"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5 text-pencil-gray" />
                      <span className="font-mono text-sm text-pencil-gray">
                        Complete Step {step.number - 1} to unlock
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  // Unlocked Panel with Blueprint Unfold
                  <motion.div
                    key="unlocked"
                    variants={panelVariants}
                    initial="hidden"
                    animate="visible"
                    className="blueprint-card-inner"
                  >
                    {/* Blueprint corner marks */}
                    <div className="blueprint-corner-tl" />
                    <div className="blueprint-corner-tr" />
                    <div className="blueprint-corner-bl" />
                    <div className="blueprint-corner-br" />

                    {/* Step Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded flex items-center justify-center font-mono text-sm font-semibold transition-colors ${
                          isComplete
                            ? 'bg-green-500 text-white'
                            : 'bg-blueprint-navy text-white'
                        }`}
                      >
                        {isComplete ? <CheckCircle2 className="w-5 h-5" /> : step.number}
                      </div>
                      <div className="flex-1">
                        <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
                          Step {step.number} of {steps.length}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-ink-black">
                          {step.title}
                        </h4>
                      </div>
                    </div>

                    {/* Step Content */}
                    <div className="pl-14">
                      <div className="prose prose-sm max-w-none text-ink-black">
                        <LatexRenderer tex={step.content} />
                      </div>

                      {/* Complete Step Button */}
                      {!isComplete && (
                        <button
                          onClick={() => onCompleteStep(step.number)}
                          className="mt-4 px-4 py-2 bg-blueprint-navy text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors"
                        >
                          Complete Step {step.number}
                        </button>
                      )}

                      {isComplete && (
                        <div className="mt-4 flex items-center gap-2 text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="font-mono text-sm">Step Complete</span>
                        </div>
                      )}
                    </div>

                    {/* Drawing reference */}
                    <div className="drawing-number">STEP-{step.number}-OF-{steps.length}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation */}
      <motion.div variants={itemVariants} className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-3 bg-white border-2 border-pencil-gray/20 text-pencil-gray rounded font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/40 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={!allStepsComplete}
          className={`
            flex-1 px-6 py-3 rounded font-mono text-sm uppercase tracking-wider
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
      </motion.div>
    </motion.div>
  );
}
