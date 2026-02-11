# Pattern Workbench Premium Redesign - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the Pattern Workbench from plain, broken components into a premium, fully-functional "Draftsman's Blueprint Table" experience with proper visibility, animations, and design.

**Architecture:** Use CSS-first visibility with Framer Motion enhancement, add premium blueprint aesthetic with layered shadows and technical details, fix all animation and visibility issues identified in technical review.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Framer Motion, Engineering Library design tokens

---

## Critical Issues Summary (From Technical Review)

### 1. Visibility Issues (CRITICAL)
- Framer Motion `initial="hidden"` with `opacity: 0` hides content if JS fails
- `rotateX: -90` in StrategyPhase makes panels invisible
- Users report "navigating blind" - can't see components at all

### 2. Design Issues (HIGH)
- Cards are plain `bg-white rounded-lg border-2` boxes
- Low contrast borders (`/20` opacity) look greyed out
- Missing blueprint texture, corner marks, technical details
- No visual hierarchy or depth

### 3. Animation Issues (HIGH)
- `height: 'auto'` animation causes layout thrashing
- No reduced motion support
- Quiz options reshuffle unnecessarily
- Missing `will-change` optimization

### 4. Functionality Issues (MEDIUM)
- PracticePhase uses mock questions instead of real data
- Heat reveal mechanic needs enhancement
- Step-by-step reveal system needs polish

---

## Phase 1: Fix Critical Visibility Issues

### Task 1.1: Create Safe Animation Variants

**Files:**
- Modify: `frontend/src/lib/animations.ts`

**Step 1: Add safe variants that start visible**

```typescript
// Add to animations.ts after existing exports

/**
 * Safe variants that ensure content is always visible
 * Use these instead of standard variants for critical UI
 */
export const safeStaggerContainer = (staggerDelay: number = STAGGER.normal): Variants => ({
  hidden: { opacity: 1 }, // NEVER hide content
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.1,
    },
  },
});

export const safeFadeInUp: Variants = {
  hidden: { opacity: 1, y: 0 }, // Start visible, no offset
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

/**
 * Blueprint panel that starts visible with subtle settle animation
 * Maximum rotateX: -15 degrees (never perpendicular to viewport)
 */
export const safeBlueprintUnfold: Variants = {
  hidden: {
    opacity: 1,        // Always visible
    rotateX: -8,       // Tilted but readable
    y: 10,
    transformOrigin: 'top center',
  },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.dramatic,
    },
  },
};
```

**Step 2: Add useReducedMotion hook**

```typescript
// Add to animations.ts

import { useState, useEffect } from 'react';

/**
 * Hook to detect reduced motion preference
 * Updates live when user changes system preference
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);

    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  return reduced;
}
```

**Step 3: Commit**

```bash
git add frontend/src/lib/animations.ts
git commit -m "feat: add safe animation variants and useReducedMotion hook

- safeStaggerContainer: never hides content
- safeFadeInUp: starts visible
- safeBlueprintUnfold: max -8deg rotation (readable)
- useReducedMotion: live preference detection"
```

---

### Task 1.2: Fix RecognitionPhase Visibility

**Files:**
- Modify: `frontend/src/components/pattern-workbench/RecognitionPhase.tsx`

**Step 1: Replace Framer Motion with CSS-first approach**

