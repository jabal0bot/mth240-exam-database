import { motion } from 'framer-motion';
import { Crown, Compass, Lightbulb } from 'lucide-react';
import type { DuahHintEntry, DuahHintStage } from '../../data/duahHintBank';
import type { MidtermLearningLinks } from '../../lib/midtermHinting';
import { DURATION, EASING } from '../../lib/animations';

interface PremiumCoachingPanelProps {
  readonly isUnlimited: boolean;
  readonly hintEntry: DuahHintEntry | null;
  readonly activeHintStage: DuahHintStage;
  readonly onHintStageChange: (stage: DuahHintStage) => void;
  readonly links: MidtermLearningLinks;
  readonly onUpgrade: () => void;
  readonly onOpenTopicAnalysis: () => void;
  readonly onOpenPatternWorkbench: () => void;
}

const hintStageLabels: Record<DuahHintStage, string> = {
  recognition: 'Pattern Signal',
  firstMove: 'First Move',
  trapCheck: 'Trap Check',
  examTip: 'Exam Tip',
};

export function PremiumCoachingPanel({
  isUnlimited,
  hintEntry,
  activeHintStage,
  onHintStageChange,
  links,
  onUpgrade,
  onOpenTopicAnalysis,
  onOpenPatternWorkbench,
}: PremiumCoachingPanelProps) {
  return (
    <motion.div
      className="mt-8 index-card p-5 lg:p-6 border border-blueprint-navy/20"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.normal, ease: EASING.entrance }}
    >
      <div className="flex items-center gap-2 mb-2">
        <Crown className="w-4 h-4 text-stamp-red" />
        <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
          Unlimited Coaching Layer
        </h3>
      </div>

      {!isUnlimited && (
        <div className="bg-paper-aged border border-pencil-gray/20 p-4">
          <p className="font-sans text-sm text-ink-black mb-3">
            Guided hints and cross-links are available on the Unlimited tier.
          </p>
          <button
            onClick={onUpgrade}
            className="btn-blueprint text-xs"
          >
            Unlock Unlimited Coaching
          </button>
        </div>
      )}

      {isUnlimited && !hintEntry && (
        <div className="bg-paper-aged border border-pencil-gray/20 p-4">
          <p className="font-sans text-sm text-ink-black">
            Premium hint guidance is not mapped for this question yet.
          </p>
        </div>
      )}

      {isUnlimited && hintEntry && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(hintStageLabels) as DuahHintStage[]).map((stage) => (
              <button
                key={stage}
                onClick={() => onHintStageChange(stage)}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider border transition-colors ${
                  activeHintStage === stage
                    ? 'bg-blueprint-navy text-paper-cream border-blueprint-navy'
                    : 'bg-paper-cream text-pencil-gray border-pencil-gray/30 hover:text-blueprint-navy hover:border-blueprint-navy/40'
                }`}
              >
                {hintStageLabels[stage]}
              </button>
            ))}
          </div>

          <div className="bg-paper-aged/60 border-l-4 border-stamp-red p-4">
            <p className="font-sans text-sm text-ink-black leading-relaxed">
              {hintEntry[activeHintStage]}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {links.topicAnalysisPath && (
              <button
                onClick={onOpenTopicAnalysis}
                className="inline-flex items-center gap-2 px-3 py-2 border border-blueprint-navy/30 text-blueprint-navy text-xs font-mono uppercase tracking-wider hover:bg-blueprint-navy hover:text-paper-cream transition-colors"
              >
                <Compass className="w-3.5 h-3.5" />
                Open Topic Analysis
              </button>
            )}
            {links.patternPath && (
              <button
                onClick={onOpenPatternWorkbench}
                className="inline-flex items-center gap-2 px-3 py-2 border border-stamp-red/30 text-stamp-red text-xs font-mono uppercase tracking-wider hover:bg-stamp-red hover:text-paper-cream transition-colors"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Open Pattern Workbench
              </button>
            )}
          </div>

          <p className="font-mono text-[11px] text-pencil-gray">
            Hint source: {hintEntry.sourceLectures.join(' | ')}
          </p>
        </div>
      )}
    </motion.div>
  );
}
