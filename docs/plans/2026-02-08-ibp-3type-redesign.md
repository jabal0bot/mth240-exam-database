---
title: "ibp 3type redesign"
description: "Implementation plan for ibp 3type redesign"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# IBP 3-Type Topic Analysis Redesign Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Redesign the Integration by Parts (IBP) topic briefing with a 3-Type classification system (Power Reduction, Algebraic Creation, Cyclic), interactive decision tree, and manipulation toolbox.

**Architecture:** Single-page topic analysis with type-switching interface, JSON-driven content from curated ibp.json, interactive diagnostic decision tree.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, existing Engineering Library aesthetic, Hono + D1 backend.

---

## File Structure Overview

```
frontend/src/
├── pages/course/
│   └── TopicAnalysisDetail.tsx        # MODIFY - Add 3-Type switcher UI
├── components/
│   ├── IBPTypeSelector.tsx            # CREATE - Type pill/switcher component
│   ├── IBPTypeContent.tsx             # CREATE - Dynamic type content display
│   ├── DecisionTree.tsx                # CREATE - Interactive diagnostic tool
│   └── ManipulationToolbox.tsx         # CREATE - Type 2 manipulation cards
├── data/
│   └── ibpTypes.ts                     # CREATE - Import 3-Type JSON data
worker/
└── src/
    └── data/
        └── ibp-content.json           # CREATE - Copy curated JSON here
```

---

## Task 1: Backend - Add IBP 3-Type Content to Worker

**Files:**
- Modify: `worker/src/index.ts:1359-1380` (integration_by_parts static content)

**Step 1: Copy curated JSON to worker data directory**

```bash
cp "topic analysis data/ibp.json" "worker/src/data/ibp-content.json"
```

**Step 2: Add import for IBP 3-Type content**

In `worker/src/index.ts` near other imports (around line 50-100):

```typescript
import IBP_CONTENT from './data/ibp-content.json';
```

**Step 3: Create API endpoint to serve IBP 3-Type content**

Add after existing topic endpoints (around line 1200):

```typescript
// GET /api/courses/:courseId/topics/:topicId/ibp-types - Get 3-Type IBP content
app.get('/api/courses/:courseId/topics/:topicId/ibp-types', async (c) => {
  const courseId = c.req.param('courseId');
  const topicId = c.req.param('topicId');

  if (topicId !== 'integration_by_parts') {
    return c.json({ error: '3-Type content only available for IBP' }, 400);
  }

  // Return the curated IBP 3-Type content
  return c.json(IBP_CONTENT);
});
```

**Step 4: Verify JSON loads without errors**

Run: `cd worker && npx tsx src/data/ibp-content.json`
Expected: No TypeScript errors, valid JSON output

**Step 5: Commit**

```bash
git add worker/src/data/ibp-content.json worker/src/index.ts
git commit -m "feat(worker): add IBP 3-Type content API endpoint

- Added /api/courses/:courseId/topics/:topicId/ibp-types endpoint
- Imported curated IBP 3-Type JSON from topic analysis data
- Content includes Type 1 (Power Reduction), Type 2 (Algebraic Creation), Type 3 (Cyclic)
- Each type has recognition signals, canonical forms, logic, efficiency tricks, pitfalls, and worked examples
"
```

---

## Task 2: Frontend - Create IBP 3-Type Data Module

**Files:**
- Create: `frontend/src/data/ibpTypes.ts`

**Step 1: Create TypeScript types for IBP 3-Type content**

