// MasteryPhase.tsx - Clean completion celebration with stats
import { Trophy, RotateCcw, ArrowRight, Eye, BookOpen, Calculator, CheckCircle2, Clock, Target } from 'lucide-react';
import type { Pattern } from '../../types/pattern';

interface MasteryPhaseProps {
  pattern: Pattern;
  timeSpentSeconds: number;
  practiceScore: number;
  questionsAnswered: number;
  onPracticeAgain: () => void;
  onNextPattern: () => void;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export default function MasteryPhase({
  pattern,
  timeSpentSeconds,
  practiceScore,
  questionsAnswered,
  onPracticeAgain,
  onNextPattern,
}: MasteryPhaseProps) {
  const accuracy = questionsAnswered > 0 ? Math.round((practiceScore / questionsAnswered) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Success Hero Card */}
      <div className="bg-white rounded-lg border-2 border-green-500/30 shadow-lg overflow-hidden">
        <div className="p-8 text-center">
          {/* Trophy Icon */}
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 border-4 border-white shadow-xl flex items-center justify-center">
              <Trophy className="w-12 h-12 text-white" />
            </div>
          </div>

          <h2 className="font-serif text-3xl font-bold text-ink-black mb-3">
            Pattern Mastered!
          </h2>

          <p className="text-pencil-gray text-lg max-w-md mx-auto">
            You've completed the workbench for{' '}
            <span className="text-blueprint-navy font-semibold">{pattern.name}</span>.
            Keep practicing to maintain your recognition speed.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Time Stat */}
        <div className="bg-white rounded-lg border-2 border-blueprint-navy/10 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 text-blueprint-navy" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Time Spent
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {formatTime(timeSpentSeconds)}
          </span>
        </div>

        {/* Accuracy Stat */}
        <div className="bg-white rounded-lg border-2 border-green-500/20 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-green-600" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Accuracy
          </span>
          <span className="font-serif text-2xl font-bold text-green-600">
            {accuracy}%
          </span>
        </div>

        {/* Questions Stat */}
        <div className="bg-white rounded-lg border-2 border-blueprint-navy/10 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-blueprint-navy/10 flex items-center justify-center mx-auto mb-3">
            <Calculator className="w-6 h-6 text-blueprint-navy" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Questions
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {questionsAnswered}
          </span>
        </div>

        {/* Score Stat */}
        <div className="bg-white rounded-lg border-2 border-green-500/20 p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Correct
          </span>
          <span className="font-serif text-2xl font-bold text-green-600">
            {practiceScore}
          </span>
        </div>
      </div>

      {/* Phase Completion Summary */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        <div className="bg-blueprint-navy/5 px-6 py-4 border-b-2 border-blueprint-navy/10">
          <h3 className="font-serif text-lg font-bold text-ink-black">
            Completion Summary
          </h3>
        </div>
        <div className="p-6 space-y-3">
          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 1
              </span>
              <span className="font-semibold text-green-800">Recognition Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 2
              </span>
              <span className="font-semibold text-green-800">Strategy Mastered</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-green-50 rounded-lg border-2 border-green-200">
            <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-green-700 uppercase tracking-wider block">
                Phase 3
              </span>
              <span className="font-semibold text-green-800">Practice Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-green-500" />
          </div>
        </div>
      </div>

      {/* Pattern Mastery Certificate */}
      <div className="bg-white rounded-lg border-2 border-blueprint-navy/20 shadow-lg overflow-hidden">
        <div className="p-8 text-center">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Engineering Library Archive
          </span>
          <h4 className="font-serif text-xl font-bold text-blueprint-navy mb-1">
            Pattern Mastery Certificate
          </h4>
          <div className="w-16 h-0.5 bg-blueprint-navy/20 mx-auto mb-4" />
          <p className="text-pencil-gray text-sm mb-4">
            This certifies mastery of
          </p>
          <p className="font-serif text-2xl font-bold text-ink-black mb-1">
            {pattern.name}
          </p>
          <p className="font-mono text-xs text-pencil-gray mb-4">
            DOC-ID: P-{pattern.id.toUpperCase().slice(0, 8)}-{new Date().getFullYear()}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-pencil-gray">
            <Clock className="w-4 h-4" />
            <span>Completed on {new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onPracticeAgain}
          className="flex-1 px-6 py-4 bg-white border-2 border-pencil-gray/30 text-pencil-gray rounded-lg font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/60 transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Review Again
        </button>
        <button
          onClick={onNextPattern}
          className="flex-1 px-6 py-4 bg-blueprint-navy text-white rounded-lg font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2"
        >
          Back to Archive
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
