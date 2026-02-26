import { motion } from 'framer-motion';
import { ChevronRight, ChevronLeft, AlertTriangle, CheckCircle } from 'lucide-react';
import LatexRenderer from '../../../components/LatexRenderer';

interface AlgorithmStepProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  instruction: string;
  latexContent?: string;
  commonError: {
    title: string;
    description: string;
    latexExample?: string;
  };
  verification: string;
  onNext: () => void;
  onPrevious: () => void;
}

export default function AlgorithmStep({
  stepNumber,
  totalSteps,
  title,
  instruction,
  latexContent,
  commonError,
  verification,
  onNext,
  onPrevious,
}: AlgorithmStepProps) {
  const hasExplicitLatex = Boolean(
    commonError.latexExample && /[$\\]|∫/.test(commonError.latexExample)
  );

  return (
    <div className="w-full">
      {/* Step Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-blueprint-navy/40 bg-blueprint-navy text-lg font-bold text-white shadow-[0_6px_12px_rgba(20,35,56,0.22)] ring-2 ring-gold-stamp/35">
          {stepNumber}
        </div>
        <div>
          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Step {stepNumber} of {totalSteps}
          </span>
          <h3 className="font-serif text-lg font-semibold text-ink-black">
            <LatexRenderer tex={title} />
          </h3>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-pencil-gray/20 rounded-full mb-6 overflow-hidden">
        <motion.div
          className="h-full bg-blueprint-navy"
          initial={{ width: 0 }}
          animate={{ width: `${(stepNumber / totalSteps) * 100}%` }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        />
      </div>

      {/* Main Content */}
      <motion.div
        key={stepNumber}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Instruction */}
        <div className="tm-surface-soft p-6">
          <p className="text-ink-black mb-4">
            <LatexRenderer tex={instruction} />
          </p>
          {latexContent && (
            <div className="tm-surface-soft tm-ruled p-4">
              <LatexRenderer tex={latexContent} className="text-lg" />
            </div>
          )}
        </div>

        {/* Common Error Box */}
        <div className="tm-alert-error p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-stamp-red flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-condensed text-xs uppercase tracking-wider text-stamp-red mb-1">
                <LatexRenderer tex={commonError.title} />
              </h4>
              <p className="text-sm text-pencil-gray mb-2">
                <LatexRenderer tex={commonError.description} />
              </p>
              {commonError.latexExample && (
                <div className="rounded-sm border border-stamp-red/25 bg-white/70 p-2 inline-block">
                  {hasExplicitLatex ? (
                    <LatexRenderer tex={commonError.latexExample} className="text-sm" />
                  ) : (
                    <p className="font-mono text-xs text-ink-black">{commonError.latexExample}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Verification Check */}
        <div className="tm-alert-success p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-forest-green flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-condensed text-xs uppercase tracking-wider text-forest-green mb-1">
                Verification Check
              </h4>
              <p className="text-sm text-ink-black">
                <LatexRenderer tex={verification} />
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between pt-4">
          <button
            onClick={onPrevious}
            disabled={stepNumber === 1}
            data-testid="tm-understand-prev-step"
            className="tm-btn-outline px-4 py-2 font-condensed uppercase tracking-wider text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            onClick={onNext}
            data-testid="tm-understand-next-step"
            className="tm-btn-primary px-4 py-2 font-condensed uppercase tracking-wider text-sm transition-colors flex items-center gap-2"
          >
            {stepNumber === totalSteps ? 'Complete' : 'Next Step'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