```typescript
// frontend/src/data/ibpTypes.ts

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

export type IBPTypeId = 'type_1_reduction' | 'type_2_creation' | 'type_3_cyclic';

export const IBP_TYPES: Record<IBPTypeId, {
  id: IBPTypeId;
  shortName: string;
  color: string;
  borderColor: string;
  bgColor: string;
}> = {
  type_1_reduction: {
    id: 'type_1_reduction',
    shortName: 'Type 1',
    name: 'Power Reduction',
    color: 'text-stamp-red',
    borderColor: 'border-stamp-red',
    bgColor: 'bg-red-50',
  },
  type_2_creation: {
    id: 'type_2_creation',
    shortName: 'Type 2',
    name: 'Algebraic Creation',
    color: 'text-blueprint-navy',
    borderColor: 'border-blueprint-navy',
    bgColor: 'bg-blue-50',
  },
  type_3_cyclic: {
    id: 'type_3_cyclic',
    shortName: 'Type 3',
    name: 'Cyclic (The Phoenix)',
    color: 'text-yellow-700',
    borderColor: 'border-yellow-600',
    bgColor: 'bg-yellow-50',
  },
};
```

**Step 2: Verify TypeScript compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add frontend/src/data/ibpTypes.ts
git commit -m "feat(frontend): add IBP 3-Type TypeScript types

- Added IBPTypeContent, IBPTypePattern interfaces
- Created IBP_TYPES constant with type metadata (colors, borders, names)
- Types support the 3-Type classification system with full JSON structure
"
```

---

## Task 3: Frontend - Create Type Selector Component

**Files:**
- Create: `frontend/src/components/IBPTypeSelector.tsx`

**Step 1: Create type selector component**

```tsx
// frontend/src/components/IBPTypeSelector.tsx
import { IBP_TYPES, IBPTypeId } from '../data/ibpTypes';

interface IBPTypeSelectorProps {
  activeType: IBPTypeId;
  onTypeChange: (typeId: IBPTypeId) => void;
}

export default function IBPTypeSelector({ activeType, onTypeChange }: IBPTypeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {(Object.entries(IBP_TYPES) as [IBPTypeId, typeof IBP_TYPES[IBPTypeId]][]).map(([id, type]) => (
        <button
          key={id}
          onClick={() => onTypeChange(id)}
          className={`
            px-4 py-2 font-condensed text-xs uppercase tracking-widest
            border-2 transition-all duration-200
            ${activeType === id
              ? `${type.borderColor} ${type.color} ${type.bgColor}`
              : 'border-pencil-gray/30 text-pencil-gray hover:border-pencil-gray'
            }
          `}
        >
          {type.shortName}
        </button>
      ))}
    </div>
  );
}
```

**Step 2: Verify component compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add frontend/src/components/IBPTypeSelector.tsx
git commit -m "feat(frontend): add IBP Type Selector component

- 3-type pill/switcher with color-coded states
- Active type shows full color (border + text + bg)
- Inactive types show subtle gray border
- Uses Engineering Library aesthetic with font-condensed
"
```

---

## Task 4: Frontend - Create Type Content Display Component

**Files:**
- Create: `frontend/src/components/IBPTypeContent.tsx`

**Step 1: Create type content display component**

