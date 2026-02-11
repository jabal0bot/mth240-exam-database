---
title: "pattern strategy workbench"
description: "Implementation plan for pattern strategy workbench"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Pattern Strategy Workbench Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a distinct Pattern Strategy Workbench for Technique Mastery that uses the rich patterns.json data for pattern recognition training, separate from the Analysis pages.

**Architecture:**
- New route `/course/:slug/pattern/:patternId` for pattern detail view
- Pattern data loaded from patterns.json (static import)
- Interactive workbench with Recognition → Strategy → Practice flow
- TechniqueGrid navigates to patterns instead of analysis

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Lucide React, React Router

---

## Current State Analysis

### Problem
- Technique Mastery mode currently navigates to `/course/:slug/analysis/:techniqueId`
- This is the same as the Analysis section - redundant experience
- The rich patterns.json data (8 curated patterns with identification signals, strategies, exam references) is not being used

### Solution
- Technique Mastery shows patterns for each technique
- Clicking a pattern opens the Pattern Strategy Workbench
- Workbench teaches: Recognition → Strategy → Practice

### Data Available (patterns.json)
8 patterns with:
- `id`, `name`, `description`
- `canonical_form_latex` - LaTeX representation
- `identification_signal` - How to recognize the pattern
- `frequency` - "Very High", "High", "Medium", "Low"
- `strategy` - Step-by-step solution (step_1, step_2, step_3, step_4)
- `exam_references` - Specific exam questions
- `related_techniques` - Array of technique IDs

---

## Dependency Graph

```
T1 ──┬── T3 ──┐
     │        ├── T5 ── T6 ── T7
T2 ──┴── T4 ──┘
```

## Tasks

### T1: Create Pattern Types and Data Loader

**Files:**
- Create: `frontend/src/types/pattern.ts`
- Create: `frontend/src/data/patternsData.ts`

**Step 1: Define Pattern types**

```typescript
// frontend/src/types/pattern.ts
export interface Pattern {
  id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: 'Very High' | 'High' | 'Medium' | 'Low' | string;
  strategy: {
    step_1: string;
    step_2: string;
    step_3?: string;
    step_4?: string;
  };
  exam_references: string[];
  related_techniques: string[];
}

export interface PatternWithProgress extends Pattern {
  recognitionAccuracy: number; // 0-100
  practiceCount: number;
  lastPracticed: string | null;
}

export type PatternPhase = 'recognition' | 'strategy' | 'practice' | 'mastery';
```

**Step 2: Create patterns data loader**

```typescript
// frontend/src/data/patternsData.ts
import patternsJson from '../../../Exam database/patterns.json';
import type { Pattern, PatternWithProgress } from '../types/pattern';

export const PATTERNS: Pattern[] = patternsJson.patterns;

export function getPatternById(id: string): Pattern | undefined {
  return PATTERNS.find(p => p.id === id);
}

export function getPatternsByTechnique(techniqueId: string): Pattern[] {
  return PATTERNS.filter(p =>
    p.related_techniques.includes(techniqueId)
  );
}

export function getAllPatterns(): Pattern[] {
  return PATTERNS;
}

export function getFrequencyBadgeColor(frequency: string): string {
  if (frequency.includes('Very High')) return 'bg-stamp-red text-white';
  if (frequency.includes('High')) return 'bg-amber-500 text-white';
  if (frequency.includes('Medium')) return 'bg-blue-500 text-white';
  return 'bg-pencil-gray text-white';
}

// Local storage keys for progress
const PATTERN_PROGRESS_KEY = 'pattern_progress';

export function getPatternProgress(patternId: string): {
  recognitionAccuracy: number;
  practiceCount: number;
  lastPracticed: string | null;
} {
  const stored = localStorage.getItem(PATTERN_PROGRESS_KEY);
  if (!stored) return { recognitionAccuracy: 0, practiceCount: 0, lastPracticed: null };

  const progress = JSON.parse(stored);
  return progress[patternId] || { recognitionAccuracy: 0, practiceCount: 0, lastPracticed: null };
}

export function updatePatternProgress(
  patternId: string,
  updates: Partial<{ recognitionAccuracy: number; practiceCount: number }>
): void {
  const stored = localStorage.getItem(PATTERN_PROGRESS_KEY);
  const progress = stored ? JSON.parse(stored) : {};

  progress[patternId] = {
    ...progress[patternId],
    ...updates,
    lastPracticed: new Date().toISOString(),
  };

  localStorage.setItem(PATTERN_PROGRESS_KEY, JSON.stringify(progress));
}
```

