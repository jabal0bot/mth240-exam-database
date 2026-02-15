import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BookOpen, Calculator } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import DerivativesReference from './DerivativesReference';
import type {
  CalculusOneDerivativeRecall,
  CalculusOneIntegralRecall,
} from '../../types/midtermReview';

interface Calc1ReviewSectionProps {
  derivativeRecall: CalculusOneDerivativeRecall;
  integralRecall: CalculusOneIntegralRecall;
  className?: string;
}

const normalizeSentence = (value: string): string => {
  const compact = value.trim().replace(/\s+/g, ' ');
  if (!compact) return '';
  return /[.!?]$/.test(compact) ? compact : `${compact}.`;
};

const teachingLine = (lead: string, value: string, fallback: string): string => {
  const normalized = normalizeSentence(value);
  if (!normalized) return fallback;
  return `${lead} ${normalized}`;
};

export default function Calc1ReviewSection({
  derivativeRecall,
  integralRecall,
  className = '',
}: Calc1ReviewSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'derivatives' | 'integrals'>('derivatives');

  return (
    <div className={`border border-ink-black/10 rounded-sm bg-white ${className}`}>
      {/* Header - Clickable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        aria-label={isExpanded ? 'Hide Calculus I review' : 'Show Calculus I review'}
        data-testid="calc1-review-toggle"
        className="
          w-full flex items-center justify-between
          p-4 lg:p-6
          bg-paper-aged/30
          hover:bg-paper-aged/50
          transition-colors duration-200
          text-left
        "
      >
        <div className="flex items-center gap-4">
          {/* Icon */}
          <div className="
            w-12 h-12
            flex items-center justify-center
            bg-blueprint-navy/10
            border border-blueprint-navy/20
            rounded-sm
          ">
            <BookOpen className="w-5 h-5 text-blueprint-navy" />
          </div>

          {/* Title & Description */}
          <div>
            <h3 className="font-serif text-lg text-ink-black">
              Calculus I Review
            </h3>
            <p className="font-sans text-sm text-pencil-gray mt-0.5">
              Essential derivatives and integrals for midterm success
            </p>
          </div>
        </div>

        {/* Expand/Collapse Indicator */}
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 w-10 h-10 flex items-center justify-center"
        >
          <ChevronDown className="w-5 h-5 text-pencil-gray" />
        </motion.div>
      </button>

      {/* Expandable Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="overflow-hidden"
          >
            <div className="p-4 lg:p-6 border-t border-ink-black/10">
              {/* Tab Navigation */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab('derivatives')}
                  data-testid="calc1-review-derivatives-tab"
                  className={`
                    flex items-center gap-2 px-4 py-2
                    font-mono text-xs uppercase tracking-wider
                    rounded-sm
                    transition-all duration-200
                    ${activeTab === 'derivatives'
                      ? 'bg-blueprint-navy text-paper-cream'
                      : 'bg-paper-aged/50 text-pencil-gray hover:bg-paper-aged'
                    }
                  `}
                >
                  <Calculator className="w-3.5 h-3.5" />
                  Derivatives
                </button>
                <button
                  onClick={() => setActiveTab('integrals')}
                  data-testid="calc1-review-integrals-tab"
                  className={`
                    flex items-center gap-2 px-4 py-2
                    font-mono text-xs uppercase tracking-wider
                    rounded-sm
                    transition-all duration-200
                    ${activeTab === 'integrals'
                      ? 'bg-blueprint-navy text-paper-cream'
                      : 'bg-paper-aged/50 text-pencil-gray hover:bg-paper-aged'
                    }
                  `}
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m-8-8h16"
                      style={{ transform: 'rotate(45deg)', transformOrigin: 'center' }}
                    />
                  </svg>
                  Integrals
                </button>
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === 'derivatives' ? (
                  <motion.div
                    key="derivatives"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Purpose statement */}
                    <p className="font-sans text-sm text-pencil-gray mb-4 bg-blueprint-navy/5 p-3 rounded-sm border-l-2 border-blueprint-navy">
                      {teachingLine(
                        'Warmup objective:',
                        derivativeRecall.purpose,
                        'Warmup objective: recall base derivative patterns before starting midterm activities.'
                      )}
                    </p>

                    {/* Derivatives Grid */}
                    <DerivativesReference derivatives={derivativeRecall.derivatives} />

                    {/* Common Questions */}
                    {derivativeRecall.commonStudentQuestionsToPreempt.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-ink-black/10">
                        <h5 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
                          Common Questions
                        </h5>
                        <div className="space-y-2">
                          {derivativeRecall.commonStudentQuestionsToPreempt.map((qa, index) => (
                            <div
                              key={index}
                              className="flex gap-3 text-sm"
                            >
                              <span className="font-mono text-stamp-red flex-shrink-0">Q:</span>
                              <div>
                                <span className="text-ink-black">
                                  {teachingLine('Question:', qa.question, 'Question: what is the recognition signal?')}
                                </span>
                                <span className="mx-2 text-pencil-gray/40">|</span>
                                <span className="text-blueprint-navy">
                                  {teachingLine('Answer:', qa.answer, 'Answer: follow the matching derivative identity.')}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="integrals"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Purpose statement */}
                    <p className="font-sans text-sm text-pencil-gray mb-4 bg-blueprint-navy/5 p-3 rounded-sm border-l-2 border-blueprint-navy">
                      {teachingLine(
                        'Warmup objective:',
                        integralRecall.purpose,
                        'Warmup objective: refresh integral templates that appear across the review.'
                      )}
                    </p>

                    {/* Integrals List */}
                    <div className="space-y-3">
                      {integralRecall.integrals.map((integral, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="
                            flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4
                            p-3
                            bg-paper-cream
                            border border-ink-black/10
                            rounded-sm
                            hover:border-blueprint-navy/20
                            transition-colors
                          "
                        >
                          {/* Label */}
                          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray w-40 flex-shrink-0">
                            {integral.label}
                          </span>

                          {/* Formula */}
                          <div className="flex-grow">
                            <LatexRenderer tex={integral.katex} className="text-sm" />
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* High Value Connections */}
                    {integralRecall.highValueConnectionsToActivities.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-ink-black/10">
                        <h5 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
                          Connections to Activities
                        </h5>
                        <div className="space-y-2">
                          {integralRecall.highValueConnectionsToActivities.map((conn, index) => (
                            <div
                              key={index}
                              className="flex gap-3 text-sm p-2 bg-highlighter-yellow/10 rounded-sm"
                            >
                              <span className="font-mono text-blueprint-navy flex-shrink-0">
                                {conn.connectsTo}:
                              </span>
                              <span className="text-pencil-gray">
                                {teachingLine(
                                  'Connection note:',
                                  conn.explain,
                                  'Connection note: this template appears directly in a worked activity.'
                                )}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
