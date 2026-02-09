# Plan: Archive Page Redesign - Three-Mode Unified Experience

**Generated**: 2026-02-08
**Updated**: 2026-02-08 (incorporating review feedback)

## Overview

Complete overhaul of the CourseArchive page to create a premium, unified experience with three distinct modes: Technique Mastery, Exam Simulation, and Question Library. Preserves and enhances the custom midterm weight system with better UX.

## Prerequisites
- React 19, TypeScript, Tailwind CSS 4
- Existing API endpoints for midterm generation, question loading
- Engineering Library design system (paper-cream, blueprint-navy, stamp-red)

## Dependency Graph

```
T1 ──┬── T5 ──┬── T8 ──┐
     │        │        ├── T11 ── T15
T2 ──┴── T6 ──┤        │
              │        ├── T12
T3 ─── T7 ────┴── T9 ──┤
                       ├── T10 ── T13
T4 ────────────────────┤
                       ├── T14
```

## Tasks

### T1: Update Data Layer - Simplify Presets
- **depends_on**: []
- **location**: `frontend/src/data/midtermPresets.ts`
- **description**: Reduce 6 presets to 3 (Quick Review, Standard Exam, Deep Dive). Update PRESETS object. Merge PRESET_METADATA into presets. Update all files importing PRESET_METADATA.
- **validation**: TypeScript compiles, 3 presets export correctly, all imports updated
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T2: Extend Technique Metadata
- **depends_on**: []
- **location**: `frontend/src/data/techniqueMetadata.ts`
- **description**: Extend existing TECHNIQUE_METADATA with properties needed for Technique Mastery mode: icon, questionCount, masteryProgress (placeholder). Add helper getTechniquesForMastery().
- **validation**: TypeScript compiles, extends existing data without breaking changes
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T3: Create Shared Components - ModeSelector
- **depends_on**: []
- **location**: `frontend/src/components/archive/ModeSelector.tsx` (new file)
- **description**: Create tab-like mode selector with 3 buttons. Use blueprint styling, active state management, icon integration. Persist selected mode to localStorage (`epp_archive_mode`), restore on mount.
- **validation**: Renders correctly, mode switching works, persists to localStorage
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T4: Create Loading & Error States
- **depends_on**: []
- **location**: `frontend/src/components/archive/ArchiveSkeleton.tsx`, `ArchiveErrorBoundary.tsx`
- **description**: Create loading skeleton for archive page with shimmer effects. Create error boundary with retry functionality for each mode.
- **validation**: Skeletons animate, error boundary catches and displays errors
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T5: Create Exam Simulation Components
- **depends_on**: [T1]
- **location**: `frontend/src/components/archive/ExamOptionCard.tsx`
- **description**: Create exam option cards for 3 presets. Show question count, duration, credits, difficulty distribution visual. "Start" button with credit check (disabled if insufficient credits). "Customize" button.
- **validation**: Renders 3 cards, credit check works, buttons functional
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T6: Create Technique Mastery Components
- **depends_on**: [T2]
- **location**: `frontend/src/components/archive/TechniqueGrid.tsx`, `TechniqueCard.tsx`
- **description**: Create technique grid layout with cards showing technique name, icon, available question count, mastery progress. Cards have hover animations. Clicking technique opens technique briefing or filters Question Library.
- **validation**: Renders all techniques, hover effects work, click navigates correctly
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T7: Create Question Library Components
- **depends_on**: []
- **location**: `frontend/src/components/archive/QuestionCard.tsx`, `FilterPills.tsx`
- **description**: Create clickable question cards with LaTeX preview (lazy rendered), topic tags, difficulty badges. Create pill-based filter component for multi-select topics/techniques with active states.
- **validation**: Cards clickable and navigate to QuestionPage, filters work, LaTeX renders
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T8: Create Weight Profile Selector
- **depends_on**: [T1]
- **location**: `frontend/src/components/archive/WeightProfileSelector.tsx`
- **description**: Create weight profile selector with 3 presets (Recent Focus: recency 50%, coverage 30%, difficulty 20%; Balanced Coverage: recency 20%, coverage 50%, difficulty 30%; Challenge Mode: recency 10%, coverage 20%, difficulty 70%). Visual bar representation. Toggle to show fine-tune sliders for power users.
- **validation**: Profile selection updates weights, visual bars reflect values, fine-tune toggle works
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T9: Create Saved Config Dropdown
- **depends_on**: []
- **location**: `frontend/src/components/archive/SavedConfigDropdown.tsx`
- **description**: Create dropdown for loading saved custom midterm configs. Shows config name, question count, credits. Delete option for each. Handle empty state (hide or show "No saved configs" message). Validate loaded configs against current schema.
- **validation**: Dropdown opens, configs load, delete works, empty state handled, invalid configs rejected gracefully
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T10: Create Topic Selector Component
- **depends_on**: []
- **location**: `frontend/src/components/archive/TopicSelector.tsx`
- **description**: Create multi-select topic selector for custom midterm config. Visual checkboxes for each of 7 topics. "Select All" and "Clear" buttons.
- **validation**: Multi-select works, all/clear buttons work, visual feedback
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T11: Enhance MidtermCustomizer
- **depends_on**: [T8, T9, T10]
- **location**: `frontend/src/components/MidtermCustomizer.tsx`
- **description**: Redesign with step-by-step flow: Question Count → Weight Profile → Difficulty Mix → Topic Focus → Save & Generate. Use WeightProfileSelector instead of raw sliders as default. Add migration for old localStorage configs.
- **validation**: All steps work, config generates correctly, can save/load configs, old configs migrate
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T12: Update MidtermSelector
- **depends_on**: [T5, T11, T9]
- **location**: `frontend/src/components/MidtermSelector.tsx`
- **description**: Redesign to show 3 preset cards prominently using ExamOptionCard. "Create Custom Exam" button below. Saved configs dropdown (T9) if any exist. Remove old 6-preset grid.
- **validation**: Renders 3 presets, custom button works, saved configs load, integrates with new page layout
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T13: Create QuestionLibrary Section
- **depends_on**: [T7]
- **location**: `frontend/src/components/archive/QuestionLibrary.tsx`
- **description**: Create full question library section with search bar, filter pills (T7), sort options, question grid. Integrates with existing /api/questions endpoint. Responsive layout (collapsible filters on mobile).
- **validation**: Search works, filters work, questions load, cards clickable, mobile responsive
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T14: Rewrite CourseArchive Page
- **depends_on**: [T3, T4, T5, T6, T7, T12, T13]
- **location**: `frontend/src/pages/course/CourseArchive.tsx`
- **description**: Complete rewrite with 3-mode architecture. Mode selector (T3) at top. Conditional rendering of TechniqueGrid (T6), ExamSimulation section (T12), or QuestionLibrary (T13). Remove old browse/topic/midterm mode tabs. Use skeleton (T4) for loading states. Mobile responsive.
- **validation**: All 3 modes render, mode switching works, no console errors, mobile responsive
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

