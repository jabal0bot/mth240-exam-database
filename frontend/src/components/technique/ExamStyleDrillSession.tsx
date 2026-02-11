import { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Lightbulb } from 'lucide-react';
import LatexRenderer from '../LatexRenderer';
import type { ExamStyleProblem } from '../../types/technique';
import { finalizeDrillScore, scoreExecutionAssessment } from '../../features/technique-mastery/scoring';

interface ExamStyleDrillSessionProps {
  problems: ExamStyleProblem[];
  onComplete: (score: number) => void;
  onExit: () => void;
}

export default function ExamStyleDrillSession({
  problems,
  onComplete,
  onExit,
}: ExamStyleDrillSessionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showStrategy, setShowStrategy] = useState(false);
  const [score, setScore] = useState(0);
  const [selfAssessed, setSelfAssessed] = useState<boolean | null>(null);

  if (problems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-pencil-gray/20 rounded-lg p-6">
        <p className="text-pencil-gray text-sm mb-4">
          No exam-style problems are available for this technique yet.
        </p>
        <button
          onClick={onExit}
          className="px-4 py-2 text-pencil-gray hover:text-ink-black transition-colors"
        >
          Exit
        </button>
      </div>
    );
  }

  const currentProblem = problems[currentIndex];

  const handleSelfAssess = (correct: boolean) => {
    setScore(scoreExecutionAssessment(score, correct));
    setSelfAssessed(correct);
  };

  const handleNext = () => {
    if (currentIndex < problems.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowStrategy(false);
      setSelfAssessed(null);
      return;
    }

    onComplete(finalizeDrillScore(score));
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-pencil-gray mb-2">
          <span>Exam Problem {currentIndex + 1} of {problems.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 bg-pencil-gray/20 rounded-full">
          <div
            className="h-full bg-blueprint-navy rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / problems.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg border border-pencil-gray/20 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-pencil-gray mb-1">Exam Context</p>
            <p className="text-sm text-ink-black">{currentProblem.context}</p>
          </div>
          <div className="inline-flex items-center gap-1 text-xs text-pencil-gray">
            <Clock className="w-3.5 h-3.5" />
            <span>~8 min target</span>
          </div>
        </div>

        <div className="bg-paper-cream p-6 rounded-lg mb-6">
          <LatexRenderer tex={currentProblem.problem} className="text-xl" />
        </div>

        {!showStrategy ? (
          <button
            onClick={() => setShowStrategy(true)}
            className="w-full py-3 bg-paper-cream border border-pencil-gray/30 rounded-lg text-ink-black font-medium hover:bg-paper-aged transition-colors"
          >
            Show Strategy
          </button>
        ) : (
          <div className="space-y-4">
            <div className="bg-highlighter-yellow/20 border border-highlighter-yellow/40 rounded-lg p-4">
              <p className="text-xs uppercase tracking-wide text-amber-700 mb-1">
                Primary Technique
              </p>
              <p className="text-sm text-ink-black font-medium">{currentProblem.primaryTechnique}</p>
            </div>

            {currentProblem.secondaryTechniques.length > 0 && (
              <div className="bg-blueprint-navy/5 border border-blueprint-navy/20 rounded-lg p-4">
                <p className="text-xs uppercase tracking-wide text-blueprint-navy mb-2">
                  Supporting Techniques
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentProblem.secondaryTechniques.map((technique, index) => (
                    <span
                      key={`${technique}-${index}`}
                      className="px-2 py-1 rounded border border-blueprint-navy/30 text-xs text-blueprint-navy"
                    >
                      {technique}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white border border-pencil-gray/20 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-ink-black">
                  Start by classifying the structure, then commit to the primary technique before
                  algebraic simplification. Avoid switching methods mid-solution unless the form changes.
                </p>
              </div>
            </div>

            {selfAssessed === null ? (
              <div className="flex gap-3">
                <button
                  onClick={() => handleSelfAssess(false)}
                  className="flex-1 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                >
                  Got it Wrong
                </button>
                <button
                  onClick={() => handleSelfAssess(true)}
                  className="flex-1 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                >
                  Got it Right
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-pencil-gray/20 p-3 flex items-center gap-2">
                {selfAssessed ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-700">Marked correct.</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-stamp-red" />
                    <span className="text-sm text-stamp-red">Marked incorrect.</span>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={onExit}
          className="px-4 py-2 text-pencil-gray hover:text-ink-black transition-colors"
        >
          Exit
        </button>
        {selfAssessed !== null && (
          <button
            onClick={handleNext}
            className="px-6 py-2 bg-blueprint-navy text-white rounded-lg hover:bg-blueprint-navy/90 transition-colors"
          >
            {currentIndex < problems.length - 1 ? 'Next' : 'Finish'}
          </button>
        )}
      </div>
    </div>
  );
}
