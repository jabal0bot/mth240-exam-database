// BlueprintHero.tsx - Hero section with blueprint-style phase navigation
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, BookOpen, Calculator, Trophy, CheckCircle2 } from 'lucide-react';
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
}: BlueprintHeroProps) {
  const navigate = useNavigate();

  const phaseStatus: Record<PatternPhase, 'locked' | 'available' | 'complete'> = {
    recognition: 'available',
    strategy: recognitionComplete ? 'available' : 'locked',
    practice: strategyComplete ? 'available' : 'locked',
    mastery: practiceComplete ? 'available' : 'locked',
  };

  if (recognitionComplete) phaseStatus.recognition = 'complete';
  if (strategyComplete) phaseStatus.strategy = 'complete';
  if (practiceComplete) phaseStatus.practice = 'complete';

  return (
    <div className="relative bg-paper-cream border-b-2 border-blueprint-navy/20">
      {/* Blueprint grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(30, 58, 95, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 58, 95, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      {/* Blueprint border accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-blueprint-navy" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Back Navigation */}
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-pencil-gray hover:text-blueprint-navy transition-colors mb-6 group"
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
              <div className="w-16 h-16 rounded bg-blueprint-navy/5 border-2 border-blueprint-navy/20 flex items-center justify-center shadow-sm">
                <span className="font-mono text-3xl text-blueprint-navy font-bold">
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
            className="bg-white rounded border-2 border-blueprint-navy/10 p-6 shadow-sm min-w-[280px]"
          >
            <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-3">
              Canonical Form
            </span>
            <div className="text-blueprint-navy text-xl overflow-x-auto py-2">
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
                    relative flex items-center gap-3 px-5 py-3 rounded border-2 transition-all duration-300
                    ${isActive
                      ? 'bg-blueprint-navy border-blueprint-navy text-white shadow-lg'
                      : status === 'complete'
                        ? 'bg-white border-green-500/50 text-green-700 hover:border-green-500'
                        : status === 'locked'
                          ? 'bg-pencil-gray/5 border-pencil-gray/10 text-pencil-gray/40 cursor-not-allowed'
                          : 'bg-white border-pencil-gray/20 text-pencil-gray hover:border-blueprint-navy/30'
                    }
                  `}
                >
                  {/* Icon */}
                  <span className={isActive ? 'text-white' : status === 'complete' ? 'text-green-600' : status === 'locked' ? 'text-pencil-gray/40' : 'text-pencil-gray'}>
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
                  </div>

                  {/* Locked indicator */}
                  {status === 'locked' && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-pencil-gray/20 rounded-full flex items-center justify-center">
                      <span className="text-[10px]">🔒</span>
                    </span>
                  )}

                  {/* Active indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activePhase"
                      className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-blueprint-navy rotate-45"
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
