import { motion } from 'framer-motion';
import { AlertOctagon, XCircle, CheckCircle2, Shield } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import type { CommonMistake } from '../../types/midtermReview';

interface MistakeAlertProps {
  mistake: CommonMistake;
  index: number;
}

const normalizeSentence = (value: string): string => {
  const compact = value.trim().replace(/\s+/g, ' ');
  if (!compact) return '';
  return /[.!?]$/.test(compact) ? compact : `${compact}.`;
};

const teachingLine = (lead: string, value: string, fallback: string): string => {
  const normalized = normalizeSentence(value);
  if (!normalized) return fallback;
  return `${lead} ${normalized}`;
};

export default function MistakeAlert({ mistake, index }: MistakeAlertProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.15,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="relative bg-white rounded-sm border-2 border-stamp-red/30 overflow-hidden"
    >
      {/* Stamp-red accent bar on left */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-stamp-red" />

      {/* Warning pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `repeating-linear-gradient(
            45deg,
            transparent,
            transparent 10px,
            rgba(197, 48, 48, 0.1) 10px,
            rgba(197, 48, 48, 0.1) 20px
          )`,
        }}
      />

      <div className="relative p-5 pl-6">
        {/* Header with warning icon and mistake description */}
        <div className="flex items-start gap-3 mb-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-stamp-red/10 flex items-center justify-center border border-stamp-red/20">
            <AlertOctagon className="w-4 h-4 text-stamp-red" />
          </div>
          <div className="flex-1">
            <span className="font-mono text-xs uppercase tracking-wider text-stamp-red/70 block mb-1">
              Common Mistake {index + 1}
            </span>
            <h4 className="font-serif text-base text-ink-black leading-snug">
              <LatexRenderer tex={mistake.mistake} />
            </h4>
          </div>
        </div>

        {/* Why it's wrong */}
        <div className="mb-3 pl-11">
          <div className="flex items-center gap-2 mb-1.5">
            <XCircle className="w-3.5 h-3.5 text-stamp-red/70" />
            <span className="font-mono text-xs uppercase tracking-wider text-stamp-red/70">
              Why It&apos;s Wrong
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed">
            <LatexRenderer
              tex={teachingLine(
                'This move fails because',
                mistake.whyItsWrong,
                'This move fails because it breaks a required algebra condition.'
              )}
            />
          </p>
        </div>

        {/* How to fix */}
        <div className="mb-3 pl-11">
          <div className="flex items-center gap-2 mb-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
            <span className="font-mono text-xs uppercase tracking-wider text-green-700/80">
              How to Fix
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed">
            <LatexRenderer
              tex={teachingLine(
                'Fix it by',
                mistake.fix,
                'Fix it by resetting the expression to a valid equivalent form.'
              )}
            />
          </p>
        </div>

        {/* Prevention strategy */}
        <div className="pl-11 p-3 bg-paper-cream/50 rounded border border-ink-black/5">
          <div className="flex items-center gap-2 mb-1.5">
            <Shield className="w-3.5 h-3.5 text-blueprint-navy" />
            <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy/80">
              Prevention Strategy
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed">
            <LatexRenderer
              tex={teachingLine(
                'Before finalizing,',
                mistake.preventionStrategy,
                'Before finalizing, run one structural check against the original prompt.'
              )}
            />
          </p>
        </div>
      </div>

      {/* Stamp decoration in corner */}
      <div
        className="absolute top-3 right-3 px-2 py-0.5 border border-stamp-red/20 bg-stamp-red/5"
        style={{
          transform: 'rotate(-8deg)',
        }}
      >
        <span className="font-mono text-[10px] font-bold text-stamp-red/60 uppercase tracking-wider">
          Watch Out
        </span>
      </div>
    </motion.div>
  );
}
