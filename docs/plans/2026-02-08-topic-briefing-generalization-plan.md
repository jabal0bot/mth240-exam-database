---
title: "topic briefing generalization plan"
description: "Implementation plan for topic briefing generalization plan"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Topic Briefing Generalization - Swarm Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create a JSON-driven TopicBriefingPage component that applies the IBP design aesthetic to all topics, while preserving IBPBriefingPage as the golden reference.

**Architecture:** Create new TopicBriefing component suite in `frontend/src/components/TopicBriefing/` that mirrors IBP structure but accepts JSON content as props. Update TopicAnalysisDetail to use TopicBriefingPage for topics with JSON content.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Lucide React

---

## Overview

This plan implements a generalized topic briefing system:
1. **Type Definitions** - Generic TypeScript interfaces for all topic JSONs
2. **Component Suite** - Mirror IBP components but with dynamic content
3. **Integration** - Update TopicAnalysisDetail to route topics appropriately

**Key Constraint:** IBPBriefingPage and all IBP components remain untouched as the golden reference.

---

## Dependency Graph

```
T1 ──┬── T3 ──┬── T5 ──┬── T7 ──┬── T9 ──┐
     │        │        │        │        ├── T11 ── T12
T2 ──┴────────┴────────┴────────┴── T10 ─┘
```

---

## Tasks