```tsx
// frontend/src/components/IBPTypeContent.tsx
import { IBPTypeId, IBP_TYPES, IBPTypePattern } from '../data/ibpTypes';
import { LatexRenderer } from './LatexRenderer';
import { AlertTriangle, Zap, ChevronDown, ChevronRight } from 'lucide-react';

interface IBPTypeContentProps {
  typeId: IBPTypeId;
  pattern: IBPTypePattern;
}

export default function IBPTypeContent({ typeId, pattern }: IBPContentProps) {
  const type = IBP_TYPES[typeId];
  const [expandedExample, setExpandedExample] = useState(false);
  const [expandedTrick, setExpandedTrick] = useState(false);

  return (
    <div className={`space-y-6 ${type.borderColor} border-l-4 border-r-0 bg-white`}>
      {/* Header */}
      <div className={`p-4 ${type.bgColor}`}>
        <h2 className="font-serif font-semibold text-2xl text-ink-black flex items-center gap-3">
          <span>{pattern.name}</span>
          <span className={`text-sm font-mono px-2 py-1 ${type.color} ${type.borderColor} rounded`}>
            {pattern.id === 'type_1_reduction' ? 'n ≥ 2' : ''}
            {pattern.id === 'type_2_creation' ? 'Swap' : ''}
            {pattern.id === 'type_3_cyclic' ? 'Cyclic' : ''}
          </span>
        </h2>
      </div>

      {/* Recognition Signal */}
      <div className="p-4 bg-paper-aged border-y border-pencil-gray/20">
        <p className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-2">
          Recognition Signal
        </p>
        <p className="font-sans text-ink-black">{pattern.recognition_signal}</p>
      </div>

      {/* Canonical Forms */}
      <div className="p-4">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-3">
          Canonical Forms
        </h3>
        <ul className="space-y-1">
          {pattern.canonical_forms.map((form, idx) => (
            <li key={idx} className="font-mono text-sm text-ink-black bg-paper-cream px-3 py-1 rounded">
              <LatexRenderer tex={form} />
            </li>
          ))}
        </ul>
      </div>

      {/* The Logic */}
      <div className="p-4 bg-paper-cream/50">
        <h3 className="font-condensed text-xs uppercase tracking-widest text-pencil-gray mb-2">
          The Logic
        </h3>
        <p className="font-sans text-ink-black text-sm">{pattern.logic}</p>
      </div>

      {/* Efficiency Trick */}
      {pattern.efficiency_trick && (
        <div className="p-4 bg-highlighter-yellow/20 border-l-2 border-yellow-600">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-yellow-700" />
            <h3 className="font-condensed text-xs uppercase tracking-widest text-yellow-800">
              Efficiency Trick: {pattern.efficiency_trick.name}
            </h3>
          </div>
          {pattern.efficiency_trick.trigger && (
            <p className="font-sans text-xs text-pencil-gray mb-2">
              <span className="inline-block px-2 py-0.5 bg-white border border-pencil-gray/30 rounded text-xs">
                Trigger: {pattern.efficiency_trick.trigger}
              </span>
            </p>
          )}
          {pattern.efficiency_trick.description && (
            <p className="font-sans text-sm text-ink-black mb-3">
              {pattern.efficiency_trick.description}
            </p>
          )}
          {pattern.efficiency_trick.steps && (
            <ol className="space-y-1">
              {pattern.efficiency_trick.steps.map((step, idx) => (
                <li key={idx} className="font-sans text-sm text-ink-black pl-4">
                  {step}
                </li>
              ))}
            </ol>
          )}
          {/* Manipulation Toolbox for Type 2 */}
          {pattern.efficiency_trick.manipulation_toolbox && (
            <div className="mt-3 pt-3 border-t border-yellow-600/30">
              <button
                onClick={() => setExpandedTrick(!expandedTrick)}
                className="flex items-center gap-2 text-sm font-mono text-blueprint-navy hover:underline"
              >
                {expandedTrick ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                Manipulation Toolbox ({pattern.efficiency_trick.manipulation_toolbox.length} tools)
              </button>
              {expandedTrick && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  {pattern.efficiency_trick.manipulation_toolbox.map((tool, idx) => (
                    <div key={idx} className="p-3 bg-white border border-pencil-gray/30 rounded">
                      <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                        {tool.split(':')[0]}
                      </p>
                      <p className="font-sans text-xs text-pencil-gray">
                        {tool.split(':').slice(1).join(':')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pitfalls */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-stamp-red" />
          <h3 className="font-condensed text-xs uppercase tracking-widest text-stamp-red">
            Common Pitfalls
          </h3>
        </div>
        <ul className="space-y-2">
          {pattern.pitfalls.map((pitfall, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-mono text-stamp-red text-xs mt-0.5">!</span>
              <div>
                <p className="font-sans font-semibold text-sm text-ink-black">{pitfall.name}</p>
                <p className="font-sans text-xs text-pencil-gray">{pitfall.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Worked Example */}
      {pattern.worked_example && (
        <div className="p-4 bg-paper-cream border border-pencil-gray/20">
          <button
            onClick={() => setExpandedExample(!expandedExample)}
            className="w-full flex items-center justify-between text-left"
          >
            <div>
              <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy mb-1">
                Worked Example
              </h3>
              <p className="font-serif text-sm text-ink-black">{pattern.worked_example.title}</p>
            </div>
            {expandedExample ? <ChevronDown className="w-4 h-4 text-pencil-gray" /> : <ChevronRight className="w-4 h-4 text-pencil-gray" />}
          </button>
          {expandedExample && (
            <div className="mt-4 space-y-3">
              <div className="font-mono text-sm bg-white p-3 rounded border border-pencil-gray/30">
                <LatexRenderer tex={pattern.worked_example.problem_latex} />
              </div>
              {pattern.worked_example.solution_steps.map((step, idx) => (
                <div key={idx} className="border-l-2 border-pencil-gray/30 pl-3">
                  <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                    {step.action}
                  </p>
                  <LatexRenderer tex={step.latex} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Verify component compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add frontend/src/components/IBPTypeContent.tsx
git commit -m "feat(frontend): add IBP Type Content display component

- Displays type-specific content: recognition signal, canonical forms, logic
- Efficiency trick section with expandable details
- Common pitfalls with styled warning cards
- Expandable worked examples with LaTeX rendering
- Manipulation Toolbox (Type 2) with collapsible grid of 4 tools
- Color-coded by type (red/blue/yellow for Engineering Library aesthetic
"
```

