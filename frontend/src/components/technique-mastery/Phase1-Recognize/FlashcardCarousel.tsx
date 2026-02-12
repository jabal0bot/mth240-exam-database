import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

  const currentCard = cards[currentIndex];

  return (
    <div className="w-full">
      {/* Card Container */}
      <div className="relative max-w-md mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentCard.id}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <Flashcard
              front={currentCard.front}
              back={currentCard.back}
              isFlipped={flippedCards.has(currentCard.id)}
              onFlip={() => handleFlip(currentCard.id)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows */}
        <button
          onClick={handlePrevious}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 w-8 h-8 rounded-full bg-white border border-pencil-gray/20 shadow-sm flex items-center justify-center hover:bg-paper-cream transition-colors"
          aria-label="Previous card"
        >
          <ChevronLeft className="w-4 h-4 text-blueprint-navy" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 w-8 h-8 rounded-full bg-white border border-pencil-gray/20 shadow-sm flex items-center justify-center hover:bg-paper-cream transition-colors"
          aria-label="Next card"
        >
          <ChevronRight className="w-4 h-4 text-blueprint-navy" />
        </button>
      </div>

      {/* Progress Dots */}
      <div className="flex justify-center gap-2 mt-6">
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
    </div>
  );
}
