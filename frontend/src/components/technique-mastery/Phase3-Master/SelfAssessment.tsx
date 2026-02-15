import { motion } from 'framer-motion';
import { ThumbsUp, ThumbsDown } from 'lucide-react';

interface SelfAssessmentProps {
  onAssess: (correct: boolean) => void;
  disabled?: boolean;
}

export default function SelfAssessment({ onAssess, disabled }: SelfAssessmentProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="tm-surface-soft p-4"
    >
      <p className="text-center font-medium text-ink-black mb-4">
        Did you solve it correctly?
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={() => onAssess(false)}
          disabled={disabled}
          data-testid="tm-master-self-wrong"
          className="tm-choice-card px-6 py-3 rounded-sm border-2 border-stamp-red/35 bg-[#f6e3de] text-stamp-red font-condensed uppercase tracking-wider text-sm hover:border-stamp-red/55 hover:bg-[#f1d3cc] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <ThumbsDown className="w-4 h-4" />
          Got it Wrong
        </button>
        <button
          onClick={() => onAssess(true)}
          disabled={disabled}
          data-testid="tm-master-self-right"
          className="tm-choice-card px-6 py-3 rounded-sm border-2 border-forest-green/35 bg-[#e6f2e8] text-forest-green font-condensed uppercase tracking-wider text-sm hover:border-forest-green/55 hover:bg-[#d8ebdc] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <ThumbsUp className="w-4 h-4" />
          Got it Right
        </button>
      </div>
      <p className="text-center text-xs text-pencil-gray mt-3">
        Be honest - this helps track your progress accurately!
      </p>
    </motion.div>
  );
}