---

## Task 5: Frontend - Create Interactive Decision Tree Component

**Files:**
- Create: `frontend/src/components/DecisionTree.tsx`

**Step 1: Create decision tree component**

```tsx
// frontend/src/components/DecisionTree.tsx
import { useState } from 'react';
import { ChevronRight, Target } from 'lucide-react';

interface DecisionTreeProps {
  onResult: (typeId: 'type_1_reduction' | 'type_2_creation' | 'type_3_cyclic') => void;
}

export default function DecisionTree({ onResult }: DecisionTreeProps) {
  const [step, setStep] = useState(0);
  const [userPath, setUserPath] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const questions = [
    {
      id: 1,
      text: "Is there a Logarithm (ln x) or Inverse Trig (arctan, arcsin) function?",
      yesResult: 'type_2_creation',
    },
    {
      id: 2,
      text: "Is there a Polynomial xⁿ (where n ≥ 1)?",
      yesResult: 'type_1_reduction',
    },
    {
      id: 3,
      text: "Is it eˣ times sin or cos?",
      yesResult: 'type_3_cyclic',
      noResult: 'other',
    },
  ];

  const currentQuestion = questions[step];
  const isLastQuestion = step === 2 && userPath[1] === 'no';
  const showResult = result || (isLastQuestion && userPath[2] === 'no');

  const handleAnswer = (answer: 'yes' | 'no') => {
    const newPath = [...userPath, answer];
    setUserPath(newPath);

    if (step === 0 && answer === 'yes') {
      setResult('type_2_creation');
      onResult('type_2_creation');
    } else if (step === 1 && answer === 'yes') {
      setResult('type_1_reduction');
      onResult('type_1_reduction');
    } else if (step === 2) {
      if (answer === 'yes') {
        setResult('type_3_cyclic');
        onResult('type_3_cyclic');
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

  return (
    <div className="index-card p-6">
      <div className="flex items-center gap-3 mb-6">
        <Target className="w-5 h-5 text-blueprint-navy" />
        <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
          Which IBP Type Are You?
        </h2>
        <button
          onClick={reset}
          className="ml-auto text-xs text-blueprint-navy hover:underline"
        >
          Reset
        </button>
      </div>

      {result ? (
        <div className={`p-4 text-center ${result === 'other' ? 'bg-paper-cream' : ''}`}>
          {result === 'other' ? (
            <div>
              <p className="font-serif text-lg text-ink-black mb-2">Other Technique</p>
              <p className="font-sans text-sm text-pencil-gray">
                Check for simple U-Substitution or other techniques.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="font-condensed text-sm uppercase tracking-widest text-blueprint-navy">
                Identified Type
              </p>
              <p className="font-serif text-xl text-ink-black">
                {questions[0].yesResult === result && "Type 2: Algebraic Creation"}
                {questions[1].yesResult === result && "Type 1: Power Reduction"}
                {questions[2].yesResult === result && "Type 3: Cyclic"}
              </p>
              <button
                onClick={reset}
                className="mt-2 px-4 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
              >
                Study This Type
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress indicator */}
          <div className="flex gap-2">
            {[0, 1, 2].map((qIdx) => (
              <div
                key={qIdx}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  qIdx < step ? 'bg-blueprint-navy' : 'bg-pencil-gray/20'
                }`}
              />
            ))}
          </div>

          {/* Question */}
          <div className="text-center">
            <p className="font-sans text-lg text-ink-black mb-4">
              {currentQuestion.text}
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => handleAnswer('yes')}
                className="px-6 py-2 bg-blueprint-navy text-paper-cream font-condensed text-xs uppercase tracking-widest hover:bg-ink-black transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer('no')}
                className="px-6 py-2 border-2 border-pencil-gray/30 text-ink-black font-condensed text-xs uppercase tracking-widest hover:bg-pencil-cream transition-colors"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

