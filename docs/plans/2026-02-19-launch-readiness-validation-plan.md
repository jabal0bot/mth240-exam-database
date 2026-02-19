# Launch Readiness Validation Plan (Execution-Ready)

**Date:** 2026-02-19  
**Status:** Ready to execute when `codex-changes.md` appears  
**Goal:** Prove production readiness with hard gates across correctness, UX, accessibility, performance, and release safety.

---

## 1. Parallel Reviewer Debate (Technical Approach)

### Reviewer A: Architecture and flow integrity (`@agent-architecture-strategist`)
- Prefer a short, deterministic release gate over broad exploratory testing.
- Require end-to-end confidence on core learning and billing-adjacent paths.
- Reject launch if any core flow fails, even if unit tests pass.

### Reviewer B: Data and schema safety (`@agent-data-integrity-guardian` + `@agent-schema-drift-detector`)
- Validate frontend/backend contract boundaries first (API shape, auth, credit sync, filtering).
- Ensure we test real integrations in addition to mocked Playwright flows.
- Require seed/data consistency checks before release.

### Reviewer C: Code simplicity and risk control (`@agent-code-simplicity-reviewer`)
- Avoid adding new tooling before launch morning.
- Reuse existing scripts and tests; add only minimal targeted checks if a gap is critical.
- Enforce a strict stop-ship matrix: fail fast, fix, rerun only affected lanes + final smoke.

### Decision
- Use **parallel lanes** with explicit gates and a single final go/no-go checkpoint.
- Keep tooling unchanged; run existing suite plus focused production smoke checks.

---

## 2. Pre-Execution Inputs (Trigger Condition)

Start only after:
1. `codex-changes.md` exists at repo root.
2. Working tree changes from Cursor are stable (no active file churn).

---

## 3. Hard Release Gates

All must pass:
1. Type/lint/build clean for frontend and worker.
2. Unit/integration suite clean.
3. E2E critical journeys clean on desktop + mobile profile.
4. Visual regression/manual visual QA on key pages has no launch-blocking deltas.
5. Accessibility quick audit (WCAG AA critical checks) has no blockers.
6. Seed/content validation and math/LaTeX checks have no critical errors.
7. No unresolved P0/P1 defects from this run.

Stop-ship if any gate fails.

---

## 4. Execution Plan (Parallel)

## Lane 0: Snapshot and environment prep
1. `git status --short --branch`
2. `git pull` (no rebase, per project rule)
3. `npm --prefix frontend install`
4. `npm --prefix worker install`

## Lane 1: Static quality + correctness (parallel batch A)
1. `npm --prefix frontend run lint`
2. `npm --prefix frontend run test`
3. `npm --prefix frontend run build`
4. `npx tsc -p /Users/muadhsambul/exam-prep-platform/worker/tsconfig.json --noEmit`
5. `npm --prefix worker run validate:solutions`

## Lane 2: E2E and feature-critical checks (parallel batch B)
1. `npm --prefix frontend run test:e2e`
2. If failing, rerun targeted specs:
   - `npx --prefix frontend playwright test frontend/e2e/technique-mastery.spec.ts`
   - `npx --prefix frontend playwright test frontend/e2e/past-exams-selection.spec.ts`
   - `npx --prefix frontend playwright test frontend/e2e/midterm-review.spec.ts`

## Lane 3: Visual QA (parallel batch C)
1. Capture current screenshots for launch routes (desktop + mobile):
   - `/dashboard`
   - `/course/calc2`
   - `/course/calc2/archive?mode=library`
   - `/course/calc2/technique/partial_fractions_linear`
   - `/course/calc2/technique/separation_of_variables`
2. Compare to `output/visualqa/*` baseline set.
3. Mark each delta: expected, acceptable, or blocker.

## Lane 4: Accessibility + motion performance spot audit
Use WCAG/motion rules from local skills as audit rubric:
1. Keyboard path for critical routes (tab order, visible focus, modal traps).
2. Contrast and non-text contrast quick checks on changed screens.
3. Verify no janky continuous paint/layout-heavy animation on key pages.
4. Verify reduced-motion behavior on animated surfaces.

---

## 5. Critical User Journey Checklist

Must pass end-to-end:
1. Login/logout and session restore.
2. Course Home renders correct cards and links.
3. Archive question library filtering (topic, section, exam filter).
4. Technique Mastery:
   - Spot It score accuracy
   - Phase 3 mastery pulls available questions correctly
   - Show solution toggle behavior matches library UX
5. Separation of variables Spot It shows questions when data exists.
6. Past exam access path routes through exam toggle/filter correctly.
7. Question page renders LaTeX and solution display without broken states.

---

## 6. Go/No-Go Criteria

Go if:
1. All hard gates pass.
2. All critical user journeys pass.
3. No unresolved P0/P1 issues remain.

No-go if:
1. Any hard gate fails.
2. Any core journey is broken or inconsistent with expected UX.
3. Any data/seed/content issue can surface incorrect solutions in production.

---

## 7. Commit + PR Procedure (Post-Pass)

1. `git status --short`
2. Stage only intended files (exclude local runtime artifacts).
3. Commit message format:
   - `chore(release): launch readiness validation + fixes`
4. Push branch:
   - `git push origin codex/fix-technique-mastery-question-flow`
5. Open/update PR with:
   - Validation summary (commands + pass/fail)
   - Visual QA summary
   - Risk notes and follow-ups (if any non-blocking items)

---

## 8. Artifacts to Produce During Run

1. `codex-validation-report.md` with:
   - Command log summary
   - Gate results
   - Failure details + fixes
2. Updated screenshots in `output/visualqa/` only if baselines intentionally changed.
3. Final PR comment containing go/no-go recommendation.
