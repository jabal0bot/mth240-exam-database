import React, { useEffect, useState } from 'react';
import { WaxSeal } from './WaxSeal';

/**
 * Props for the PhaseMastery component
 */
interface PhaseMasteryProps {
  /** Name of the pattern being mastered */
  patternName: string;
  /** Emoji or icon character for the pattern */
  patternSymbol: string;
  /** Number of patterns mastered (0-8) */
  masteryProgress: number;
  /** Total number of patterns (8) */
  totalPatterns: number;
  /** Callback when user wants to practice again */
  onPracticeAgain: () => void;
  /** Callback when user wants to proceed to next pattern */
  onNextPattern: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * GoldenParticle - A single floating golden particle
 */
interface ParticleProps {
  delay: number;
  left: string;
}

const GoldenParticle: React.FC<ParticleProps> = ({ delay, left }) => (
  <div
    className="absolute w-1 h-1 rounded-full animate-float-up pointer-events-none"
    style={{
      left,
      bottom: '0',
      backgroundColor: '#c9a961',
      boxShadow: '0 0 4px rgba(201, 169, 97, 0.8)',
      animationDelay: `${delay}s`,
      animationDuration: '3s',
    }}
  />
);

/**
 * BrassButton - Styled button with brass gradient
 */
interface BrassButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

const BrassButton: React.FC<BrassButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
}) => {
  const baseStyles = `
    relative px-8 py-3 rounded-sm font-condensed text-sm uppercase tracking-wider
    transition-all duration-200 ease-out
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
          color: '#c9a961',
          border: '1px solid rgba(201, 169, 97, 0.5)',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        };

  return (
    <button onClick={onClick} className={baseStyles} style={variantStyles}>
      {children}
    </button>
  );
};

/**
 * PhaseMastery - Phase 4 of the Master Craftsman's Codex
 *
 * The Mastery ceremony where students celebrate their achievement.
 * Features:
 * - Wax seal with drop animation
 * - Brass plaque with "PATTERN MASTERED" engraved text
 * - Mastery tracker showing progress (8 patterns)
 * - Golden particles floating upward
 * - Action buttons for practice again or next pattern
 *
 * @example
 * ```tsx
 * <PhaseMastery
 *   patternName="Power Reduction"
 *   patternSymbol="∫"
 *   masteryProgress={3}
 *   totalPatterns={8}
 *   onPracticeAgain={() => setPhase('practice')}
 *   onNextPattern={() => navigate('/patterns/next')}
 * />
 * ```
 */
export const PhaseMastery: React.FC<PhaseMasteryProps> = ({
  patternName,
  patternSymbol,
  masteryProgress,
  totalPatterns,
  onPracticeAgain,
  onNextPattern,
  className = '',
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(false);

  // Trigger animations on mount
  useEffect(() => {
    // Start seal animation immediately
    setIsAnimating(true);

    // Show other content after seal drops
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 400);

    return () => clearTimeout(timer);
  }, []);

  // Generate particles
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    delay: i * 0.2,
    left: `${10 + (i * 7)}%`,
  }));

  // Codex colors
  const colors = {
    woodDark: '#2d1f12',
    woodMid: '#3d2817',
    blueprintBase: '#e8e4d9',
    blueprintInk: '#1a2332',
    brassBase: '#c9a961',
    brassHighlight: '#e8d5a3',
    brassShadow: '#8b7355',
  };

  return (
    <div
      className={`relative w-full max-w-2xl mx-auto overflow-hidden rounded-sm ${className}`}
      style={{
        backgroundColor: colors.woodDark,
        backgroundImage: `
          linear-gradient(rgba(30, 58, 95, 0.08) 1px, transparent 1px),
          linear-gradient(90deg, rgba(30, 58, 95, 0.08) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* Wood grain overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 2px,
              rgba(0, 0, 0, 0.1) 2px,
              rgba(0, 0, 0, 0.1) 4px
            )
          `,
        }}
      />

      {/* Golden particles container */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <GoldenParticle
            key={particle.id}
            delay={particle.delay}
            left={particle.left}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 p-8 flex flex-col items-center">
        {/* Wax Seal */}
        <div className="mb-6">
          <WaxSeal
            patternSymbol={patternSymbol}
            patternName={patternName}
            isAnimating={isAnimating}
          />
        </div>

        {/* Brass Plaque */}
        <div
          className={`transition-all duration-500 ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{
            background: 'linear-gradient(135deg, #e8d5a3 0%, #c9a961 50%, #8b7355 100%)',
            padding: '2px',
            borderRadius: '2px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #c9a961 0%, #8b7355 100%)',
              padding: '12px 32px',
              borderRadius: '1px',
            }}
          >
            <h2
              className="font-condensed text-lg uppercase tracking-widest text-center"
              style={{
                color: colors.woodDark,
                textShadow: '0 1px 0 rgba(255, 255, 255, 0.3)',
              }}
            >
              Pattern Mastered
            </h2>
          </div>
        </div>

        {/* Pattern Name */}
        <h3
          className={`mt-4 font-serif text-2xl font-semibold text-center transition-all duration-500 delay-100 ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
          style={{ color: colors.brassHighlight }}
        >
          {patternName}
        </h3>

        {/* Mastery Tracker */}
        <div
          className={`mt-8 transition-all duration-500 delay-200 ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <p
            className="font-condensed text-xs uppercase tracking-wider text-center mb-3"
            style={{ color: `${colors.brassBase}cc` }}
          >
            Mastery Progress
          </p>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPatterns }, (_, i) => {
              const isFilled = i < masteryProgress;
              const isCurrent = i === masteryProgress - 1;

              return (
                <div
                  key={i}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCurrent ? 'animate-brass-gleam' : ''
                  }`}
                  style={{
                    background: isFilled
                      ? `linear-gradient(135deg, ${colors.brassHighlight} 0%, ${colors.brassBase} 50%, ${colors.brassShadow} 100%)`
                      : colors.woodMid,
                    boxShadow: isFilled
                      ? `0 0 12px rgba(201, 169, 97, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.3)`
                      : 'inset 0 1px 2px rgba(0, 0, 0, 0.3)',
                    border: isFilled ? 'none' : `1px solid ${colors.woodDark}`,
                  }}
                >
                  {isFilled && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={colors.woodDark}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
          <p
            className="font-condensed text-sm text-center mt-2"
            style={{ color: `${colors.brassBase}aa` }}
          >
            {masteryProgress} of {totalPatterns} patterns mastered
          </p>
        </div>

        {/* Action Buttons */}
        <div
          className={`flex items-center gap-4 mt-8 transition-all duration-500 delay-300 ${
            showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <BrassButton onClick={onPracticeAgain} variant="secondary">
            Practice Again
          </BrassButton>
          <BrassButton onClick={onNextPattern} variant="primary">
            Next Pattern
          </BrassButton>
        </div>
      </div>

      {/* Decorative corner elements */}
      <div
        className="absolute top-4 left-4 w-8 h-8 pointer-events-none"
        style={{
          borderTop: `2px solid ${colors.brassBase}40`,
          borderLeft: `2px solid ${colors.brassBase}40`,
        }}
      />
      <div
        className="absolute top-4 right-4 w-8 h-8 pointer-events-none"
        style={{
          borderTop: `2px solid ${colors.brassBase}40`,
          borderRight: `2px solid ${colors.brassBase}40`,
        }}
      />
      <div
        className="absolute bottom-4 left-4 w-8 h-8 pointer-events-none"
        style={{
          borderBottom: `2px solid ${colors.brassBase}40`,
          borderLeft: `2px solid ${colors.brassBase}40`,
        }}
      />
      <div
        className="absolute bottom-4 right-4 w-8 h-8 pointer-events-none"
        style={{
          borderBottom: `2px solid ${colors.brassBase}40`,
          borderRight: `2px solid ${colors.brassBase}40`,
        }}
      />
    </div>
  );
};

export default PhaseMastery;
