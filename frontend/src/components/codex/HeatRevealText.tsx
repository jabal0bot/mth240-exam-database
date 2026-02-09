import React, { useState, useRef, useCallback } from 'react';

interface HeatRevealTextProps {
  /** Text to display in hidden state (barely visible) */
  hiddenText: string;
  /** Text to display after reveal (fully visible) */
  revealedText: string;
  /** Callback fired when text is revealed */
  onReveal?: () => void;
  /** Optional className for styling */
  className?: string;
  /** Whether to enable the flashlight cursor effect */
  enableFlashlight?: boolean;
  /** Size of the flashlight effect in pixels (default: 100) */
  flashlightSize?: number;
}

/**
 * HeatRevealText Component
 *
 * A "Master Craftsman's Codex" component for Phase 1 (Recognition).
 * Users must "heat" (click) text to reveal hidden recognition triggers.
 *
 * Visual Design:
 * - Hidden state: Dark brown text on brown background (barely visible)
 * - Revealed state: Ink color text (fully visible)
 *
 * Features:
 * - Click to reveal mechanism
 * - Optional cursor-following flashlight effect using CSS mask
 * - Accessible to screen readers (aria-live region)
 * - Keyboard accessible (Enter/Space to reveal)
 */
export const HeatRevealText: React.FC<HeatRevealTextProps> = ({
  hiddenText,
  revealedText,
  onReveal,
  className = '',
  enableFlashlight = false,
  flashlightSize = 100,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleReveal = useCallback(() => {
    if (!isRevealed) {
      setIsRevealed(true);
      onReveal?.();
    }
  }, [isRevealed, onReveal]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleReveal();
      }
    },
    [handleReveal]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!enableFlashlight || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      setMousePosition({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    },
    [enableFlashlight]
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
  }, []);

  // Pre-calculate flashlight mask style
  const flashlightMaskStyle = enableFlashlight
    ? {
        maskImage: `radial-gradient(circle ${flashlightSize}px at ${mousePosition.x}px ${mousePosition.y}px, black 0%, transparent 100%)`,
        WebkitMaskImage: `radial-gradient(circle ${flashlightSize}px at ${mousePosition.x}px ${mousePosition.y}px, black 0%, transparent 100%)`,
      }
    : {};

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${className}`}
      onClick={handleReveal}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-live="polite"
      aria-atomic="true"
      aria-label={isRevealed ? revealedText : `Hidden text: ${hiddenText}. Click or press Enter to reveal.`}
    >
      {/* Hidden text layer - barely visible */}
      <span
        className={`
          select-none transition-all duration-300 ease-out
          ${isRevealed ? 'opacity-0' : 'opacity-100'}
        `}
        style={{
          color: '#3d2817', // codex-wood-mid - matches background closely
        }}
        aria-hidden={isRevealed}
      >
        {hiddenText}
      </span>

      {/* Revealed text layer - fully visible */}
      <span
        className={`
          absolute inset-0 select-none transition-all duration-300 ease-out
          ${isRevealed ? 'opacity-100' : 'opacity-0'}
        `}
        style={{
          color: '#1a2332', // codex-blueprint-ink
        }}
        aria-hidden={!isRevealed}
      >
        {revealedText}
      </span>

      {/* Flashlight effect layer (optional) */}
      {enableFlashlight && !isRevealed && isHovering && (
        <span
          className="absolute inset-0 select-none pointer-events-none"
          style={{
            color: '#1a2332', // codex-blueprint-ink - revealed color
            ...flashlightMaskStyle,
          }}
          aria-hidden="true"
        >
          {revealedText}
        </span>
      )}

      {/* Screen reader only text */}
      <span className="sr-only">
        {isRevealed ? revealedText : `Hidden text. Click to reveal.`}
      </span>
    </div>
  );
};

/**
 * HeatRevealTextBlock Component
 *
 * A block-level variant for multi-line text content.
 * Uses the same heat reveal mechanism but with block display.
 */
interface HeatRevealTextBlockProps extends HeatRevealTextProps {
  /** Additional content to show after reveal */
  children?: React.ReactNode;
}

export const HeatRevealTextBlock: React.FC<HeatRevealTextBlockProps> = ({
  hiddenText,
  revealedText,
  onReveal,
  className = '',
  enableFlashlight = false,
  flashlightSize = 100,
  children,
}) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleReveal = useCallback(() => {
    if (!isRevealed) {
      setIsRevealed(true);
      onReveal?.();
    }
  }, [isRevealed, onReveal]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleReveal();
      }
    },
    [handleReveal]
  );

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!enableFlashlight || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      setMousePosition({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    },
    [enableFlashlight]
  );

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
  }, []);

  // Pre-calculate flashlight mask style
  const flashlightMaskStyle = enableFlashlight
    ? {
        maskImage: `radial-gradient(circle ${flashlightSize}px at ${mousePosition.x}px ${mousePosition.y}px, black 0%, transparent 100%)`,
        WebkitMaskImage: `radial-gradient(circle ${flashlightSize}px at ${mousePosition.x}px ${mousePosition.y}px, black 0%, transparent 100%)`,
      }
    : {};

  return (
    <div
      ref={containerRef}
      className={`relative ${className}`}
      onClick={handleReveal}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      aria-live="polite"
      aria-atomic="true"
      aria-label={isRevealed ? revealedText : `Hidden text: ${hiddenText}. Click or press Enter to reveal.`}
    >
      {/* Hidden text layer */}
      <div
        className={`
          transition-all duration-300 ease-out
          ${isRevealed ? 'opacity-0' : 'opacity-100'}
        `}
        style={{
          color: '#3d2817', // codex-wood-mid
        }}
        aria-hidden={isRevealed}
      >
        {hiddenText}
      </div>

      {/* Revealed content layer */}
      <div
        className={`
          absolute inset-0 transition-all duration-300 ease-out
          ${isRevealed ? 'opacity-100' : 'opacity-0'}
        `}
        style={{
          color: '#1a2332', // codex-blueprint-ink
        }}
        aria-hidden={!isRevealed}
      >
        {revealedText}
        {children}
      </div>

      {/* Flashlight effect layer */}
      {enableFlashlight && !isRevealed && isHovering && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            color: '#1a2332',
            ...flashlightMaskStyle,
          }}
          aria-hidden="true"
        >
          {revealedText}
        </div>
      )}

      {/* Screen reader only */}
      <span className="sr-only">
        {isRevealed ? revealedText : `Hidden text. Click to reveal.`}
      </span>
    </div>
  );
};

export default HeatRevealText;
