import { ArrowRight, RotateCcw, Trophy } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import WorkbenchTextBlock, { NotAvailable, WorkbenchList } from './WorkbenchTextBlock';

interface MasteryPhaseProps {
  pattern: Pattern;
  timeSpentSeconds: number;
  recognitionWeightedPercent: number;
  strategyCompletedCount: number;
  practiceCorrect: number;
  practiceAnswered: number;
  onPracticeAgain: () => void;
  onNextPattern: () => void;
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

export default function MasteryPhase({
  pattern,
  timeSpentSeconds,
  recognitionWeightedPercent,
  strategyCompletedCount,
  practiceCorrect,
  practiceAnswered,
  onPracticeAgain,
  onNextPattern,
}: MasteryPhaseProps) {
  const mastery = pattern.workbench?.phase_4_mastery;
  const stats = mastery?.stats_shown_to_student ?? [];

  const availableStats: Record<string, string> = {
    recognition_score_percent: `${recognitionWeightedPercent}%`,
    strategy_checkpoint_pass_rate: strategyCompletedCount > 0 ? '100%' : 'Not available',
    practice_correct_count: String(practiceCorrect),
    time_spent_seconds: String(timeSpentSeconds),
  };

  return (
    <div className="space-y-6 workbench-stage">
      <div className="workbench-card p-8 text-center space-y-3">
        <div className="inline-flex items-center justify-center size-20 rounded-full bg-blueprint-navy text-white mx-auto">
          <Trophy className="w-10 h-10" />
        </div>
        <p className="font-serif text-xl text-ink-black">Pattern Mastered!</p>
        <h2 className="font-serif text-3xl text-ink-black">{mastery?.mastery_stamp?.title ?? 'Not available'}</h2>
        <p className="font-mono text-[11px] uppercase tracking-wide text-pencil-gray">
          Pattern ID: {mastery?.mastery_stamp?.pattern_id ?? 'Not available'}
        </p>
        <WorkbenchTextBlock text={mastery?.unlock} className="text-sm text-pencil-gray" />
      </div>

      <div className="workbench-card p-6 space-y-4">
        <h3 className="font-serif text-lg text-ink-black">What Mastery Means</h3>
        <WorkbenchList
          items={mastery?.what_mastery_means}
          className="list-disc pl-5 space-y-2 text-sm text-ink-black"
        />
      </div>

      <div className="workbench-card p-6 space-y-4">
        <h3 className="font-serif text-lg text-ink-black">Student Stats</h3>
        {stats.length === 0 ? (
          <NotAvailable className="text-pencil-gray" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.map((statKey) => (
              <div key={statKey} className="border border-pencil-gray/20 rounded p-3 bg-paper-aged/60">
                <p className="font-mono text-[10px] uppercase text-pencil-gray">{statKey.replaceAll('_', ' ')}</p>
                <p className="font-serif text-xl text-ink-black tabular-nums">{availableStats[statKey] ?? 'Not available'}</p>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
          <div className="border border-pencil-gray/20 rounded p-3 bg-paper-cream">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Time</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{formatTime(timeSpentSeconds)}</p>
          </div>
          <div className="border border-pencil-gray/20 rounded p-3 bg-paper-cream">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Practice Correct</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{practiceCorrect}</p>
          </div>
          <div className="border border-pencil-gray/20 rounded p-3 bg-paper-cream">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Answered</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{practiceAnswered}</p>
          </div>
          <div className="border border-pencil-gray/20 rounded p-3 bg-paper-cream">
            <p className="font-mono text-[10px] uppercase text-pencil-gray">Recognition</p>
            <p className="font-serif text-xl text-ink-black tabular-nums">{recognitionWeightedPercent}%</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onPracticeAgain}
          className="flex-1 px-4 py-3 border border-pencil-gray/30 font-mono text-xs uppercase tracking-wide inline-flex justify-center items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Practice Again
        </button>
        <button
          type="button"
          onClick={onNextPattern}
          className="flex-1 px-4 py-3 workbench-btn-primary font-mono text-xs uppercase tracking-wide inline-flex justify-center items-center gap-2"
        >
          Back to Archive
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
