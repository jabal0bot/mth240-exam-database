import { motion } from 'framer-motion';
import { Check, Lock } from 'lucide-react';

export type Phase = 'recognize' | 'understand' | 'master' | 'certified';

interface PhaseStepperProps {
  currentPhase: Phase;
  completedPhases: Phase[];
  onPhaseClick?: (phase: Phase) => void;
}

const phases: { id: Phase; label: string; color: string }[] = [
  { id: 'recognize', label: 'Recognize', color: 'bg-blueprint-navy' },
  { id: 'understand', label: 'Understand', color: 'bg-amber-600' },
  { id: 'master', label: 'Master', color: 'bg-green-600' },
  { id: 'certified', label: 'Certified', color: 'bg-yellow-500' },
];

export default function PhaseStepper({ currentPhase, completedPhases, onPhaseClick }: PhaseStepperProps) {
  const isPhaseAvailable = (phase: Phase) => {
    const phaseIndex = phases.findIndex(p => p.id === phase);
    const currentIndex = phases.findIndex(p => p.id === currentPhase);
    return phaseIndex <= currentIndex || completedPhases.includes(phase);
  };

  const isPhaseCompleted = (phase: Phase) => completedPhases.includes(phase);

  return (
    <div className="tm-graph-paper-soft tm-frame mb-8 w-full overflow-x-auto rounded-sm border border-blueprint-navy/20 px-4 py-5 shadow-[0_6px_18px_rgba(22,42,69,0.1)]">
      <div className="relative flex min-w-[520px] items-center justify-between sm:min-w-0">
        {/* Connecting line */}
        <div className="absolute left-0 right-0 top-1/2 z-0 h-[3px] -translate-y-1/2 bg-blueprint-navy/15" />
        <motion.div
          className="absolute left-0 top-1/2 z-0 h-[3px] -translate-y-1/2 bg-blueprint-navy"
          initial={{ width: '0%' }}
          animate={{
            width: `${(phases.findIndex(p => p.id === currentPhase) / (phases.length - 1)) * 100}%`
          }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />

        {phases.map((phase, index) => {
          const isAvailable = isPhaseAvailable(phase.id);
          const isCompleted = isPhaseCompleted(phase.id);
          const isCurrent = currentPhase === phase.id;

          return (
            <motion.button
              key={phase.id}
              onClick={() => isAvailable && onPhaseClick?.(phase.id)}
              disabled={!isAvailable}
              data-testid={`tm-phase-${phase.id}`}
              className={`
                relative z-10 flex min-w-[92px] flex-col items-center gap-2
                ${isAvailable ? 'cursor-pointer' : 'cursor-not-allowed'}
              `}
              whileHover={isAvailable ? { scale: 1.05 } : {}}
              whileTap={isAvailable ? { scale: 0.95 } : {}}
            >
              <motion.div
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  border-2 transition-colors duration-300
                  ${isCompleted
                    ? `${phase.color} border-transparent text-white shadow-[0_4px_14px_rgba(20,40,65,0.35)]`
                    : isCurrent
                      ? 'bg-white border-blueprint-navy text-blueprint-navy ring-4 ring-blueprint-navy/25 shadow-[0_3px_10px_rgba(30,58,95,0.2)]'
                      : isAvailable
                        ? 'bg-white border-pencil-gray/40 text-pencil-gray shadow-[0_2px_8px_rgba(0,0,0,0.08)]'
                        : 'bg-paper-cream border-pencil-gray/20 text-pencil-gray/50'
                  }
                `}
                animate={isCurrent ? {
                  boxShadow: [
                    '0 0 0 0 rgba(30, 58, 95, 0)',
                    '0 0 0 8px rgba(30, 58, 95, 0.1)',
                    '0 0 0 0 rgba(30, 58, 95, 0)'
                  ]
                } : {}}
                transition={isCurrent ? {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                } : {}}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : !isAvailable ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <span className="font-mono text-sm font-bold">{index + 1}</span>
                )}
              </motion.div>
              <span
                className={`
                  font-condensed text-xs uppercase tracking-wider
                  ${isCurrent ? 'text-blueprint-navy font-semibold' : ''}
                  ${isCompleted ? 'text-ink-black' : ''}
                  ${!isAvailable ? 'text-pencil-gray/50' : 'text-pencil-gray'}
                `}
              >
                {phase.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