**Step 3: Verify patterns.json can be imported**

Check that the path resolves correctly. If not, may need to copy patterns.json to src/data/.

**Validation:**
- TypeScript compiles without errors
- `getPatternById('pattern_ibp_presub')` returns the correct pattern
- `getPatternsByTechnique('integration_by_parts')` returns related patterns

---

### T2: Create PatternCard Component

**Files:**
- Create: `frontend/src/components/patterns/PatternCard.tsx`

**Step 1: Create the PatternCard component**

```typescript
// frontend/src/components/patterns/PatternCard.tsx
import { useMemo } from 'react';
import { Eye, Brain, ArrowRight, Zap } from 'lucide-react';
import type { Pattern } from '../../types/pattern';
import { getPatternProgress, getFrequencyBadgeColor } from '../../data/patternsData';
import { LatexRenderer } from '../LatexRenderer';

interface PatternCardProps {
  pattern: Pattern;
  onClick: () => void;
}

export function PatternCard({ pattern, onClick }: PatternCardProps) {
  const rotation = useMemo(() => (Math.random() - 0.5) * 0.8, []);
  const progress = getPatternProgress(pattern.id);

  const frequencyColor = getFrequencyBadgeColor(pattern.frequency);
  const hasPracticed = progress.practiceCount > 0;

  return (
    <button
      onClick={onClick}
      className="pattern-card group relative w-full text-left"
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <div className="relative overflow-hidden rounded-lg bg-paper-cream border-2 border-pencil-gray/20 p-5 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:rotate-0 group-hover:border-blueprint-navy/40 group-hover:shadow-lg">

        {/* Frequency Badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-mono font-semibold ${frequencyColor}`}>
            {pattern.frequency.includes('Very High') ? '★ ' : ''}
            {pattern.frequency}
          </span>
        </div>

        {/* Header: Pattern Name */}
        <div className="pr-24 mb-4">
          <h3 className="font-serif text-lg font-semibold text-ink-black leading-tight">
            {pattern.name}
          </h3>
          <p className="text-sm text-pencil-gray mt-1 line-clamp-2">
            {pattern.description}
          </p>
        </div>

        {/* Canonical Form */}
        <div className="bg-white/80 rounded p-3 mb-4 border border-pencil-gray/10">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Canonical Form
          </span>
          <div className="text-blueprint-navy font-mono text-sm overflow-x-auto">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>

        {/* Recognition Signal Preview */}
        <div className="flex items-start gap-2 mb-4">
          <Eye className="w-4 h-4 text-stamp-red flex-shrink-0 mt-0.5" />
          <p className="text-sm text-ink-black line-clamp-2">
            {pattern.identification_signal}
          </p>
        </div>

        {/* Progress & Stats */}
        <div className="flex items-center justify-between pt-3 border-t border-pencil-gray/10">
          <div className="flex items-center gap-4">
            {hasPracticed ? (
              <>
                <div className="flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-mono text-xs text-pencil-gray">
                    {progress.recognitionAccuracy}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="font-mono text-xs text-pencil-gray">
                    {progress.practiceCount} practiced
                  </span>
                </div>
              </>
            ) : (
              <span className="font-mono text-xs text-pencil-gray">
                Not practiced yet
              </span>
            )}
          </div>

          {/* Action Hint */}
          <div className="flex items-center gap-1 text-blueprint-navy opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="font-mono text-xs uppercase tracking-wider">
              Open Workbench
            </span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

      </div>
    </button>
  );
}

export default PatternCard;
```

**Validation:**
- Component renders with pattern data
- LaTeX renders correctly
- Frequency badge shows correct color
- Hover effects work

---

### T3: Create PatternWorkbench Page

**Files:**
- Create: `frontend/src/pages/course/PatternWorkbench.tsx`

**Step 1: Create the main PatternWorkbench component**

```typescript
// frontend/src/pages/course/PatternWorkbench.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Eye, BookOpen, Calculator, CheckCircle,
  AlertCircle, ChevronRight, RotateCcw, GraduationCap
} from 'lucide-react';
import { getPatternById, updatePatternProgress } from '../../data/patternsData';
import { LatexRenderer } from '../../components/LatexRenderer';
import type { Pattern, PatternPhase } from '../../types/pattern';

// =============================================================================
// PHASE COMPONENTS
// =============================================================================

