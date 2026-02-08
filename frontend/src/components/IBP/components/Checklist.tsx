// Checklist.tsx - Interactive confidence checklist with hand-drawn checkbox animation
import { useState, useCallback } from 'react';

interface ChecklistItem {
  id: string;
  text: string;
}

interface ChecklistProps {
  items: string[];
  title?: string;
  subtitle?: string;
  storageKey?: string;
}

// Individual checkbox with SVG animation
function AnimatedCheckbox({
  checked,
  onChange,
  id,
}: {
  checked: boolean;
  onChange: () => void;
  id: string;
}) {
  return (
    <button
      onClick={onChange}
      className={`
        custom-checkbox flex-shrink-0 w-5 h-5 rounded-sm border-2
        flex items-center justify-center
        transition-colors duration-150
        ${checked
          ? 'bg-blueprint-navy border-blueprint-navy checked'
          : 'bg-transparent border-pencil-gray/40 hover:border-pencil-gray/60'
        }
      `}
      aria-checked={checked}
      role="checkbox"
      aria-label={`Checkbox ${id}`}
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        className={checked ? 'checkmark-path checked' : 'checkmark-path'}
      >
        <path
          d="M2 6L5 9L10 3"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            strokeDasharray: 24,
            strokeDashoffset: checked ? 0 : 24,
            transition: 'stroke-dashoffset 250ms cubic-bezier(0.25, 0.46, 0.45, 0.94)',
          }}
        />
      </svg>
    </button>
  );
}

export default function Checklist({
  items,
  title = 'Confidence Checklist',
  subtitle = 'Before moving on, verify you can:',
  storageKey,
}: ChecklistProps) {
  // Generate stable IDs from item text
  const checklistItems: ChecklistItem[] = items.map((text, idx) => ({
    id: `check-${idx}-${text.slice(0, 20).replace(/\s+/g, '-')}`,
    text,
  }));

  // Initialize from localStorage if key provided
  const [checkedItems, setCheckedItems] = useState<Set<string>>(() => {
    if (!storageKey) return new Set();
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
    return new Set();
  });

  const toggleItem = useCallback((id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, JSON.stringify([...next]));
        } catch {
          // Ignore storage errors
        }
      }
      return next;
    });
  }, [storageKey]);

  const progress = Math.round((checkedItems.size / checklistItems.length) * 100);

  return (
    <div className="index-card-premium p-6 rounded-sm">
      {/* Header */}
      <div className="mb-4">
        <h3 className="font-condensed text-xs uppercase tracking-wide text-blueprint-navy mb-1">
          {title}
        </h3>
        <p className="font-sans text-sm text-pencil-gray">{subtitle}</p>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="h-1.5 bg-pencil-gray/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-blueprint-navy transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="font-mono text-xs text-pencil-gray mt-2 text-right">
          {checkedItems.size} of {checklistItems.length} checked
        </p>
      </div>

      {/* Checklist items */}
      <ul className="space-y-3">
        {checklistItems.map((item, idx) => (
          <li
            key={item.id}
            className="flex items-start gap-3 group"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <AnimatedCheckbox
              id={item.id}
              checked={checkedItems.has(item.id)}
              onChange={() => toggleItem(item.id)}
            />
            <span
              className={`
                font-sans text-sm leading-relaxed transition-colors duration-200
                ${checkedItems.has(item.id)
                  ? 'text-pencil-gray line-through'
                  : 'text-ink-black group-hover:text-ink-black/80'
                }
              `}
            >
              {item.text}
            </span>
          </li>
        ))}
      </ul>

      {/* Completion message */}
      {progress === 100 && (
        <div className="mt-6 pt-4 border-t border-pencil-gray/20 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-sm">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-green-600">
              <path d="M3 8L7 12L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="font-condensed text-xs uppercase tracking-wide text-green-700">
              All objectives complete
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
