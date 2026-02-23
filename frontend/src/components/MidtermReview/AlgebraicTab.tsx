import { motion } from 'framer-motion';
import { Wrench, AlertTriangle, BookOpen } from 'lucide-react';
import TechniqueCard from './TechniqueCard';
import MistakeAlert from './MistakeAlert';
import type { AlgebraicManipulation, CommonMistake } from '../../types/midtermReview';

interface AlgebraicTabProps {
  data: AlgebraicManipulation;
}

export default function AlgebraicTab({ data }: AlgebraicTabProps) {
  const { techniques, commonMistakes } = data;
  const normalizedMistakes: CommonMistake[] = commonMistakes.map((mistake) => {
    if (typeof mistake === 'string') {
      return {
        mistake,
        whyItsWrong: '',
        fix: '',
        preventionStrategy: '',
      };
    }
    return mistake;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="space-y-8"
    >
      {/* Header Section */}
      <div className="relative bg-paper-aged rounded-sm border border-ink-black/10 p-6 overflow-hidden">
        {/* Decorative blueprint grid background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(to right, #1E3A5F 1px, transparent 1px),
              linear-gradient(to bottom, #1E3A5F 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px',
          }}
        />

        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-sm bg-blueprint-navy/10 flex items-center justify-center border border-blueprint-navy/20">
              <Wrench className="w-5 h-5 text-blueprint-navy" />
            </div>
            <div>
              <h2 className="font-serif text-2xl text-ink-black">
                Algebraic Manipulation
              </h2>
              <p className="font-mono text-xs uppercase tracking-wider text-ink-black/50">
                Essential Techniques & Common Pitfalls
              </p>
            </div>
          </div>

          <p className="font-sans text-sm text-ink-black/70 leading-relaxed max-w-3xl">
            These are the algebra moves that cost the most marks on midterms. Each technique card shows <strong>when</strong> to
            reach for it, <strong>how</strong> it works step-by-step, and <strong>why</strong> students lose points.
            The common mistakes section below is your pre-exam checklist — scan it before every practice session.
          </p>
        </div>

        {/* Corner accent */}
        <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none">
          <div
            className="absolute top-3 right-3 w-8 h-px bg-blueprint-navy/20"
            style={{ transform: 'rotate(45deg)', transformOrigin: 'right center' }}
          />
          <div
            className="absolute top-3 right-3 w-8 h-px bg-blueprint-navy/20"
            style={{ transform: 'rotate(-45deg)', transformOrigin: 'right center' }}
          />
        </div>
      </div>

      {/* Techniques Section */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <BookOpen className="w-5 h-5 text-blueprint-navy" />
          <h3 className="font-serif text-xl text-ink-black">
            Key Techniques
          </h3>
          <div className="flex-1 h-px bg-ink-black/10 ml-4" />
          <span className="font-mono text-xs text-ink-black/50">
            {techniques.length} techniques
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {techniques.map((technique, index) => (
            <TechniqueCard
              key={index}
              technique={technique}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Common Mistakes Section */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <AlertTriangle className="w-5 h-5 text-stamp-red" />
          <h3 className="font-serif text-xl text-ink-black">
            Common Mistakes
          </h3>
          <div className="flex-1 h-px bg-stamp-red/20 ml-4" />
          <span className="font-mono text-xs text-stamp-red/60">
            {normalizedMistakes.length} alerts
          </span>
        </div>

        <div className="space-y-4">
          {normalizedMistakes.map((mistake, index) => (
            <MistakeAlert
              key={index}
              mistake={mistake}
              index={index}
            />
          ))}
        </div>
      </section>

      {/* Footer note */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="p-4 bg-paper-cream border border-ink-black/10 rounded-sm"
      >
        <div className="flex items-start gap-3">
          <div className="w-6 h-6 rounded-full bg-highlighter-yellow/30 flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="font-mono text-xs text-ink-black">!</span>
          </div>
          <div>
            <p className="font-sans text-sm text-ink-black/80 leading-relaxed">
              <strong className="text-ink-black">Defensive habit:</strong>{' '}
              Before writing your final answer on the exam, mentally run through the mistake alerts above.
              Most midterm point deductions come from these exact errors — a 10-second mental check can save 3-5 marks.
              When practicing, deliberately trigger each mistake once so you recognize the symptom immediately.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
