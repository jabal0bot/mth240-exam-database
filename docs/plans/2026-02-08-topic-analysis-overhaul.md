---
title: "Topic Analysis IBP Overhaul - Implementation Plan"
description: "Redesign Integration by Parts topic briefing as a premium template for all future topic briefings"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Topic Analysis IBP Overhaul - Implementation Plan

> **For Implementation Agent:** Execute this plan task-by-task to create an immersive, template-ready topic briefing system.

**Goal:** Redesign the Integration by Parts topic briefing as a premium template for all future topic briefings. Worth $20/month access.

**Template Pattern:** Structured template (fixed hero + flexible content area) with dynamic top tabs.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Engineering Library aesthetic, KaTeX for LaTeX.

**IMPORTANT read ibp.json first to understand the content that will be made

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [File Structure](#2-file-structure)
3. [Task 1: Update Data Types](#3-task-1-update-data-types)
4. [Task 2: Create IBP Hero Section Component](#4-task-2-create-ibp-hero-section-component)
5. [Task 3: Create Overview Tab Component](#5-task-3-create-overview-tab-component)
6. [Task 4: Create Individual Type Tab Component](#6-task-4-create-individual-type-tab-component)
7. [Task 5: Create Finder Tab Component](#7-task-5-create-finder-tab-component)
8. [Task 6: Create Tab Navigation Component](#8-task-6-create-tab-navigation-component)
9. [Task 7: Create Main IBP Briefing Page](#9-task-7-create-main-ibp-briefing-page)
10. [Task 8: Add Animations & Micro-interactions](#10-task-8-add-animations--micro-interactions)
11. [Task 9: Verify & Test](#11-task-9-verify--test)

---

## 1. Architecture Overview

### Page Structure

```
IBPBriefingPage
├── IBPHero (fixed hero section)
├── IBPTabNavigation (dynamic tabs)
└── TabContent
    ├── IBPOverviewTab (all 3 types overview)
    ├── IBPTypeTab (reusable for each type)
    │   ├── TypeRecognition (signal display)
    │   ├── CanonicalForms (LaTeX cards)
    │   ├── TheLogic (explanation)
    │   ├── EfficiencyTrick (with animated example)
    │   ├── Pitfalls (warning cards)
    │   └── WorkedExample (expandable timeline)
    └── IBPFinderTab (interactive decision tree)
```

### State Management

```typescript
interface IBPBriefingState {
  activeTab: 'overview' | 'type-1' | 'type-2' | 'type-3' | 'finder'
  activeType: IBPTypeId
  expandedSections: Set<string>
  quizStep: number
  quizAnswers: string[]
  quizResult: string | null
}
```

### Design Principles

1. **Engineering Library Aesthetic**: paper-cream backgrounds, blueprint-navy accents, stamp-red highlights
2. **Template Pattern**: Fixed hero + flexible content area for future topics
3. **LaTeX First**: All math rendered beautifully with KaTeX
4. **Progressive Disclosure**: Overview → Deep Dive → Practice
5. **Interactive Learning**: Finder tab for type identification

---

## 2. File Structure

```
frontend/src/
├── components/
│   ├── IBP/
│   │   ├── IBPHero.tsx                          # NEW: Hero section with formula
│   │   ├── IBPTabNavigation.tsx                 # NEW: Dynamic tab navigation
│   │   ├── IBPOverviewTab.tsx                   # NEW: All 3 types overview
│   │   ├── IBPTypeTab.tsx                      # NEW: Reusable type tab
│   │   │   ├── TypeRecognition.tsx           # NEW: Signal display
│   │   │   ├── CanonicalForms.tsx            # NEW: LaTeX cards
│   │   │   ├── TheLogic.tsx                   # NEW: Explanation
│   │   │   ├── EfficiencyTrick.tsx            # NEW: With animation
│   │   │   ├── Pitfalls.tsx                   # NEW: Warning cards
│   │   │   └── WorkedExample.tsx             # NEW: Expandable timeline
│   │   └── IBPFinderTab.tsx                    # NEW: Decision tree
│   ├── shared/
│   │   └── TypeIcon.tsx                        # NEW: Visual type icons
│   └── LatexRenderer.tsx                       # EXISTING: Ensure KaTeX works
├── pages/
│   └── course/
│       └── TopicAnalysisDetail.tsx             # MODIFY: Use new components
└── data/
    └── ibp.ts                                   # MODIFY: Extended type definitions
```

---

## 3. Task 1: Update Data Types

**File:** `frontend/src/data/ibp.ts`

**Action:** Extend the IBP types with additional metadata for UI.

```typescript
// frontend/src/data/ibp.ts

export type IBPTypeId = 'type_1_reduction' | 'type_2_creation' | 'type_3_cyclic';

export interface IBPTypeContent {
  topic_id: string;
  meta: {
    display_name: string;
    course_context: string;
    professor_methodology: string;
    core_formula: string;
    description: string;
  };
  patterns: IBPTypePattern[];
  study_strategy: string[];
  confidence_checklist: string[];
}

export interface IBPTypePattern {
  id: string;
  name: string;
  shortName: string;  // ADD: "Power Reduction", "Algebraic Creation", etc.
  icon: 'down-arrow' | 'swap' | 'circular';  // ADD: Visual icon identifier
  recognition_signal: string;
  canonical_forms: string[];
  logic: string;
  efficiency_trick?: {
    name: string;
    trigger: string;
    steps?: string[];
    description?: string;
    manipulation_toolbox?: string[];
  };
  pitfalls: Array<{
    name: string;
    description: string;
  }>;
  worked_example?: {
    title: string;
    problem_latex: string;
    solution_steps: Array<{
      action: string;
      latex: string;
    }>;
  };
}

export const IBP_TYPES: Record<IBPTypeId, IBPTypeMetadata> = {
  type_1_reduction: {
    id: 'type_1_reduction',
    shortName: 'Type 1',
    name: 'Power Reduction',
    icon: 'down-arrow',
    color: 'text-stamp-red',
    borderColor: 'border-stamp-red',
    bgColor: 'bg-red-50',
    bgLight: 'bg-red-50/80',
    iconColor: 'text-stamp-red',
  },
  type_2_creation: {
    id: 'type_2_creation',
    shortName: 'Type 2',
    name: 'Algebraic Creation',
    icon: 'swap',
    color: 'text-blueprint-navy',
    borderColor: 'border-blueprint-navy',
    bgColor: 'bg-blue-50',
    bgLight: 'bg-blue-50/80',
    iconColor: 'text-blueprint-navy',
  },
  type_3_cyclic: {
    id: 'type_3_cyclic',
    shortName: 'Type 3',
    name: 'Cyclic (The Phoenix)',
    icon: 'circular',
    color: 'text-yellow-700',
    borderColor: 'border-yellow-600',
    bgColor: 'bg-yellow-50',
    bgLight: 'bg-yellow-50/80',
    iconColor: 'text-yellow-700',
  },
};

export interface IBPTypeMetadata {
  id: IBPTypeId;
  shortName: string;
  name: string;
  icon: 'down-arrow' | 'swap' | 'circular';
  color: string;
  borderColor: string;
  bgColor: string;
  bgLight: string;
  iconColor: string;
}
```

**Verification:**
```bash
cd frontend && npx tsc --noEmit
```

---

## 4. Task 2: Create IBP Hero Section Component

**File:** `frontend/src/components/IBP/IBPHero.tsx`

**Purpose:** Fixed hero section establishing the topic foundation.

```tsx
// frontend/src/components/IBP/IBPHero.tsx
import { Link } from 'react-router-dom';
import { ArrowLeft, Lightbulb } from 'lucide-react';
import { IBPTypeContent } from '../../../data/ibp';

interface IBPHeroProps {
  content: IBPTypeContent;
  courseId: string;
}

export default function IBPHero({ content, courseId }: IBPHeroProps) {
  return (
    <div className="relative bg-paper-cream border-b border-pencil-gray/20">
      {/* Graph paper texture overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none"
           style={{ backgroundImage: 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)',
                    backgroundSize: '20px 20px' }} />

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Back button */}
        <Link
          to={`/course/${courseId}/analysis`}
          className="inline-flex items-center gap-2 text-pencil-gray hover:text-ink-black mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="font-condensed text-xs uppercase tracking-widest">Back to Course</span>
        </Link>

        {/* Title */}
        <div className="mb-8">
          <h1 className="font-serif font-bold text-4xl text-ink-black mb-2">
            {content.meta.display_name}
          </h1>
          <p className="font-sans text-pencil-gray max-w-2xl">
            {content.meta.description}
          </p>
        </div>

        {/* Core Formula Display */}
        <div className="index-card p-6 mb-8 border-l-4 border-blueprint-navy bg-white">
          <div className="flex items-center gap-3 mb-4">
            <Lightbulb className="w-5 h-5 text-blueprint-navy" />
            <h2 className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy">
              Core Formula
            </h2>
          </div>
          <div className="text-center py-6 bg-paper-cream rounded border border-pencil-gray/30">
            <LatexRenderer tex={content.meta.core_formula} display />
          </div>
          <p className="font-sans text-sm text-pencil-gray mt-3 text-center">
            The foundation of all integration by parts problems
          </p>
        </div>

        {/* Quick Context */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex-1 index-card p-4">
            <p className="font-condensed text-xs uppercase text-pencil-gray mb-1">
              Professor's Methodology
            </p>
            <p className="font-sans text-ink-black">{content.meta.professor_methodology}</p>
          </div>
          <div className="flex-1 index-card p-4">
            <p className="font-condensed text-xs uppercase text-pencil-gray mb-1">
              Course Context
            </p>
            <p className="font-sans text-ink-black">{content.meta.course_context}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Import LatexRenderer at top
import LatexRenderer from '../../components/LatexRenderer';
```

**Key features:**
- Graph paper texture overlay
- Index card with formula display
- Context cards (methodology, course context)
- Engineering Library aesthetic throughout

---

## 5. Task 3: Create Overview Tab Component

**File:** `frontend/src/components/IBP/IBPOverviewTab.tsx`

**Purpose:** All 3 types in compact card grid + study strategy summary.

```tsx
// frontend/src/components/IBP/IBPOverviewTab.tsx
import { useState } from 'react';
import { IBPTypeContent, IBP_TYPES, type IBPTypeId } from '../../../data/ibp';
import TypeCard from '../shared/TypeCard';

interface IBPOverviewTabProps {
  content: IBPTypeContent;
}

export default function IBPOverviewTab({ content }: IBPOverviewTabProps) {
  const [expandedStrategy, setExpandedStrategy] = useState(false);

  return (
    <div className="space-y-10">
      {/* Study Strategy Alert */}
      <div className="index-card p-6 border-l-4 border-blueprint-navy bg-white">
        <div className="flex items-start gap-4">
          <Lightbulb className="w-6 h-6 text-blueprint-navy flex-shrink-0 mt-1" />
          <div>
            <h2 className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy mb-3">
              Study Strategy
            </h2>
            <ul className="space-y-2">
              {content.study_strategy.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="font-mono text-blueprint-navy font-bold flex-shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="font-sans text-ink-black">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Type Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {content.patterns.map((pattern) => (
          <TypeCard
            key={pattern.id}
            pattern={pattern}
            metadata={IBP_TYPES[pattern.id as IBPTypeId]}
          />
        ))}
      </div>

      {/* Quick Reference Card */}
      <div className="index-card p-6 bg-paper-aged border border-pencil-gray/20">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy mb-4">
          Quick Reference: Recognition Signals
        </h3>
        <div className="space-y-2">
          {content.patterns.map((pattern) => (
            <div key={pattern.id} className="flex items-start gap-3 p-3 bg-white rounded border border-pencil-gray/30">
              <div className={`w-8 h-8 flex items-center justify-center flex-shrink-0 rounded ${IBP_TYPES[pattern.id as IBPTypeId].bgColor}`}>
                <span className={IBP_TYPES[pattern.id as IBPTypeId].iconColor}>
                  {pattern.id === 'type_1_reduction' && '↓↓↓'}
                  {pattern.id === 'type_2_creation' && '⟷⟷⟷'}
                  {pattern.id === 'type_3_cyclic' && '↺↺'}
                </span>
              </div>
              <div className="flex-1">
                <p className="font-sans text-sm text-ink-black font-medium">
                  {IBP_TYPES[pattern.id as IBPTypeId].shortName}: {pattern.recognition_signal}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Confidence Checklist */}
      <div className="index-card p-6">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy mb-4">
          Confidence Checklist
        </h3>
        <p className="font-sans text-sm text-pencil-gray mb-4">
          Before moving on, verify you can:
        </p>
        <ul className="space-y-3">
          {content.confidence_checklist.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 w-4 h-4 accent-blueprint-navy" />
              <span className="font-sans text-sm text-ink-black">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
```

**Key features:**
- Study strategy alert with highlight styling
- 3-column grid of type cards
- Quick reference card with type icons
- Interactive confidence checklist with checkboxes

---

## 6. Task 4: Create Individual Type Tab Component

**File:** `frontend/src/components/IBP/IBPTypeTab.tsx`

**Purpose:** Full-page deep dive into a specific type with all JSON content.

```tsx
// frontend/src/components/IBP/IBPTypeTab.tsx
import { useState } from 'react';
import { type IBPTypeId, IBP_TYPES, type IBPTypePattern } from '../../../data/ibp';
import { Zap, AlertTriangle, ChevronDown, ChevronRight, Play } from 'lucide-react';
import LatexRenderer from '../../LatexRenderer';
import CanonicalForms from './CanonicalForms';
import EfficiencyTrick from './EfficiencyTrick';
import Pitfalls from './Pitfalls';
import WorkedExample from './WorkedExample';

interface IBPTypeTabProps {
  typeId: IBPTypeId;
  pattern: IBPTypePattern;
}

export default function IBPTypeTab({ typeId, pattern }: IBPTypeTabProps) {
  const type = IBP_TYPES[typeId];
  const [expandedExample, setExpandedExample] = useState(false);

  return (
    <div className="space-y-8">
      {/* Type Header with Icon */}
      <div className="border-b-2 border-pencil-gray/20 pb-6">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 flex items-center justify-center rounded-lg ${type.bgColor} ${type.borderColor} border-2`}>
            <span className={type.iconColor}>
              {typeId === 'type_1_reduction' && '↓↓↓'}
              {typeId === 'type_2_creation' && '⟷⟷⟷'}
              {typeId === 'type_3_cyclic' && '↺↺'}
            </span>
          </div>
          <div>
            <h1 className="font-serif font-bold text-3xl text-ink-black">
              {pattern.name}
            </h1>
            <p className="font-sans text-pencil-gray">{type.shortName}</p>
          </div>
        </div>
      </div>

      {/* Recognition Signal */}
      <div className="index-card p-6 bg-white">
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-full ${type.bgColor} flex items-center justify-center`}>
            <span className={type.iconColor}>!</span>
          </div>
          <h2 className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy">
            Recognition Signal
          </h2>
        </div>
        <p className="font-sans text-lg text-ink-black">{pattern.recognition_signal}</p>
      </div>

      {/* Canonical Forms */}
      <CanonicalForms forms={pattern.canonical_forms} />

      {/* The Logic */}
      <div className="index-card p-6 bg-paper-cream/50 border border-pencil-gray/20">
        <h2 className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy mb-3">
          The Logic
        </h2>
        <p className="font-sans text-ink-black leading-relaxed">{pattern.logic}</p>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <EfficiencyTrick trick={pattern.efficiency_trick} typeColor={type.color} />
      )}

      {/* Pitfalls */}
      <Pitfalls pitfalls={pattern.pitfalls} typeColor={type.color} />

      {/* Worked Example */}
      {pattern.worked_example && (
        <WorkedExample
          example={pattern.worked_example}
          typeColor={type.color}
        />
      )}
    </div>
  );
}
```

**Key features:**
- Type header with icon and color coding
- All JSON content rendered beautifully
- Components modular for reusability

---

## 7. Task 5: Create Finder Tab Component

**File:** `frontend/src/components/IBP/IBPFinderTab.tsx`

**Purpose:** Interactive decision tree for type identification.

```tsx
// frontend/src/components/IBP/IBPFinderTab.tsx
import { useState } from 'react';
import { Target, RotateCcw, CheckCircle2 } from 'lucide-react';
import type { IBPTypeId } from '../../../data/ibp';

interface IBPFinderTabProps {
  onTypeSelect: (typeId: IBPTypeId) => void;
}

export default function IBPFinderTab({ onTypeSelect }: IBPFinderTabProps) {
  const [step, setStep] = useState(0);
  const [userPath, setUserPath] = useState<string[]>([]);
  const [result, setResult] = useState<IBPTypeId | null>(null);

  const questions = [
    {
      id: 1,
      text: "Is there a Logarithm (ln x) or Inverse Trig (arctan, arcsin) function?",
      yesResult: 'type_2_creation' as IBPTypeId,
    },
    {
      id: 2,
      text: "Is there a Polynomial xⁿ (where n ≥ 1)?",
      yesResult: 'type_1_reduction' as IBPTypeId,
    },
    {
      id: 3,
      text: "Is it eˣ times sin or cos?",
      yesResult: 'type_3_cyclic' as IBPTypeId,
      noResult: 'other',
    },
  ];

  const currentQuestion = questions[step];

  const handleAnswer = (answer: 'yes' | 'no') => {
    const newPath = [...userPath, answer];
    setUserPath(newPath);

    if (step === 0 && answer === 'yes') {
      setResult('type_2_creation');
      onTypeSelect('type_2_creation');
    } else if (step === 1 && answer === 'yes') {
      setResult('type_1_reduction');
      onTypeSelect('type_1_reduction');
    } else if (step === 2) {
      if (answer === 'yes') {
        setResult('type_3_cyclic');
        onTypeSelect('type_3_cyclic');
      } else {
        setResult('other');
      }
    } else {
      setStep(step + 1);
    }
  };

  const reset = () => {
    setStep(0);
    setUserPath([]);
    setResult(null);
  };

  const getTypeLabel = (typeId: IBPTypeId): string => {
    const labels = {
      type_1_reduction: 'Type 1: Power Reduction',
      type_2_creation: 'Type 2: Algebraic Creation',
      type_3_cyclic: 'Type 3: Cyclic (The Phoenix)',
    };
    return labels[typeId];
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 mb-4">
          <Target className="w-8 h-8 text-blueprint-navy" />
          <h1 className="font-serif font-bold text-3xl text-ink-black">
            Type Finder
          </h1>
          <button
            onClick={reset}
            className="text-xs text-blueprint-navy hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
        <p className="font-sans text-pencil-gray">
          Answer 3 quick questions to identify your IBP problem type
        </p>
      </div>

      {result ? (
        /* Result View */
        <div className="index-card p-8 text-center bg-paper-cream">
          {result === 'other' ? (
            <div>
              <p className="font-serif text-xl text-ink-black mb-2">Other Technique</p>
              <p className="font-sans text-pencil-gray mb-4">
                Check for simple U-Substitution or other techniques.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <p className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy">
                  Identified Type
                </p>
              </div>
              <p className="font-serif text-2xl text-ink-black">
                {getTypeLabel(result)}
              </p>
              <button
                onClick={() => onTypeSelect(result)}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blueprint-navy text-paper-cream rounded hover:bg-ink-black transition-colors"
              >
                Study {result === 'type_1_reduction' ? 'Type 1' : result === 'type_2_creation' ? 'Type 2' : 'Type 3'} →
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Quiz View */
        <div className="space-y-6">
          {/* Progress Indicator */}
          <div className="flex gap-2">
            {[0, 1, 2].map((qIdx) => (
              <div
                key={qIdx}
                className={`h-2 flex-1 rounded-full transition-all duration-300 ${
                  qIdx < step ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'
                }`}
              />
            ))}
          </div>

          {/* Question Card */}
          <div className="index-card p-8 bg-white border-2 border-blueprint-navy">
            <p className="font-sans text-xl text-ink-black mb-6 text-center">
              {currentQuestion.text}
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => handleAnswer('yes')}
                className="px-8 py-3 bg-blueprint-navy text-paper-cream font-condensed text-sm uppercase tracking-widest hover:bg-ink-black hover:scale-105 transition-all"
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer('no')}
                className="px-8 py-3 border-2 border-pencil-gray/30 text-ink-black font-condensed text-sm uppercase tracking-widest hover:bg-pencil-cream hover:scale-105 transition-all"
              >
                No
              </button>
            </div>
          </div>

          {/* Tip */}
          <div className="flex items-start gap-2 p-4 bg-blueprint-navy/5 rounded border border-blueprint-navy/20">
            <Lightbulb className="w-5 h-5 text-blueprint-navy flex-shrink-0 mt-0.5" />
            <p className="font-sans text-sm text-blueprint-navy">
              This mirrors the Study Strategy - learn to identify types in <5 seconds for exam efficiency.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Key features:**
- Progress bar showing quiz advancement
- Smooth transitions between states
- Visual result with "Study [Type]" CTA
- Lightbulb tip for context

---

## 8. Task 6: Create Tab Navigation Component

**File:** `frontend/src/components/IBP/IBPTabNavigation.tsx`

```tsx
// frontend/src/components/IBP/IBPTabNavigation.tsx
import type { IBPTypeId } from '../../../data/ibp';

interface IBPTabNavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

interface TabDef {
  id: string;
  label: string;
}

export default function IBPTabNavigation({ activeTab, onTabChange }: IBPTabNavigationProps) {
  const tabs: TabDef[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'type_1_reduction', label: 'Type 1' },
    { id: 'type_2_creation', label: 'Type 2' },
    { id: 'type_3_cyclic', label: 'Type 3' },
    { id: 'finder', label: 'Finder' },
  ];

  return (
    <div className="border-b border-pencil-gray/20 bg-paper-cream sticky top-0 z-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-1 px-4 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                px-6 py-4 font-condensed text-sm uppercase tracking-widest whitespace-nowrap
                transition-all duration-200 relative
                ${activeTab === tab.id
                  ? 'text-blueprint-navy after:content-[\'\'] after:absolute after:-bottom-0 after:left-0 after:right-0 after:-mx-4 h-0.5 bg-blueprint-navy'
                  : 'text-pencil-gray hover:text-ink-black hover:bg-pencil-gray/5'
                }
              `}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

## 9. Task 7: Create Main IBP Briefing Page

**File:** `frontend/src/components/IBP/IBPBriefingPage.tsx`

```tsx
// frontend/src/components/IBP/IBPBriefingPage.tsx
import { useState } from 'react';
import { IBPTypeContent, IBP_TYPES, type IBPTypeId } from '../../../data/ibp';
import IBPHero from './IBPHero';
import IBPTabNavigation from './IBPTabNavigation';
import IBPOverviewTab from './IBPOverviewTab';
import IBPTypeTab from './IBPTypeTab';
import IBPFinderTab from './IBPFinderTab';

interface IBPBriefingPageProps {
  content: IBPTypeContent;
  courseId: string;
}

export default function IBPBriefingPage({ content, courseId }: IBPBriefingPageProps) {
  const [activeTab, setActiveTab] = useState('overview');

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':
        return <IBPOverviewTab content={content} />;
      case 'type_1_reduction':
        return <IBPTypeTab typeId="type_1_reduction" pattern={content.patterns[0]} />;
      case 'type_2_creation':
        return <IBPTypeTab typeId="type_2_creation" pattern={content.patterns[1]} />;
      case 'type_3_cyclic':
        return <IBPTypeTab typeId="type_3_cyclic" pattern={content.patterns[2]} />;
      case 'finder':
        return <IBPFinderTab onTypeSelect={(typeId) => setActiveTab(typeId)} />;
      default:
        return <IBPOverviewTab content={content} />;
    }
  };

  return (
    <div className="min-h-screen bg-paper-cream">
      {/* Graph paper texture */}
      <div className="fixed inset-0 opacity-5 pointer-events-none"
           style={{ backgroundImage: 'linear-gradient(#ccc 1px, transparent 1px), linear-gradient(90deg, #ccc 1px, transparent 1px)',
                     backgroundSize: '20px 20px' }} />

      {/* Hero Section */}
      <IBPHero content={content} courseId={courseId} />

      {/* Tab Navigation */}
      <IBPTabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab Content */}
      <div className="max-w-6xl mx-auto px-6 py-10">
        {renderTab()}
      </div>
    </div>
  );
}
```

---

## 10. Task 8: Add Animations & Micro-interactions

### Animation Config

**Add to `tailwind.config.js`:**

```javascript
keyframes: {
  "slide-up": {
    "0%": { transform: 'translateY(20px)', opacity: '0' },
    "100%": { transform: 'translateY(0)', opacity: '1' },
  },
  "fade-in": {
    "0%": { opacity: '0' },
    "100%": { opacity: '1' },
  },
  "scale-in": {
    "0%": { transform: 'scale(0.95)', opacity: '0' },
    "100%": { transform: 'scale(1)', opacity: '1' },
  },
}
```

### Animation Implementations

**1. Tab Switch Animation:**
```tsx
// Add to tab content
<div className="animate-fade-in">
  {tabContent}
</div>
```

**2. Type Card Hover (Overview):**
```tsx
// In TypeCard.tsx
<div className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer">
```

**3. Worked Example Expand:**
```tsx
<div
  className={`
    transition-all duration-300 ease-out
    ${expandedExample ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'}
  `}
>
```

**4. Progress Bar Animation:**
```tsx
// In Finder tab
<div className={`h-2 flex-1 rounded-full transition-all duration-500 ease-out ${qIdx < step ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'}`} />
```

**5. Button Hover Effects:**
```tsx
className="px-6 py-3 bg-blueprint-navy text-paper-cream rounded hover:bg-ink-black hover:scale-105 transition-all"
```

---

## 11. Task 9: Verify & Test

### Testing Checklist

**Visual Testing:**
- [ ] Graph paper texture displays correctly
- [ ] All LaTeX renders properly (no broken math)
- [ ] Type icons (↓↓↓, ⟷⟷⟷, ↺↺) display
- [ ] Color coding is consistent across all components
- [ ] Tab navigation underline animation works
- [ ] Worked example expand/collapse animates smoothly

**Functional Testing:**
- [ ] Clicking each tab switches content correctly
- [ ] Finder quiz flow produces correct results
- [ ] "Study [Type]" button in Finder jumps to correct tab
- [ ] Checkboxes in confidence checklist are interactive
- [ ] All canonical forms render with KaTeX

**Content Verification:**
- [ ] All JSON content is displayed (no missing sections)
- [ ] Study strategy has all 4 items
- [ ] Confidence checklist has all 3 items
- [ ] Each type has: recognition signal, canonical forms, logic, efficiency trick, pitfalls, worked example

**LaTeX Testing:**
- [ ] Core formula: `\int u \, dv = uv - \int v \, du`
- [ ] Canonical forms render with proper formatting
- [ ] Worked example step-by-step displays correctly
- [ ] Mathematical notation uses correct KaTeX delimiters

### Browser Testing:
- [ ] Chrome (desktop & mobile)
- [ ] Safari (desktop & mobile)
- [ ] Firefox

---

## Implementation Order

1. **Update data types** (Task 1)
2. **Create shared components** (TypeIcon, TypeCard)
3. **Create IBP sub-components** (Hero, Tabs, Overview, TypeTab, Finder)
4. **Create main briefing page**
5. **Add animations**
6. **Integrate into TopicAnalysisDetail.tsx**
7. **Test thoroughly**

---

## Integration Point

**File:** `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Replace the existing IBP section with:**

```tsx
{topicId === 'integration_by_parts' && (
  <IBPBriefingPage
    content={IBP_CONTENT_JSON as IBPTypeContent}
    courseId={slug}
  />
)}
```

**Import at top:**

```tsx
import IBPBriefingPage from '../../components/IBP/IBPBriefingPage';
import IBP_CONTENT_JSON from '../../../../topic analysis data/ibp.json' with { type: 'json' };
```

---

## Summary

This plan creates a template-ready, premium topic briefing experience:

**For Students:**
- Clear visual hierarchy
- Interactive learning (Finder tab)
- All content beautifully rendered with LaTeX
- Progresses from overview → deep dive → practice

**For Future Topics:**
- Structured template (hero + tabs + flexible content)
- Dynamic navigation per topic
- Engineering Library aesthetic maintained
- Easy to adapt JSON content

**Worth $20/month?**
- Premium textbook-quality presentation
- Interactive diagnostic tool
- Comprehensive content from curated JSON
- Beautiful LaTeX math rendering
- Engaging micro-interactions

---

**Plan saved to:** `docs/plans/topic analysis.md`