```tsx
// RecognitionPhase.tsx - Complete rewrite

import { useState, useEffect } from 'react';
import { Lightbulb, Eye, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { useReducedMotion } from '../../lib/animations';

interface RecognitionPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
}

const DISTRACTOR_OPTIONS = [
  { latex: '$\\int \\frac{1}{x^2 + 1} \\, dx$', isCorrect: false },
  { latex: '$\\int e^{x} \\sin(x) \\, dx$', isCorrect: false },
  { latex: '$\\int \\ln(x) \\, dx$', isCorrect: false },
  { latex: '$\\int x^2 e^{x} \\, dx$', isCorrect: false },
  { latex: '$\\int \\frac{\\ln(x)}{x} \\, dx$', isCorrect: false },
];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function RecognitionPhase({ pattern, onComplete }: RecognitionPhaseProps) {
  const [signalRevealed, setSignalRevealed] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizComplete, setQuizComplete] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [quizOptions, setQuizOptions] = useState<Array<{latex: string, isCorrect: boolean}>>([]);
  const reducedMotion = useReducedMotion();

  // Initialize quiz options only when attemptCount changes
  useEffect(() => {
    const correct = { latex: pattern.canonical_form_latex, isCorrect: true };
    const shuffledDistractors = shuffleArray(DISTRACTOR_OPTIONS).slice(0, 3);
    setQuizOptions(shuffleArray([correct, ...shuffledDistractors]));
  }, [pattern.canonical_form_latex, attemptCount]);

  const handleOptionSelect = (index: number) => {
    if (quizComplete || selectedOption !== null) return;
    setSelectedOption(index);
    if (quizOptions[index]?.isCorrect) {
      setQuizComplete(true);
    }
  };

  const handleTryAgain = () => {
    setSelectedOption(null);
    setAttemptCount(prev => prev + 1);
  };

  return (
    <div className={`space-y-8 ${reducedMotion ? 'reduced-motion' : ''}`}>
      {/* Identification Signal Card - Premium Blueprint Style */}
      <div className="relative blueprint-card blueprint-premium">
        {/* Corner registration marks */}
        <div className="blueprint-corner-tl" />
        <div className="blueprint-corner-tr" />
        <div className="blueprint-corner-bl" />
        <div className="blueprint-corner-br" />

        {/* Drawing number */}
        <div className="drawing-number">DWG-{pattern.id.toUpperCase().slice(0, 8)}-A</div>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded bg-highlighter-yellow/30 border border-highlighter-yellow/50">
            <Eye className="w-5 h-5 text-ink-black" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-ink-black">
              Identification Signal
            </h3>
            <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
              How to recognize this pattern on exams
            </p>
          </div>
        </div>

        {/* Heat Reveal Area - Always visible with CSS fallback */}
        <div
          className="relative cursor-pointer group heat-reveal-container"
          onClick={() => setSignalRevealed(true)}
        >
          <div
            className={`p-4 bg-highlighter-yellow/20 rounded border-2 transition-all duration-500 ${
              signalRevealed
                ? 'border-highlighter-yellow/50'
                : 'border-highlighter-yellow/30'
            }`}
            style={{
              filter: signalRevealed ? 'none' : 'blur(4px)',
              opacity: signalRevealed ? 1 : 0.6,
            }}
          >
            <div className="text-ink-black text-lg leading-relaxed">
              <LatexRenderer tex={pattern.identification_signal} />
            </div>
          </div>

          {!signalRevealed && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-blueprint-navy text-white px-6 py-3 rounded font-mono text-sm uppercase tracking-wider shadow-lg hover:bg-blueprint-navy/90 transition-colors">
                Click to Reveal
              </div>
            </div>
          )}
        </div>

        {/* Canonical Form Reference */}
        <div className="mt-4 p-4 bg-paper-cream rounded border-2 border-blueprint-navy/20">
          <span className="font-mono text-xs text-blueprint-navy uppercase tracking-wider block mb-2 font-semibold">
            Look for this form:
          </span>
          <div className="text-ink-black font-mono text-xl">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>

        {/* Scale indicator */}
        <div className="scale-indicator">SCALE: 1:1</div>
      </div>

      {/* Pattern Matching Quiz */}
      {signalRevealed && (
        <div className="blueprint-card blueprint-premium">
          <div className="blueprint-corner-tl" />
          <div className="blueprint-corner-tr" />
          <div className="blueprint-corner-bl" />
          <div className="blueprint-corner-br" />

          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded bg-blueprint-navy/20 border border-blueprint-navy/30">
              <Lightbulb className="w-5 h-5 text-blueprint-navy" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-bold text-ink-black">
                Pattern Recognition Quiz
              </h3>
              <p className="font-mono text-xs text-blueprint-navy uppercase tracking-wider">
                Which integral matches the {pattern.name} pattern?
              </p>
            </div>
          </div>

          <p className="text-ink-black mb-4 font-medium">
            Select the integral that follows the identification signal you just learned.
          </p>

          <div className="space-y-3">
            {quizOptions.map((option, index) => (
              <button
                key={`${attemptCount}-${index}`}
                onClick={() => handleOptionSelect(index)}
                disabled={selectedOption !== null}
                className={`
                  w-full p-4 rounded border-2 text-left transition-all duration-200
                  ${selectedOption === index
                    ? option.isCorrect
                      ? 'bg-green-50 border-green-500 shadow-md'
                      : 'bg-red-50 border-red-500 shadow-md'
                    : selectedOption !== null && option.isCorrect
                      ? 'bg-green-50 border-green-500'
                      : 'bg-white border-blueprint-navy/40 hover:border-blueprint-navy hover:bg-blueprint-navy/5'
                  }
                  ${selectedOption !== null && index !== selectedOption && !option.isCorrect ? 'opacity-50' : ''}
                `}
                style={{ willChange: selectedOption === index ? 'transform' : 'auto' }}
              >
                <div className="flex items-center justify-between">
                  <div className="text-ink-black text-lg font-semibold">
                    <LatexRenderer tex={option.latex} />
                  </div>
                  {selectedOption === index && (
                    <div className="flex-shrink-0 ml-4">
                      {option.isCorrect ? (
                        <CheckCircle2 className="w-7 h-7 text-green-600" />
                      ) : (
                        <XCircle className="w-7 h-7 text-red-600" />
                      )}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Feedback */}
          {selectedOption !== null && (
            <div className="mt-4">
              {quizOptions[selectedOption]?.isCorrect ? (
                <div className="p-4 bg-green-100 border-2 border-green-600 rounded">
                  <p className="text-green-900 font-bold text-lg">
                    Correct! You recognized the {pattern.name} pattern.
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-red-100 border-2 border-red-600 rounded">
                  <p className="text-red-900 font-bold mb-2">Not quite. Look for:</p>
                  <div className="text-red-800 font-medium">
                    <LatexRenderer tex={pattern.identification_signal} />
                  </div>
                  <button
                    onClick={handleTryAgain}
                    className="mt-4 px-6 py-3 bg-red-600 text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-red-700 transition-colors shadow-md font-bold"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Complete Button */}
          {quizComplete && (
            <div className="mt-6">
              <button
                onClick={onComplete}
                className="w-full px-6 py-4 bg-blueprint-navy text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors flex items-center justify-center gap-2 shadow-lg font-bold"
              >
                Continue to Strategy
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="scale-indicator">REF: P-{pattern.id.toUpperCase().slice(0, 8)}</div>
        </div>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/pattern-workbench/RecognitionPhase.tsx
git commit -m "fix: RecognitionPhase visibility and premium styling

- Replace Framer Motion with CSS-first approach
- Add blueprint-card styling with corner marks
- Fix quiz shuffling with useEffect
- Add useReducedMotion support
- Always visible content with progressive enhancement"
```

