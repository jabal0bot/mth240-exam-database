import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import LatexRenderer from '../../../components/LatexRenderer';
import WorkbenchTextBlock from '../../../components/pattern-workbench/WorkbenchTextBlock';
import { toTeachingSentence } from '../../../lib/teachingCopy';
import SelfAssessment from './SelfAssessment';

interface SolutionStep {
  step: number;
  content: string;
  latex?: string;
  questionId?: string;
}

interface Problem {
  id: string;
  questionText?: string;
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
  const [showAllSteps, setShowAllSteps] = useState(false);
  const [hasSelfAssessed, setHasSelfAssessed] = useState(false);

  useEffect(() => {
    setShowSolution(false);
    setCurrentStep(0);
    setShowAllSteps(false);
    setHasSelfAssessed(false);
  }, [problem.id]);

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
  const stepLatex = problem.solution[currentStep]?.latex;
  const stepContent = problem.solution[currentStep]?.content;
  const hasSolutionMismatch = problem.solution.some(
    (step) => typeof step.questionId === 'string' && step.questionId !== problem.id
  );
  const questionPrompt = problem.questionText && problem.questionText.trim().length > 0
    ? problem.questionText
    : problem.latex;

  if (hasSolutionMismatch && import.meta.env.DEV) {
    console.error('Technique Mastery solution mismatch', {
      problemId: problem.id,
      stepQuestionIds: problem.solution.map((step) => step.questionId),
    });
  }

  return (
    <div className="w-full space-y-6">
      {hasSolutionMismatch && (
        <div className="rounded-sm border border-stamp-red/35 bg-stamp-red/10 px-3 py-2 text-xs text-stamp-red">
          Render issue: solution-question mismatch detected for this problem instance.
        </div>
      )}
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
                      ? 'bg-[#f3ead6] text-[#8b6f3a]'
                      : 'bg-stamp-red/10 text-stamp-red'
            }`}
          >
            {problem.difficulty}
          </span>
        </div>
      </div>

      <div className="tm-graph-paper tm-frame relative overflow-hidden rounded-sm border-2 border-blueprint-navy/25 p-8 text-center shadow-[0_12px_26px_rgba(20,35,56,0.14)]">
        <div className="pointer-events-none absolute left-6 top-0 h-full w-[2px] bg-blueprint-navy/18" />
        <div className="pointer-events-none absolute right-4 top-3 rounded-sm border border-stamp-red/30 bg-stamp-red/15 px-2 py-0.5 font-condensed text-[10px] uppercase tracking-[0.13em] text-stamp-red">
          Exam Card
        </div>
        <div className="space-y-3 text-left">
          <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray">Question</p>
          <WorkbenchTextBlock text={questionPrompt} className="font-serif text-xl text-ink-black leading-relaxed space-y-2" />
        </div>
      </div>

      {!showSolution ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <p className="mb-4 text-sm text-pencil-gray">
            {toTeachingSentence(
              'try solving this problem before viewing the solution',
              'Try solving this problem before opening the guided solution.'
            )}
          </p>
          <button
            onClick={handleShowSolution}
            data-testid="tm-master-show-solution"
            className="tm-btn-success mx-auto flex items-center gap-2 px-6 py-3 font-condensed text-sm uppercase tracking-wider transition-colors"
          >
            <Eye className="h-4 w-4" />
            Show Solution
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        className="tm-graph-paper-soft tm-frame relative overflow-hidden rounded-sm border border-blueprint-navy/20 p-6 shadow-[0_8px_18px_rgba(20,35,56,0.12)]"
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
            {problem.solution.length > 1 && (
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAllSteps((previous) => !previous)}
                  className="tm-btn-outline px-3 py-1.5 font-condensed text-[10px] uppercase tracking-wider"
                >
                  {showAllSteps ? 'Step-by-Step Mode' : 'Reveal All Steps'}
                </button>
              </div>
            )}
          </div>

          {showAllSteps ? (
            <div className="space-y-4">
              {problem.solution.map((step) => (
                <div key={`${problem.id}-all-${step.step}`} className="rounded-sm border border-blueprint-navy/15 bg-paper-cream/70 p-4">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-green text-xs font-bold text-white">
                      {step.step}
                    </span>
                    <span className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">Step {step.step}</span>
                  </div>
                  <WorkbenchTextBlock
                    text={step.content || 'Step objective: execute the next algebra move and verify it.'}
                    className="text-sm text-ink-black leading-relaxed space-y-1"
                  />
                  {step.latex && (
                    <div className="mt-3 rounded-sm border border-blueprint-navy/12 bg-white p-3">
                      <LatexRenderer tex={step.latex} className="text-lg" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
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
                <div className="mb-4 rounded-sm border border-blueprint-navy/15 bg-paper-cream/70 p-3">
                  <p className="mb-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Step Objective</p>
                  <WorkbenchTextBlock
                    text={stepContent || 'Step objective: execute the next algebra move and verify it.'}
                    className="text-sm text-ink-black leading-relaxed space-y-1"
                  />
                </div>
                {stepLatex && (
                  <div className="tm-surface-soft space-y-2 p-4">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray">Math Line</p>
                    <LatexRenderer
                      tex={stepLatex}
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
                <div className="inline-block rounded-sm border border-forest-green/35 bg-[#fffdf7]/85 p-4 shadow-[0_4px_10px_rgba(20,50,40,0.12)]">
                  <WorkbenchTextBlock text={problem.finalAnswer} className="text-xl text-ink-black" />
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          )}

          <div className="mt-6 flex justify-between border-t border-pencil-gray/10 pt-4">
            <button
              onClick={handlePrevStep}
              disabled={showAllSteps || currentStep === 0}
              data-testid="tm-master-prev-step"
              className="tm-btn-outline flex items-center gap-2 px-4 py-2 font-condensed text-xs uppercase tracking-wider transition-colors hover:border-forest-green hover:text-forest-green disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            {!isLastStep ? (
              <button
                onClick={handleNextStep}
                disabled={showAllSteps}
                data-testid="tm-master-next-step"
                className="tm-btn-success flex items-center gap-2 px-4 py-2 font-condensed text-xs uppercase tracking-wider transition-colors"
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
