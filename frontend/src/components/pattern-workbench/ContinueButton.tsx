// ContinueButton.tsx - Premium navigation button for Pattern Workbench
// Follows Vercel React best practices: memoized, optimized, accessible
import { memo, useCallback } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';

interface ContinueButtonProps {
  /** Text displayed on the button */
  label: string;
  /** Called when button is clicked */
  onClick: () => void;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Whether to show loading state */
  loading?: boolean;
  /** Visual variant - matches Pattern Workbench phases */
  variant?: 'recognition' | 'strategy' | 'practice' | 'mastery';
  /** Optional icon to display (defaults to ArrowRight) */
  icon?: React.ReactNode;
  /** Whether this is the final step (adds celebration styling) */
  isFinal?: boolean;
}

/**
 * ContinueButton - Premium navigation component for Pattern Workbench
 *
 * Design Principles:
 * - High contrast for visibility
 * - Clear affordances (shadows, borders, hover states)
 * - Accessible focus states
 * - Consistent with Engineering Library aesthetic
 *
 * Performance:
 * - Memoized to prevent unnecessary re-renders
 * - useCallback for stable event handler
 * - CSS transitions for smooth interactions (GPU accelerated)
 */
const ContinueButton = memo(function ContinueButton({
  label,
  onClick,
  disabled = false,
  loading = false,
  variant = 'recognition',
  icon,
  isFinal = false,
}: ContinueButtonProps) {
  // Stable callback to prevent child re-renders
  const handleClick = useCallback(() => {
    if (!disabled && !loading) {
      onClick();
    }
  }, [disabled, loading, onClick]);

  // Variant-specific colors (Engineering Library palette)
  const variantStyles = {
    recognition: {
      bg: 'bg-blueprint-navy',
      hoverBg: 'hover:bg-[#24466f]',
      ring: 'focus:ring-blueprint-navy/30',
      shadow: 'shadow-blueprint-navy/20',
    },
    strategy: {
      bg: 'bg-blueprint-navy',
      hoverBg: 'hover:bg-[#24466f]',
      ring: 'focus:ring-blueprint-navy/30',
      shadow: 'shadow-blueprint-navy/20',
    },
    practice: {
      bg: 'bg-blueprint-navy',
      hoverBg: 'hover:bg-[#24466f]',
      ring: 'focus:ring-blueprint-navy/30',
      shadow: 'shadow-blueprint-navy/20',
    },
    mastery: {
      bg: 'bg-blueprint-navy',
      hoverBg: 'hover:bg-[#24466f]',
      ring: 'focus:ring-blueprint-navy/30',
      shadow: 'shadow-blueprint-navy/20',
    },
  };

  const styles = variantStyles[variant];

  return (
    <button
      onClick={handleClick}
      disabled={disabled || loading}
      className={`
        w-full px-6 py-4 rounded-lg font-mono text-sm uppercase tracking-wider
        flex items-center justify-center gap-3
        transition-all duration-200 ease-out
        ${disabled
          ? 'bg-pencil-gray/30 text-pencil-gray cursor-not-allowed'
          : `${styles.bg} text-white ${styles.hoverBg} shadow-lg ${styles.shadow} hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0`
        }
        focus:outline-none focus:ring-4 ${styles.ring}
      `}
      aria-label={label}
      aria-disabled={disabled || loading}
    >
      {loading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          <span>Loading...</span>
        </>
      ) : (
        <>
          {isFinal && !disabled && (
            <CheckCircle2
              className="w-5 h-5 text-white/80"
              aria-hidden="true"
            />
          )}
          <span>{label}</span>
          {icon || <ArrowRight className="w-5 h-5" aria-hidden="true" />}
        </>
      )}
    </button>
  );
});

/**
 * ContinueButtonContainer - Wrapper with success state styling
 * Use this when showing the button after completing a step
 */
interface ContinueButtonContainerProps {
  children: React.ReactNode;
  title?: string;
  variant?: 'success' | 'default';
}

export const ContinueButtonContainer = memo(function ContinueButtonContainer({
  children,
  title,
  variant = 'default',
}: ContinueButtonContainerProps) {
  const containerStyles =
    variant === 'success'
      ? 'bg-green-50 border-2 border-green-500'
      : 'workbench-card border-2 border-blueprint-navy/20';

  return (
    <div
      className={`
        mt-4 p-4 rounded-lg ${containerStyles}
        animate-in fade-in slide-in-from-bottom-2 duration-300
      `}
    >
      {title && variant === 'success' && (
        <div className="flex items-center gap-2 mb-3">
          <CheckCircle2 className="w-5 h-5 text-green-600" aria-hidden="true" />
          <span className="font-serif text-lg font-bold text-green-800">
            {title}
          </span>
        </div>
      )}
      {children}
    </div>
  );
});

export default ContinueButton;
