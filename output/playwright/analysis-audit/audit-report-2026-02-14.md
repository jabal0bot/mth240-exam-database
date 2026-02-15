# Analysis Flow Audit (Playwright + Frontend Design)

Date: 2026-02-14
Base URL: http://127.0.0.1:4175
Mode: `?demo=true`

## Phase-by-phase checkpoints

1. Phase 2 - Course Analysis entry card
- URL: `/course/mth240/analysis?demo=true`
- Checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-22-58-452Z.png`
- Result: PASS (chapter cards + centered Midterm Review card visible)

2. Phase 3 - Midterm Review route transition
- Action: Click `Access Midterm Review materials`
- URL reached: `/course/mth240/midterm-review?demo=true`
- Checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-23-11-101Z.png`
- Result: PASS (query preserved, route loads)

3. Phase 4 - Overview tab + Calc I review panel
- URL: `/course/mth240/midterm-review?demo=true`
- Checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-23-22-804Z.png`
- Result: PASS (overview renders, calc section toggle works)

4. Phase 5 - Worked Examples + topic link behavior
- Worked Examples checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-23-32-492Z.png`
- Topic route checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-26-34-617Z.png`
- Result: PASS (sidebar and step content render; topic links preserve `?demo=true` and load content)

5. Phase 6 - Algebraic Manipulation tab
- Checkpoint: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-25-05-072Z.png`
- Result: PASS

6. Phase 7 - Quiz flow (one-try + solution + progression)
- Quiz initial: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-25-12-479Z.png`
- After submit: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-25-26-174Z.png`
- Next question progression: `output/playwright/analysis-audit/.playwright-cli/page-2026-02-14T03-25-36-709Z.png`
- Result: PASS (options lock after submit, correctness feedback + solution shown, score increments, next question works)

## Regressions found and fixed

1. Analysis page hard-failed in demo mode when backend analysis API returned 401
- Symptom: `ANALYSIS-ERROR` blocked the phase entry point
- Fix: Added demo fallback chapter payload and graceful fallback handling
- File: `frontend/src/pages/course/CourseAnalysis.tsx`

2. Midterm entry card dropped demo query param
- Symptom: flow could leave demo-safe routing context
- Fix: Preserve `?demo=true` in Midterm Review card link
- File: `frontend/src/components/MidtermReview/ManilaFolderCard.tsx`

3. Topic briefing links in Midterm tabs dropped demo query
- Symptom: topic links could leave demo-safe routing context
- Fix: Preserve `?demo=true` in topic stamp/badge links
- Files: `frontend/src/components/MidtermReview/InlineTopicStamp.tsx`, `frontend/src/components/MidtermReview/QuestionDetail.tsx`

4. Topic analysis detail page returned load-error before local topic JSON path could render
- Symptom: `/analysis/improper_integrals?demo=true` showed "Failed to load topic briefing."
- Fix: Short-circuit API loading when local topic content exists; render local content path directly
- File: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

## Remaining non-feature blockers observed

- Repeated unauthorized console errors from credits endpoint in layout:
  - `/api/credits/balance` -> 401
- Example logs:
  - `output/playwright/analysis-audit/.playwright-cli/console-2026-02-14T03-22-57-358Z.log`
  - `output/playwright/analysis-audit/.playwright-cli/console-2026-02-14T03-26-21-257Z.log`

These are environment/auth issues and did not block the audited feature flow after patches.
