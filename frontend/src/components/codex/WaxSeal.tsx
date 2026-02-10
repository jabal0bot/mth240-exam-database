import React from 'react';

/**
 * Props for the WaxSeal component
 */
interface WaxSealProps {
  /** Emoji or icon character displayed in the center */
  patternSymbol: string;
  /** Name of the pattern being mastered */
  patternName: string;
  /** Whether the seal drop animation is active */
  isAnimating: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * WaxSeal - A circular wax seal with radial gradient and drop animation
 *
 * Part of "The Master Craftsman's Codex" - Phase 4 (Mastery)
 * Represents the ceremonial seal of mastery achievement.
 *
 * Visual Design:
 * - Circular wax seal with radial gradient (dark red center to lighter edges)
 * - Pattern symbol in center (gold/brass color)
 * - Drop animation: translateY(-50px) scale(1.2) → translateY(0) scale(1)
 * - Bounce effect at end (scale 0.95, 1.05, 1)
 * - Duration: 400ms with cubic-bezier(0.34, 1.56, 0.64, 1)
 *
 * @example
 * ```tsx
 * <WaxSeal
 *   patternSymbol="∫"
 *   patternName="Integration by Parts"
 *   isAnimating={true}
 * />
 * ```
 */
export const WaxSeal: React.FC<WaxSealProps> = ({
  patternSymbol,
  patternName,
  isAnimating,
  className = '',
}) => {
  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{
        width: '120px',
        height: '120px',
      }}
    >
      {/* Outer wax seal ring */}
      <div
        className={isAnimating ? 'animate-seal-drop' : ''}
        style={{
          width: '120px',
          height: '120px',
          borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #a52a2a 0%, #8B0000 40%, #5c0000 100%)',
          boxShadow: `
            inset 0 2px 4px rgba(255, 255, 255, 0.2),
            inset 0 -2px 4px rgba(0, 0, 0, 0.3),
            0 4px 8px rgba(0, 0, 0, 0.4)
          `,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {/* Inner ring detail */}
        <div
          style={{
            position: 'absolute',
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            border: '2px solid rgba(139, 0, 0, 0.5)',
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.3)',
          }}
        />

        {/* Pattern symbol */}
        <span
          style={{
            fontSize: '48px',
            lineHeight: 1,
            color: '#c9a961',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.4)',
            zIndex: 1,
          }}
          aria-label={`${patternName} symbol`}
          role="img"
        >
          {patternSymbol}
        </span>
      </div>

      {/* Decorative wax drips */}
      <div
        className={isAnimating ? 'animate-seal-drop' : ''}
        style={{
          position: 'absolute',
          bottom: '-8px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '16px',
          height: '20px',
          background: 'radial-gradient(ellipse at center, #8B0000 0%, #5c0000 100%)',
          borderRadius: '0 0 50% 50%',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
        }}
      />

      {/* Additional small drip */}
      <div
        className={isAnimating ? 'animate-seal-drop' : ''}
        style={{
          position: 'absolute',
          bottom: '-4px',
          left: '35%',
          width: '8px',
          height: '12px',
          background: 'radial-gradient(ellipse at center, #8B0000 0%, #5c0000 100%)',
          borderRadius: '0 0 50% 50%',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
        }}
      />
    </div>
  );
};

export default WaxSeal;
