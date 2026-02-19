import { X } from 'lucide-react';

export interface FilterPillsProps {
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

/**
 * FilterPills - Horizontal row of multi-select pill buttons
 *
 * Design: Engineering Library aesthetic
 * - Active: filled blueprint-navy, white text
 * - Inactive: border, gray text
 * - Clear all button when filters active
 * - Horizontal scroll on mobile
 */
export function FilterPills({ options, selected, onChange }: FilterPillsProps) {
  const toggleOption = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  const clearAll = () => {
    onChange([]);
  };

  const hasFilters = selected.length > 0;

  return (
    <div className="flex items-center gap-3">
      {/* Scrollable pills container */}
      <div className="flex-1 overflow-x-auto scrollbar-hide">
        <div className="flex gap-2 pb-1">
          {options.map((option) => {
            const isActive = selected.includes(option.id);

            return (
              <button
                key={option.id}
                onClick={() => toggleOption(option.id)}
                className={`
                  px-4 py-2 rounded-sm text-sm font-sans
                  transition-all duration-200 ease-out
                  whitespace-nowrap
                  max-w-[160px] sm:max-w-[200px]
                  ${
                    isActive
                      ? 'bg-blueprint-navy text-paper-cream border border-blueprint-navy shadow-[0_2px_8px_rgba(30,58,95,0.2)]'
                      : 'bg-transparent text-pencil-gray border border-pencil-gray/30 hover:border-blueprint-navy/50 hover:bg-blueprint-navy/5'
                  }
                `}
                style={{
                  animation: isActive ? 'pillPop 300ms ease-out' : undefined,
                }}
                title={option.label}
              >
                <span className="block truncate">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Clear all button - only show when filters active */}
      {hasFilters && (
        <button
          onClick={clearAll}
          className="
            flex items-center gap-1.5 px-3 py-2
            text-sm font-sans text-pencil-gray
            hover:text-stamp-red
            transition-colors duration-200
            whitespace-nowrap
            flex-shrink-0
          "
        >
          <X className="w-4 h-4" />
          <span>Clear all</span>
        </button>
      )}
    </div>
  );
}

export default FilterPills;
