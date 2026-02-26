import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown, BookOpen, Sparkles } from 'lucide-react';
import WorkbenchTextBlock from '../pattern-workbench/WorkbenchTextBlock';
import type { ReviewPrereqItem } from '../../types/midtermReview';

interface ReviewPrereqAccordionProps {
  items: ReviewPrereqItem[];
}

export default function ReviewPrereqAccordion({ items }: ReviewPrereqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`
              rounded-sm border-2 overflow-hidden transition-colors
              ${isOpen ? 'border-blueprint-navy/30 bg-paper-cream' : 'border-ink-black/10 bg-white'}
            `}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="w-full flex items-center justify-between p-4 text-left"
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-blueprint-navy text-paper-cream' : 'bg-paper-aged text-pencil-gray'}`}>
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="font-serif text-base text-ink-black">{item.topic}</span>
              </div>
              <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="w-5 h-5 text-pencil-gray" />
              </motion.div>
            </button>

            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="px-4 pb-4 space-y-4">
                    <div className="space-y-2">
                      <span className="font-condensed text-[10px] uppercase tracking-[0.2em] text-pencil-gray">Formulas to Know</span>
                      <div className="grid gap-2">
                        {item.whatToKnow.map((formula, fIndex) => (
                          <motion.div
                            key={fIndex}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: fIndex * 0.1 }}
                            className="bg-white border border-ink-black/10 rounded-sm p-3 overflow-x-auto"
                          >
                            <WorkbenchTextBlock text={formula} className="text-center text-ink-black" />
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-sm p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <span className="font-condensed text-[10px] uppercase tracking-wider text-amber-700">Why It Matters</span>
                      </div>
                      <WorkbenchTextBlock text={item.whyItMatters} className="font-sans text-sm text-amber-900 leading-relaxed space-y-1" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
