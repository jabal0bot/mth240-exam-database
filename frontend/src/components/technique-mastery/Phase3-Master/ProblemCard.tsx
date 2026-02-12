import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import LatexRenderer from '../../../components/LatexRenderer';
import SelfAssessment from './SelfAssessment';

interface SolutionStep {
  step: number;
  content: string;
  latex?: string;
}

interface Problem {
  id: string;
  latex: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Tricky' | 'Exam-Style';
  solution: SolutionStep[];
  finalAnswer: string;
}

interface ProblemCardProps {
  problem: Problem;
  problemNumber: number;
  totalProblems: number;
  onComplete: (correct: boolean) => void;
}

export default function ProblemCard({
  problem,
  problemNumber,
  totalProblems,
  onComplete,
}: ProblemCardProps) {
  const [showSolution, setShowSolution] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [hasSelfAssessed, setHasSelfAssessed] = useState(false);

  const handleShowSolution = () => {
    setShowSolution(true);
    setCurrentStep(0);
  };

  const handleNextStep = () => {
    if (currentStep < problem.solution.length) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleSelfAssess = (correct: boolean) => {
    setHasSelfAssessed(true);
    onComplete(correct);
  };

  const isLastStep = currentStep >= problem.solution.length;
  const progress = showSolution
    ? Math.min((currentStep / problem.solution.length) * 100, 100)
    : 0;

  return (
    <div className="w-full space-y-6">
      <div className="text-center">
        <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
          Problem {problemNumber} of {totalProblems}
        </span>
        <div className="mt-1 flex items-center justify-center gap-2">
          <span
            className={`rounded-sm px-2 py-0.5 text-[10px] font-condensed uppercase tracking-wider ${
              problem.difficulty === 'Easy'
                ? 'bg-forest-green/10 text-forest-green'
                : problem.difficulty === 'Medium'
                  ? 'bg-amber-100 text-amber-700'
                  : problem.difficulty === 'Hard'
                    ? 'bg-blueprint-navy/10 text-blueprint-navy'
                    : problem.difficulty === 'Tricky'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-stamp-red/10 text-stamp-red'
            }`}
          >
            {problem.difficulty}
          </span>
        </div>
      </div>

      <div className="rounded-sm border-2 border-pencil-gray/20 bg-white p-8 text-center">
        <LatexRenderer tex={problem.latex} className="text-2xl" />
      </div>

      {!showSolution ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <p className="mb-4 text-sm text-pencil-gray">
            Try solving this problem before viewing the solution.
          </p>
          <button
            onClick={handleShowSolution}
            className="mx-auto flex items-center gap-2 rounded-sm bg-forest-green px-6 py-3 font-condensed text-sm uppercase tracking-wider text-white transition-colors hover:bg-forest-green/90"
          >
            <Eye className="h-4 w-4" />
            Show Solution
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-sm border border-pencil-gray/20 bg-paper-cream p-6"
        >
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                Solution Progress
              </span>
              <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-pencil-gray/20">
              <motion.div
                className="h-full bg-forest-green"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            {currentStep < problem.solution.length ? (
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="min-h-[120px]"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-green text-xs font-bold text-white">
                    {problem.solution[currentStep].step}
                  </span>
                  <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                    Step {currentStep + 1} of {problem.solution.length}
                  </span>
                </div>
                <p className="mb-4 text-ink-black">
                  {problem.solution[currentStep].content}
                </p>
                {problem.solution[currentStep].latex && (
                  <div className="rounded-sm border border-pencil-gray/10 bg-white p-4">
                    <LatexRenderer
                      tex={problem.solution[currentStep].latex}
                      className="text-lg"
                    />
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="final"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-4 text-center"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-forest-green/20 text-forest-green">
                  <Check className="h-5 w-5" />
                </div>
                <h4 className="mb-2 font-serif text-lg font-semibold text-ink-black">
                  Final Answer
                </h4>
                <div className="inline-block rounded-sm border border-forest-green/30 bg-white p-4">
                  <LatexRenderer tex={problem.finalAnswer} className="text-xl" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 flex justify-between border-t border-pencil-gray/10 pt-4">
            <button
              onClick={handlePrevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-2 rounded-sm border border-pencil-gray/30 px-4 py-2 font-condensed text-xs uppercase tracking-wider text-pencil-gray transition-colors hover:border-forest-green hover:text-forest-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {!isLastStep ? (
              <button
                onClick={handleNextStep}
                className="flex items-center gap-2 rounded-sm bg-forest-green px-4 py-2 font-condensed text-xs uppercase tracking-wider text-white transition-colors hover:bg-forest-green/90"
              >
                Next Step
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : !hasSelfAssessed ? (
              <SelfAssessment onAssess={handleSelfAssess} />
            ) : null}
          </div>
        </motion.div>
      )}
    </div>
  );
}
