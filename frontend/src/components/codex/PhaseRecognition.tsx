import React, { useState, useCallback } from 'react';
import { BlueprintSheet } from './BlueprintSheet';
import { HeatRevealText } from './HeatRevealText';
import { LatexDisplay } from '../LatexRenderer';

/**
 * Pattern data structure for Phase Recognition
 */
interface Pattern {
  id: string;
  name: string;
  canonicalForm: string; // LaTeX string
  recognitionTrigger: string;
  icon?: string;
}

/**
 * Props for the PhaseRecognition component
 */
interface PhaseRecognitionProps {
  /** Pattern data containing identification information */
  pattern: Pattern;
  /** Callback when user completes the recognition phase */
  onComplete: () => void;
  /** Optional callback when user goes back */
  onBack?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * BrassButton - Styled button with brass gradient
 */
interface BrassButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

const BrassButton: React.FC<BrassButtonProps> = ({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
}) => {
  const baseStyles = `
    relative px-6 py-3 rounded-sm font-condensed text-sm uppercase tracking-wider
    transition-all duration-200 ease-out
    disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:transform-none
    hover:-translate-y-0.5 active:translate-y-0
  `;

  const variantStyles =
    variant === 'primary'
      ? {
          background: 'linear-gradient(135deg, #e8d5a3 0%, #c9a961 50%, #8b7355 100%)',
          color: '#1a2332',
          boxShadow:
            '0 4px 6px -1px rgba(0, 0, 0, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
        }
      : {
          background: 'transparent',
          color: '#1a2332',
          border: '1px solid rgba(26, 35, 50, 0.3)',
          boxShadow: 'none',
        };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={baseStyles}
      style={variantStyles}
    >
      {children}
    </button>
  );
};

/**
 * PatternIcon - Default icon for pattern identification
 */
const PatternIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    className={className}
    style={style}
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M12 2L2 7L12 12L22 7L12 2Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 17L12 22L22 17"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 12L12 17L22 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * PhaseRecognition - Phase 1 of the Master Craftsman's Codex
 *
 * The Recognition phase where students identify the pattern type.
 * Features:
 * - Blueprint sheet container with brass clasps
 * - Pattern identification header
 * - Visual signal indicator with icon
 * - Canonical form LaTeX display
 * - Heat-reveal text for recognition trigger
 * - Brass-styled continue button (disabled until reveal)
 *
 * @example
 * ```tsx
 * <PhaseRecognition
 *   pattern={{
 *     id: 'ibp-type1',
 *     name: 'Power Reduction',
 *     canonicalForm: '\\int x^n e^{ax} dx',
 *     recognitionTrigger: 'Polynomial multiplied by exponential or trigonometric function',
 *   }}
 *   onComplete={() => setPhase('strategy')}
 *   onBack={() => navigate('/patterns')}
 * />
 * ```
 */
export const PhaseRecognition: React.FC<PhaseRecognitionProps> = ({
  pattern,
  onComplete,
  onBack,
  className = '',
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [isSheetActive, setIsSheetActive] = useState(true);

  const handleReveal = useCallback(() => {
    setIsRevealed(true);
  }, []);

  const handleComplete = useCallback(() => {
    if (isRevealed) {
      onComplete();
    }
  }, [isRevealed, onComplete]);

  return (
    <div className={`w-full max-w-2xl mx-auto ${className}`}>
      <BlueprintSheet isActive={isSheetActive} onEnter={() => setIsSheetActive(true)}>
        <div className="flex flex-col gap-6">
          {/* Header: Pattern Identification */}
          <header className="text-center">
            <p
              className="font-condensed text-xs uppercase tracking-widest mb-2"
              style={{ color: '#1a2332' }}
            >
              Phase 1: Recognition
            </p>
            <h2
              className="font-condensed text-xl uppercase tracking-wide"
              style={{ color: '#1a2332' }}
            >
              Pattern Identification
            </h2>
            <div
              className="w-24 h-0.5 mx-auto mt-3"
              style={{
                background: 'linear-gradient(90deg, transparent, #1a2332, transparent)',
                opacity: 0.3,
              }}
            />
          </header>

          {/* Pattern Name Display */}
          <div className="text-center">
            <h3 className="font-serif text-2xl font-semibold" style={{ color: '#1a2332' }}>
              {pattern.name}
            </h3>
          </div>

          {/* Identification Signal */}
          <div
            className="flex items-center justify-center gap-3 p-4 rounded-sm"
            style={{
              backgroundColor: 'rgba(30, 58, 95, 0.08)',
              border: '1px solid rgba(30, 58, 95, 0.2)',
            }}
          >
            <PatternIcon className="w-6 h-6" style={{ color: '#1a2332' }} />
            <span
              className="font-condensed text-sm uppercase tracking-wider"
              style={{ color: '#1a2332' }}
            >
              Identification Signal
            </span>
          </div>

          {/* Canonical Form */}
          <div className="text-center py-4">
            <p
              className="font-condensed text-xs uppercase tracking-wider mb-4"
              style={{ color: 'rgba(26, 35, 50, 0.6)' }}
            >
              Canonical Form
            </p>
            <div
              className="inline-block px-8 py-6 rounded-sm"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.5)',
                border: '1px solid rgba(30, 58, 95, 0.15)',
              }}
            >
              <LatexDisplay
                tex={pattern.canonicalForm}
                className="text-2xl"
              />
            </div>
          </div>

          {/* Recognition Challenge */}
          <div className="space-y-3">
            <p
              className="font-condensed text-xs uppercase tracking-wider text-center"
              style={{ color: 'rgba(26, 35, 50, 0.6)' }}
            >
              Recognition Trigger
            </p>
            <div
              className="p-4 rounded-sm cursor-pointer transition-colors duration-200 hover:bg-black/5"
              style={{
                backgroundColor: 'rgba(61, 40, 23, 0.08)',
                border: '1px dashed rgba(61, 40, 23, 0.3)',
              }}
              role="button"
              tabIndex={0}
              aria-label="Click to reveal recognition trigger"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                }
              }}
            >
              <div className="text-center">
                <HeatRevealText
                  hiddenText="Click to reveal recognition trigger"
                  revealedText={pattern.recognitionTrigger}
                  onReveal={handleReveal}
                  className="font-serif text-base"
                />
              </div>
            </div>
            {!isRevealed && (
              <p
                className="text-xs text-center italic"
                style={{ color: 'rgba(26, 35, 50, 0.5)' }}
              >
                Click the hidden text to reveal the recognition signal
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-black/10">
            {onBack ? (
              <BrassButton onClick={onBack} variant="secondary">
                Back
              </BrassButton>
            ) : (
              <div />
            )}
            <BrassButton onClick={handleComplete} disabled={!isRevealed}>
              Continue to Strategy
            </BrassButton>
          </div>
        </div>
      </BlueprintSheet>
    </div>
  );
};

export default PhaseRecognition;
