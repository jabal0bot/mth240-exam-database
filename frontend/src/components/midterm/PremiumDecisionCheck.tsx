import { useState } from 'react';
import { ShieldAlert, CheckCircle2, XCircle } from 'lucide-react';
import type { MidtermDecisionItem } from '../../data/midtermDecisionBank';

interface PremiumDecisionCheckProps {
  readonly isUnlimited: boolean;
  readonly decisionItem: MidtermDecisionItem | null;
}

export function PremiumDecisionCheck({ isUnlimited, decisionItem }: PremiumDecisionCheckProps) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  if (!isUnlimited || !decisionItem) return null;

  const isAnswered = selectedOptionId !== null;
  const isCorrect = selectedOptionId === decisionItem.correctOptionId;

  return (
    <div className="mt-6 index-card p-5 border border-stamp-red/25">
      <div className="flex items-center gap-2 mb-3">
        <ShieldAlert className="w-4 h-4 text-stamp-red" />
        <h3 className="font-condensed text-xs uppercase tracking-widest text-stamp-red">
          Premium Decision Check
        </h3>
      </div>

      <p className="font-sans text-sm text-ink-black mb-3">
        {decisionItem.question}
      </p>

      <div className="space-y-2">
        {decisionItem.options.map((option) => {
          const selected = selectedOptionId === option.id;
          const showCorrect = isAnswered && option.id === decisionItem.correctOptionId;
          const showWrong = selected && !isCorrect;

          return (
            <button
              key={option.id}
              onClick={() => {
                if (!isAnswered) setSelectedOptionId(option.id);
              }}
              disabled={isAnswered}
              className={`w-full text-left px-3 py-2 border text-sm transition-colors ${
                showCorrect
                  ? 'border-green-600 bg-green-50 text-green-900'
                  : showWrong
                  ? 'border-stamp-red bg-red-50 text-red-900'
                  : selected
                  ? 'border-blueprint-navy bg-paper-aged text-ink-black'
                  : 'border-pencil-gray/25 bg-paper-cream hover:border-blueprint-navy/40 text-ink-black'
              }`}
            >
              <span className="font-mono text-xs mr-2 uppercase">{option.id}</span>
              {option.label}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className={`mt-3 p-3 border ${isCorrect ? 'border-green-500 bg-green-50' : 'border-red-300 bg-red-50'}`}>
          <div className="flex items-center gap-2 mb-1">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-green-700" />
            ) : (
              <XCircle className="w-4 h-4 text-red-700" />
            )}
            <span className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
              {isCorrect ? 'Correct decision' : 'Review this decision pattern'}
            </span>
          </div>
          <p className="font-sans text-sm text-ink-black">{decisionItem.rationale}</p>
          <p className="mt-2 font-mono text-[11px] text-pencil-gray">
            Source: {decisionItem.sourceLectures.join(' | ')}
          </p>
        </div>
      )}
    </div>
  );
}
