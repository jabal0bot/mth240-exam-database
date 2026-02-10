import React, { useState, useCallback } from 'react';
import { ToolCard } from './ToolCard';

/**
 * Exam reference data structure
 */
interface ExamReference {
  /** Unique identifier for the exam */
  examId: string;
  /** Year of the exam */
  year: number;
  /** Question number in the exam */
  questionNumber: number;
  /** Preview text of the question */
  preview: string;
}

/**
 * Props for the PhasePractice component
 */
interface PhasePracticeProps {
  /** Name of the pattern being practiced */
  patternName: string;
  /** List of exam references for the pattern */
  examReferences: ExamReference[];
  /** Callback when user completes the practice phase */
  onComplete: () => void;
  /** Callback when user goes back */
  onBack: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Search/Glasses Icon for Pattern Spectroscope
 */
const SpectroscopeIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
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
    <circle
      cx="10"
      cy="10"
      r="7"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M21 21L15 15"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="10"
      cy="10"
      r="3"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Hammer/Anvil Icon for Practice Forge
 */
const ForgeIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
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
      d="M8 20H16"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6 20L7 14H17L18 20"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 14V10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4 10L20 6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 6L6 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Back Arrow Icon
 */
const BackArrowIcon: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    className={className}
    style={style}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M19 12H5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 19L5 12L12 5"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Wax Seal Button - Styled button that looks like a wax seal
 */
interface WaxSealButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

const WaxSealButton: React.FC<WaxSealButtonProps> = ({ children, onClick, disabled = false }) => {
  const colors = {
    waxRed: '#B85450',
    waxDark: '#8B3A36',
    waxLight: '#D4736F',
    brassHighlight: '#e8d5a3',
    brassBase: '#c9a961',
    brassShadow: '#8b7355',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        relative px-8 py-4 rounded-full font-condensed text-sm uppercase tracking-wider
        transition-all duration-300 ease-out
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none
        hover:-translate-y-1 active:translate-y-0
      `}
      style={{
        background: disabled
          ? `linear-gradient(135deg, ${colors.waxLight} 0%, ${colors.waxRed} 50%, ${colors.waxDark} 100%)`
          : `linear-gradient(135deg, ${colors.brassHighlight} 0%, ${colors.brassBase} 50%, ${colors.brassShadow} 100%)`,
        color: disabled ? '#fff' : '#1a2332',
        boxShadow: disabled
          ? '0 4px 6px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
          : '0 6px 12px -2px rgba(201, 169, 97, 0.4), 0 4px 6px -1px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        border: '2px solid rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* Wax seal texture effect */}
      <span
        className="absolute inset-0 rounded-full opacity-30"
        style={{
          background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0%, transparent 50%)`,
        }}
      />
      <span className="relative z-10 font-semibold">{children}</span>
    </button>
  );
};

/**
 * Exam Reference Scroll - Aged paper scroll displaying exam reference
 */
interface ExamReferenceScrollProps {
  reference: ExamReference;
  onClick?: () => void;
}

const ExamReferenceScroll: React.FC<ExamReferenceScrollProps> = ({ reference, onClick }) => {
  const colors = {
    paperAged: '#EDE8DC',
    paperDark: '#D4CFC3',
    inkBlack: '#1A1A2E',
    pencilGray: '#3D3D3D',
    woodDark: '#2d1f14',
  };

  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-200 hover:-translate-y-0.5 group"
      style={{
        background: `linear-gradient(180deg, ${colors.paperAged} 0%, ${colors.paperDark} 100%)`,
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
      }}
    >
      {/* Scroll edges */}
      <div
        className="h-1 w-full rounded-t"
        style={{
          background: `linear-gradient(90deg, ${colors.woodDark} 0%, ${colors.paperDark} 20%, ${colors.paperDark} 80%, ${colors.woodDark} 100%)`,
        }}
      />

      <div className="p-4">
        {/* Header: Exam ID and Question */}
        <div className="flex items-center justify-between mb-2">
          <span
            className="font-condensed text-xs uppercase tracking-wider"
            style={{ color: colors.inkBlack }}
          >
            MTH240 {reference.year}
          </span>
          <span
            className="font-mono text-xs px-2 py-0.5 rounded"
            style={{
              backgroundColor: 'rgba(45, 31, 20, 0.1)',
              color: colors.woodDark,
            }}
          >
            Q{reference.questionNumber}
          </span>
        </div>

        {/* Preview text */}
        <p
          className="text-sm line-clamp-2"
          style={{ color: colors.pencilGray }}
        >
          {reference.preview}
        </p>

        {/* Click hint */}
        <p
          className="text-xs mt-2 italic opacity-0 group-hover:opacity-60 transition-opacity"
          style={{ color: colors.woodDark }}
        >
          Click to view full question
        </p>
      </div>

      {/* Scroll bottom edge */}
      <div
        className="h-1 w-full rounded-b"
        style={{
          background: `linear-gradient(90deg, ${colors.woodDark} 0%, ${colors.paperDark} 20%, ${colors.paperDark} 80%, ${colors.woodDark} 100%)`,
        }}
      />
    </button>
  );
};