### T1: Create TypeScript Types
- **depends_on**: []
- **location**: `frontend/src/components/TopicBriefing/types.ts`
- **description**: Define generic TypeScript interfaces matching all topic JSON structures. Include: TopicContent, TopicPattern, TopicMeta, DecisionTreeStep, WorkedExample, SolutionStep, ColorScheme. Export a COLOR_SCHEMES array for rotating colors based on pattern index.
- **validation**: Types compile without errors, can be imported by components
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T2: Create Component Directory and Index
- **depends_on**: []
- **location**: `frontend/src/components/TopicBriefing/index.ts`
- **description**: Create the TopicBriefing directory and index.ts that exports all components. Set up proper barrel exports for clean imports.
- **validation**: Directory exists, index.ts exports all components
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T3: Create TopicHero Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/TopicBriefing/TopicHero.tsx`
- **description**: Create hero section component matching IBPHero design. Props: meta (TopicMeta), courseId (string), patternCount (number). Features: Large display name, course context badge, core formula (LaTeX), professor methodology callout, pattern count indicator. Use same styling as IBPHero: blueprint-navy accents, technical-stamp badges.
- **validation**: Renders with mock data, matches IBPHero visually
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T4: Create TopicTabNavigation Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/TopicBriefing/TopicTabNavigation.tsx`
- **description**: Create dynamic tab navigation. Props: patterns (TopicPattern[]), activeTab (string), onTabChange (function). Features: "Overview" tab always first, then one tab per pattern (using pattern.name), then "Decision Tree" tab. Active tab highlighted with blueprint-navy border. Horizontal scrollable on mobile.
- **validation**: Renders correct number of tabs, active state works, scrollable on small screens
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T5: Create TopicOverviewTab Component
- **depends_on**: [T1, T3]
- **location**: `frontend/src/components/TopicBriefing/TopicOverviewTab.tsx`
- **description**: Create overview tab with pattern preview cards. Props: content (TopicContent), onPatternSelect (function). Features: Grid of pattern cards (2 columns desktop, 1 mobile), each card shows: pattern name, recognition signal snippet, "Learn More" button. Cards use rotating color schemes from COLOR_SCHEMES. Include confidence checklist at bottom.
- **validation**: All patterns render as cards, click handlers work, responsive grid
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T6: Create TopicPatternTab Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/TopicBriefing/TopicPatternTab.tsx`
- **description**: Create individual pattern detail tab. Props: pattern (TopicPattern), colorScheme (ColorScheme). Features: Recognition signal card (prominent), canonical forms with LaTeX, logic explanation, efficiency trick card (if present), pitfalls list with alert styling, worked example with step-by-step solution. Match IBPTypeTab styling exactly.
- **validation**: Renders all pattern content, LaTeX renders correctly, step-by-step solution displays
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T7: Create TopicDecisionTreeTab Component
- **depends_on**: [T1]
- **location**: `frontend/src/components/TopicBriefing/TopicDecisionTreeTab.tsx`
- **description**: Create decision tree visualization tab. Props: decisionTree (DecisionTreeStep[]), professorTips (string[]), confidenceChecklist (string[]). Features: Visual flowchart showing decision steps (yes/no branches), professor tips callout box, interactive confidence checklist with checkboxes. Adapt from IBPFinderTab design.
- **validation**: Decision tree renders as flowchart, tips display, checklist is interactive
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T8: Create TopicBriefingPage Main Container
- **depends_on**: [T3, T4, T5, T6, T7]
- **location**: `frontend/src/components/TopicBriefing/TopicBriefingPage.tsx`
- **description**: Create main container component. Props: content (TopicContent), courseId (string). Features: Graph paper background (same CSS as IBP), hero section, tab navigation, tab content area with smooth transitions, footer with doc ID. State: activeTab (string). Match IBPBriefingPage structure exactly.
- **validation**: All child components integrate correctly, tab switching works, background renders
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T9: Import Topic JSON Files
- **depends_on**: []
- **location**: `frontend/src/pages/course/TopicAnalysisDetail.tsx`
- **description**: Add imports for all topic JSON files at top of file. Import: improper_integrals.json, trig_sub.json, trig_integration.json, partial_fractions.json, separable_de.json, linear_de.json. Use `with { type: 'json' }` assertion.
- **validation**: All JSON files import without errors, TypeScript recognizes types
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T10: Create Topic-to-JSON Mapping
- **depends_on**: [T1, T9]
- **location**: `frontend/src/pages/course/TopicAnalysisDetail.tsx`
- **description**: Create mapping object `TOPIC_CONTENT_MAP: Record<string, TopicContent>` that maps topic IDs to their JSON content. Map: 'improper_integrals' → improperIntegralsJson, 'trig_sub' → trigSubJson, 'trig_integration' → trigIntegrationJson, 'partial_fractions' → partialFractionsJson, 'separable_de' → separableDeJson, 'linear_de' → linearDeJson.
- **validation**: Map object compiles, all topics have entries
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T11: Integrate TopicBriefingPage in TopicAnalysisDetail
- **depends_on**: [T8, T10]
- **location**: `frontend/src/pages/course/TopicAnalysisDetail.tsx`
- **description**: Update the conditional rendering logic. After the IBP check (line 154-162), add: if (topicId in TOPIC_CONTENT_MAP) { return <TopicBriefingPage content={TOPIC_CONTENT_MAP[topicId]} courseId={slug || 'calc2'} />; }. This routes topics with JSON content to the new component, others fall back to generic interface.
- **validation**: TopicAnalysisDetail compiles, routing logic works correctly
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T12: TypeScript Build Verification
- **depends_on**: [T2, T11]
- **location**: `frontend/`
- **description**: Run TypeScript compiler to verify no errors. Command: `cd frontend && npx tsc --noEmit`. Fix any type errors that appear.
- **validation**: Zero TypeScript errors
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T13: Visual Verification
- **depends_on**: [T12]
- **location**: `frontend/`
- **description**: Build the frontend and verify components render. Command: `cd frontend && npm run build`. Check that no build errors occur.
- **validation**: Build succeeds with no errors
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T14: Commit Changes
- **depends_on**: [T13]
- **location**: `frontend/`
- **description**: Commit all new TopicBriefing components and TopicAnalysisDetail changes. Message: "feat(frontend): add TopicBriefing component suite for all topics\n\n- Create generic TopicBriefingPage with JSON-driven content\n- Add TopicHero, TopicTabNavigation, TopicOverviewTab\n- Add TopicPatternTab, TopicDecisionTreeTab\n- Integrate with TopicAnalysisDetail for all topics\n- Preserve IBPBriefingPage as golden reference"
- **validation**: `git log` shows commit, `git status` clean
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

---

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2, T9 | Immediately |
| 2 | T3, T4, T10 | T1, T2 complete |
| 3 | T5, T6, T7 | T3, T4 complete |
| 4 | T8 | T5, T6, T7 complete |
| 5 | T11 | T8, T10 complete |
| 6 | T12 | T2, T11 complete |
| 7 | T13 | T12 complete |
| 8 | T14 | T13 complete |

---

## Testing Strategy

### Component Testing
1. Each component renders with mock data
2. Tab navigation switches between views
3. LaTeX renders in formulas and examples
4. Responsive layout works (desktop, tablet, mobile)

### Integration Testing
1. TopicAnalysisDetail routes IBP to IBPBriefingPage (unchanged)
2. Topics with JSON route to TopicBriefingPage
3. Topics without JSON show generic interface
4. All topic JSONs load correctly

### Visual Testing
1. TopicBriefingPage matches IBP aesthetic
2. Graph paper background renders
3. Color schemes rotate correctly
4. Typography matches Engineering Library style

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| JSON structure mismatch | High | Validate all JSONs match TopicContent interface before T8 |
| IBP accidentally modified | Medium | Code review to ensure IBP files untouched |
| TypeScript errors from JSON imports | Medium | Use proper `with { type: 'json' }` assertion |
| Color scheme rotation breaks | Low | Test with topics having 1-4 patterns |
| Missing decision_tree in some JSONs | Medium | Make TopicDecisionTreeTab handle optional data |

---

## Rollback Instructions

If issues occur:
1. Revert TopicAnalysisDetail.tsx changes
2. Remove TopicBriefing directory
3. Topics automatically fall back to generic interface
4. IBP remains untouched

---

**Plan complete. Ready for swarm execution with superpowers:executing-plans.**
