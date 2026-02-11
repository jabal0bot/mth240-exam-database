---
title: "topic briefing generalization design"
description: "Implementation plan for topic briefing generalization design"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Topic Briefing Generalization - Design Document

**Date**: 2026-02-08
**Goal**: Create a JSON-driven TopicBriefingPage component that applies the IBP design aesthetic to all topics, while preserving IBPBriefingPage as the reference implementation.

---

## Architecture Overview

### Component Strategy

```
Current (Unchanged):
├── IBPBriefingPage.tsx          # GOLDEN REFERENCE - DO NOT MODIFY
├── IBPHero.tsx
├── IBPTabNavigation.tsx
├── IBPOverviewTab.tsx
├── IBPTypeTab.tsx
├── IBPFinderTab.tsx
└── ibpTypes.ts

New (For All Other Topics):
├── components/TopicBriefing/
│   ├── TopicBriefingPage.tsx     # JSON-driven main container
│   ├── TopicHero.tsx             # Hero section (adapted from IBPHero)
│   ├── TopicTabNavigation.tsx    # Dynamic tab navigation
│   ├── TopicOverviewTab.tsx      # Overview with pattern cards
│   ├── TopicPatternTab.tsx       # Individual pattern detail view
│   ├── TopicDecisionTreeTab.tsx  # Decision tree visualization
│   └── types.ts                  # Shared TypeScript interfaces
└── data/
    └── topicContentTypes.ts      # Generic topic content types
```

### JSON Content Interface

All topic JSONs follow this unified structure:

```typescript
interface TopicContent {
  topic_id: string;
  meta: {
    display_name: string;
    course_context: string;
    professor_methodology: string;
    core_formula: string;
    description: string;
  };
  patterns: TopicPattern[];
  study_strategy?: {
    decision_tree?: DecisionTreeStep[];
    professor_tips?: string[];
  };
  confidence_checklist: string[];
}

interface TopicPattern {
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
  };
  pitfalls: Array<{
    name: string;
    description: string;
  }>;
  worked_example?: {
    title: string;
    problem_latex: string;
    context_source?: string;
    solution_steps: Array<{
      step?: number;
      action: string;
      reasoning?: string;
      latex: string;
    }>;
  };
}
```

### Tab Structure

Every topic briefing page has:
1. **Overview Tab** - Always present, shows all patterns as preview cards
2. **Pattern Tabs** - One tab per pattern (1-4 tabs, dynamically generated)
3. **Decision Tree Tab** - Always present, visual decision tree from `study_strategy.decision_tree`

### Color Palette Rotation

Since different topics have different numbers of patterns, colors rotate through a predefined palette:

| Pattern Index | Color Scheme | Border | Background |
|---------------|--------------|--------|------------|
| 0 (first)     | Red (Type 1) | `border-stamp-red` | `bg-red-50` |
| 1 (second)    | Navy (Type 2)| `border-blueprint-navy` | `bg-blue-50` |
| 2 (third)     | Yellow (Type 3)| `border-yellow-600` | `bg-yellow-50` |
| 3 (fourth)    | Purple | `border-purple-600` | `bg-purple-50` |

### Dynamic Imports

In `TopicAnalysisDetail.tsx`, create a mapping of topic IDs to their JSON content:

```typescript
const TOPIC_CONTENT_MAP: Record<string, TopicContent> = {
  'improper_integrals': improperIntegralsJson,
  'trig_sub': trigSubJson,
  'trig_integration': trigIntegrationJson,
  'partial_fractions': partialFractionsJson,
  'separable_de': separableDeJson,
  'linear_de': linearDeJson,
};
```

### Fallback Strategy

If a topic doesn't have JSON content yet, continue showing the existing generic tabbed interface from `TopicAnalysisDetail.tsx`.

---

## Component Specifications

### TopicBriefingPage.tsx
- **Props**: `content: TopicContent`, `courseId: string`
- **State**: `activeTab: string` (pattern ID or 'overview' or 'decision-tree')
- **Features**: Graph paper background, hero section, tab navigation, tab content area

### TopicHero.tsx
- **Props**: `meta: TopicContent['meta']`, `courseId: string`, `patternCount: number`
- **Features**: Large display name, course context, core formula, professor methodology badge

### TopicTabNavigation.tsx
- **Props**: `patterns: TopicPattern[]`, `activeTab: string`, `onTabChange: (tab: string) => void`
- **Features**: Horizontal scrollable tabs, active state indicator, pattern count badges

### TopicOverviewTab.tsx
- **Props**: `content: TopicContent`, `onPatternSelect: (patternId: string) => void`
- **Features**: Grid of pattern preview cards, recognition signals, "Learn More" buttons

### TopicPatternTab.tsx
- **Props**: `pattern: TopicPattern`, `colorScheme: ColorScheme`
- **Features**: Recognition signal card, canonical forms (LaTeX), logic explanation, efficiency trick, pitfalls, worked example with step-by-step solution

### TopicDecisionTreeTab.tsx
- **Props**: `decisionTree?: DecisionTreeStep[]`, `professorTips?: string[]`, `confidenceChecklist: string[]`
- **Features**: Visual decision tree flowchart, professor tips callout, confidence checklist

---

## Files to Create

1. `frontend/src/components/TopicBriefing/types.ts`
2. `frontend/src/components/TopicBriefing/TopicBriefingPage.tsx`
3. `frontend/src/components/TopicBriefing/TopicHero.tsx`
4. `frontend/src/components/TopicBriefing/TopicTabNavigation.tsx`
5. `frontend/src/components/TopicBriefing/TopicOverviewTab.tsx`
6. `frontend/src/components/TopicBriefing/TopicPatternTab.tsx`
7. `frontend/src/components/TopicBriefing/TopicDecisionTreeTab.tsx`
8. `frontend/src/components/TopicBriefing/index.ts` (exports)

## Files to Modify

1. `frontend/src/pages/course/TopicAnalysisDetail.tsx`
   - Import all topic JSON files
   - Add mapping object
   - Update conditional rendering to use TopicBriefingPage for topics with JSON content

---

## Rollback Strategy

To roll back to the old generic design:
1. Comment out the `TopicBriefingPage` usage in `TopicAnalysisDetail.tsx`
2. Remove the JSON imports
3. Topics will automatically fall back to the existing generic tabbed interface

---

## Future Extensibility

This design supports:
- Additional patterns per topic (up to 4 with current color palette)
- New courses (just add JSON files and update mapping)
- Custom decision tree steps per topic
- Optional worked examples (some patterns may not have them)

---

**Design complete. Ready for implementation planning.**
