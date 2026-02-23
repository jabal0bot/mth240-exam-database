import { motion } from 'framer-motion';
import { useState } from 'react';
import { GitBranch, ArrowRight, Lightbulb } from 'lucide-react';
import type { ConceptMapV2 } from '../../types/midtermReview';

interface ConceptMapNavigatorProps {
  conceptMap: ConceptMapV2;
  activeTopic?: string; // Optional: highlight a specific topic
}

export default function ConceptMapNavigator({ conceptMap, activeTopic }: ConceptMapNavigatorProps) {
  const [expandedTopic, setExpandedTopic] = useState<string | null>(activeTopic || null);
  const topics = Object.entries(conceptMap);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blueprint-navy/10 flex items-center justify-center">
          <GitBranch className="w-5 h-5 text-blueprint-navy" />
        </div>
        <div>
          <h3 className="font-serif text-lg text-ink-black">Technique Decision Map</h3>
          <p className="font-sans text-sm text-pencil-gray">How to choose the right method</p>
        </div>
      </div>

      <div className="grid gap-2">
        {topics.map(([topic, rules], index) => {
          const isExpanded = expandedTopic === topic;
          const isHighlighted = activeTopic && topic.toLowerCase().includes(activeTopic.toLowerCase());

          return (
            <motion.div
              key={topic}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`
                rounded-sm border-2 overflow-hidden transition-all
                ${isExpanded ? 'border-blueprint-navy/30 bg-blueprint-navy/5' : 'border-ink-black/10 bg-white'}
                ${isHighlighted ? 'ring-2 ring-blueprint-navy/30' : ''}
              `}
            >
              <button
                type="button"
                onClick={() => setExpandedTopic(isExpanded ? null : topic)}
                className="w-full flex items-center justify-between p-3 text-left"
              >
                <span className="font-serif text-sm font-semibold text-ink-black">{topic}</span>
                <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
                  <ArrowRight className="w-4 h-4 text-pencil-gray" />
                </motion.div>
              </button>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="px-3 pb-3"
                >
                  <div className="space-y-2 pl-3 border-l-2 border-blueprint-navy/20">
                    {rules.map((rule, rIndex) => (
                      <motion.div
                        key={rIndex}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: rIndex * 0.1 }}
                        className="flex items-start gap-2 py-1"
                      >
                        <Lightbulb className="w-4 h-4 text-gold flex-shrink-0 mt-0.5" />
                        <p className="font-sans text-sm text-ink-black">{rule}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
