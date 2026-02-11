# Pattern Workbench Duah-First Premium Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Deliver a premium Pattern Workbench that trains students to solve exam questions step-by-step using Duah lecture methodology as the primary teaching source.

**Architecture:** Keep the 4-phase product flow, but convert every phase from static/passive UI to a Duah-grounded guided tutor. All conceptual explanations and canonical solving procedures come from `Duah/*.pdf`; web research is strictly supplemental for extra examples and validation, never to override Duah instructions. Use a strict phase-state machine, real practice-question retrieval, and deterministic fallback content.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Vitest + Testing Library, Cloudflare Worker API (`/api/questions/practice`), localStorage.

---

## Source-of-Truth Policy (Must Follow)

- Primary concept source: `/Users/muadhsambul/exam-prep-platform/Duah/*.pdf`.
- Supplemental sources (validation/examples only):
  - OpenStax Calculus Volume 2 Section 3.1 (IBP): [https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts](https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts)
  - OpenStax Calculus Volume 2 Section 3.2 (Trig Integrals): [https://openstax.org/books/calculus-volume-2/pages/3-2-trigonometric-integrals](https://openstax.org/books/calculus-volume-2/pages/3-2-trigonometric-integrals)
  - OpenStax Calculus Volume 2 Section 3.3 (Trig Substitution): [https://openstax.org/books/calculus-volume-2/pages/3-3-trigonometric-substitution](https://openstax.org/books/calculus-volume-2/pages/3-3-trigonometric-substitution)
  - OpenStax Calculus Volume 2 Section 3.4 (Partial Fractions): [https://openstax.org/books/calculus-volume-2/pages/3-4-partial-fractions](https://openstax.org/books/calculus-volume-2/pages/3-4-partial-fractions)
  - OpenStax Calculus Volume 2 Section 3.7 (Improper Integrals): [https://openstax.org/books/calculus-volume-2/pages/3-7-improper-integrals](https://openstax.org/books/calculus-volume-2/pages/3-7-improper-integrals)
  - OpenStax Calculus Volume 2 Section 4.5 (First-Order Linear DE): [https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations](https://openstax.org/books/calculus-volume-2/pages/4-5-first-order-linear-equations)

Content gating rule:
- If supplemental source conflicts with Duah language or procedure, keep Duah version and record conflict note in metadata.

---

## Preconditions

- Execute in dedicated worktree.
- Current build is broken in `MasteryPhase` and must be fixed first.
- Frontend has no formal test harness yet.

---

### Task 1: Set Up Tests and Fix Existing Build Blockers

**Files:**
- Modify: `frontend/package.json`
- Create: `frontend/vitest.config.ts`
- Create: `frontend/src/test/setup.ts`
- Create: `frontend/src/test/smoke.test.tsx`
- Modify: `frontend/src/components/pattern-workbench/MasteryPhase.tsx`
- Create: `frontend/src/test/mastery-phase.compile.test.tsx`

**Step 1: Write failing test harness smoke test**

```tsx
import { describe, it, expect } from 'vitest';

describe('harness', () => {
  it('runs', () => expect(true).toBe(true));
});
```

**Step 2: Run to confirm failure**

Run: `cd frontend && npm run test`
Expected: FAIL (`Missing script: test`)

**Step 3: Add Vitest config and scripts**
- Add `test` and `test:watch` scripts.
- Add jsdom config.
- Add RTL setup file.

**Step 4: Fix `MasteryPhase` compile errors**
- Remove unused imports.
- Add missing `ArrowRight` import.

**Step 5: Verify**

Run: `cd frontend && npm run test`
Expected: PASS

Run: `cd frontend && npm run build`
Expected: PASS

**Step 6: Commit**

```bash
git add frontend/package.json frontend/vitest.config.ts frontend/src/test/setup.ts frontend/src/test/smoke.test.tsx frontend/src/components/pattern-workbench/MasteryPhase.tsx frontend/src/test/mastery-phase.compile.test.tsx
git commit -m "test: add frontend harness and fix pattern workbench build blockers"
```

---

### Task 2: Create Duah-First Content Schema and Canonical Dataset

**Files:**
- Create: `frontend/src/types/patternTutor.ts`
- Create: `frontend/src/data/patternTutor.duah.json`
- Create: `frontend/src/data/patternTutor.supplemental.json`
- Create: `frontend/src/test/patternTutor.schema.test.ts`

**Step 1: Write failing schema test**

```ts
import duah from '../data/patternTutor.duah.json';

it('all tutor records include duah source and ordered steps', () => {
  for (const p of duah.patterns) {
    expect(p.duah_source.lecture).toMatch(/Lecture/);
    expect(p.decision_steps.length).toBeGreaterThanOrEqual(3);
  }
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- patternTutor.schema.test.ts`
Expected: FAIL (files missing)

**Step 3: Add minimal schema and seed records**
- Fields required:
  - `pattern_id`, `duah_source`, `exam_cues`, `decision_steps`, `common_mistakes`, `fast_checks`.
- Seed at least 6 high-frequency patterns first:
  - IBP pre-sub, improper log-power, PFD form-only, hidden linear DE, improper stealth, trig reduction.

**Step 4: Verify**

Run: `cd frontend && npm run test -- patternTutor.schema.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/types/patternTutor.ts frontend/src/data/patternTutor.duah.json frontend/src/data/patternTutor.supplemental.json frontend/src/test/patternTutor.schema.test.ts
git commit -m "feat: add duah-first guided tutor content schema"
```

---

### Task 3: Build Duah Mapping Script from PDFs to Structured Notes

**Files:**
- Create: `scripts/extract-duah-patterns.mjs`
- Create: `docs/reference/DUAH_PATTERN_MAPPING.md`
- Modify: `frontend/src/data/patternTutor.duah.json`

**Step 1: Write failing script test (smoke)**

```bash
node scripts/extract-duah-patterns.mjs --check
```

Expected: FAIL (script missing)

**Step 2: Implement minimal extractor/checker**
- Parse PDF text using `pypdf` (via spawned python command or manual artifact input).
- Validate each mapped pattern contains:
  - lecture reference,
  - phrase-level procedural steps,
  - at least 1 warning/pitfall from Duah wording.

**Step 3: Generate/update mapping docs**
- Create table linking each pattern to lecture and page ranges.

**Step 4: Verify**

Run: `node scripts/extract-duah-patterns.mjs --check`
Expected: PASS (`All mapped patterns have Duah anchors`)

**Step 5: Commit**

```bash
git add scripts/extract-duah-patterns.mjs docs/reference/DUAH_PATTERN_MAPPING.md frontend/src/data/patternTutor.duah.json
git commit -m "docs: map pattern tutor content to duah lecture sources"
```

---

### Task 4: Add Supplemental Quality Layer (Web-Validated, Non-Overriding)

**Files:**
- Modify: `frontend/src/data/patternTutor.supplemental.json`
- Create: `frontend/src/test/patternTutor.supplementalPolicy.test.ts`

**Step 1: Write failing policy test**

```ts
import supplemental from '../data/patternTutor.supplemental.json';

it('supplemental entries cannot override duah procedure', () => {
  for (const p of supplemental.patterns) {
    expect(p.role).toBe('supplemental_only');
    expect(p.override_allowed).toBe(false);
  }
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- patternTutor.supplementalPolicy.test.ts`
Expected: FAIL

**Step 3: Add supplemental entries**
- Add 1-2 extra examples per pattern.
- Include source URL + citation note.
- Add `conflict_check` notes where needed.

**Step 4: Verify**

Run: `cd frontend && npm run test -- patternTutor.supplementalPolicy.test.ts`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/data/patternTutor.supplemental.json frontend/src/test/patternTutor.supplementalPolicy.test.ts
git commit -m "feat: add supplemental web-validated examples under duah-first policy"
```

---

### Task 5: Redesign Premium UI Foundation (Blueprint Tutor System)

**Files:**
- Modify: `frontend/src/index.css`
- Modify: `frontend/tailwind.config.js`
- Modify: `frontend/src/components/pattern-workbench/ContinueButton.tsx`
- Create: `frontend/src/components/pattern-workbench/PremiumCard.tsx`
- Create: `frontend/src/test/pattern-workbench.ui-tokens.test.tsx`

**Step 1: Write failing UI-token test**

```tsx
it('renders premium card with tutor token classes', () => {
  // assert class names: tutor-panel, cue-strip, decision-chip
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- pattern-workbench.ui-tokens.test.tsx`
Expected: FAIL

**Step 3: Implement minimal design system**
- Define tokenized classes for:
  - `tutor-panel`, `tutor-header`, `exam-cue-strip`, `decision-option`, `mistake-callout`, `confidence-meter`.
- Keep content visible by default.
- Keep motion as enhancement only.

**Step 4: Verify**

Run: `cd frontend && npm run test -- pattern-workbench.ui-tokens.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/index.css frontend/tailwind.config.js frontend/src/components/pattern-workbench/ContinueButton.tsx frontend/src/components/pattern-workbench/PremiumCard.tsx frontend/src/test/pattern-workbench.ui-tokens.test.tsx
git commit -m "feat: add premium duah-tutor ui foundation"
```

---

### Task 6: Rebuild Recognition Phase as Exam-Cue Classifier

**Files:**
- Modify: `frontend/src/components/pattern-workbench/RecognitionPhase.tsx`
- Create: `frontend/src/test/RecognitionPhase.cueClassifier.test.tsx`

**Step 1: Write failing classifier test**

```tsx
it('requires identifying exam cue before unlocking strategy', async () => {
  // wrong cue -> feedback, right cue -> unlock
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- RecognitionPhase.cueClassifier.test.tsx`
Expected: FAIL

**Step 3: Implement Duah-driven cue flow**
- Show Duah cue sentence.
- Ask student to classify trigger type.
- Include “why this cue matters” with Duah wording.

**Step 4: Verify**

Run: `cd frontend && npm run test -- RecognitionPhase.cueClassifier.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/RecognitionPhase.tsx frontend/src/test/RecognitionPhase.cueClassifier.test.tsx
git commit -m "feat: convert recognition into duah cue classifier"
```

---

### Task 7: Rebuild Strategy Phase into Decision Checkpoints

**Files:**
- Modify: `frontend/src/components/pattern-workbench/StrategyPhase.tsx`
- Modify: `frontend/src/hooks/usePatternProgress.ts`
- Create: `frontend/src/test/StrategyPhase.decisionCheckpoints.test.tsx`

**Step 1: Write failing checkpoint test**

```tsx
it('does not complete step unless decision is correct', async () => {
  // select wrong option, assert still locked
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- StrategyPhase.decisionCheckpoints.test.tsx`
Expected: FAIL

**Step 3: Implement minimal logic**
- One MCQ decision per step.
- Must answer correctly to mark step complete.
- Deduplicate step completion state.

**Step 4: Verify**

Run: `cd frontend && npm run test -- StrategyPhase.decisionCheckpoints.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/StrategyPhase.tsx frontend/src/hooks/usePatternProgress.ts frontend/src/test/StrategyPhase.decisionCheckpoints.test.tsx
git commit -m "feat: enforce strategy checkpoint correctness"
```

---

### Task 8: Rebuild Practice Phase into Guided Step Solver with Real Questions

**Files:**
- Modify: `frontend/src/components/pattern-workbench/PracticePhase.tsx`
- Create: `frontend/src/lib/patternQuestionService.ts`
- Modify: `frontend/src/lib/api.ts`
- Create: `frontend/src/test/PracticePhase.guidedSolver.test.tsx`

**Step 1: Write failing guided solver test**

```tsx
it('uses real question stem and walks through ordered step decisions', async () => {
  // assert step index progression and feedback
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- PracticePhase.guidedSolver.test.tsx`
Expected: FAIL

**Step 3: Implement minimal flow**
- Fetch questions from `/api/questions/practice` using first related technique.
- If empty/fail, use `patternTutor.duah.json` fallback scenarios.
- Replace static “first option correct” logic with per-step correctness.

**Step 4: Verify**

Run: `cd frontend && npm run test -- PracticePhase.guidedSolver.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/PracticePhase.tsx frontend/src/lib/patternQuestionService.ts frontend/src/lib/api.ts frontend/src/test/PracticePhase.guidedSolver.test.tsx
git commit -m "feat: implement duah-guided multi-step practice solver"
```

---

### Task 9: Upgrade Mastery Phase to Exam-Readiness Report

**Files:**
- Modify: `frontend/src/components/pattern-workbench/MasteryPhase.tsx`
- Modify: `frontend/src/pages/course/PatternWorkbench.tsx`
- Create: `frontend/src/test/MasteryPhase.readinessReport.test.tsx`

**Step 1: Write failing readiness test**

```tsx
it('shows readiness metrics and targeted weak-step recommendations', () => {
  // assert presence of readiness score + weak steps list
});
```

**Step 2: Run to verify fail**

Run: `cd frontend && npm run test -- MasteryPhase.readinessReport.test.tsx`
Expected: FAIL

**Step 3: Implement minimal readiness report**
- Metrics:
  - cue accuracy,
  - decision accuracy,
  - average decisions per correct step,
  - time spent.
- Show 2 highest-impact review recommendations linked to Duah step IDs.

**Step 4: Verify**

Run: `cd frontend && npm run test -- MasteryPhase.readinessReport.test.tsx`
Expected: PASS

**Step 5: Commit**

```bash
git add frontend/src/components/pattern-workbench/MasteryPhase.tsx frontend/src/pages/course/PatternWorkbench.tsx frontend/src/test/MasteryPhase.readinessReport.test.tsx
git commit -m "feat: add exam-readiness mastery report"
```

---

### Task 10: End-to-End Flow, Docs, and Verification

**Files:**
- Modify: `docs/reference/FRONTEND_GUIDE.md`
- Modify: `docs/reference/CHANGELOG.md`
- Modify: `docs/plans/2026-02-11-pattern-workbench-exam-decision-tutor-implementation-plan.md`

**Step 1: Add acceptance checklist in docs**
- Add Duah-first content policy section.
- Add “supplemental cannot override” rule.

**Step 2: Run full verification**

Run: `cd frontend && npm run test`
Expected: PASS

Run: `cd frontend && npm run lint`
Expected: PASS

Run: `cd frontend && npm run build`
Expected: PASS

**Step 3: Manual QA flow**
- Navigate `archive -> patterns -> pattern detail`.
- Complete 1 full pattern flow.
- Confirm phase gating, feedback quality, and readiness report.

**Step 4: Commit**

```bash
git add docs/reference/FRONTEND_GUIDE.md docs/reference/CHANGELOG.md docs/plans/2026-02-11-pattern-workbench-exam-decision-tutor-implementation-plan.md
git commit -m "docs: finalize duah-first premium pattern workbench plan and qa gates"
```

---

## Acceptance Criteria

- Every guided concept and algorithm step references Duah lecture source metadata.
- Practice phase no longer uses mock “first option is correct” logic.
- Student must make correct procedural decisions to progress.
- UI is premium but functional-first: all controls visible, all animations non-blocking.
- One canonical progress store is used across cards and workbench.
- Test, lint, and build pass before completion claims.

## Non-Goals

- No backend schema migration in V1.
- No pricing/paywall changes.
- No new course/topic expansion beyond MTH240 current scope.

