import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Eye, BookOpen, Calculator, CheckCircle,
  AlertCircle, ChevronRight, RotateCcw, GraduationCap
} from 'lucide-react';
import { getPatternById, updatePatternProgress } from '../../data/patternsData';
import LatexRenderer from '../../components/LatexRenderer';
import type { Pattern, PatternPhase } from '../../types/pattern';

// =============================================================================
// PHASE COMPONENTS
// =============================================================================

interface RecognitionPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
}

function RecognitionPhase({ pattern, onComplete }: RecognitionPhaseProps) {
  const [showSignal, setShowSignal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Signal Card */}
      <div className="index-card bg-highlighter-yellow/10 border-highlighter-yellow">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-full bg-highlighter-yellow">
            <Eye className="w-5 h-5 text-ink-black" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-ink-black">
            Identification Signal
          </h3>
        </div>

        <p className="text-ink-black text-lg leading-relaxed mb-4">
          {pattern.identification_signal}
        </p>

        <div className="bg-white/60 rounded p-4 border border-highlighter-yellow/30">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Look for this form:
          </span>
          <div className="text-blueprint-navy font-mono text-lg">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>
      </div>

      {/* Recognition Check */}
      <div className="index-card">
        <h4 className="font-serif text-lg font-semibold text-ink-black mb-4">
          Recognition Check
        </h4>
        <p className="text-pencil-gray mb-4">
          When you see this pattern on an exam, what should you immediately recognize?
        </p>

        <button
          onClick={() => setShowSignal(true)}
          className={`technical-stamp w-full text-left p-4 rounded border-2 transition-all ${
            showSignal
              ? 'border-green-500 bg-green-50'
              : 'border-blueprint-navy/30 hover:border-blueprint-navy'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-blueprint-navy">
              {showSignal ? 'Pattern recognized!' : 'Click to reveal recognition trigger'}
            </span>
            {showSignal && <CheckCircle className="w-5 h-5 text-green-500" />}
          </div>
          {showSignal && (
            <p className="mt-3 text-ink-black">
              This is <strong>{pattern.name}</strong> — {pattern.description.toLowerCase()}
            </p>
          )}
        </button>

        {showSignal && (
          <button
            onClick={onComplete}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
          >
            Continue to Strategy
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

interface StrategyPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
  onBack: () => void;
}

function StrategyPhase({ pattern, onComplete, onBack }: StrategyPhaseProps) {
  const [revealedSteps, setRevealedSteps] = useState<number[]>([]);

  const steps = [
    { key: 'step_1', label: 'Step 1', content: pattern.strategy.step_1 },
    { key: 'step_2', label: 'Step 2', content: pattern.strategy.step_2 },
    ...(pattern.strategy.step_3 ? [{ key: 'step_3', label: 'Step 3', content: pattern.strategy.step_3 }] : []),
    ...(pattern.strategy.step_4 ? [{ key: 'step_4', label: 'Step 4', content: pattern.strategy.step_4 }] : []),
  ];

  const revealStep = (index: number) => {
    if (!revealedSteps.includes(index)) {
      setRevealedSteps([...revealedSteps, index]);
    }
  };

  const allRevealed = revealedSteps.length === steps.length;

  return (
    <div className="space-y-6">
      {/* Strategy Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-full bg-blueprint-navy/10">
          <BookOpen className="w-5 h-5 text-blueprint-navy" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-ink-black">
          Step-by-Step Strategy
        </h3>
      </div>

      <p className="text-pencil-gray">
        Click each step to reveal the strategy. Try to remember the sequence before revealing.
      </p>

      {/* Strategy Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => {
          const isRevealed = revealedSteps.includes(index);
          const isPreviousRevealed = index === 0 || revealedSteps.includes(index - 1);

          return (
            <button
              key={step.key}
              onClick={() => isPreviousRevealed && revealStep(index)}
              disabled={!isPreviousRevealed}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                isRevealed
                  ? 'bg-paper-cream border-blueprint-navy/30'
                  : isPreviousRevealed
                    ? 'bg-white border-dashed border-pencil-gray/30 hover:border-blueprint-navy/50'
                    : 'bg-pencil-gray/5 border-transparent opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-semibold ${
                  isRevealed ? 'bg-blueprint-navy text-white' : 'bg-pencil-gray/20 text-pencil-gray'
                }`}>
                  {index + 1}
                </span>
                <div className="flex-1">
                  <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
                    {step.label}
                  </span>
                  {isRevealed ? (
                    <div className="text-ink-black">
                      <LatexRenderer tex={step.content} />
                    </div>
                  ) : (
                    <span className="text-pencil-gray italic">
                      {isPreviousRevealed ? 'Click to reveal...' : 'Complete previous step'}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={!allRevealed}
          className={`btn-primary flex-1 flex items-center justify-center gap-2 ${
            !allRevealed ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Continue to Practice
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

interface PracticePhaseProps {
  pattern: Pattern;
  onComplete: () => void;
  onBack: () => void;
}

function PracticePhase({ pattern, onComplete, onBack }: PracticePhaseProps) {
  return (
    <div className="space-y-6">
      {/* Practice Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-full bg-stamp-red/10">
          <Calculator className="w-5 h-5 text-stamp-red" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-ink-black">
          Practice Questions
        </h3>
      </div>

      {/* Exam References */}
      <div className="index-card">
        <h4 className="font-serif text-lg font-semibold text-ink-black mb-3">
          Real Exam Questions
        </h4>
        <p className="text-pencil-gray mb-4">
          This pattern has appeared in the following exams:
        </p>

        <div className="space-y-2">
          {pattern.exam_references.map((ref, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-paper-cream rounded border border-pencil-gray/10"
            >
              <GraduationCap className="w-4 h-4 text-blueprint-navy" />
              <span className="font-mono text-sm text-ink-black">{ref}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Practice Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="index-card text-center">
          <AlertCircle className="w-8 h-8 text-stamp-red mx-auto mb-3" />
          <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
            Pattern Recognition Quiz
          </h4>
          <p className="text-sm text-pencil-gray mb-4">
            Practice identifying this pattern among similar problems
          </p>
          <button
            onClick={() => {
              updatePatternProgress(pattern.id, {
                practiceCount: 1,
                recognitionAccuracy: 100
              });
              onComplete();
            }}
            className="btn-primary w-full"
          >
            Start Quiz
          </button>
        </div>

        <div className="index-card text-center">
          <Calculator className="w-8 h-8 text-blueprint-navy mx-auto mb-3" />
          <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
            Solve Practice Problems
          </h4>
          <p className="text-sm text-pencil-gray mb-4">
            Work through questions using this pattern's strategy
          </p>
          <button
            onClick={() => {
              updatePatternProgress(pattern.id, {
                practiceCount: 1
              });
              onComplete();
            }}
            className="btn-primary w-full"
          >
            Find Questions
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Strategy
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// MAIN WORKBENCH COMPONENT
// =============================================================================

export default function PatternWorkbench() {
  const { slug, patternId } = useParams<{ slug: string; patternId: string }>();
  const navigate = useNavigate();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [phase, setPhase] = useState<PatternPhase>('recognition');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (patternId) {
      const found = getPatternById(patternId);
      if (found) {
        setPattern(found);
      }
      setIsLoading(false);
    }
  }, [patternId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="animate-pulse text-pencil-gray">Loading...</div>
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-stamp-red mx-auto mb-4" />
          <h2 className="font-serif text-xl text-ink-black mb-2">Pattern Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="btn-primary"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back to Techniques</span>
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold text-ink-black mb-2">
                {pattern.name}
              </h1>
              <p className="text-pencil-gray max-w-2xl">
                {pattern.description}
              </p>
            </div>

            {/* Phase Indicator */}
            <div className="hidden md:flex items-center gap-2">
              {(['recognition', 'strategy', 'practice'] as PatternPhase[]).map((p, i) => (
                <div key={p} className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${
                    phase === p ? 'bg-blueprint-navy' :
                    ['recognition', 'strategy', 'practice'].indexOf(phase) > i ? 'bg-green-500' : 'bg-pencil-gray/30'
                  }`} />
                  {i < 2 && <div className="w-8 h-0.5 bg-pencil-gray/20 mx-1" />}
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Phase Content */}
        <main className="animate-mode-enter">
          {phase === 'recognition' && (
            <RecognitionPhase
              pattern={pattern}
              onComplete={() => setPhase('strategy')}
            />
          )}

          {phase === 'strategy' && (
            <StrategyPhase
              pattern={pattern}
              onComplete={() => setPhase('practice')}
              onBack={() => setPhase('recognition')}
            />
          )}

          {phase === 'practice' && (
            <PracticePhase
              pattern={pattern}
              onComplete={() => setPhase('mastery')}
              onBack={() => setPhase('strategy')}
            />
          )}

          {phase === 'mastery' && (
            <div className="text-center py-16">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
              <h2 className="font-serif text-2xl font-bold text-ink-black mb-4">
                Pattern Mastered!
              </h2>
              <p className="text-pencil-gray mb-8 max-w-md mx-auto">
                You've completed the workbench for {pattern.name}.
                Keep practicing to maintain your recognition speed.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setPhase('recognition')}
                  className="btn-secondary flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Review Again
                </button>
                <button
                  onClick={() => navigate(`/course/${slug}/archive`)}
                  className="btn-primary"
                >
                  Back to Archive
                </button>
              </div>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
