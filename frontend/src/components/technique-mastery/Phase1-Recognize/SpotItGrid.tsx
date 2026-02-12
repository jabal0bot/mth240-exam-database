import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import LatexRenderer from '../../../components/LatexRenderer';

interface SpotItem {
  id: string;
  latex: string;
  isMatch: boolean;
}

interface SpotItGridProps {
  items: SpotItem[];
  techniqueName: string;
  onComplete: (score: number, total: number) => void;
}

export default function SpotItGrid({ items, techniqueName, onComplete }: SpotItGridProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hasChecked, setHasChecked] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelect = (id: string) => {
    if (hasChecked) return;

    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleCheck = () => {
    if (selectedIds.size === 0) return;

    let correct = 0;
    items.forEach(item => {
      const isSelected = selectedIds.has(item.id);
      if (isSelected === item.isMatch) {
        correct++;
      }
    });

    setScore(correct);
    setHasChecked(true);
    onComplete(correct, items.length);
  };

  const handleReset = () => {
    setSelectedIds(new Set());
    setHasChecked(false);
    setScore(0);
  };

  const isSelected = (id: string) => selectedIds.has(id);

  const getItemStatus = (item: SpotItem) => {
    const selected = isSelected(item.id);
    if (!hasChecked) {
      return selected ? 'selected' : 'default';
    }
    if (item.isMatch && selected) return 'correct';
    if (!item.isMatch && selected) return 'incorrect';
    if (item.isMatch && !selected) return 'missed';
    return 'default';
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
          Spot the {techniqueName}
        </h3>
        <p className="text-sm text-pencil-gray">
          Select all integrals that use {techniqueName}
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {items.map((item, index) => {
          const status = getItemStatus(item);

          return (
            <motion.button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              disabled={hasChecked}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={!hasChecked ? { scale: 1.02 } : {}}
              whileTap={!hasChecked ? { scale: 0.98 } : {}}
              className={`
                relative p-4 rounded-sm border-2 transition-all duration-200
                ${status === 'selected' && 'border-blueprint-navy bg-blueprint-light/30 ring-2 ring-blueprint-navy/20'}
                ${status === 'correct' && 'border-forest-green bg-green-50'}
                ${status === 'incorrect' && 'border-stamp-red bg-red-50'}
                ${status === 'missed' && 'border-forest-green/50 bg-green-50/30 border-dashed'}
                ${status === 'default' && 'border-pencil-gray/20 bg-white hover:border-pencil-gray/40'}
              `}
            >
              <LatexRenderer tex={item.latex} className="text-lg" />

              {/* Status Icon */}
              <AnimatePresence>
                {hasChecked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className={`
                      absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center
                      ${status === 'correct' && 'bg-forest-green text-white'}
                      ${status === 'incorrect' && 'bg-stamp-red text-white'}
                      ${status === 'missed' && 'bg-forest-green/50 text-white'}
                    `}
                  >
                    {status === 'correct' && <Check className="w-3 h-3" />}
                    {status === 'incorrect' && <X className="w-3 h-3" />}
                    {status === 'missed' && <Check className="w-3 h-3" />}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Feedback */}
      {hasChecked && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6 p-4 rounded-sm bg-paper-aged"
        >
          <p className="font-serif text-lg mb-1">
            {score === items.length
              ? 'Perfect! 🎉'
              : score >= items.length / 2
                ? 'Good job! 👍'
                : 'Keep practicing! 💪'}
          </p>
          <p className="text-sm text-pencil-gray">
            You got {score} out of {items.length} correct
          </p>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex justify-center gap-4">
        {!hasChecked ? (
          <button
            onClick={handleCheck}
            disabled={selectedIds.size === 0}
            className="px-6 py-2 bg-blueprint-navy text-white rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-blueprint-navy/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Check Answers
          </button>
        ) : (
          <button
            onClick={handleReset}
            className="px-6 py-2 border-2 border-blueprint-navy text-blueprint-navy rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-blueprint-navy/5 transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
