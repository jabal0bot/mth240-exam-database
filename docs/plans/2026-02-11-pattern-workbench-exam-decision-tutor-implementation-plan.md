# Pattern Workbench Exam Decision Tutor Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Rebuild Pattern Workbench into a premium, exam-useful guided solver where multiple-choice decisions train students through the exact steps needed to solve recurring patterns.

**Architecture:** Keep the 4-phase UX shell (Recognition, Strategy, Practice, Mastery), but replace mock and passive interactions with real-question-driven guided decision trees. Use a strict state machine with durable progress, backend question retrieval via existing APIs, and step-level feedback loops. Favor visible-by-default UI and motion enhancement for reliability.

**Tech Stack:** React 19, TypeScript, Vite, Framer Motion, Tailwind CSS, Cloudflare Worker API (`/api/questions/practice`), localStorage progress.

---

## Preconditions

- Recommended: execute in a dedicated worktree before touching product code.
- Current known blocker: frontend build fails due to `MasteryPhase` import issues.
- Current repo has no frontend test harness; this plan starts by adding Vitest + RTL.

---

### Task 1: Add Frontend Test Harness (Vitest + RTL)

**Files:**
- Modify: `frontend/package.json`
- Create: `frontend/vitest.config.ts`
- Create: `frontend/src/test/setup.ts`
- Create: `frontend/src/test/smoke.test.tsx`

**Step 1: Write failing smoke test**

```tsx
// frontend/src/test/smoke.test.tsx
import { describe, it, expect } from 'vitest';

describe('test harness', () => {
  it('runs', () => {
    expect(true).toBe(true);
  });
});
```

**Step 2: Run test to verify fail (no runner yet)**

Run: `cd frontend && npm run test`
Expected: FAIL (`Missing script: test`)

**Step 3: Add minimal test runner setup**

```json
// frontend/package.json scripts
"test": "vitest run",
"test:watch": "vitest"
```

```ts
// frontend/vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    globals: true,
  },
});
```

```ts
// frontend/src/test/setup.ts
import '@testing-library/jest-dom';
```

**Step 4: Run tests**

Run: `cd frontend && npm run test`
Expected: PASS (1 test)

**Step 5: Commit**

```bash
git add frontend/package.json frontend/vitest.config.ts frontend/src/test/setup.ts frontend/src/test/smoke.test.tsx
git commit -m "test: add vitest and rtl harness for frontend"
```

---

### Task 2: Fix Current Compile Blockers and Add Build Guard Test

**Files:**
- Modify: `frontend/src/components/pattern-workbench/MasteryPhase.tsx`
- Create: `frontend/src/test/mastery-phase.compile.test.tsx`

**Step 1: Write failing component render test**

```tsx
import { render, screen } from '@testing-library/react';
import MasteryPhase from '../components/pattern-workbench/MasteryPhase';

it('renders mastery heading', () => {
  render(
    <MasteryPhase
      pattern={{
        id: 'p', name: 'Pattern', description: 'd', canonical_form_latex: '$x$',
        identification_signal: 'sig', frequency: 'High',
        strategy: { step_1: 'a', step_2: 'b' }, exam_references: []
      }}
      timeSpentSeconds={10}
      practiceScore={1}
      questionsAnswered={1}
      onPracticeAgain={() => {}}
      onNextPattern={() => {}}
    />
  );
  expect(screen.getByText(/Pattern Mastered/i)).toBeInTheDocument();
});
```

**Step 2: Run test to verify fail**

Run: `cd frontend && npm run test -- mastery-phase.compile.test.tsx`
Expected: FAIL (component import/type errors from current file)

**Step 3: Minimal implementation fix**
- Remove unused `ContinueButton` imports.
- Add missing `ArrowRight` import from `lucide-react`.

**Step 4: Run verification**

Run: `cd frontend && npm run test -- mastery-phase.compile.test.tsx`
Expected: PASS

Run: `cd frontend && npm run build`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/MasteryPhase.tsx frontend/src/test/mastery-phase.compile.test.tsx
git commit -m "fix: restore mastery phase build and render stability"
```

---

### Task 3: Unify Progress Model and Enforce State-Machine Rules

**Files:**
- Modify: `frontend/src/hooks/usePatternProgress.ts`
- Modify: `frontend/src/data/patternsData.ts`
- Create: `frontend/src/test/usePatternProgress.test.ts`

**Step 1: Write failing state test**

```ts
import { renderHook, act } from '@testing-library/react';
import { usePatternProgress } from '../hooks/usePatternProgress';