---

### Task 1.3: Fix StrategyPhase Visibility

**Files:**
- Modify: `frontend/src/components/pattern-workbench/StrategyPhase.tsx`

**Step 1: Replace problematic blueprint unfold animation**

```tsx
// StrategyPhase.tsx - Key changes

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, CheckCircle2, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import LatexRenderer from '../LatexRenderer';
import { safeBlueprintUnfold, safeFadeInUp, safeStaggerContainer, useReducedMotion } from '../../lib/animations';

// ... interfaces and getStrategySteps function remain same ...

export default function StrategyPhase({
  pattern,
  completedSteps,
  onCompleteStep,
  onComplete,
  onBack,
}: StrategyPhaseProps) {
  const steps = getStrategySteps(pattern);
  const allStepsComplete = steps.every((step) => completedSteps.includes(step.number));
  const reducedMotion = useReducedMotion();

  // Use safe variants that start visible
  const containerVariants = reducedMotion ? undefined : safeStaggerContainer();
  const itemVariants = reducedMotion ? undefined : safeFadeInUp;
  const panelVariants = reducedMotion ? undefined : safeBlueprintUnfold;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      {/* Strategy Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <div className="p-2 rounded bg-blueprint-navy/10">
          <BookOpen className="w-5 h-5 text-blueprint-navy" />
        </div>
        <div>
          <h3 className="font-serif text-xl font-semibold text-ink-black">
            Step-by-Step Strategy
          </h3>
          <p className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
            Unfold each blueprint panel to learn the approach
          </p>
        </div>
      </motion.div>

      {/* Progress Indicator */}
      <motion.div variants={itemVariants} className="flex items-center gap-2">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded flex items-center justify-center font-mono text-sm font-semibold transition-colors ${
                completedSteps.includes(step.number)
                  ? 'bg-green-500 text-white'
                  : index === 0 || completedSteps.includes(steps[index - 1]?.number)
                    ? 'bg-blueprint-navy text-white'
                    : 'bg-pencil-gray/20 text-pencil-gray'
              }`}
            >
              {completedSteps.includes(step.number) ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                step.number
              )}
            </div>
            {index < steps.length - 1 && (
              <div
                className={`w-8 h-0.5 transition-colors ${
                  completedSteps.includes(step.number) ? 'bg-green-500' : 'bg-pencil-gray/20'
                }`}
              />
            )}
          </div>
        ))}
      </motion.div>

      {/* Blueprint Panels - Always visible with subtle animation */}
      <div className="space-y-4" style={{ perspective: '1000px' }}>
        {steps.map((step, index) => {
          const isUnlocked = index === 0 || completedSteps.includes(steps[index - 1]?.number);
          const isComplete = completedSteps.includes(step.number);

          return (
            <motion.div
              key={step.number}
              variants={panelVariants}
              initial="hidden"
              animate="visible"
              className={`relative blueprint-card ${isComplete ? 'border-green-500/30' : ''}`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <AnimatePresence mode="wait">
                {!isUnlocked ? (
                  <motion.div
                    key="locked"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="p-5 bg-pencil-gray/5 border-2 border-dashed border-pencil-gray/40 rounded state-locked"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5 text-pencil-gray" />
                      <span className="font-mono text-sm text-pencil-gray">
                        Complete Step {step.number - 1} to unlock
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="unlocked"
                    variants={panelVariants}
                    initial="hidden"
                    animate="visible"
                    className="blueprint-card-inner"
                  >
                    {/* Step Header */}
                    <div className="flex items-start gap-4 mb-4">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded flex items-center justify-center font-mono text-sm font-semibold transition-colors ${
                          isComplete
                            ? 'bg-green-500 text-white'
                            : 'bg-blueprint-navy text-white'
                        }`}
                      >
                        {isComplete ? <CheckCircle2 className="w-5 h-5" /> : step.number}
                      </div>
                      <div className="flex-1">
                        <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
                          Step {step.number} of {steps.length}
                        </span>
                        <h4 className="font-serif text-lg font-semibold text-ink-black">
                          {step.title}
                        </h4>
                      </div>
                    </div>

                    {/* Step Content */}
                    <div className="pl-14">
                      <div className="prose prose-sm max-w-none text-ink-black">
                        <LatexRenderer tex={step.content} />
                      </div>

                      {/* Complete Step Button */}
                      {!isComplete && (
                        <button
                          onClick={() => onCompleteStep(step.number)}
                          className="mt-4 px-4 py-2 bg-blueprint-navy text-white rounded font-mono text-sm uppercase tracking-wider hover:bg-blueprint-navy/90 transition-colors"
                        >
                          Complete Step {step.number}
                        </button>
                      )}

                      {isComplete && (
                        <div className="mt-4 flex items-center gap-2 text-green-600">
                          <CheckCircle2 className="w-4 h-4" />
                          <span className="font-mono text-sm">Step Complete</span>
                        </div>
                      )}
                    </div>

                    {/* Drawing reference */}
                    <div className="drawing-number">STEP-{step.number}-OF-{steps.length}</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Navigation */}
      <motion.div variants={itemVariants} className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 px-6 py-3 bg-white border-2 border-pencil-gray/20 text-pencil-gray rounded font-mono text-sm uppercase tracking-wider hover:border-pencil-gray/40 transition-colors flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={!allStepsComplete}
          className={`
            flex-1 px-6 py-3 rounded font-mono text-sm uppercase tracking-wider
            flex items-center justify-center gap-2 transition-colors
            ${allStepsComplete
              ? 'bg-blueprint-navy text-white hover:bg-blueprint-navy/90'
              : 'bg-pencil-gray/20 text-pencil-gray cursor-not-allowed'
            }
          `}
        >
          Continue to Practice
          <ArrowRight className="w-4 h-4" />
        </button>
      </motion.div>
    </motion.div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/pattern-workbench/StrategyPhase.tsx
git commit -m "fix: StrategyPhase visibility with safe animations

- Replace rotateX: -90 with safe -8 degrees
- Use safeBlueprintUnfold variant
- Add useReducedMotion support
- Always visible content"
```

---

## Phase 2: Add Premium Blueprint CSS

### Task 2.1: Add Premium Blueprint Card Styles

**Files:**
- Modify: `frontend/src/index.css`

**Step 1: Add blueprint card styles after existing CSS**

```css
/* ==========================================================================
   PREMIUM BLUEPRINT CARD SYSTEM
   Content-first design with progressive enhancement
   ========================================================================== */

/* Base blueprint card - always visible */
.blueprint-card {
  position: relative;
  background: white;
  border: 1px solid rgba(30, 58, 95, 0.4);
  border-radius: 2px;
  padding: 24px;
  box-shadow:
    /* Layer 1: Sharp contact shadow */
    0 1px 2px rgba(30, 58, 95, 0.15),
    /* Layer 2: Mid diffusion */
    0 4px 8px rgba(30, 58, 95, 0.1),
    /* Layer 3: Atmospheric haze */
    0 12px 24px rgba(30, 58, 95, 0.08),
    /* Layer 4: Deep ambient */
    0 24px 48px rgba(30, 58, 95, 0.05),
    /* Inset: Paper pressed into surface */
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

/* Premium variant with grid overlay */
.blueprint-premium {
  position: relative;
}

.blueprint-premium::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(30, 58, 95, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(30, 58, 95, 0.03) 1px, transparent 1px);
  background-size: 20px 20px;
  pointer-events: none;
  border-radius: inherit;
}

/* Corner registration marks */
.blueprint-corner-tl,
.blueprint-corner-tr,
.blueprint-corner-bl,
.blueprint-corner-br {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: var(--blueprint-navy);
  border-style: solid;
  opacity: 0.6;
  pointer-events: none;
}

.blueprint-corner-tl {
  top: 8px;
  left: 8px;
  border-width: 2px 0 0 2px;
}

.blueprint-corner-tr {
  top: 8px;
  right: 8px;
  border-width: 2px 2px 0 0;
}

.blueprint-corner-bl {
  bottom: 8px;
  left: 8px;
  border-width: 0 0 2px 2px;
}

.blueprint-corner-br {
  bottom: 8px;
  right: 8px;
  border-width: 0 2px 2px 0;
}

/* Drawing number stamp */
.drawing-number {
  position: absolute;
  top: 8px;
  right: 32px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--blueprint-navy);
  opacity: 0.5;
  padding: 2px 6px;
  border: 1px solid var(--blueprint-navy);
  background: rgba(30, 58, 95, 0.05);
  pointer-events: none;
}

/* Scale indicator */
.scale-indicator {
  position: absolute;
  bottom: 12px;
  left: 12px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  letter-spacing: 0.06em;
  color: var(--blueprint-navy);
  opacity: 0.6;
  padding: 4px 8px;
  border: 1px solid var(--blueprint-navy);
  background: rgba(30, 58, 95, 0.05);
  pointer-events: none;
}

/* State classes for high contrast */
.state-locked {
  background: repeating-linear-gradient(
    45deg,
    rgba(61, 61, 61, 0.08),
    rgba(61, 61, 61, 0.08) 10px,
    rgba(61, 61, 61, 0.04) 10px,
    rgba(61, 61, 61, 0.04) 20px
  );
  border: 2px dashed rgba(61, 61, 61, 0.4);
  color: var(--pencil-gray);
}

.state-active {
  background: white;
  border: 2px solid var(--blueprint-navy);
  box-shadow:
    0 2px 4px rgba(30, 58, 95, 0.1),
    0 4px 8px rgba(30, 58, 95, 0.05);
}

.state-completed {
  background: white;
  border: 2px solid #22c55e;
  box-shadow:
    0 2px 4px rgba(34, 197, 94, 0.15),
    0 4px 8px rgba(34, 197, 94, 0.1);
}

/* Heat reveal container */
.heat-reveal-container {
  position: relative;
  cursor: pointer;
}

/* Reduced motion support */
.reduced-motion * {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
}

/* GPU acceleration for animated elements */
.will-change-transform {
  will-change: transform;
  transform: translateZ(0);
  backface-visibility: hidden;
}
```

**Step 2: Commit**

```bash
git add frontend/src/index.css
git commit -m "feat: add premium blueprint card styles

- blueprint-card with layered shadows
- Corner registration marks
- Drawing number and scale indicators
- High contrast state classes
- Reduced motion support"
```

---

## Phase 3: Fix Remaining Components

### Task 3.1: Fix PracticePhase Performance

**Files:**
- Modify: `frontend/src/components/pattern-workbench/PracticePhase.tsx`

**Step 1: Replace height animation with scale**

```tsx
// In the solution reveal section, replace:

// OLD (performance killer):
<motion.div
  initial={{ opacity: 0, height: 0 }}
  animate={{ opacity: 1, height: 'auto' }}
  exit={{ opacity: 0, height: 0 }}
>

// NEW (GPU accelerated):
<motion.div
  initial={{ opacity: 0, scale: 0.98 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.98 }}
  transition={{ duration: 0.2 }}
  style={{ willChange: 'transform, opacity' }}
  className="mt-6 p-4 bg-paper-cream rounded border border-pencil-gray/20 origin-top"
>
```

**Step 2: Add useReducedMotion and safe variants**

```tsx
import { safeFadeInUp, safeStaggerContainer, useReducedMotion } from '../../lib/animations';

// In component:
const reducedMotion = useReducedMotion();
const containerVariants = reducedMotion ? undefined : safeStaggerContainer();
const itemVariants = reducedMotion ? undefined : safeFadeInUp;
```

**Step 3: Commit**

```bash
git add frontend/src/components/pattern-workbench/PracticePhase.tsx
git commit -m "fix: PracticePhase performance and visibility

- Replace height animation with scale
- Add useReducedMotion support
- Use safe animation variants"
```

---

### Task 3.2: Fix MasteryPhase Visibility

**Files:**
- Modify: `frontend/src/components/pattern-workbench/MasteryPhase.tsx`

**Step 1: Remove problematic initial animations**

```tsx
// Replace motion.div containers with safe variants
// Remove initial={{ opacity: 0, y: 20 }} from trophy and text elements
// Use CSS for sparkle particles instead of Framer Motion

import { safeFadeInUp, safeStaggerContainer, useReducedMotion } from '../../lib/animations';

export default function MasteryPhase({...}) {
  const reducedMotion = useReducedMotion();
  const containerVariants = reducedMotion ? undefined : safeStaggerContainer();
  const itemVariants = reducedMotion ? undefined : safeFadeInUp;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-8"
    >
      {/* Content always visible */}
    </motion.div>
  );
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/pattern-workbench/MasteryPhase.tsx
git commit -m "fix: MasteryPhase visibility

- Use safe animation variants
- Add useReducedMotion support
- Remove initial hidden states"
```

---

## Phase 4: Testing and Verification

### Task 4.1: Test Visibility

**Step 1: Test with JavaScript disabled**

```bash
# Open browser dev tools, disable JavaScript
# Navigate to Pattern Workbench
# Verify all content is visible
```

**Step 2: Test reduced motion**

```bash
# Enable reduced motion in system preferences
# Verify animations are disabled
# Verify content is still visible
```

**Step 3: Test contrast**

```bash
# Use browser dev tools contrast checker
# Verify all text meets WCAG AA standards
```

### Task 4.2: Run TypeScript Check

```bash
cd frontend
npx tsc --noEmit
```

Expected: No errors

### Task 4.3: Build Verification

```bash
cd frontend
npm run build
```

Expected: Build succeeds with no errors

---

## Acceptance Criteria

- [ ] All components visible without JavaScript
- [ ] Reduced motion preference respected
- [ ] No `rotateX: -90` or similar invisible states
- [ ] High contrast colors (borders at `/40` opacity minimum)
- [ ] Blueprint corner marks on all cards
- [ ] Drawing numbers visible
- [ ] No layout thrashing animations
- [ ] TypeScript strict mode passes
- [ ] Build succeeds

---

## Summary

This plan fixes the critical visibility issues that made users "navigate blind" while adding premium blueprint aesthetic elements. The key principles:

1. **CSS-first visibility** - Content always visible, enhanced by JS
2. **Safe animations** - Never use `opacity: 0` or `rotateX: -90` as initial states
3. **Progressive enhancement** - Works without JS, better with JS
4. **Premium design** - Layered shadows, corner marks, technical details
5. **Accessibility** - Reduced motion support, high contrast
