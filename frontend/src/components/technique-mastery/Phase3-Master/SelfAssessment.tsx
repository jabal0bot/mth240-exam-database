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
      className="bg-paper-aged border border-pencil-gray/20 rounded-sm p-4"
    >
      <p className="text-center font-medium text-ink-black mb-4">
        Did you solve it correctly?
      </p>
      <div className="flex justify-center gap-4">
        <button
          onClick={() => onAssess(false)}
          disabled={disabled}
          className="px-6 py-3 bg-stamp-red/10 border-2 border-stamp-red/30 text-stamp-red rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-stamp-red/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <ThumbsDown className="w-4 h-4" />
          Got it Wrong
        </button>
        <button
          onClick={() => onAssess(true)}
          disabled={disabled}
          className="px-6 py-3 bg-forest-green/10 border-2 border-forest-green/30 text-forest-green rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-forest-green/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
