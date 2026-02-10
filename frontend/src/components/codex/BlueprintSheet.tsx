import React, { useCallback } from 'react';

/**
 * Props for the BlueprintSheet component
 */
interface BlueprintSheetProps {
  /** Content to render inside the blueprint sheet */
  children: React.ReactNode;
  /** Whether the blueprint is currently unfolded/active */
  isActive: boolean;
  /** Callback when the blueprint enters the active state */
  onEnter?: () => void;
  /** Additional CSS classes to apply */
  className?: string;
}

/**
 * BrassCornerClasp - Decorative brass clasp for blueprint corners
 */
const BrassCornerClasp: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({ position }) => {
  const positionClasses = {
    tl: '-top-3 -left-3',
    tr: '-top-3 -right-3',
    bl: '-bottom-3 -left-3',
    br: '-bottom-3 -right-3',
  };

  return (
    <div
      className={`absolute ${positionClasses[position]} w-6 h-6 z-10`}
      aria-hidden="true"
    >
      <div
        className="w-full h-full rounded-sm border border-codex-brass-shadow"
        style={{
          background: 'linear-gradient(135deg, #e8d5a3 0%, #c9a961 50%, #8b7355 100%)',
          boxShadow: `
            inset 0 1px 0 rgba(255, 255, 255, 0.4),
            0 2px 4px rgba(0, 0, 0, 0.3)
          `,
        }}
      >
        {/* Inner detail border */}
        <div
          className="absolute inset-[3px] border rounded-sm"
          style={{
            borderColor: 'rgba(139, 115, 85, 0.5)',
          }}
        />
      </div>
    </div>
  );
};

/**
 * BlueprintSheet - A 3D unfolding blueprint component
 *
 * Features:
 * - 3D rotateX animation with perspective for unfold effect
 * - Brass corner clasps at all four corners
 * - Blueprint grid pattern background
 * - Smooth 600ms animation with custom cubic-bezier easing
 * - Respects reduced motion preferences
 */
export const BlueprintSheet: React.FC<BlueprintSheetProps> = ({
  children,
  isActive,
  onEnter,
  className = '',
}) => {
  const handleAnimationEnd = useCallback(
    (e: React.AnimationEvent<HTMLDivElement>) => {
      if (isActive && e.animationName === 'blueprint-unfold' && onEnter) {
        onEnter();
      }
    },
    [isActive, onEnter]
  );

  return (
    <div
      className="relative"
      style={{
        perspective: '1200px',
        perspectiveOrigin: 'center top',
      }}
    >
      <div
        className={`
          relative
          bg-codex-blueprint-base
          border
          rounded-sm
          transform-gpu
          ${className}
        `}
        style={{
          // Blueprint grid pattern background
          backgroundImage: `
            linear-gradient(rgba(30, 58, 95, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 58, 95, 0.06) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          borderColor: 'rgba(30, 58, 95, 0.2)',
          // 3D transform setup
          transformStyle: 'preserve-3d',
          transformOrigin: 'top center',
          // Animation
          animation: isActive
            ? 'blueprint-unfold 600ms cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
            : 'blueprint-fold 400ms ease-in forwards',
          // Initial state when inactive
          opacity: isActive ? undefined : 0,
          // Box shadow changes based on state
          boxShadow: isActive
            ? '0 20px 40px -10px rgba(0, 0, 0, 0.4), 0 10px 20px -5px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
            : '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
          willChange: 'transform, opacity',
        }}
        onAnimationEnd={handleAnimationEnd}
      >
        {/* Brass corner clasps */}
        <BrassCornerClasp position="tl" />
        <BrassCornerClasp position="tr" />
        <BrassCornerClasp position="bl" />
        <BrassCornerClasp position="br" />

        {/* Content container */}
        <div className="relative z-0 p-6">{children}</div>
      </div>

      {/* Keyframe animations (injected via style tag for component encapsulation) */}
      <style>{`
        @keyframes blueprint-unfold {
          0% {
            transform: rotateX(-90deg);
            opacity: 0;
          }
          100% {
            transform: rotateX(0deg);
            opacity: 1;
          }
        }

        @keyframes blueprint-fold {
          0% {
            transform: rotateX(0deg);
            opacity: 1;
          }
          100% {
            transform: rotateX(-90deg);
            opacity: 0;
          }
        }

        /* Respect reduced motion preferences */
        @media (prefers-reduced-motion: reduce) {
          [style*="animation: blueprint-unfold"],
          [style*="animation:blueprint-unfold"],
          [style*="animation: blueprint-fold"],
          [style*="animation:blueprint-fold"] {
            animation: none !important;
            transform: rotateX(0deg) !important;
            opacity: 1 !important;
          }
        }
      `}</style>
    </div>
  );
};

export default BlueprintSheet;
