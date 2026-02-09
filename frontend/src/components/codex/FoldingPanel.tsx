import React, { useState, useEffect } from 'react';
import { Lock } from 'lucide-react';

interface FoldingPanelProps {
  stepNumber: number;
  title: string;
  content: React.ReactNode;
  isLocked: boolean;
  isOpen: boolean;
  canOpen: boolean;
  onOpen: () => void;
  className?: string;
}

/**
 * FoldingPanel - Master Craftsman's Codex Component
 *
 * Individual strategy step panel with 3 states:
 * - Locked: Wood texture, cannot be opened
 * - Unlockable: Wood with brass hinge glow, clickable to open
 * - Open: Blueprint paper content with 3D unfold animation
 *
 * Used in Phase 2 (Strategy) where users unlock folding panels
 * to reveal strategy steps.
 */
export const FoldingPanel: React.FC<FoldingPanelProps> = ({
  stepNumber,
  title,
  content,
  isLocked,
  isOpen,
  canOpen,
  onOpen,
  className = '',
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(isOpen);

  // Handle open animation sequence
  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      // Small delay to allow the 3D unfold animation to start
      const timer = setTimeout(() => {
        setShowContent(true);
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
      setIsAnimating(false);
    }
  }, [isOpen]);

  const handleClick = () => {
    if (isLocked || !canOpen || isOpen) return;
    onOpen();
  };

  // Locked State: Wood texture background, centered lock icon
  if (isLocked) {
    return (
      <div
        className={`
          relative overflow-hidden rounded-sm
          bg-codex-wood-mid
          cursor-not-allowed
          ${className}
        `}
        style={{
          background: `
            linear-gradient(180deg, #4a3728 0%, #3d2817 100%)
          `,
          minHeight: '120px',
        }}
      >
        {/* Wood grain texture overlay */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />

        {/* Dark vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.4) 100%)',
          }}
        />

        {/* Centered lock content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full min-h-[120px] p-6">
          <Lock className="w-8 h-8 text-codex-brass-shadow mb-2 opacity-50" />
          <span className="font-condensed text-sm text-codex-brass-shadow opacity-50 tracking-wider">
            LOCKED
          </span>
        </div>
      </div>
    );
  }

  // Unlockable State: Wood background with brass hinge glow
  if (canOpen && !isOpen) {
    return (
      <button
        onClick={handleClick}
        className={`
          relative overflow-hidden rounded-sm w-full text-left
          transition-all duration-300 ease-out
          hover:translate-y-[-4px] hover:shadow-[0_8px_16px_rgba(0,0,0,0.3)]
          focus:outline-none focus:ring-2 focus:ring-codex-brass-base focus:ring-offset-2
          ${className}
        `}
        style={{
          background: `
            linear-gradient(180deg, #4a3728 0%, #3d2817 100%)
          `,
          minHeight: '120px',
        }}
      >
        {/* Wood grain texture */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px),
              linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />

        {/* Brass hinge on left edge with gleam animation */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-10 rounded-r-sm animate-brass-gleam"
          style={{
            background:
              'linear-gradient(90deg, #8b7355 0%, #c9a961 50%, #e8d5a3 100%)',
            boxShadow: '2px 0 4px rgba(0, 0, 0, 0.3)',
          }}
        />

        {/* Brass glow effect */}
        <div
          className="absolute left-0 top-0 bottom-0 w-16 animate-brass-gleam pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(201, 169, 97, 0.2) 0%, transparent 100%)',
          }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full min-h-[120px] p-6 pl-8">
          <span className="font-condensed text-sm text-codex-brass-base tracking-wider mb-1">
            STEP {stepNumber}
          </span>
          <span className="font-serif text-lg text-codex-brass-highlight text-center">
            {title}
          </span>
          <span className="font-condensed text-xs text-codex-brass-base opacity-70 mt-2 tracking-wider">
            CLICK TO UNLOCK
          </span>
        </div>
      </button>
    );
  }

  // Open State: Blueprint paper with 3D unfold animation
  return (
    <div
      className={`
        relative overflow-hidden rounded-sm
        ${className}
      `}
      style={{
        perspective: '1200px',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Animated panel container */}
      <div
        className={`
          relative bg-codex-blueprint-base
          border border-blueprint-navy/20
          transition-all duration-400 ease-out
          ${isAnimating ? 'animate-unfold-panel' : ''}
        `}
        style={{
          transformOrigin: 'left center',
          transform: isOpen ? 'rotateY(0deg)' : 'rotateY(-90deg)',
          opacity: isOpen ? 1 : 0,
          transition: 'transform 400ms ease-out, opacity 400ms ease-out',
          backgroundImage: `
            linear-gradient(rgba(30, 58, 95, 0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 58, 95, 0.06) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          boxShadow:
            '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
        }}
      >
        {/* Left border accent */}
        <div
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{
            background:
              'linear-gradient(180deg, #c9a961 0%, #b87333 100%)',
          }}
        />

        {/* Content container */}
        <div
          className={`
            relative p-6 pl-8
            transition-opacity duration-300 ease-out
            ${showContent ? 'opacity-100' : 'opacity-0'}
          `}
        >
          {/* Header with step number badge and title */}
          <div className="flex items-center gap-3 mb-4">
            {/* Step number badge - brass circle */}
            <div
              className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
              style={{
                background:
                  'linear-gradient(135deg, #e8d5a3 0%, #c9a961 50%, #8b7355 100%)',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
              }}
            >
              <span className="font-mono text-sm font-bold text-codex-blueprint-ink">
                {stepNumber}
              </span>
            </div>

            {/* Title in condensed font */}
            <h3 className="font-condensed text-lg font-semibold text-codex-blueprint-ink tracking-wide uppercase">
              {title}
            </h3>
          </div>

          {/* Content area */}
          <div className="text-codex-blueprint-ink/90 leading-relaxed">
            {content}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoldingPanel;
