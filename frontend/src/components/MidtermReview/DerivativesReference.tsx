import { motion } from 'framer-motion';
import LatexRenderer from '../LatexRenderer';
import type { DerivativeRecallItem } from '../../types/midtermReview';

interface DerivativesReferenceProps {
  derivatives: DerivativeRecallItem[];
  className?: string;
}

export default function DerivativesReference({
  derivatives,
  className = '',
}: DerivativesReferenceProps) {
  // Group derivatives by category for better organization
  const basicDerivatives = derivatives.slice(0, 5); // y=f(x) through y=ln x
  const trigDerivatives = derivatives.slice(5, 11); // sin through csc
  const inverseTrigDerivatives = derivatives.slice(11); // arcsin through arctan

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 },
  };

  const FormulaCard = ({ item, index }: { item: DerivativeRecallItem; index: number }) => (
    <motion.div
      variants={itemVariants}
      className="
        relative bg-white
        border border-ink-black/10
        rounded-sm
        p-3
        transition-all duration-200
        hover:border-blueprint-navy/30
        hover:shadow-sm
        hover:bg-paper-cream
      "
    >
      {/* Typewriter-style formula display */}
      <div className="flex flex-col gap-2">
        {/* Function */}
        <div className="flex items-center justify-center">
          <LatexRenderer tex={item.functionLatex} className="text-sm text-ink-black" />
        </div>

        {/* Arrow */}
        <div className="flex items-center justify-center">
          <svg
            className="w-4 h-4 text-pencil-gray/40"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>

        {/* Derivative */}
        <div className="flex items-center justify-center">
          <LatexRenderer tex={item.derivativeLatex} className="text-sm text-blueprint-navy font-medium" />
        </div>
      </div>

      {/* Card number (subtle) */}
      <span className="absolute top-1 left-2 font-mono text-[10px] text-pencil-gray/30">
        {String(index + 1).padStart(2, '0')}
      </span>
    </motion.div>
  );

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Basic Functions */}
      <section>
        <h4 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
          Basic Functions
        </h4>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3"
        >
          {basicDerivatives.map((item, index) => (
            <FormulaCard key={index} item={item} index={index} />
          ))}
        </motion.div>
      </section>

      {/* Trigonometric Functions */}
      <section>
        <h4 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
          Trigonometric Functions
        </h4>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3"
        >
          {trigDerivatives.map((item, index) => (
            <FormulaCard key={index + 5} item={item} index={index + 5} />
          ))}
        </motion.div>
      </section>

      {/* Inverse Trigonometric Functions */}
      <section>
        <h4 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
          Inverse Trigonometric Functions
        </h4>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          {inverseTrigDerivatives.map((item, index) => (
            <FormulaCard key={index + 11} item={item} index={index + 11} />
          ))}
        </motion.div>
      </section>
    </div>
  );
}