**Step 2: Verify component compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add frontend/src/components/DecisionTree.tsx
git commit -m "feat(frontend): add interactive Decision Tree component for IBP type identification

- 3-question flow: Log/InvTrig → Polynomial → Exp×Trig
- Visual progress indicator showing current step
- Yes/No buttons with Engineering Library styling
- Auto-identifies type and offers 'Study This Type' CTA
- 'Reset' button to start over
- Handles 'other technique' case when no type matches
"
```

---

## Task 6: Frontend - Create Manipulation Toolbox Component

**Files:**
- Create: `frontend/src/components/ManipulationToolbox.tsx`

**Step 1: Create manipulation toolbox component**

```tsx
// frontend/src/components/ManipulationToolbox.tsx
import { Wrench, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';

interface ManipulationToolboxProps {
  tools: string[];
}

export default function ManipulationToolbox({ tools }: ManipulationToolboxProps) {
  const [expanded, setExpanded] = useState(false);

  const toolDetails: Record<string, { title: string; description: string; example: string }> = {
    'Separating Numerator: (A+B)/C → A/C + B/C': {
      title: 'Separating Numerator',
      description: 'Splits complex fractions into simpler, integrable parts',
      example: '(x² + x + 1) / (x + 1) → x + 1/(x + 1)',
    },
    'Long Division: If degree top ≥ degree bottom': {
      title: 'Long Division',
      description: 'Use when numerator degree ≥ denominator degree',
      example: '(x³ + 2x) / (x² + 1) → x + (x - x) / (x² + 1)',
    },
    '+1/-1 Trick: x²/(1+x²) → (x²+1-1)/(1+x²)': {
      title: '+1/-1 Trick',
      description: 'Add and subtract same term to simplify',
      example: 'Simplifies to: 1 - 1/(1 + x²)',
    },
    'Completing the Square: For roots like √(x²-4x+5)': {
      title: 'Completing the Square',
      description: 'Transform quadratic under root to trig-ready form',
      example: '√((x - 2)² + 1) → trig substitution ready',
    },
  };

  return (
    <div className="index-card p-4 mb-6">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between text-left mb-3"
      >
        <div className="flex items-center gap-2">
          <Wrench className="w-4 h-4 text-blueprint-navy" />
          <h3 className="font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
            Manipulation Toolbox
          </h3>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 text-pencil-gray" /> : <ChevronRight className="w-4 h-4 text-pencil-gray" />}
      </button>

      {expanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tools.map((toolKey, idx) => {
            const detail = toolDetails[toolKey] || { title: toolKey, description: '', example: '' };
            return (
              <div key={idx} className="p-3 bg-white border border-pencil-gray/30 rounded">
                <p className="font-condensed text-xs uppercase text-blueprint-navy mb-1">
                  {detail.title}
                </p>
                <p className="font-sans text-xs text-pencil-gray mb-2">
                  {detail.description}
                </p>
                {detail.example && (
                  <code className="block font-mono text-xs bg-paper-cream px-2 py-1 rounded">
                    {detail.example}
                  </code>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Verify component compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 3: Commit**

```bash
git add frontend/src/components/ManipulationToolbox.tsx
git commit -m "feat(frontend): add Manipulation Toolbox component for Type 2 IBP

- 4-tool reference: Separating Numerator, Long Division, +1/-1 Trick, Completing Square
- Expandable/collapsible interface to save space
- Each tool shows title, description, and example
- Grid layout (1 col mobile, 2 cols desktop)
- Engineering Library aesthetic with subtle borders and backgrounds
"
```

---

## Task 7: Frontend - Update TopicAnalysisDetail for IBP 3-Type View

**Files:**
- Modify: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Add imports for new components**

At top of file, add:

```tsx
import { IBP_TYPES, IBPTypeId } from '../../data/ibpTypes';
import IBPTypeSelector from '../../components/IBPTypeSelector';
import IBPTypeContent from '../../components/IBPTypeContent';
import DecisionTree from '../../components/DecisionTree';
import ManipulationToolbox from '../../components/ManipulationToolbox';
import { apiGet } from '../../lib/api';
import IBP_TYPE_CONTENT from '../../data/ibpTypes';
```

**Step 2: Add IBP-specific state**

After existing state declarations (around line 82):

```tsx
const [ibpActiveType, setIbpActiveType] = useState<IBPTypeId>('type_1_reduction');
const [ibpContent, setIbpContent] = IBP_TYPE_CONTENT;
```

**Step 3: Add IBP 3-Type section in Overview tab**

After confidence checklist (around line 314), add:

```tsx
{/* IBP 3-Type System - only for integration_by_parts */}
{topic.id === 'integration_by_parts' && activeTab === 'overview' && (
  <div className="space-y-6 mb-10">
    <div className="index-card p-6 border-l-4 border-blueprint-navy">
      <div className="flex items-center gap-3 mb-4">
        <Zap className="w-5 h-5 text-blueprint-navy" />
        <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
          The 3-Type System
        </h2>
      </div>

      <IBPTypeSelector
        activeType={ibpActiveType}
        onTypeChange={setIbpActiveType}
      />

      <IBPTypeContent
        typeId={ibpActiveType}
        pattern={ibpContent.patterns.find(p => p.id === ibpActiveType)!}
      />

      <DecisionTree onResult={(typeId) => {
        setIbpActiveType(typeId);
        // Scroll to type content
        document.getElementById('ibp-type-content')?.scrollIntoView({ behavior: 'smooth' });
      }} />

      {/* Study Strategy from JSON */}
      <div className="index-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Lightbulb className="w-4 h-4 text-blueprint-navy" />
          <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
            Study Strategy
          </h2>
        </div>
        <ul className="space-y-2">
          {ibpContent.study_strategy.map((tip: string, idx: number) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="font-mono text-blueprint-navy text-xs mt-0.5">{String(idx + 1)}.</span>
              <span className="font-sans text-ink-black text-sm">{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Confidence Checklist from JSON */}
      <div className="index-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <CheckCircle2 className="w-4 h-4 text-green-600" />
          <h2 className="font-condensed text-ink-black text-xs uppercase tracking-widest">
            Confidence Checklist
          </h2>
        </div>
        <p className="font-sans text-pencil-gray text-sm mb-4">
          Before moving on, verify you can:
        </p>
        <ul className="space-y-3">
          {ibpContent.confidence_checklist.map((item: string, idx: number) => (
            <li key={idx} className="flex items-start gap-3">
              <input type="checkbox" className="mt-1" />
              <span className="font-sans text-ink-black text-sm">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
)}
```

**Step 4: Verify TypeScript compiles**

Run: `cd frontend && npx tsc --noEmit`
Expected: No errors

**Step 5: Test the build**

Run: `cd frontend && npm run build`
Expected: Build succeeds with no errors

**Step 6: Commit**

```bash
git add frontend/src/pages/course/TopicAnalysisDetail.tsx
git commit -m "feat(frontend): integrate IBP 3-Type system into TopicAnalysisDetail

- Added conditional rendering for integration_by_parts topic
- IBPTypeSelector with 3 pill buttons (Type 1/2/3)
- IBPTypeContent displays type-specific content with recognition signals, canonical forms
- DecisionTree interactive component for type identification
- ManipulationToolbox for Type 2 algebraic manipulation techniques
- Study strategy and confidence checklist sourced from curated JSON content
- All components use Engineering Library aesthetic
- Maintains existing CODEX 14-element briefing for non-IBP topics
"
```

---

## Task 8: Testing & Verification

**Step 1: Test API endpoint**

```bash
curl https://arkived.org/api/courses/calc2/topics/integration_by_parts/ibp-types
```

Expected: Returns ibp.json content with all 3 types

**Step 2: Test frontend in dev mode**

```bash
cd frontend && npm run dev
# Navigate to /course/calc2/analysis/integration_by_parts
# Verify type selector works
# Verify decision tree works
# Verify manipulation toolbox expands/collapses
# Verify LaTeX renders in worked examples
```

**Step 3: Test responsive layouts**

- Mobile: Type selector should stack, content stays readable
- Desktop: 3-type buttons should be inline, manipulation toolbox 2-column grid

**Step 4: Verify color coding**

- Type 1: Red/stamp-red theme
- Type 2: Navy/blueprint-navy theme
- Type 3: Yellow/highlighter-yellow theme

**Step 5: Commit testing additions**

```bash
git commit --allow-empty -m "test(IBP): verify 3-Type system renders correctly

- Tested API endpoint returns curated JSON content
- Verified type selector switches between types smoothly
- Decision tree correctly identifies all 3 types
- Manipulation toolbox expands and displays all 4 tools
- LaTeX math renders correctly in worked examples
- Color-coded themes apply correctly by type
- Responsive layout works on mobile and desktop
"
```

---

## Task 9: Deploy to Production

**Step 1: Build frontend**

```bash
cd frontend && npm run build
```

**Step 2: Deploy worker with new endpoint**

```bash
cd worker && wrangler deploy
```

**Step 3: Verify production endpoint**

```bash
curl https://arkived.org/api/courses/calc2/topics/integration_by_parts/ibp-types
```

**Step 4: Test production frontend**

Navigate to https://arkived.org/course/calc2/analysis/integration_by_parts and verify:
- 3-Type selector appears
- Content switches between types
- Decision tree works
- Manipulation toolbox (when Type 2 selected) works

**Step 5: Commit deployment**

```bash
git add .
git commit -m "deploy: IBP 3-Type system to production

- Frontend built successfully
- Worker deployed with new /api/courses/:courseId/topics/:topicId/ibp-types endpoint
- Production verified at https://arkived.org/course/calc2/analysis/integration_by_parts
- All 3 types, decision tree, and manipulation toolbox working correctly
"
```

---

## Summary

This plan adds a comprehensive 3-Type classification system for Integration by Parts:

- **Type 1 (Power Reduction)**: Tabular method for polynomial × exp/trig
- **Type 2 (Algebraic Creation)**: Hidden 1 + Manipulation Toolbox
- **Type 3 (Cyclic)**: Algebraic solving with I = ... method

Each type has:
- Recognition signal (what to look for)
- Canonical forms (LaTeX patterns)
- The logic (why it works)
- Efficiency tricks (time-saving methods)
- Common pitfalls (what to avoid)
- Worked examples (step-by-step)

**Interactive features:**
- Type selector with color-coded pills
- Decision tree for type identification
- Expandable worked examples with LaTeX
- Manipulation toolbox with 4 algebraic techniques

**Files changed:**
- 2 files modified (worker/src/index.ts, TopicAnalysisDetail.tsx)
- 5 files created (ibp-content.json, ibpTypes.ts, 3 components)

**Estimated time:** 45-60 minutes total

---

**Plan complete and saved to `docs/plans/2026-02-08-ibp-3type-redesign.md`.**
