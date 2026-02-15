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
      className="relative mx-auto h-64 w-full max-w-3xl cursor-pointer select-none perspective-1200 sm:h-72"
      onClick={onFlip}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onFlip();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label="Flip flashcard"
      data-testid="tm-flashcard"
    >
      <motion.div
        className="relative h-full w-full transform-3d gpu-accelerate"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {/* Front */}
        <div
          className="tm-graph-paper absolute inset-0 overflow-hidden rounded-sm border-2 border-blueprint-navy/32 p-6 shadow-[0_18px_36px_rgba(30,58,95,0.18)] backface-hidden transition-colors hover:border-blueprint-navy/55"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="pointer-events-none absolute left-5 top-0 h-full w-[2px] bg-blueprint-navy/20" />
          <div className="pointer-events-none absolute right-4 top-4 h-3 w-3 rounded-full border border-[#8b7355] bg-[#c9a961] shadow-[0_1px_2px_rgba(0,0,0,0.35)]" />

          <div className="relative flex h-full flex-col items-center justify-center text-center">
            <span className="mb-4 rounded-sm border border-blueprint-navy/25 bg-white/65 px-3 py-1 font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy">
              Visual Signal
            </span>
            <LatexRenderer
              tex={front}
              className="mx-auto max-w-[34rem] text-center text-lg leading-relaxed text-ink-black sm:text-xl"
            />
            <span className="mt-5 font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/75">
              Tap to flip
            </span>
          </div>
        </div>

        {/* Back */}
        <div
          className="tm-graph-paper-warm absolute inset-0 overflow-hidden rounded-sm border border-[#9f8550]/40 p-6 text-ink-black shadow-[0_16px_32px_rgba(80,60,30,0.24)]"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-[#8b6f3a]" />
          <div className="pointer-events-none absolute right-4 top-2 rounded-sm border border-stamp-red/35 bg-stamp-red/15 px-2 py-0.5 font-condensed text-[10px] uppercase tracking-[0.14em] text-stamp-red">
            Insight
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-4 h-4 border-t border-blueprint-navy/15" />

          <div className="relative flex h-full flex-col items-center justify-center text-center">
            <span className="mb-4 rounded-sm border border-blueprint-navy/25 bg-white/55 px-3 py-1 font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy">
              Explanation
            </span>
            <div className="w-full max-w-[34rem] rounded-sm border border-blueprint-navy/20 bg-white/55 px-4 py-3 font-sans text-sm leading-relaxed text-ink-black shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
              <LatexRenderer tex={back} className="text-center leading-relaxed" />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
