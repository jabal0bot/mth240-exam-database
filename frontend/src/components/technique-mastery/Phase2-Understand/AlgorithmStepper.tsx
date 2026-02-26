import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface Step {
  id: number;
  title: string;
}

interface AlgorithmStepperProps {
  steps: Step[];
  currentStep: number;
  completedSteps: number[];
  onStepClick?: (step: number) => void;
}

export default function AlgorithmStepper({
  steps,
  currentStep,
  completedSteps,
  onStepClick,
}: AlgorithmStepperProps) {
  return (
    <div className="tm-surface-soft tm-frame w-full p-4">
      {/* Horizontal Stepper */}
      <div className="hidden md:flex items-center justify-between relative">
        {/* Connecting Line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-pencil-gray/20 -translate-y-1/2 z-0" />
        <motion.div
          className="absolute top-1/2 left-0 h-0.5 bg-blueprint-navy -translate-y-1/2 z-0"
          initial={{ width: 0 }}
          animate={{
            width: steps.length > 1 ? `${((currentStep - 1) / (steps.length - 1)) * 100}%` : '0%',
          }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />

        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;
          const isClickable = isCompleted || step.id <= currentStep;

          return (
            <motion.button
              key={step.id}
              onClick={() => isClickable && onStepClick?.(step.id)}
              disabled={!isClickable}
              className={`relative z-10 flex flex-col items-center gap-2 ${
                isClickable ? 'cursor-pointer' : 'cursor-not-allowed'
              }`}
              whileHover={isClickable ? { scale: 1.05 } : {}}
              whileTap={isClickable ? { scale: 0.95 } : {}}
            >
              <motion.div
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center
                  border-2 transition-colors duration-300
                  ${
                    isCompleted
                      ? 'bg-blueprint-navy border-blueprint-navy text-white'
                      : isCurrent
                        ? 'bg-white/80 border-blueprint-navy text-blueprint-navy ring-4 ring-blueprint-navy/20'
                        : 'bg-white/70 border-pencil-gray/30 text-pencil-gray'
                  }
                `}
                animate={isCurrent ? {
                  boxShadow: [
                    '0 0 0 0 rgba(30, 58, 95, 0)',
                    '0 0 0 6px rgba(30, 58, 95, 0.1)',
                    '0 0 0 0 rgba(30, 58, 95, 0)',
                  ],
                } : {}}
                transition={isCurrent ? {
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                } : {}}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <span className="font-mono text-sm font-bold">{step.id}</span>
                )}
              </motion.div>
              <span
                className={`
                  font-condensed text-[10px] uppercase tracking-wider max-w-[80px] text-center leading-tight
                  ${isCurrent ? 'text-blueprint-navy font-semibold' : ''}
                  ${isCompleted ? 'text-ink-black' : 'text-pencil-gray/60'}
                `}
              >
                {step.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Mobile Vertical Stepper */}
      <div className="md:hidden space-y-2">
        {steps.map((step) => {
          const isCompleted = completedSteps.includes(step.id);
          const isCurrent = currentStep === step.id;

          return (
            <div
              key={step.id}
              className={`
                flex items-center gap-3 p-2 rounded-sm transition-colors
                ${isCurrent ? 'bg-[#e8eef5] border border-blueprint-navy/20' : ''}
              `}
            >
              <div
                className={`
                  w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0
                  ${
                    isCompleted
                      ? 'bg-blueprint-navy text-white'
                      : isCurrent
                        ? 'bg-white border-2 border-blueprint-navy text-blueprint-navy'
                        : 'bg-pencil-gray/20 text-pencil-gray'
                  }
                `}
              >
                {isCompleted ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <span className="text-xs font-bold">{step.id}</span>
                )}
              </div>
              <span
                className={`
                  text-sm
                  ${isCurrent ? 'text-blueprint-navy font-medium' : 'text-pencil-gray'}
                  ${isCompleted ? 'text-ink-black' : ''}
                `}
              >
                {step.title}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
