// BlueprintHero.tsx - Hero section with blueprint-style phase navigation
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, BookOpen, Calculator, Trophy, CheckCircle2, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Pattern } from '../../types/pattern';
import type { PatternPhase } from '../../hooks/usePatternProgress';
import LatexRenderer from '../LatexRenderer';
import { EASING, DURATION } from '../../lib/animations';

interface BlueprintHeroProps {
  pattern: Pattern;
  currentPhase: PatternPhase;
  onPhaseChange: (phase: PatternPhase) => void;
  recognitionComplete: boolean;
  strategyComplete: boolean;
  practiceComplete: boolean;
  lockReasons: Record<PatternPhase, string | null>;
}

const phases: { id: PatternPhase; label: string; icon: React.ReactNode; description: string }[] = [
  { id: 'recognition', label: 'Recognition', icon: <Eye className="w-4 h-4" />, description: 'Learn to spot this pattern' },
  { id: 'strategy', label: 'Strategy', icon: <BookOpen className="w-4 h-4" />, description: 'Step-by-step approach' },
  { id: 'practice', label: 'Practice', icon: <Calculator className="w-4 h-4" />, description: 'Apply with real questions' },
  { id: 'mastery', label: 'Mastery', icon: <Trophy className="w-4 h-4" />, description: 'Track your progress' },
];

function getPatternSymbol(pattern: Pattern): string {
  const name = pattern.name.toLowerCase();
  if (name.includes('integral') || name.includes('integration')) return '∫';
  if (name.includes('derivative') || name.includes('differential')) return '∂';
  if (name.includes('trig') || name.includes('sin') || name.includes('cos')) return 'θ';
  if (name.includes('log') || name.includes('ln')) return 'ln';
  if (name.includes('fraction')) return '⁄';
  if (name.includes('power') || name.includes('exponent')) return '^';
  if (name.includes('limit')) return 'lim';
  if (name.includes('sum') || name.includes('series')) return 'Σ';
  return '∫';
}

export default function BlueprintHero({
  pattern,
  currentPhase,
  onPhaseChange,
  recognitionComplete,
  strategyComplete,
  practiceComplete,
  lockReasons,
}: BlueprintHeroProps) {
  const navigate = useNavigate();

  const phaseStatus: Record<PatternPhase, 'locked' | 'available' | 'complete'> = {
    recognition: 'available',
    strategy: lockReasons.strategy ? 'locked' : 'available',
    practice: lockReasons.practice ? 'locked' : 'available',
    mastery: lockReasons.mastery ? 'locked' : 'available',
  };

  if (recognitionComplete) phaseStatus.recognition = 'complete';
  if (strategyComplete) phaseStatus.strategy = 'complete';
  if (practiceComplete) phaseStatus.practice = 'complete';

  return (
    <div className="relative bg-paper-cream border-b-2 border-pencil-gray/20 workbench-stage">
      {/* Blueprint grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(74, 85, 104, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(74, 85, 104, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Blueprint border accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-[#8B6F3A]" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Back Navigation */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="font-mono text-sm uppercase tracking-wider">Back to Patterns</span>
        </motion.button>

        {/* Pattern Header */}
        <div className="grid md:grid-cols-[1fr_auto] gap-8 items-start">
          <div>
            {/* Symbol + Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.slow, ease: EASING.entrance }}
              className="flex items-center gap-4 mb-4"
            >
              <div className="w-16 h-16 rounded bg-paper-aged border-2 border-pencil-gray/25 flex items-center justify-center shadow-sm">
                <span className="font-mono text-3xl text-ink-black font-bold">
                  {getPatternSymbol(pattern)}
                </span>
              </div>
              <div>
                <span className="font-mono text-xs text-stamp-red uppercase tracking-wider">
                  Pattern Workbench
                </span>
                <h1 className="font-serif text-3xl md:text-4xl font-bold text-ink-black">
                  {pattern.name}
                </h1>
              </div>
            </motion.div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.slow, ease: EASING.entrance, delay: 0.1 }}
              className="text-pencil-gray text-lg max-w-2xl leading-relaxed"
            >
              {pattern.description}
            </motion.p>

            {/* Frequency Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.slow, ease: EASING.entrance, delay: 0.2 }}
              className="flex items-center gap-4 mt-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-stamp-red/10 border border-stamp-red/20 rounded">
                <span className="font-mono text-sm text-stamp-red">
                  {pattern.frequency} Frequency
                </span>
              </div>
            </motion.div>
          </div>

          {/* Canonical Form Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.slow, ease: EASING.entrance, delay: 0.3 }}
            className="workbench-card p-6 min-w-[280px]"
          >
            <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-3">
              Canonical Form
            </span>
            <div className="text-ink-black text-xl overflow-x-auto py-2">
              <LatexRenderer tex={pattern.canonical_form_latex} />
            </div>
            <div className="mt-3 pt-3 border-t border-pencil-gray/10">
              <span className="font-mono text-xs text-pencil-gray">
                DOC-ID: P-{pattern.id.toUpperCase().slice(0, 8)}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Phase Navigation Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.slow, ease: EASING.entrance, delay: 0.4 }}
          className="mt-10"
        >
          <div className="flex flex-wrap gap-2">
            {phases.map((phase, index) => {
              const status = phaseStatus[phase.id];
              const isActive = currentPhase === phase.id;

              return (
                <button
                  key={phase.id}
                  onClick={() => status !== 'locked' && onPhaseChange(phase.id)}
                  disabled={status === 'locked'}
                  className={`
                    workbench-nav-tab
                    ${isActive
                      ? 'workbench-nav-tab-active'
                      : status === 'complete'
                        ? 'workbench-nav-tab-complete'
                        : status === 'locked'
                          ? 'workbench-nav-tab-locked'
                          : ''
                    }
                  `}
                >
                  {/* Icon */}
                  <span className={isActive ? 'text-white' : status === 'complete' ? 'text-[#5b461f]' : status === 'locked' ? 'text-pencil-gray/40' : 'text-pencil-gray'}>
                    {status === 'complete' ? <CheckCircle2 className="w-4 h-4" /> : phase.icon}
                  </span>

                  {/* Label */}
                  <div className="text-left">
                    <span className="font-mono text-xs uppercase tracking-wider block opacity-70">
                      Phase {index + 1}
                    </span>
                    <span className="font-serif text-sm font-semibold">
                      {phase.label}
                    </span>
                    {status === 'locked' && lockReasons[phase.id] && (
                      <span className="font-mono text-[10px] leading-tight block mt-1 normal-case opacity-80">
                        {lockReasons[phase.id]}
                      </span>
                    )}
                  </div>

                  {/* Locked indicator */}
                  {status === 'locked' && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-pencil-gray/20 rounded-full flex items-center justify-center">
                      <Lock className="w-2.5 h-2.5 text-pencil-gray" />
                    </span>
                  )}

                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activePhase"
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#8B6F3A] rotate-45"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
