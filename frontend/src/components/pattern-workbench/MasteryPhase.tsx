// MasteryPhase.tsx - Clean completion celebration with stats
import { Trophy, RotateCcw, Eye, BookOpen, Calculator, CheckCircle2, Clock, Target, ArrowRight } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { toTeachingLine, toTeachingSentence } from '../../lib/teachingCopy';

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
    <div className="space-y-6 workbench-stage">
      {/* Success Hero Card */}
      <div className="workbench-card">
        <div className="p-8 text-center">
          {/* Trophy Icon */}
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#8b6f3a] to-[#1a1a2e] border-4 border-white shadow-xl flex items-center justify-center">
              <Trophy className="w-12 h-12 text-white" />
            </div>
          </div>

          <h2 className="font-serif text-3xl font-bold text-ink-black mb-3">
            Pattern Mastered!
          </h2>

          <p className="text-pencil-gray text-lg max-w-md mx-auto">
            {toTeachingSentence(
              `you have completed the ${pattern.name} workbench`,
              'You have completed this pattern workbench.'
            )}{' '}
            {toTeachingSentence('keep practicing to maintain your recognition speed', 'Keep practicing to maintain recognition speed.')}
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Time Stat */}
        <div className="workbench-stat-card">
          <div className="w-12 h-12 rounded-full bg-[#1a1a2e]/10 flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 text-[#1a1a2e]" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Time Spent
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {formatTime(timeSpentSeconds)}
          </span>
        </div>

        {/* Accuracy Stat */}
        <div className="workbench-stat-card">
          <div className="w-12 h-12 rounded-full bg-[#c9a961]/20 flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-[#5b461f]" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Accuracy
          </span>
          <span className="font-serif text-2xl font-bold text-[#5b461f]">
            {accuracy}%
          </span>
        </div>

        {/* Questions Stat */}
        <div className="workbench-stat-card">
          <div className="w-12 h-12 rounded-full bg-[#1a1a2e]/10 flex items-center justify-center mx-auto mb-3">
            <Calculator className="w-6 h-6 text-[#1a1a2e]" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Questions
          </span>
          <span className="font-serif text-2xl font-bold text-ink-black">
            {questionsAnswered}
          </span>
        </div>

        {/* Score Stat */}
        <div className="workbench-stat-card">
          <div className="w-12 h-12 rounded-full bg-[#c9a961]/20 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6 text-[#5b461f]" />
          </div>
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
            Correct
          </span>
          <span className="font-serif text-2xl font-bold text-[#5b461f]">
            {practiceScore}
          </span>
        </div>
      </div>

      {/* Phase Completion Summary */}
      <div className="workbench-card">
        <div className="workbench-subheader px-6 py-4">
          <h3 className="font-serif text-lg font-bold text-ink-black">
            Completion Summary
          </h3>
        </div>
        <div className="p-6 space-y-3">
          <div className="flex items-center gap-4 p-3 bg-[#f3ead5] rounded-lg border-2 border-[#8b6f3a]/50">
            <div className="w-10 h-10 rounded-full bg-[#8b6f3a] flex items-center justify-center">
              <Eye className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-[#5b461f] uppercase tracking-wider block">
                Phase 1
              </span>
              <span className="font-semibold text-[#3f2f17]">Recognition Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-[#5b461f]" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-[#f3ead5] rounded-lg border-2 border-[#8b6f3a]/50">
            <div className="w-10 h-10 rounded-full bg-[#8b6f3a] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-[#5b461f] uppercase tracking-wider block">
                Phase 2
              </span>
              <span className="font-semibold text-[#3f2f17]">Strategy Mastered</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-[#5b461f]" />
          </div>

          <div className="flex items-center gap-4 p-3 bg-[#f3ead5] rounded-lg border-2 border-[#8b6f3a]/50">
            <div className="w-10 h-10 rounded-full bg-[#8b6f3a] flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <span className="font-mono text-xs text-[#5b461f] uppercase tracking-wider block">
                Phase 3
              </span>
              <span className="font-semibold text-[#3f2f17]">Practice Complete</span>
            </div>
            <CheckCircle2 className="w-6 h-6 text-[#5b461f]" />
          </div>
        </div>
      </div>

      {/* Pattern Mastery Certificate */}
      <div className="workbench-card">
        <div className="p-8 text-center">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Engineering Library Archive
          </span>
          <h4 className="font-serif text-xl font-bold text-ink-black mb-1">
            Pattern Mastery Certificate
          </h4>
          <div className="w-16 h-0.5 bg-[#8b6f3a]/40 mx-auto mb-4" />
          <p className="text-pencil-gray text-sm mb-4">
            {toTeachingSentence('this certifies mastery of', 'This certifies mastery of')}
          </p>
          <p className="font-serif text-2xl font-bold text-ink-black mb-1">
            {pattern.name}
          </p>
          <p className="font-mono text-xs text-pencil-gray mb-4">
            DOC-ID: P-{pattern.id.toUpperCase().slice(0, 8)}-{new Date().getFullYear()}
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-pencil-gray">
            <Clock className="w-4 h-4" />
            <span>
              {toTeachingLine(
                'Completion date',
                new Date().toLocaleDateString(),
                'Completion date: recorded for this mastery cycle.'
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={onPracticeAgain}
          className="flex-1 px-6 py-4 workbench-btn-secondary font-mono text-sm uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Review Again
        </button>
        <button
          onClick={onNextPattern}
          className="flex-1 px-6 py-4 workbench-btn-primary font-mono text-sm uppercase tracking-wider flex items-center justify-center gap-2"
        >
          Back to Archive
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