### T15: Remove CoursePractice and Update Routes
- **depends_on**: [T14]
- **location**: `frontend/src/App.tsx`, `frontend/src/layouts/CourseLayout.tsx`
- **description**: Remove /course/:slug/practice route from App.tsx. Add redirect from /practice to /archive. Remove Practice link from CourseLayout navigation. Delete CoursePractice.tsx.
- **validation**: Practice route redirects to archive, navigation updated, no broken links
- **status**: Not Completed
- **log**: []
- **files edited/created**: []

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2, T3, T4 | Immediately |
| 2 | T5, T6, T7, T8, T9, T10 | Wave 1 complete |
| 3 | T11, T12 | T8, T9, T10 complete |
| 4 | T13 | T7 complete |
| 5 | T14 | T3, T4, T5, T6, T7, T12, T13 complete |
| 6 | T15 | Wave 5 complete |

## Testing Strategy

1. **Unit Tests**: Each component renders without errors
2. **Integration**: Mode switching works, data flows correctly
3. **E2E**: Full user flows (quick exam, custom config, technique mastery, library browse)
4. **Visual**: Matches engineering aesthetic, animations work
5. **Mobile**: Responsive layout works on all screen sizes

## Risks & Mitigations

- **Risk**: Breaking existing midterm generation API compatibility
  - **Mitigation**: Keep config payload format identical, only change UI

- **Risk**: Question cards with LaTeX cause performance issues
  - **Mitigation**: Use lazy rendering for LaTeX, virtualized list for large question sets

- **Risk**: Users lose saved localStorage configs
  - **Mitigation**: T11 includes migration path - detect old format and convert gracefully

- **Risk**: Technique mastery needs technique data not in DB
  - **Mitigation**: T2 extends existing techniqueMetadata.ts with question counts from API

- **Risk**: Mobile layout breaks with 3-mode design
  - **Mitigation**: T3, T13, T14 all include mobile responsive requirements

## Files to Verify Compatibility

1. `/Users/muadhsambul/exam-prep-platform/frontend/src/App.tsx` - Route changes, redirect
2. `/Users/muadhsambul/exam-prep-platform/frontend/src/layouts/CourseLayout.tsx` - Navigation links
3. `/Users/muadhsambul/exam-prep-platform/frontend/src/data/techniqueMetadata.ts` - Extended in T2
4. `/Users/muadhsambul/exam-prep-platform/frontend/src/lib/midtermStorage.ts` - Config migration in T11
5. `/Users/muadhsambul/exam-prep-platform/frontend/src/types/midterm.ts` - Type compatibility
6. `/Users/muadhsambul/exam-prep-platform/frontend/src/components/LatexRenderer.tsx` - Used in T7