it('does not duplicate strategy step completion', () => {
  const { result } = renderHook(() => usePatternProgress('p1'));
  act(() => result.current.completeStrategyStep(1));
  act(() => result.current.completeStrategyStep(1));
  expect(result.current.progress.strategyStepsCompleted).toEqual([1]);
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- usePatternProgress.test.ts`
Expected: FAIL (duplicates currently allowed)

**Step 3: Implement minimal fixes**
- Deduplicate `strategyStepsCompleted` entries.
- Add `resetPractice()` helper used by “Review Again”.
- Add `markMasteryAchieved()` call path for mastery transition.
- Remove dual-storage drift by deprecating read/write of `pattern_progress` in `patternsData.ts` and deriving card stats from `arkived_pattern_progress`.

**Step 4: Run tests**

Run: `cd frontend && npm run test -- usePatternProgress.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/hooks/usePatternProgress.ts frontend/src/data/patternsData.ts frontend/src/test/usePatternProgress.test.ts
git commit -m "feat: enforce pattern progress state machine and unify storage"
```

---

### Task 4: Introduce Guided Decision Data Contract

**Files:**
- Create: `frontend/src/types/patternTutor.ts`
- Create: `frontend/src/data/patternGuidedScenarios.ts`
- Create: `frontend/src/test/patternGuidedScenarios.schema.test.ts`

**Step 1: Write failing schema test**

```ts
import { guidedScenarios } from '../data/patternGuidedScenarios';

it('every scenario has at least 3 steps with one correct option each', () => {
  for (const s of guidedScenarios) {
    expect(s.steps.length).toBeGreaterThanOrEqual(3);
    for (const step of s.steps) {
      const correctCount = step.options.filter((o) => o.isCorrect).length;
      expect(correctCount).toBe(1);
    }
  }
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- patternGuidedScenarios.schema.test.ts`
Expected: FAIL (files not yet created)

**Step 3: Minimal implementation**

```ts
// frontend/src/types/patternTutor.ts
export interface GuidedOption { id: string; text: string; isCorrect: boolean; whyCorrect?: string; whyWrong?: string; }
export interface GuidedStep { id: string; prompt: string; examCue: string; options: GuidedOption[]; }
export interface PatternGuidedScenario { patternId: string; title: string; sourceQuestionStem: string; steps: GuidedStep[]; }
```

```ts
// frontend/src/data/patternGuidedScenarios.ts
import type { PatternGuidedScenario } from '../types/patternTutor';
export const guidedScenarios: PatternGuidedScenario[] = [/* seed 3 high-frequency patterns */];
```

**Step 4: Run tests**

Run: `cd frontend && npm run test -- patternGuidedScenarios.schema.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/types/patternTutor.ts frontend/src/data/patternGuidedScenarios.ts frontend/src/test/patternGuidedScenarios.schema.test.ts
git commit -m "feat: add guided decision scenario contract for pattern tutor"
```

---

### Task 5: Build Pattern-to-Question Retrieval Layer (Real API + Fallback)

**Files:**
- Create: `frontend/src/lib/patternQuestionService.ts`
- Modify: `frontend/src/lib/api.ts`
- Create: `frontend/src/test/patternQuestionService.test.ts`

**Step 1: Write failing service test**

```ts
import { getPatternPracticeQuestions } from '../lib/patternQuestionService';

it('requests backend practice questions using first related technique', async () => {
  const questions = await getPatternPracticeQuestions('calc2', ['integration_by_parts']);
  expect(Array.isArray(questions)).toBe(true);
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- patternQuestionService.test.ts`
Expected: FAIL (service missing)

**Step 3: Minimal implementation**
- Implement `getPatternPracticeQuestions(courseId, techniques)` calling `apiPost('/api/questions/practice', { course_id, technique, count: 4 })`.
- Fallback: if API fails or returns empty, return deterministic local generated practice set.

**Step 4: Run tests**

Run: `cd frontend && npm run test -- patternQuestionService.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/lib/patternQuestionService.ts frontend/src/lib/api.ts frontend/src/test/patternQuestionService.test.ts
git commit -m "feat: add real-question retrieval service with resilient fallback"
```

---

### Task 6: Replace Passive Strategy Phase with Checkpoint Decisions

**Files:**
- Modify: `frontend/src/components/pattern-workbench/StrategyPhase.tsx`
- Create: `frontend/src/test/StrategyPhase.checkpoints.test.tsx`

**Step 1: Write failing UI test**

```tsx
it('unlocks next checkpoint only after correct choice', async () => {
  // render StrategyPhase with guided step data and assert lock behavior
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- StrategyPhase.checkpoints.test.tsx`
Expected: FAIL (old passive button behavior)

**Step 3: Minimal implementation**
- For each strategy step, show MCQ checkpoint with exactly one correct option.
- Only correct choice marks step complete.
- Wrong choice shows immediate targeted feedback (`whyWrong`).

**Step 4: Run tests**

Run: `cd frontend && npm run test -- StrategyPhase.checkpoints.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/StrategyPhase.tsx frontend/src/test/StrategyPhase.checkpoints.test.tsx
git commit -m "feat: convert strategy phase to guided checkpoint decisions"
```

---

### Task 7: Rebuild Practice Phase into Guided Multi-Step Solver

**Files:**
- Modify: `frontend/src/components/pattern-workbench/PracticePhase.tsx`
- Create: `frontend/src/test/PracticePhase.guidedFlow.test.tsx`

**Step 1: Write failing flow test**

```tsx
it('requires completing all steps of a question before moving next', async () => {
  // render, select incorrect then correct, assert step progression and scoring
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- PracticePhase.guidedFlow.test.tsx`
Expected: FAIL (current first-option-always-correct behavior)

**Step 3: Minimal implementation**
- Replace static `OPTIONS` with step-specific options from guided scenario.
- Track `questionIndex` + `stepIndex`.
- Score on decision accuracy and completion; keep `REQUIRED_CORRECT` threshold.
- Show “exam cue” before each decision.

**Step 4: Run tests**

Run: `cd frontend && npm run test -- PracticePhase.guidedFlow.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/PracticePhase.tsx frontend/src/test/PracticePhase.guidedFlow.test.tsx
git commit -m "feat: implement guided multi-step practice solver"
```

---

### Task 8: Wire PatternWorkbench Orchestrator to New Tutor Flow

**Files:**
- Modify: `frontend/src/pages/course/PatternWorkbench.tsx`
- Modify: `frontend/src/components/pattern-workbench/BlueprintHero.tsx`
- Create: `frontend/src/test/PatternWorkbench.phaseFlow.test.tsx`

**Step 1: Write failing integration test**

```tsx
it('progresses recognition -> strategy -> practice -> mastery with strict gating', async () => {
  // render route + simulate phase completion
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- PatternWorkbench.phaseFlow.test.tsx`
Expected: FAIL (current loose gating and phase shortcuts)

**Step 3: Minimal implementation**
- Gate strategy on `recognitionComplete`.
- Gate practice on all strategy checkpoints complete.
- Gate mastery on practice pass.
- “Review Again” resets practice metrics via new hook API.

**Step 4: Run tests**

Run: `cd frontend && npm run test -- PatternWorkbench.phaseFlow.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/pages/course/PatternWorkbench.tsx frontend/src/components/pattern-workbench/BlueprintHero.tsx frontend/src/test/PatternWorkbench.phaseFlow.test.tsx
git commit -m "feat: enforce strict pattern workbench phase flow"
```

---

### Task 9: Premium UX Reliability (Visible-by-Default + Reduced Motion)

**Files:**
- Modify: `frontend/src/lib/animations.ts`
- Modify: `frontend/src/components/pattern-workbench/RecognitionPhase.tsx`
- Modify: `frontend/src/components/pattern-workbench/StrategyPhase.tsx`
- Create: `frontend/src/test/pattern-workbench.a11yMotion.test.tsx`

**Step 1: Write failing motion safety test**

```tsx
it('renders key content even when reduced motion is enabled', () => {
  // mock matchMedia prefers-reduced-motion and assert text visible
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- pattern-workbench.a11yMotion.test.tsx`
Expected: FAIL

**Step 3: Minimal implementation**
- Add safe variants (`opacity: 1` defaults) and `useReducedMotion` hook.
- Apply safe variants to recognition/strategy critical content.
- Ensure no essential learning text is hidden behind JS-only animation states.

**Step 4: Run tests**

Run: `cd frontend && npm run test -- pattern-workbench.a11yMotion.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/lib/animations.ts frontend/src/components/pattern-workbench/RecognitionPhase.tsx frontend/src/components/pattern-workbench/StrategyPhase.tsx frontend/src/test/pattern-workbench.a11yMotion.test.tsx
git commit -m "feat: harden pattern workbench motion accessibility and visibility"
```

---

### Task 10: Documentation + Final Verification Gate

**Files:**
- Modify: `docs/reference/FRONTEND_GUIDE.md`
- Modify: `docs/reference/CHANGELOG.md`
- Modify: `docs/plans/2026-02-11-pattern-workbench-premium-redesign.md` (status cross-link)

**Step 1: Add failing verification checklist (manual gate)**
- Add checklist section in `FRONTEND_GUIDE.md` for guided solver acceptance.

**Step 2: Run full verification**

Run: `cd frontend && npm run test`
Expected: PASS

Run: `cd frontend && npm run build`
Expected: PASS

Run: `cd frontend && npm run lint`
Expected: PASS (or document outstanding warnings before merge)

**Step 3: Update docs with final behavior**
- Document data flow: `patterns.json` + `/api/questions/practice` + guided scenarios.
- Document progression and scoring model.

**Step 4: Final commit**

```bash
git add docs/reference/FRONTEND_GUIDE.md docs/reference/CHANGELOG.md docs/plans/2026-02-11-pattern-workbench-premium-redesign.md
git commit -m "docs: document premium guided pattern tutor architecture and verification"
```

---

## Acceptance Criteria

- Pattern Workbench compiles and loads with no runtime-crash path.
- Practice uses real question retrieval path (with deterministic fallback).
- Strategy and Practice are decision-based (not passive completion).
- Student receives step-level feedback explaining why each choice is right/wrong.
- Progress and card stats read from one canonical store.
- Motion remains decorative; content is always visible and usable.
- Tests and build pass before claiming completion.

## Non-Goals

- No new backend endpoint required for V1 (reuse `/api/questions/practice`).
- No subscription/paywall change in this plan.
- No redesign of Archive modes outside Pattern Workbench scope.