/**
 * Practice Problem Card - Displays a guided practice problem
 */
const PracticeProblemCard: React.FC = () => {
  const colors = {
    blueprintBase: '#e8eef4',
    blueprintInk: '#1a2332',
    brassBase: '#c9a961',
    woodDark: '#2d1f14',
  };

  return (
    <div
      className="p-6 rounded-sm"
      style={{
        backgroundColor: colors.blueprintBase,
        border: `1px solid rgba(30, 58, 95, 0.2)`,
        backgroundImage: `
          linear-gradient(rgba(30, 58, 95, 0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(30, 58, 95, 0.04) 1px, transparent 1px)
        `,
        backgroundSize: '20px 20px',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <div
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: colors.brassBase }}
        />
        <span
          className="font-condensed text-xs uppercase tracking-wider"
          style={{ color: colors.blueprintInk }}
        >
          Guided Practice
        </span>
      </div>

      <p
        className="font-serif text-base mb-4"
        style={{ color: colors.blueprintInk }}
      >
        Practice problems will be loaded here. The Practice Forge provides:
      </p>

      <ul className="space-y-3">
        {[
          'Step-by-step hints that reveal progressively',
          'Error detection with corrective guidance',
          'Progress tracking across sessions',
        ].map((feature, index) => (
          <li
            key={index}
            className="flex items-start gap-3 text-sm"
            style={{ color: `${colors.blueprintInk}cc` }}
          >
            <span
              className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: colors.woodDark }}
            />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div
        className="mt-6 p-4 rounded-sm text-center"
        style={{
          backgroundColor: 'rgba(45, 31, 20, 0.05)',
          border: `1px dashed rgba(45, 31, 20, 0.2)`,
        }}
      >
        <p
          className="text-sm italic"
          style={{ color: `${colors.blueprintInk}99` }}
        >
          Select a practice problem to begin forging your mastery
        </p>
      </div>
    </div>
  );
};

/**
 * PhasePractice - Phase 3 of the Master Craftsman's Codex
 *
 * The Practice phase where students select tools from a leather tool roll
 * to practice the pattern. Features:
 * - Leather-textured tool roll background with rolled edges
 * - Two ToolCards: Pattern Spectroscope and Practice Forge
 * - Exam references displayed as aged paper scrolls
 * - Practice problem area with guided hints
 * - Wax seal "SEAL MASTERY" button (activates when tool selected)
 *
 * @example
 * ```tsx
 * <PhasePractice
 *   patternName="Power Reduction"
 *   examReferences={[
 *     { examId: 'mt1', year: 2024, questionNumber: 3, preview: 'Integrate x²e^(3x)...' },
 *   ]}
 *   onComplete={() => setPhase('complete')}
 *   onBack={() => setPhase('strategy')}
 * />
 * ```
 */
export const PhasePractice: React.FC<PhasePracticeProps> = ({
  patternName,
  examReferences,
  onComplete,
  onBack,
  className = '',
}) => {
  const [selectedTool, setSelectedTool] = useState<'spectroscope' | 'forge' | null>(null);

  const handleToolSelect = useCallback((tool: 'spectroscope' | 'forge') => {
    setSelectedTool(tool);
  }, []);

  const handleComplete = useCallback(() => {
    if (selectedTool) {
      onComplete();
    }
  }, [selectedTool, onComplete]);

  // Codex color palette
  const colors = {
    woodDark: '#2d1f14',
    woodMid: '#3d2817',
    woodLight: '#4a3423',
    brassHighlight: '#e8d5a3',
    brassBase: '#c9a961',
    paperAged: '#EDE8DC',
    blueprintInk: '#1a2332',
  };

  return (
    <div className={`w-full max-w-4xl mx-auto ${className}`}>
      {/* Tool Roll Container */}
      <div
        className="relative rounded-lg overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${colors.woodDark} 0%, ${colors.woodMid} 50%, ${colors.woodDark} 100%)`,
          boxShadow: '0 20px 40px -10px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
        }}
      >
        {/* Top Rolled Edge */}
        <div
          className="h-6 w-full relative"
          style={{
            background: `linear-gradient(180deg, ${colors.woodDark} 0%, ${colors.woodLight} 50%, ${colors.woodMid} 100%)`,
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Leather grain texture simulation */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `repeating-linear-gradient(
                90deg,
                transparent 0px,
                rgba(0, 0, 0, 0.1) 1px,
                transparent 2px,
                transparent 8px
              )`,
            }}
          />
          {/* Stitching */}
          <div
            className="absolute bottom-1 left-0 right-0 h-px opacity-30"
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
        </div>

        {/* Header */}
        <div className="px-6 py-4 text-center">
          <p
            className="font-condensed text-xs uppercase tracking-widest mb-1"
            style={{ color: colors.brassBase }}
          >
            Phase 3: Practice
          </p>
          <h2
            className="font-condensed text-xl uppercase tracking-wide"
            style={{ color: colors.paperAged }}
          >
            Practice Forge
          </h2>
          <p
            className="font-serif text-sm mt-1"
            style={{ color: `${colors.paperAged}cc` }}
          >
            {patternName}
          </p>
        </div>

        {/* Tool Cards Container */}
        <div className="px-6 pb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pattern Spectroscope */}
            <ToolCard
              icon={<SpectroscopeIcon style={{ color: colors.blueprintInk }} />}
              title="Pattern Spectroscope"
              description="Analyze past exam questions"
              features={['5 exam references', 'Difficulty ratings', 'Solution walkthroughs']}
              buttonText="Select Tool"
              onSelect={() => handleToolSelect('spectroscope')}
              isSelected={selectedTool === 'spectroscope'}
            />

            {/* Practice Forge */}
            <ToolCard
              icon={<ForgeIcon style={{ color: colors.blueprintInk }} />}
              title="Practice Forge"
              description="Guided problem solving"
              features={['Step-by-step hints', 'Error detection', 'Progress tracking']}
              buttonText="Select Tool"
              onSelect={() => handleToolSelect('forge')}
              isSelected={selectedTool === 'forge'}
            />
          </div>

          {/* Tool Content Area */}
          {selectedTool && (
            <div className="mt-6 animate-fade-in">
              {selectedTool === 'spectroscope' ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div
                      className="w-8 h-8 rounded-sm flex items-center justify-center"
                      style={{
                        backgroundColor: colors.paperAged,
                        border: `1px solid ${colors.brassBase}`,
                      }}
                    >
                      <SpectroscopeIcon
                        className="w-4 h-4"
                        style={{ color: colors.blueprintInk }}
                      />
                    </div>
                    <h3
                      className="font-condensed text-sm uppercase tracking-wider"
                      style={{ color: colors.paperAged }}
                    >
                      Exam References
                    </h3>
                  </div>

                  {/* Exam References Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {examReferences.map((reference, index) => (
                      <ExamReferenceScroll
                        key={`${reference.examId}-${index}`}
                        reference={reference}
                        onClick={() => {
                          // TODO: Navigate to full question view
                          console.log('View question:', reference);
                        }}
                      />
                    ))}
                  </div>

                  {examReferences.length === 0 && (
                    <div
                      className="p-6 text-center rounded-sm"
                      style={{
                        backgroundColor: 'rgba(237, 232, 220, 0.1)',
                        border: `1px dashed ${colors.brassBase}40`,
                      }}
                    >
                      <p
                        className="text-sm italic"
                        style={{ color: `${colors.paperAged}99` }}
                      >
                        No exam references available for this pattern
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div
                      className="w-8 h-8 rounded-sm flex items-center justify-center"
                      style={{
                        backgroundColor: colors.paperAged,
                        border: `1px solid ${colors.brassBase}`,
                      }}
                    >
                      <ForgeIcon className="w-4 h-4" style={{ color: colors.blueprintInk }} />
                    </div>
                    <h3
                      className="font-condensed text-sm uppercase tracking-wider"
                      style={{ color: colors.paperAged }}
                    >
                      Practice Forge
                    </h3>
                  </div>

                  <PracticeProblemCard />
                </div>
              )}
            </div>
          )}

          {/* Action Area */}
          <div className="mt-8 pt-6 border-t border-white/10">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              {/* Back Button */}
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 rounded-sm font-condensed text-sm uppercase tracking-wider transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  color: colors.paperAged,
                  border: `1px solid ${colors.brassBase}40`,
                  backgroundColor: 'transparent',
                }}
              >
                <BackArrowIcon style={{ color: colors.brassBase }} />
                Back to Strategy
              </button>

              {/* Seal Mastery Button */}
              <WaxSealButton onClick={handleComplete} disabled={!selectedTool}>
                Seal Mastery
              </WaxSealButton>
            </div>

            {/* Hint text */}
            {!selectedTool && (
              <p
                className="text-center text-xs mt-4 italic"
                style={{ color: `${colors.paperAged}80` }}
              >
                Select a tool above to proceed
              </p>
            )}
          </div>
        </div>

        {/* Bottom Rolled Edge */}
        <div
          className="h-6 w-full relative"
          style={{
            background: `linear-gradient(180deg, ${colors.woodMid} 0%, ${colors.woodLight} 50%, ${colors.woodDark} 100%)`,
            boxShadow: '0 -2px 4px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Leather grain texture simulation */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `repeating-linear-gradient(
                90deg,
                transparent 0px,
                rgba(0, 0, 0, 0.1) 1px,
                transparent 2px,
                transparent 8px
              )`,
            }}
          />
          {/* Stitching */}
          <div
            className="absolute top-1 left-0 right-0 h-px opacity-30"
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
        </div>
      </div>
    </div>
  );
};

export default PhasePractice;
export type { ExamReference, PhasePracticeProps };
