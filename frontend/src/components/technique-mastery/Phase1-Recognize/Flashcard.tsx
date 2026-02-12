import { motion } from 'framer-motion';
import LatexRenderer from '../../../components/LatexRenderer';

interface FlashcardProps {
  front: string;
  back: string;
  isFlipped: boolean;
  onFlip: () => void;
}

export default function Flashcard({ front, back, isFlipped, onFlip }: FlashcardProps) {
  return (
    <div
      className="relative w-full h-48 cursor-pointer perspective-1000"
      onClick={onFlip}
    >
      <motion.div
        className="w-full h-full relative preserve-3d"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 bg-white border-2 border-blueprint-navy/20 rounded-sm p-6 flex flex-col items-center justify-center backface-hidden hover:border-blueprint-navy/40 transition-colors"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray mb-4">
            Visual Signal
          </span>
          <LatexRenderer tex={front} className="text-xl" />
          <span className="font-sans text-xs text-pencil-gray/60 mt-4">
            Tap to flip
          </span>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 bg-blueprint-navy text-white rounded-sm p-6 flex flex-col items-center justify-center"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <span className="font-condensed text-xs uppercase tracking-wider text-white/70 mb-4">
            Explanation
          </span>
          <p className="font-sans text-sm text-center leading-relaxed">
            {back}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
