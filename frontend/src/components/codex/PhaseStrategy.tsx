import React, { useState, useCallback } from 'react';
import { BlueprintSheet } from './BlueprintSheet';
import { ChevronRight, ChevronLeft, Lock, Unlock, CheckCircle } from 'lucide-react';

/**
 * Strategy step data structure
 */
export interface StrategyStep {
  stepNumber: number;
  title: string;
  content: React.ReactNode;
}

/**
 * Props for the FoldingPanel sub-component
 */
interface FoldingPanelProps {
  stepNumber: number;
  title: string;
  children: React.ReactNode;
  isUnlocked: boolean;
  isOpened: boolean;
  onOpen: () => void;
}

/**
 * FoldingPanel - A single folding panel in the strategy sequence
 *
 * Visual Design:
 * - Closed/Locked: Shows step number and title, brass lock icon
 * - Closed/Unlocked: Shows step number and title, subtle glow, clickable
 * - Opened: Full content revealed with unfold animation
 */
const FoldingPanel: React.FC<FoldingPanelProps> = ({
  stepNumber,
  title,
  children,
  isUnlocked,
  isOpened,
  onOpen,
}) => {
  const handleClick = useCallback(() => {
    if (isUnlocked && !isOpened) {
      onOpen();
    }
  }, [isUnlocked, isOpened, onOpen]);

  // Codex color palette
  const colors = {
    blueprintInk: '#1a2332',
    blueprintBase: '#e8eef4',
    brassBase: '#c9a961',
    brassHighlight: '#e8d5a3',
    brassShadow: '#8b7355',
    paperAged: '#EDE8DC',
  };

  return (
    <div
      className={`
        relative rounded-sm overflow-hidden
        transition-all duration-300 ease-out
        ${isUnlocked && !isOpened ? 'cursor-pointer hover:shadow-lg' : ''}
        ${isOpened ? 'shadow-md' : 'shadow-sm'}
      `}
      style={{
        backgroundColor: isOpened ? colors.paperAged : colors.blueprintBase,
        border: `1px solid ${isUnlocked ? colors.brassBase : 'rgba(30, 58, 95, 0.15)'}`,
        minHeight: isOpened ? 'auto' : '120px',
      }}
      onClick={handleClick}
      role="button"
      tabIndex={isUnlocked && !isOpened ? 0 : -1}
      aria-expanded={isOpened}
      aria-disabled={!isUnlocked}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && isUnlocked && !isOpened) {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      {/* Header - always visible */}
      <div
        className={`
          flex items-center justify-between p-4
          transition-colors duration-200
          ${isUnlocked && !isOpened ? 'hover:bg-white/50' : ''}
        `}
      >
        <div className="flex items-center gap-3">
          {/* Step number badge */}
          <div
            className={`
              w-8 h-8 rounded-full flex items-center justify-center
              font-mono text-sm font-semibold
              transition-all duration-200
            `}
            style={{
              backgroundColor: isOpened
                ? colors.brassBase
                : isUnlocked
                  ? 'rgba(201, 169, 97, 0.2)'
                  : 'rgba(30, 58, 95, 0.1)',
              color: isOpened || isUnlocked ? colors.blueprintInk : 'rgba(26, 35, 50, 0.4)',
            }}
          >
            {isOpened ? <CheckCircle className="w-4 h-4" /> : stepNumber}
          </div>

          {/* Title */}
          <h4
            className="font-serif text-base font-semibold"
            style={{
              color: isUnlocked ? colors.blueprintInk : 'rgba(26, 35, 50, 0.4)',
            }}
          >
            {title}
          </h4>
        </div>

        {/* Lock/Status icon */}
        <div
          className="transition-all duration-200"
          style={{
            color: isOpened
              ? colors.brassBase
              : isUnlocked
                ? colors.brassShadow
                : 'rgba(26, 35, 50, 0.3)',
          }}
        >
          {isOpened ? (
            <CheckCircle className="w-5 h-5" />
          ) : isUnlocked ? (
            <Unlock className="w-5 h-5" />
          ) : (
            <Lock className="w-5 h-5" />
          )}
        </div>
      </div>

      {/* Content - only visible when opened */}
      <div
        className={`
          overflow-hidden transition-all duration-500 ease-out
          ${isOpened ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}
        `}
      >
        <div
          className="px-4 pb-4 pt-0"
          style={{
            borderTop: isOpened ? `1px dashed ${colors.brassShadow}` : 'none',
            margin: '0 1rem',
          }}
        >
          <div className="pt-4 text-sm leading-relaxed" style={{ color: colors.blueprintInk }}>
            {children}
          </div>
        </div>
      </div>

      {/* Unlocked glow effect */}
      {isUnlocked && !isOpened && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 20px rgba(201, 169, 97, 0.15)`,
          }}
        />
      )}
    </div>
  );
};

/**
 * Props for the PhaseStrategy component
 */
export interface PhaseStrategyProps {
  /** Name of the pattern being studied */
  patternName: string;
  /** Array of strategy steps to display */
  strategySteps: StrategyStep[];
  /** Callback when user completes the strategy phase */
  onComplete: () => void;
  /** Callback when user goes back to recognition phase */
  onBack: () => void;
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
    <button onClick={onClick} disabled={disabled} className={baseStyles} style={variantStyles}>
      {children}
    </button>
  );
};

/**
 * PhaseStrategy - Phase 2 of the Master Craftsman's Codex
 *
 * The Strategy phase where students learn the step-by-step solution approach.
 * Features:
 * - Blueprint sheet container with brass clasps
 * - 4 folding panels that unlock sequentially
 * - Progress indicator showing unlocked steps
 * - Continue button (brass style, disabled until all panels opened)
 * - Back button to return to Recognition phase
 *
 * Panel unlocking logic:
 * - Panel 1 starts unlocked
 * - Panel N unlocks when Panel N-1 is opened
 * - Continue button enables when all 4 panels are opened
 *
 * Layout:
 * - Desktop: 4 panels in horizontal row
 * - Tablet: 2x2 grid
 * - Mobile: Stacked vertically
 *
 * @example
 * ```tsx
 * <PhaseStrategy
 *   patternName="Power Reduction"
 *   strategySteps={[
 *     { stepNumber: 1, title: "Identify Components", content: "..." },
 *     { stepNumber: 2, title: "Choose u and dv", content: "..." },
 *     { stepNumber: 3, title: "Apply Formula", content: "..." },
 *     { stepNumber: 4, title: "Simplify Result", content: "..." },
 *   ]}
 *   onComplete={() => setPhase('practice')}
 *   onBack={() => setPhase('recognition')}
 * />
 * ```
 */
export const PhaseStrategy: React.FC<PhaseStrategyProps> = ({
  patternName,
  strategySteps,
  onComplete,
  onBack,
  className = '',
}) => {
  // State for tracking unlocked and opened panels
  const [unlockedPanels, setUnlockedPanels] = useState<number[]>([1]); // Panel 1 starts unlocked
  const [openedPanels, setOpenedPanels] = useState<number[]>([]);
  const [isSheetActive, setIsSheetActive] = useState(true);

  // Handle opening a panel
  const handleOpenPanel = useCallback(
    (stepNumber: number) => {
      if (!openedPanels.includes(stepNumber)) {
        const newOpenedPanels = [...openedPanels, stepNumber];
        setOpenedPanels(newOpenedPanels);

        // Unlock the next panel if it exists
        const nextPanel = stepNumber + 1;
        if (nextPanel <= strategySteps.length && !unlockedPanels.includes(nextPanel)) {
          setUnlockedPanels([...unlockedPanels, nextPanel]);
        }
      }
    },
    [openedPanels, unlockedPanels, strategySteps.length]
  );

  // Check if all panels are opened
  const allPanelsOpened = openedPanels.length === strategySteps.length;

  // Calculate progress
  const progressText = `Step ${Math.min(openedPanels.length + 1, strategySteps.length)} of ${strategySteps.length} unlocked`;

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      <BlueprintSheet isActive={isSheetActive} onEnter={() => setIsSheetActive(true)}>
        <div className="flex flex-col gap-6">
          {/* Header: Solution Strategy */}
          <header className="text-center">
            <p
              className="font-condensed text-xs uppercase tracking-widest mb-2"
              style={{ color: '#1a2332' }}
            >
              Phase 2: Strategy
            </p>
            <h2
              className="font-condensed text-xl uppercase tracking-wide"
              style={{ color: '#1a2332' }}
            >
              Solution Strategy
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
              {patternName}
            </h3>
            <p className="font-mono text-xs mt-2" style={{ color: 'rgba(26, 35, 50, 0.6)' }}>
              {progressText}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md mx-auto">
            <div
              className="h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgba(30, 58, 95, 0.1)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${(openedPanels.length / strategySteps.length) * 100}%`,
                  background: 'linear-gradient(90deg, #c9a961, #e8d5a3)',
                }}
              />
            </div>
          </div>

          {/* Folding Panels Grid */}
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            }}
          >
            {strategySteps.map((step) => (
              <FoldingPanel
                key={step.stepNumber}
                stepNumber={step.stepNumber}
                title={step.title}
                isUnlocked={unlockedPanels.includes(step.stepNumber)}
                isOpened={openedPanels.includes(step.stepNumber)}
                onOpen={() => handleOpenPanel(step.stepNumber)}
              >
                {step.content}
              </FoldingPanel>
            ))}
          </div>

          {/* Instructions */}
          {!allPanelsOpened && (
            <p
              className="text-xs text-center italic"
              style={{ color: 'rgba(26, 35, 50, 0.5)' }}
            >
              Click each unlocked panel to reveal the strategy step. Unlock all panels to continue.
            </p>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-black/10">
            <BrassButton onClick={onBack} variant="secondary">
              <ChevronLeft className="w-4 h-4 inline mr-1" />
              Back
            </BrassButton>

            <BrassButton onClick={onComplete} disabled={!allPanelsOpened}>
              Continue to Practice
              <ChevronRight className="w-4 h-4 inline ml-1" />
            </BrassButton>
          </div>
        </div>
      </BlueprintSheet>
    </div>
  );
};

export default PhaseStrategy;
