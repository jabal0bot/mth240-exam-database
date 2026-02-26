import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Flashcard from './Flashcard';

interface FlashcardData {
  id: string;
  front: string;
  back: string;
}

interface FlashcardCarouselProps {
  cards: FlashcardData[];
}

export default function FlashcardCarousel({ cards }: FlashcardCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());

  const handleFlip = (cardId: string) => {
    setFlippedCards(prev => {
      const newSet = new Set(prev);
      if (newSet.has(cardId)) {
        newSet.delete(cardId);
      } else {
        newSet.add(cardId);
      }
      return newSet;
    });
  };

  const handlePrevious = () => {
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : cards.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex(prev => (prev < cards.length - 1 ? prev + 1 : 0));
  };

  const handleSwipe = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 50;
    if (info.offset.x > threshold) {
      handlePrevious();
    } else if (info.offset.x < -threshold) {
      handleNext();
    }
  };

  const currentCard = cards[currentIndex];

  // Handle empty cards array gracefully
  if (!currentCard) {
    return (
      <div className="w-full">
        <div className="tm-surface-soft tm-frame relative mx-auto max-w-4xl px-4 py-5 sm:px-8 text-center">
          <p className="text-pencil-gray">No flashcards available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Card Container */}
      <div className="tm-surface-soft tm-frame relative mx-auto max-w-4xl px-4 py-5 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleSwipe}
            className="flex justify-center cursor-grab active:cursor-grabbing"
          >
            <Flashcard
              front={currentCard.front}
              back={currentCard.back}
              isFlipped={flippedCards.has(currentCard.id)}
              onFlip={() => handleFlip(currentCard.id)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows - with padding from screen edges on mobile */}
        <button
          onClick={handlePrevious}
          data-testid="tm-flashcard-prev"
          className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-blueprint-navy/25 bg-[#efe2c8] shadow-[0_6px_12px_rgba(0,0,0,0.15)] transition-colors hover:border-blueprint-navy/40 hover:bg-[#e5d2ae] sm:left-0 sm:-translate-x-4"
          aria-label="Previous card"
        >
          <ChevronLeft className="w-4 h-4 text-blueprint-navy" />
        </button>
        <button
          onClick={handleNext}
          data-testid="tm-flashcard-next"
          className="absolute right-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-blueprint-navy/25 bg-[#efe2c8] shadow-[0_6px_12px_rgba(0,0,0,0.15)] transition-colors hover:border-blueprint-navy/40 hover:bg-[#e5d2ae] sm:right-0 sm:translate-x-4"
          aria-label="Next card"
        >
          <ChevronRight className="w-4 h-4 text-blueprint-navy" />
        </button>
      </div>

      {/* Progress Dots */}
      <div className="mt-6 flex justify-center gap-2">
        {cards.map((card, index) => (
          <button
            key={card.id}
            onClick={() => setCurrentIndex(index)}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              index === currentIndex
                ? 'bg-blueprint-navy w-6'
                : flippedCards.has(card.id)
                  ? 'bg-forest-green'
                  : 'bg-pencil-gray/30'
            }`}
            aria-label={`Go to card ${index + 1}`}
          />
        ))}
      </div>

      {/* Progress Text */}
      <p className="text-center text-sm text-pencil-gray mt-3 font-condensed uppercase tracking-wider">
        Card {currentIndex + 1} of {cards.length}
      </p>

      {/* Swipe hint for mobile */}
      <p className="text-center text-xs text-pencil-gray/60 mt-2 font-condensed uppercase tracking-wider sm:hidden">
        Swipe to navigate
      </p>
    </div>
  );
}
