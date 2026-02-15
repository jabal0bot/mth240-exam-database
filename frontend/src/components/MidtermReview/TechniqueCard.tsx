import { motion } from 'framer-motion';
import { Lightbulb, AlertTriangle, BookOpen } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import type { AlgebraicTechnique } from '../../types/midtermReview';

interface TechniqueCardProps {
  technique: AlgebraicTechnique;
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

export default function TechniqueCard({ technique, index }: TechniqueCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        delay: index * 0.1,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="relative bg-paper-aged rounded-sm border border-ink-black/10 overflow-hidden"
    >
      {/* Index card lines effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute left-0 right-0 h-px bg-ink-black/5"
          style={{ top: '33%' }}
        />
        <div
          className="absolute left-0 right-0 h-px bg-ink-black/5"
          style={{ top: '66%' }}
        />
      </div>

      {/* Red margin line */}
      <div className="absolute left-6 top-0 bottom-0 w-px bg-stamp-red/20" />

      <div className="relative p-6 pl-10">
        {/* Header with technique name */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-blueprint-navy" />
            <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy/70">
              Technique {index + 1}
            </span>
          </div>
          <h3 className="font-serif text-lg text-ink-black leading-tight">
            <LatexRenderer tex={technique.name} />
          </h3>
        </div>

        {/* When to use section */}
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb className="w-3.5 h-3.5 text-highlighter-yellow" />
            <span className="font-mono text-xs uppercase tracking-wider text-ink-black/60">
              When to Use
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed pl-5">
            <LatexRenderer
              tex={teachingLine(
                'Use this method when',
                technique.whenToUse,
                'Use this method when the algebra blocks direct integration.'
              )}
            />
          </p>
        </div>

        {/* How it works - numbered steps */}
        <div className="mb-4">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-black/60">
            How It Works
          </span>
          <ol className="mt-2 space-y-2">
            {technique.howItWorks.map((step, stepIndex) => (
              <li key={stepIndex} className="flex gap-3">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
                  <span className="font-mono text-xs text-blueprint-navy font-medium">
                    {stepIndex + 1}
                  </span>
                </span>
                <span className="font-sans text-sm text-ink-black/80 leading-relaxed">
                  <LatexRenderer
                    tex={teachingLine(
                      `Step ${stepIndex + 1}:`,
                      step,
                      'Step: keep the transformed form consistent with the original expression.'
                    )}
                  />
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Why students struggle */}
        <div className="mb-4 p-3 bg-stamp-red/5 rounded border border-stamp-red/10">
          <div className="flex items-center gap-2 mb-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-stamp-red" />
            <span className="font-mono text-xs uppercase tracking-wider text-stamp-red/80">
              Why Students Struggle
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed">
            <LatexRenderer
              tex={teachingLine(
                'Students usually lose points because',
                technique.whyStudentsStruggle,
                'Students usually lose points because a key identity is skipped.'
              )}
            />
          </p>
        </div>

        {/* Practice recommendation - callout */}
        <div className="p-3 bg-blueprint-navy/5 rounded border-l-2 border-blueprint-navy">
          <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy/80">
            Practice Recommendation
          </span>
          <p className="font-sans text-sm text-ink-black/80 leading-relaxed mt-1.5">
            <LatexRenderer
              tex={teachingLine(
                'Practice focus:',
                technique.practiceRecommendation,
                'Practice focus: rehearse this pattern with mixed-sign variants.'
              )}
            />
          </p>
        </div>
      </div>

      {/* Subtle corner fold */}
      <div
        className="absolute top-0 right-0 w-6 h-6 bg-gradient-to-bl from-ink-black/5 to-transparent pointer-events-none"
        style={{
          clipPath: 'polygon(100% 0, 0 0, 100% 100%)',
        }}
      />
    </motion.div>
  );
}
