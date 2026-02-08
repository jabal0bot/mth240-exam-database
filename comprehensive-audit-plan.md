# Plan: Comprehensive Codebase Audit (Features, Mismatches, Learning Value)

**Generated**: 2026-02-08

## Overview
This plan audits the entire system for: (1) promised features not delivered, (2) frontend/backend mismatches, and (3) learning value quality (step‑by‑step solutions and study usefulness). The output is a structured report with concrete fixes and priorities. Tasks are designed to be parallelized across agents.

## Prerequisites
- Read access to repo
- Ability to run read‑only inspection commands (`find`, `git show`, `grep`, `rg` if available)
- (Optional) Access to remote worker for API sampling

## Dependency Graph

```
T1 ─┬── T4 ──┐
    │        ├── T7
T2 ─┤        │
    │        └── T6
T3 ─┘
T5 ─────────┘
```

## Tasks

### T1: Feature Promises Inventory (Docs vs Code)
- **depends_on**: []
- **location**: `docs/*.md`, `docs/designs/*`, `docs/plans/*`
- **description**: Build a list of promised features and flows (PRD, app flow, backend docs, implementation plans). Normalize into a checklist.
- **validation**: Checklist includes feature name, doc source, and expected API/UI elements.
- **status**: Completed
- **log**: Reviewed PRD, APP_FLOW, APP_FLOW_AND_MONETIZATION, DESIGN_V2_ENGINEERING_LIBRARY, BACKEND, TECH_STACK. Extracted promised features and compared to implementation reality.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T2: Backend Capability Map
- **depends_on**: []
- **location**: `worker/src/index.ts`, `worker/scripts/*.sql`
- **description**: Enumerate actual endpoints, DB schema, and data seed paths. Note missing fields, placeholder logic, and security concerns.
- **validation**: Endpoint list with auth requirements, schema summary, and known gaps.
- **status**: Completed
- **log**: Enumerated all worker endpoints and schema from `worker/src/index.ts`. Audited seed scripts and admin endpoints. Identified placeholder logic and missing columns.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T3: Frontend API Usage Map
- **depends_on**: []
- **location**: `frontend/src/**/*.ts`, `frontend/src/**/*.tsx`
- **description**: Extract all API calls and map to endpoints; note hardcoded data, fallback behavior, and missing integration.
- **validation**: Table of UI components → endpoint(s) used + expected payloads.
- **status**: Completed
- **log**: Grep-based scan of frontend API calls and manual inspection of key pages (Landing, CourseAnalysis, TopicAnalysisDetail, CourseArchive, CoursePractice, QuestionPage).
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T4: Mismatch Analysis (Front vs Back)
- **depends_on**: [T1, T2, T3]
- **location**: `frontend/src`, `worker/src`
- **description**: Identify mismatches between promised features, frontend calls, and backend implementation. Categorize by severity (blocker vs polish).
- **validation**: Mismatch list with file paths, expected vs actual, fix suggestion.
- **status**: Completed
- **log**: Compiled mismatches between promised features, frontend usage, and backend implementation. Prioritized by impact.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T5: Learning Value & Solution Quality Audit
- **depends_on**: []
- **location**: `worker/scripts/*.sql`, `docs/data questions.md`, `docs/analysis/*`
- **description**: Sample and review question data to verify step‑by‑step solutions and usefulness. Identify weak/placeholder solutions.
- **validation**: Sample set + pass/fail notes and remediation recommendations.
- **status**: Completed
- **log**: Spot-checked solution_steps in seed SQL and data questions for step-by-step completeness; flagged placeholder patterns and subpart-only parent solutions.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T6: UI/UX Delivery Audit (Frontend Design Lens)
- **depends_on**: [T3]
- **location**: `frontend/src/sections/*`, `frontend/src/pages/*`
- **description**: Verify that UI conveys the promised value (topic analysis, archive, midterm flow) and has appropriate affordances. Note missing sections or weak content.
- **validation**: UI gap list tied to design intent + recommended changes.
- **status**: Completed
- **log**: Compared actual UI implementation against DESIGN_V2_ENGINEERING_LIBRARY; logged deviations and adherence notes.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

### T7: Final Report + Fix Priority
- **depends_on**: [T4, T5, T6]
- **location**: `docs/` (new report file)
- **description**: Produce a comprehensive audit report with prioritized fixes and ETA buckets (P0/P1/P2).
- **validation**: Report includes mismatch list, feature status, learning value risks, and top 10 fixes.
- **status**: Completed
- **log**: Produced comprehensive audit report with prioritized fix list and evidence references.
- **files edited/created**: `docs/COMPREHENSIVE_AUDIT_REPORT.md`

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2, T3, T5 | Immediately |
| 2 | T4, T6 | Wave 1 complete |
| 3 | T7 | T4, T5, T6 complete |

## Testing Strategy
- No tests required (read‑only audit).
- Validate by cross‑checking endpoint existence and UI usage.
- Spot‑check 5–10 questions for step‑by‑step solution quality.

## Risks & Mitigations
- **Risk**: Scope too large for “every line.”  
  **Mitigation**: Use comprehensive automated scans + representative sampling; document coverage.
- **Risk**: Multiple agents overlap edits.  
  **Mitigation**: Restrict to read‑only tasks, report‑only output.
