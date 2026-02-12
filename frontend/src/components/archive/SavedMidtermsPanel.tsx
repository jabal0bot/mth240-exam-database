import { Clock3, PlayCircle, RefreshCw, Trash2 } from 'lucide-react';

export interface SavedMidtermItem {
  id: string;
  template_type: string;
  question_count: number;
  current_question_index: number;
  time_spent_seconds: number;
  status: 'in_progress' | 'completed' | 'abandoned';
  updated_at: number;
}

interface SavedMidtermsPanelProps {
  readonly sessions: SavedMidtermItem[];
  readonly isLoading: boolean;
  readonly onResume: (id: string) => void;
  readonly onRefresh: () => void;
  readonly onDelete?: (id: string) => void;
}

const formatElapsed = (seconds: number) => {
  const mins = Math.floor((seconds || 0) / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem > 0 ? `${hours}h ${rem}m` : `${hours}h`;
};

const formatTemplate = (raw: string) =>
  raw
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export function SavedMidtermsPanel({
  sessions,
  isLoading,
  onResume,
  onRefresh,
  onDelete,
}: SavedMidtermsPanelProps) {
  return (
    <section className="mb-8 rounded border border-pencil-gray/20 bg-paper-aged/40 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink-black">Saved Midterms</h3>
          <p className="font-sans text-sm text-pencil-gray">
            Resume your in-progress exam simulations.
          </p>
        </div>
        <button
          onClick={onRefresh}
          className="inline-flex items-center gap-2 rounded border border-pencil-gray/30 px-3 py-1.5 font-mono text-xs text-ink-black hover:bg-paper-cream"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {isLoading && (
        <p className="font-sans text-sm text-pencil-gray">Loading saved midterms...</p>
      )}

      {!isLoading && sessions.length === 0 && (
        <p className="font-sans text-sm text-pencil-gray">
          No saved midterms yet. Start one and your progress will appear here.
        </p>
      )}

      {!isLoading && sessions.length > 0 && (
        <>
          {sessions.length >= 3 && (
            <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              Maximum of 3 midterms allowed. Delete old ones to create new sessions.
            </div>
          )}
          <ul className="space-y-2">
            {sessions.map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between rounded border border-pencil-gray/15 bg-paper-cream px-3 py-2"
              >
                <div>
                  <p className="font-serif text-base text-ink-black">
                    {formatTemplate(session.template_type)}
                  </p>
                  <p className="font-mono text-xs text-pencil-gray">
                    Q {Math.min(session.current_question_index + 1, Math.max(1, session.question_count))}
                    /{session.question_count} · <Clock3 className="mb-0.5 inline h-3 w-3" />{' '}
                    {formatElapsed(session.time_spent_seconds)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {onDelete && (
                    <button
                      onClick={() => onDelete(session.id)}
                      className="inline-flex items-center gap-1 rounded border border-stamp-red/30 px-2 py-1.5 font-condensed text-xs uppercase tracking-wide text-stamp-red hover:bg-stamp-red hover:text-paper-cream transition-colors"
                      title="Delete midterm"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    onClick={() => onResume(session.id)}
                    className="inline-flex items-center gap-1 rounded bg-blueprint-navy px-3 py-1.5 font-condensed text-xs uppercase tracking-wide text-paper-cream hover:bg-ink-black"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    Resume
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