interface RecognitionPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
}

function RecognitionPhase({ pattern, onComplete }: RecognitionPhaseProps) {
  const [showSignal, setShowSignal] = useState(false);

  return (
    <div className="space-y-6">
      {/* Signal Card */}
      <div className="index-card bg-highlighter-yellow/10 border-highlighter-yellow">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-full bg-highlighter-yellow">
            <Eye className="w-5 h-5 text-ink-black" />
          </div>
          <h3 className="font-serif text-xl font-semibold text-ink-black">
            Identification Signal
          </h3>
        </div>

        <p className="text-ink-black text-lg leading-relaxed mb-4">
          {pattern.identification_signal}
        </p>

        <div className="bg-white/60 rounded p-4 border border-highlighter-yellow/30">
          <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-2">
            Look for this form:
          </span>
          <div className="text-blueprint-navy font-mono text-lg">
            <LatexRenderer tex={pattern.canonical_form_latex} />
          </div>
        </div>
      </div>

      {/* Recognition Check */}
      <div className="index-card">
        <h4 className="font-serif text-lg font-semibold text-ink-black mb-4">
          Recognition Check
        </h4>
        <p className="text-pencil-gray mb-4">
          When you see this pattern on an exam, what should you immediately recognize?
        </p>

        <button
          onClick={() => setShowSignal(true)}
          className={`technical-stamp w-full text-left p-4 rounded border-2 transition-all ${
            showSignal
              ? 'border-green-500 bg-green-50'
              : 'border-blueprint-navy/30 hover:border-blueprint-navy'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-sm text-blueprint-navy">
              {showSignal ? 'Pattern recognized!' : 'Click to reveal recognition trigger'}
            </span>
            {showSignal && <CheckCircle className="w-5 h-5 text-green-500" />}
          </div>
          {showSignal && (
            <p className="mt-3 text-ink-black">
              This is <strong>{pattern.name}</strong> — {pattern.description.toLowerCase()}
            </p>
          )}
        </button>

        {showSignal && (
          <button
            onClick={onComplete}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
          >
            Continue to Strategy
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

interface StrategyPhaseProps {
  pattern: Pattern;
  onComplete: () => void;
  onBack: () => void;
}

function StrategyPhase({ pattern, onComplete, onBack }: StrategyPhaseProps) {
  const [revealedSteps, setRevealedSteps] = useState<number[]>([]);

  const steps = [
    { key: 'step_1', label: 'Step 1', content: pattern.strategy.step_1 },
    { key: 'step_2', label: 'Step 2', content: pattern.strategy.step_2 },
    ...(pattern.strategy.step_3 ? [{ key: 'step_3', label: 'Step 3', content: pattern.strategy.step_3 }] : []),
    ...(pattern.strategy.step_4 ? [{ key: 'step_4', label: 'Step 4', content: pattern.strategy.step_4 }] : []),
  ];

  const revealStep = (index: number) => {
    if (!revealedSteps.includes(index)) {
      setRevealedSteps([...revealedSteps, index]);
    }
  };

  const allRevealed = revealedSteps.length === steps.length;

  return (
    <div className="space-y-6">
      {/* Strategy Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-full bg-blueprint-navy/10">
          <BookOpen className="w-5 h-5 text-blueprint-navy" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-ink-black">
          Step-by-Step Strategy
        </h3>
      </div>

      <p className="text-pencil-gray">
        Click each step to reveal the strategy. Try to remember the sequence before revealing.
      </p>

      {/* Strategy Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => {
          const isRevealed = revealedSteps.includes(index);
          const isPreviousRevealed = index === 0 || revealedSteps.includes(index - 1);

          return (
            <button
              key={step.key}
              onClick={() => isPreviousRevealed && revealStep(index)}
              disabled={!isPreviousRevealed}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                isRevealed
                  ? 'bg-paper-cream border-blueprint-navy/30'
                  : isPreviousRevealed
                    ? 'bg-white border-dashed border-pencil-gray/30 hover:border-blueprint-navy/50'
                    : 'bg-pencil-gray/5 border-transparent opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="flex items-start gap-4">
                <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-semibold ${
                  isRevealed ? 'bg-blueprint-navy text-white' : 'bg-pencil-gray/20 text-pencil-gray'
                }`}>
                  {index + 1}
                </span>
                <div className="flex-1">
                  <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider block mb-1">
                    {step.label}
                  </span>
                  {isRevealed ? (
                    <div className="text-ink-black">
                      <LatexRenderer tex={step.content} />
                    </div>
                  ) : (
                    <span className="text-pencil-gray italic">
                      {isPreviousRevealed ? 'Click to reveal...' : 'Complete previous step'}
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          onClick={onComplete}
          disabled={!allRevealed}
          className={`btn-primary flex-1 flex items-center justify-center gap-2 ${
            !allRevealed ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Continue to Practice
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

interface PracticePhaseProps {
  pattern: Pattern;
  onComplete: () => void;
  onBack: () => void;
}

function PracticePhase({ pattern, onComplete, onBack }: PracticePhaseProps) {
  return (
    <div className="space-y-6">
      {/* Practice Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-full bg-stamp-red/10">
          <Calculator className="w-5 h-5 text-stamp-red" />
        </div>
        <h3 className="font-serif text-xl font-semibold text-ink-black">
          Practice Questions
        </h3>
      </div>

      {/* Exam References */}
      <div className="index-card">
        <h4 className="font-serif text-lg font-semibold text-ink-black mb-3">
          Real Exam Questions
        </h4>
        <p className="text-pencil-gray mb-4">
          This pattern has appeared in the following exams:
        </p>

        <div className="space-y-2">
          {pattern.exam_references.map((ref, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-paper-cream rounded border border-pencil-gray/10"
            >
              <GraduationCap className="w-4 h-4 text-blueprint-navy" />
              <span className="font-mono text-sm text-ink-black">{ref}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Practice Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="index-card text-center">
          <AlertCircle className="w-8 h-8 text-stamp-red mx-auto mb-3" />
          <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
            Pattern Recognition Quiz
          </h4>
          <p className="text-sm text-pencil-gray mb-4">
            Practice identifying this pattern among similar problems
          </p>
          <button
            onClick={() => {
              updatePatternProgress(pattern.id, {
                practiceCount: 1,
                recognitionAccuracy: 100
              });
              onComplete();
            }}
            className="btn-primary w-full"
          >
            Start Quiz
          </button>
        </div>

        <div className="index-card text-center">
          <Calculator className="w-8 h-8 text-blueprint-navy mx-auto mb-3" />
          <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
            Solve Practice Problems
          </h4>
          <p className="text-sm text-pencil-gray mb-4">
            Work through questions using this pattern's strategy
          </p>
          <button
            onClick={() => {
              updatePatternProgress(pattern.id, {
                practiceCount: 1
              });
              onComplete();
            }}
            className="btn-primary w-full"
          >
            Find Questions
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Strategy
        </button>
      </div>
    </div>
  );
}

// =============================================================================
// MAIN WORKBENCH COMPONENT
// =============================================================================

export default function PatternWorkbench() {
  const { slug, patternId } = useParams<{ slug: string; patternId: string }>();
  const navigate = useNavigate();

  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [phase, setPhase] = useState<PatternPhase>('recognition');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (patternId) {
      const found = getPatternById(patternId);
      if (found) {
        setPattern(found);
      }
      setIsLoading(false);
    }
  }, [patternId]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="animate-pulse text-pencil-gray">Loading...</div>
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-stamp-red mx-auto mb-4" />
          <h2 className="font-serif text-xl text-ink-black mb-2">Pattern Not Found</h2>
          <button
            onClick={() => navigate(-1)}
            className="btn-primary"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <header className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-mono text-sm">Back to Techniques</span>
          </button>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold text-ink-black mb-2">
                {pattern.name}
              </h1>
              <p className="text-pencil-gray max-w-2xl">
                {pattern.description}
              </p>
            </div>

            {/* Phase Indicator */}
            <div className="hidden md:flex items-center gap-2">
              {(['recognition', 'strategy', 'practice'] as PatternPhase[]).map((p, i) => (
                <div key={p} className="flex items-center">
                  <div className={`w-3 h-3 rounded-full ${
                    phase === p ? 'bg-blueprint-navy' :
                    ['recognition', 'strategy', 'practice'].indexOf(phase) > i ? 'bg-green-500' : 'bg-pencil-gray/30'
                  }`} />
                  {i < 2 && <div className="w-8 h-0.5 bg-pencil-gray/20 mx-1" />}
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Phase Content */}
        <main className="animate-mode-enter">
          {phase === 'recognition' && (
            <RecognitionPhase
              pattern={pattern}
              onComplete={() => setPhase('strategy')}
            />
          )}

          {phase === 'strategy' && (
            <StrategyPhase
              pattern={pattern}
              onComplete={() => setPhase('practice')}
              onBack={() => setPhase('recognition')}
            />
          )}

          {phase === 'practice' && (
            <PracticePhase
              pattern={pattern}
              onComplete={() => setPhase('mastery')}
              onBack={() => setPhase('strategy')}
            />
          )}

          {phase === 'mastery' && (
            <div className="text-center py-16">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
              <h2 className="font-serif text-2xl font-bold text-ink-black mb-4">
                Pattern Mastered!
              </h2>
              <p className="text-pencil-gray mb-8 max-w-md mx-auto">
                You've completed the workbench for {pattern.name}.
                Keep practicing to maintain your recognition speed.
              </p>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => setPhase('recognition')}
                  className="btn-secondary flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Review Again
                </button>
                <button
                  onClick={() => navigate(`/course/${slug}/archive`)}
                  className="btn-primary"
                >
                  Back to Archive
                </button>
              </div>
            </div>
          )}
        </main>

      </div>
    </div>
  );
}
```

**Validation:**
- Page loads with pattern data
- Recognition phase shows identification signal
- Strategy phase reveals steps progressively
- Practice phase shows exam references
- Navigation between phases works

---

### T4: Create PatternGrid Component

**Files:**
- Create: `frontend/src/components/patterns/PatternGrid.tsx`

**Step 1: Create PatternGrid to display patterns for a technique**

```typescript
// frontend/src/components/patterns/PatternGrid.tsx
import { useEffect, useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { getPatternsByTechnique } from '../../data/patternsData';
import { PatternCard } from './PatternCard';
import type { Pattern } from '../../types/pattern';

interface PatternGridProps {
  techniqueId: string;
  techniqueName: string;
  onSelectPattern: (patternId: string) => void;
  onBack: () => void;
}

export function PatternGrid({ techniqueId, techniqueName, onSelectPattern, onBack }: PatternGridProps) {
  const [patterns, setPatterns] = useState<Pattern[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPatterns = () => {
      const techniquePatterns = getPatternsByTechnique(techniqueId);
      setPatterns(techniquePatterns);
      setIsLoading(false);
    };

    loadPatterns();
  }, [techniqueId]);

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-64 bg-paper-cream/50 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-mono text-sm">Back to All Techniques</span>
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded bg-blueprint-navy/10">
            <Sparkles className="w-6 h-6 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-ink-black">
            {techniqueName} Patterns
          </h2>
        </div>

        <p className="text-pencil-gray max-w-2xl">
          Master these {patterns.length} recurring patterns that appear on exams.
          Each pattern has a unique identification signal and step-by-step strategy.
        </p>
      </div>

      {/* Patterns Grid */}
      {patterns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
          {patterns.map((pattern, index) => (
            <div
              key={pattern.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <PatternCard
                pattern={pattern}
                onClick={() => onSelectPattern(pattern.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-paper-aged/50 rounded-lg border border-pencil-gray/10">
          <p className="text-pencil-gray">
            No patterns available for this technique yet.
          </p>
        </div>
      )}

      {/* Study Tip */}
      <div className="mt-12 p-6 bg-paper-cream rounded-lg border border-pencil-gray/20">
        <h4 className="font-serif text-base font-semibold text-ink-black mb-2">
          Pattern Recognition Tip
        </h4>
        <p className="text-sm text-pencil-gray leading-relaxed">
          Start with "Very High" and "High" frequency patterns first.
          The identification signal is your key to recognizing the pattern quickly on exams.
          Practice until you can identify the pattern within 10 seconds of reading the question.
        </p>
      </div>
    </div>
  );
}

export default PatternGrid;
```

**Validation:**
- Grid displays patterns for the technique
- Cards are clickable
- Back button works
- Empty state handled

---

### T5: Update TechniqueGrid Navigation

**Files:**
- Modify: `frontend/src/components/archive/TechniqueGrid.tsx`
- Modify: `frontend/src/pages/course/CourseArchive.tsx`

**Step 1: Update TechniqueGrid to support pattern navigation**

```typescript
// Update the interface in TechniqueGrid.tsx
export interface TechniqueGridProps {
  onSelectTechnique: (techniqueId: string, techniqueName: string) => void;
}
```

**Step 2: Update the click handler in TechniqueGrid**

```typescript
// In TechniqueGrid.tsx, update handleTechniqueClick
const handleTechniqueClick = (techniqueId: string, techniqueName: string) => {
  onSelectTechnique(techniqueId, techniqueName);
};

// Update the TechniqueCard onClick
<TechniqueCard
  technique={techniqueMetadata}
  progress={technique.masteryProgress}
  onClick={() => handleTechniqueClick(technique.id, technique.name)}
/>
```

**Step 3: Update CourseArchive to handle technique selection**

```typescript
// In CourseArchive.tsx, update state
const [selectedTechnique, setSelectedTechnique] = useState<{ id: string; name: string } | null>(null);

// Update handleSelectTechnique
const handleSelectTechnique = (techniqueId: string, techniqueName: string) => {
  setSelectedTechnique({ id: techniqueId, name: techniqueName });
};

// Add handler for pattern selection
const handleSelectPattern = (patternId: string) => {
  navigate(`/course/${slug}/pattern/${patternId}`);
};

// Add handler to go back to technique grid
const handleBackToTechniques = () => {
  setSelectedTechnique(null);
};
```

**Step 4: Update the render to show PatternGrid when technique selected**

```typescript
// In CourseArchive.tsx, update the technique mode render
{activeMode === 'technique' && (
  selectedTechnique ? (
    <PatternGrid
      techniqueId={selectedTechnique.id}
      techniqueName={selectedTechnique.name}
      onSelectPattern={handleSelectPattern}
      onBack={handleBackToTechniques}
    />
  ) : (
    <TechniqueGrid onSelectTechnique={handleSelectTechnique} />
  )
)}
```

**Step 5: Add PatternGrid import to CourseArchive**

```typescript
import { PatternGrid } from '../../components/patterns/PatternGrid';
```

**Validation:**
- Clicking technique card shows patterns for that technique
- PatternGrid displays correctly
- Back button returns to technique grid
- Clicking pattern navigates to workbench

---

### T6: Add Route for Pattern Workbench

**Files:**
- Modify: `frontend/src/App.tsx`

**Step 1: Import PatternWorkbench**

```typescript
import PatternWorkbench from './pages/course/PatternWorkbench';
```

**Step 2: Add route inside CourseLayout**

```typescript
<Route
  path="/course/:slug"
  element={
    <ProtectedRoute>
      <CourseLayout />
    </ProtectedRoute>
  }
>
  {/* existing routes */}
  <Route path="pattern/:patternId" element={<PatternWorkbench />} />
</Route>
```

**Validation:**
- Route `/course/:slug/pattern/:patternId` loads PatternWorkbench
- Navigation from PatternGrid works

---

### T7: Create index.ts for patterns components

**Files:**
- Create: `frontend/src/components/patterns/index.ts`

```typescript
export { PatternCard } from './PatternCard';
export { PatternGrid } from './PatternGrid';
export type { PatternCardProps } from './PatternCard';
export type { PatternGridProps } from './PatternGrid';
```

**Validation:**
- Components can be imported from `components/patterns`

---

### T8: Update TechniqueCard hint text

**Files:**
- Modify: `frontend/src/components/archive/TechniqueCard.tsx`

**Step 1: Update the action hint text**

```typescript
// Change from "Click to Practice" to "View Patterns"
<span className="font-mono text-xs text-blueprint-navy uppercase tracking-wider">
  View Patterns
</span>
```

**Validation:**
- Card shows "View Patterns" instead of "Click to Practice"

---

## Testing Strategy

1. **Unit Tests:**
   - Pattern data loader functions
   - PatternCard rendering
   - Phase transitions in PatternWorkbench

2. **Integration Tests:**
   - Technique selection → PatternGrid display
   - Pattern selection → PatternWorkbench navigation
   - Phase progression (Recognition → Strategy → Practice)

3. **Manual Testing:**
   - All 8 patterns load correctly
   - LaTeX renders in canonical forms
   - Progress persists in localStorage
   - Back navigation works throughout

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| patterns.json import path issues | Copy to src/data/ if needed |
| LaTeX rendering performance | Use existing LatexRenderer component |
| Mobile layout issues | Test responsive breakpoints |
| Progress loss | localStorage with fallback |

## Success Criteria

- [ ] Technique Mastery shows patterns instead of linking to analysis
- [ ] Pattern Strategy Workbench has 3 phases: Recognition, Strategy, Practice
- [ ] All 8 patterns from patterns.json are accessible
- [ ] Progress tracking works (localStorage)
- [ ] Navigation is intuitive (back buttons at each level)
- [ ] Design matches Engineering Library aesthetic
