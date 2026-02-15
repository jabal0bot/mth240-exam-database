import { BookOpenText, X } from 'lucide-react';

interface HowToUsePanelProps {
  onDismiss: () => void;
}

export default function HowToUsePanel({ onDismiss }: HowToUsePanelProps) {
  return (
    <section
      className="tm-alert-info tm-frame mb-6 p-4"
      data-testid="tm-how-to-use-panel"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <BookOpenText className="h-4 w-4 text-amber-700" />
            <h2 className="font-condensed text-xs uppercase tracking-[0.14em] text-amber-800">
              How To Use This Page
            </h2>
          </div>
          <p className="mb-2 text-sm text-ink-black">
            Move phase by phase from recognize to certified. Each phase has one clear action to unlock the next.
          </p>
          <p className="mb-2 text-sm text-ink-black">
            Check your understanding honestly so your mastery progress stays accurate across reloads.
          </p>
          <p className="text-sm text-ink-black">
            If math formatting looks wrong, keep going and use the visible render issue marker to report it.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="tm-btn-outline flex items-center gap-1 px-3 py-1.5 font-condensed text-xs uppercase tracking-[0.14em]"
          data-testid="tm-how-to-use-dismiss"
        >
          <X className="h-3.5 w-3.5" />
          Dismiss
        </button>
      </div>
    </section>
  );
}
