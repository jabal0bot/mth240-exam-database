# Technique Mastery Premium Execution Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix Technique Mastery correctness issues and deliver an interactive premium drill UX with cross-feature navigation links.

**Architecture:** Keep existing page shell but extract new premium pieces into modular technique components. Fix correctness with test-first updates in progress/scoring logic. Add an exam-style drill session component and a pattern connections panel with safe route mapping.

**Tech Stack:** React, TypeScript, Vite, Vitest, Tailwind utility classes, localStorage progress model.

---

### Task 1: Correctness Tests First

**Files:**
- Create: `frontend/src/test/techniqueMastery.progress.test.ts`
- Create: `frontend/src/test/techniqueMastery.scoring.test.ts`

1. Write failing tests for mastery progression states (`not-started`, `learning`, `practicing`, `mastered`).
2. Write failing tests for drill scoring helper behavior (no finish-time double count).
3. Run targeted tests and confirm RED.

### Task 2: Correctness Implementation

**Files:**
- Modify: `frontend/src/data/techniques/index.ts`
- Create: `frontend/src/features/technique-mastery/scoring.ts`
- Modify: `frontend/src/types/technique.ts`

1. Fix `calculateMasteryLevel(...)` branch ordering and criteria.
2. Add score helpers used by drill sessions.
3. Add progress field for exam-style drill score and default initialization.
4. Merge stored progress with defaults to avoid missing-field issues.
5. Run targeted tests and confirm GREEN.

### Task 3: Exam-Style Interactive Session (Premium)

**Files:**
- Create: `frontend/src/components/technique/ExamStyleDrillSession.tsx`
- Modify: `frontend/src/pages/course/TechniqueMastery.tsx`

1. Add interactive session component with:
- one problem at a time,
- reveal guidance,
- self-assessment,
- progress bar,
- finish callback with score.
2. Integrate into drills tab with start/retake CTA and completion state.
3. Persist `examStyleDrillCompleted` and `examStyleDrillScore` on completion.

### Task 4: Pattern/Analysis Link Panel + UX Polish

**Files:**
- Create: `frontend/src/components/technique/TechniqueConnectionsPanel.tsx`
- Modify: `frontend/src/pages/course/TechniqueMastery.tsx`

1. Render `patternConnections` as premium “Continue Learning” cards.
2. Map known pattern connection labels to pattern routes; fallback to analysis route.
3. Ensure button contrast/visibility follows current UI style and mobile layout.

### Task 5: Verification

**Files:**
- N/A (run commands)

1. Run: `cd frontend && npx vitest run src/test/techniqueMastery.progress.test.ts src/test/techniqueMastery.scoring.test.ts src/test/latexRenderer.auto-wrap.test.tsx`
2. Run: `cd frontend && npx vite build`
3. If green, summarize changes and remaining optional enhancements.
