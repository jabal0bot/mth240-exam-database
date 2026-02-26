import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X } from 'lucide-react';
import WorkbenchTextBlock from '../../pattern-workbench/WorkbenchTextBlock';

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
  const [evaluationScore, setEvaluationScore] = useState(0);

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

    let selectedCorrect = 0;
    let overallCorrect = 0;
    items.forEach(item => {
      const isSelected = selectedIds.has(item.id);
      if (isSelected === item.isMatch) {
        overallCorrect++;
      }
      if (isSelected && item.isMatch) {
        selectedCorrect++;
      }
    });

    setScore(selectedCorrect);
    setEvaluationScore(overallCorrect);
    setHasChecked(true);
    onComplete(overallCorrect, items.length);
  };

  const handleReset = () => {
    setSelectedIds(new Set());
    setHasChecked(false);
    setScore(0);
    setEvaluationScore(0);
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
    <div className="mx-auto w-full max-w-5xl">
      {/* Header */}
      <div className="mx-auto mb-6 max-w-2xl text-center">
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
          Spot the {techniqueName}
        </h3>
        <p className="text-sm text-pencil-gray">
          Select every integral where {techniqueName} is the best first move
        </p>
      </div>

      {/* Grid */}
      <div className="mb-6 flex flex-wrap items-stretch justify-center gap-4">
        {items.map((item, index) => {
          const status = getItemStatus(item);
          const cardClassName = [
            'tm-question-card relative flex h-full min-h-[224px] items-center justify-center overflow-hidden p-4 text-center transition-all duration-200',
            status === 'selected' ? 'border-blueprint-navy bg-[#efe5d3] ring-2 ring-blueprint-navy/20' : '',
            status === 'correct' ? 'border-forest-green bg-[#e8f2e8]' : '',
            status === 'incorrect' ? 'border-stamp-red bg-[#f8e7e3]' : '',
            status === 'missed' ? 'border-forest-green/60 bg-[#edf4ed]' : '',
            status === 'default' ? 'border-blueprint-navy/25 bg-[#f8f2e5] hover:border-blueprint-navy/45' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <motion.button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              disabled={hasChecked}
              data-testid={`tm-spot-card-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              whileHover={!hasChecked ? { scale: 1.02 } : {}}
              whileTap={!hasChecked ? { scale: 0.98 } : {}}
              className={`${cardClassName} h-56 w-full max-w-full basis-full sm:h-48 sm:max-w-[320px] sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-0.75rem)]`}
            >
              <div className="relative z-10 flex h-full w-full min-h-[44px] items-center justify-center overflow-hidden px-4 text-center">
                <WorkbenchTextBlock
                  text={item.latex}
                  className="text-lg leading-relaxed text-ink-black sm:text-lg text-center"
                />
              </div>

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
          className="tm-surface-soft tm-frame text-center mb-6 p-4"
        >
          <p className="font-serif text-lg mb-1">
            {evaluationScore === items.length
              ? 'Perfect pass.'
              : evaluationScore >= items.length / 2
                ? 'Strong recognition.'
                : 'Keep training this pattern.'}
          </p>
          <p className="text-sm text-pencil-gray">
            You identified {score} matching card{score === 1 ? '' : 's'} out of {items.length} cards
          </p>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex justify-center gap-4">
        {!hasChecked ? (
          <button
            onClick={handleCheck}
            disabled={selectedIds.size === 0}
            data-testid="tm-spot-check"
            className="tm-btn-primary px-6 py-2 font-condensed uppercase tracking-wider text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Check Answers
          </button>
        ) : (
          <button
            onClick={handleReset}
            data-testid="tm-spot-reset"
            className="tm-btn-outline px-6 py-2 font-condensed uppercase tracking-wider text-sm transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
