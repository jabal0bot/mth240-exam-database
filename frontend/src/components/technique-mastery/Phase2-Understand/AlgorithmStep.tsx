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
  return (
    <div className="w-full">
      {/* Step Header */}
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-full bg-blueprint-navy text-white flex items-center justify-center font-bold text-lg">
          {stepNumber}
        </div>
        <div>
          <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Step {stepNumber} of {totalSteps}
          </span>
          <h3 className="font-serif text-lg font-semibold text-ink-black">{title}</h3>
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
        <div className="bg-white border border-pencil-gray/20 rounded-sm p-6">
          <p className="text-ink-black mb-4">{instruction}</p>
          {latexContent && (
            <div className="bg-paper-cream p-4 rounded-sm">
              <LatexRenderer tex={latexContent} className="text-lg" />
            </div>
          )}
        </div>

        {/* Common Error Box */}
        <div className="border-l-4 border-stamp-red bg-red-50/50 rounded-r-sm p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-stamp-red flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-condensed text-xs uppercase tracking-wider text-stamp-red mb-1">
                Common Error: {commonError.title}
              </h4>
              <p className="text-sm text-pencil-gray mb-2">{commonError.description}</p>
              {commonError.latexExample && (
                <div className="bg-white/70 p-2 rounded-sm inline-block">
                  <LatexRenderer tex={commonError.latexExample} className="text-sm" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Verification Check */}
        <div className="bg-forest-green/10 border border-forest-green/20 rounded-sm p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-forest-green flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-condensed text-xs uppercase tracking-wider text-forest-green mb-1">
                Verification Check
              </h4>
              <p className="text-sm text-ink-black">{verification}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between pt-4">
          <button
            onClick={onPrevious}
            disabled={stepNumber === 1}
            className="px-4 py-2 border border-pencil-gray/30 text-pencil-gray rounded-sm font-condensed uppercase tracking-wider text-sm hover:border-blueprint-navy hover:text-blueprint-navy transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            onClick={onNext}
            className="px-4 py-2 bg-blueprint-navy text-white rounded-sm font-condensed uppercase tracking-wider text-sm hover:bg-blueprint-navy/90 transition-colors flex items-center gap-2"
          >
            {stepNumber === totalSteps ? 'Complete' : 'Next Step'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
