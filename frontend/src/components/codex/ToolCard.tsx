import React from 'react';

/**
 * Props for the ToolCard component
 */
interface ToolCardProps {
  /** Icon element to display */
  icon: React.ReactNode;
  /** Title of the tool */
  title: string;
  /** Brief description of the tool */
  description: string;
  /** List of features */
  features: string[];
  /** Text for the select button */
  buttonText: string;
  /** Callback when the tool is selected */
  onSelect: () => void;
  /** Whether this tool is currently selected */
  isSelected: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * ToolCard - A practice method card styled as a tool in a leather tool roll
 *
 * Part of "The Master Craftsman's Codex" - Phase 3 (Practice)
 * Users select practice tools from a leather tool roll.
 *
 * Visual Design:
 * - Card: Aged paper/blueprint background
 * - Top leather strap: Dark brown with stitching effect
 * - Brass buckle: Centered on strap
 * - Hover: Card lifts up, strap loosens
 * - Selected: Buckle fastens (animation), card has brass border glow
 */
export const ToolCard: React.FC<ToolCardProps> = ({
  icon,
  title,
  description,
  features,
  buttonText,
  onSelect,
  isSelected,
  className = '',
}) => {
  // Codex color palette (inline styles for Tailwind v4 compatibility)
  const colors = {
    blueprintBase: '#e8eef4',
    blueprintInk: '#1a2332',
    woodDark: '#2d1f14',
    woodMid: '#3d2817',
    brassHighlight: '#e8d5a3',
    brassBase: '#c9a961',
    brassShadow: '#8b7355',
    paperAged: '#EDE8DC',
  };

  return (
    <div
      className={`
        relative overflow-hidden rounded-sm cursor-pointer
        transition-all duration-300 ease-out
        hover:-translate-y-1
        ${isSelected ? 'shadow-xl' : 'shadow-md hover:shadow-lg'}
        ${className}
      `}
      style={{
        backgroundColor: colors.blueprintBase,
        // Blueprint grid pattern
        backgroundImage: `
          linear-gradient(rgba(30, 58, 95, 0.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(30, 58, 95, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
        // Selected state: brass border with glow
        border: isSelected
          ? `2px solid ${colors.brassBase}`
          : '1px solid rgba(30, 58, 95, 0.2)',
        boxShadow: isSelected
          ? `0 0 20px rgba(201, 169, 97, 0.4), 0 10px 30px -5px rgba(0, 0, 0, 0.3)`
          : undefined,
      }}
    >
      {/* Leather strap at top */}
      <div
        className={`
          relative h-8 w-full
          transition-all duration-300
          ${isSelected ? '' : 'hover:h-9'}
        `}
        style={{
          background: `linear-gradient(180deg, ${colors.woodDark} 0%, ${colors.woodMid} 50%, ${colors.woodDark} 100%)`,
          // Stitching effect
          boxShadow: `
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            inset 0 -1px 0 rgba(0, 0, 0, 0.3),
            0 2px 4px rgba(0, 0, 0, 0.2)
          `,
        }}
      >
        {/* Stitching lines */}
        <div
          className="absolute inset-x-0 top-1 h-px opacity-40"
          style={{
            background: `repeating-linear-gradient(
              90deg,
              ${colors.brassHighlight} 0px,
              ${colors.brassHighlight} 4px,
              transparent 4px,
              transparent 8px
            )`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-1 h-px opacity-40"
          style={{
            background: `repeating-linear-gradient(
              90deg,
              ${colors.brassHighlight} 0px,
              ${colors.brassHighlight} 4px,
              transparent 4px,
              transparent 8px
            )`,
          }}
        />

        {/* Brass buckle */}
        <div
          className={`
            absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2
            w-10 h-6 rounded-sm
            transition-all duration-300
            ${isSelected ? 'scale-95' : 'scale-100'}
          `}
          style={{
            background: `linear-gradient(135deg, ${colors.brassHighlight} 0%, ${colors.brassBase} 50%, ${colors.brassShadow} 100%)`,
            boxShadow: `
              inset 0 1px 0 rgba(255, 255, 255, 0.4),
              0 2px 4px rgba(0, 0, 0, 0.3),
              ${isSelected ? '0 0 8px rgba(232, 213, 163, 0.6)' : ''}
            `,
          }}
        >
          {/* Buckle inner detail */}
          <div
            className="absolute inset-[3px] rounded-sm border"
            style={{
              borderColor: colors.brassShadow,
              background: isSelected
                ? `linear-gradient(135deg, ${colors.brassShadow} 0%, ${colors.woodDark} 100%)`
                : 'transparent',
            }}
          >
            {/* Buckle pin hole when selected (fastened) */}
            {isSelected && (
              <div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor: colors.woodDark,
                  boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.5)',
                }}
              />
            )}
          </div>

          {/* Buckle tongue (the pin) - visible when not selected */}
          {!isSelected && (
            <div
              className="absolute left-1/2 top-0 -translate-x-1/2 w-0.5 h-full"
              style={{
                background: `linear-gradient(180deg, ${colors.brassHighlight} 0%, ${colors.brassBase} 100%)`,
                transform: 'translateX(-50%) rotate(-5deg)',
                transformOrigin: 'top center',
              }}
            />
          )}
        </div>
      </div>

      {/* Card content */}
      <div className="p-6 pt-5">
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-sm flex items-center justify-center mb-4 mx-auto"
          style={{
            backgroundColor: colors.paperAged,
            border: `1px solid ${colors.brassShadow}`,
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.1)',
          }}
        >
          <div style={{ color: colors.blueprintInk }}>{icon}</div>
        </div>

        {/* Title */}
        <h3
          className="text-lg font-semibold text-center mb-2 font-serif"
          style={{ color: colors.blueprintInk }}
        >
          {title}
        </h3>

        {/* Description */}
        <p
          className="text-sm text-center mb-4 leading-relaxed"
          style={{ color: `${colors.blueprintInk}cc` }}
        >
          {description}
        </p>

        {/* Features list */}
        <ul className="space-y-2 mb-5">
          {features.map((feature, index) => (
            <li
              key={index}
              className="flex items-start gap-2 text-sm"
              style={{ color: `${colors.blueprintInk}bb` }}
            >
              <span
                className="mt-1.5 w-1 h-1 rounded-full flex-shrink-0"
                style={{ backgroundColor: colors.brassBase }}
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        {/* Select button */}
        <button
          onClick={onSelect}
          className={`
            w-full py-2.5 px-4 rounded-sm
            font-condensed text-sm font-semibold uppercase tracking-wider
            transition-all duration-200
            focus:outline-none focus:ring-2 focus:ring-offset-2
          `}
          style={{
            backgroundColor: isSelected ? colors.brassBase : colors.blueprintInk,
            color: isSelected ? colors.blueprintInk : colors.blueprintBase,
            boxShadow: isSelected
              ? `0 2px 8px rgba(201, 169, 97, 0.4)`
              : '0 2px 4px rgba(0, 0, 0, 0.2)',
          }}
          onMouseEnter={(e) => {
            if (!isSelected) {
              e.currentTarget.style.backgroundColor = colors.woodDark;
            }
          }}
          onMouseLeave={(e) => {
            if (!isSelected) {
              e.currentTarget.style.backgroundColor = colors.blueprintInk;
            }
          }}
          aria-pressed={isSelected}
        >
          {isSelected ? 'Selected' : buttonText}
        </button>
      </div>
    </div>
  );
};

export default ToolCard;
