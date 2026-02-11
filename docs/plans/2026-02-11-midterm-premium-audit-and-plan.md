---
title: "midterm premium audit and plan"
description: "Current-state analysis of midterm generation and implementation plan for premium, exam-impactful experience"
category: plan
status: current
created: 2026-02-11
updated: 2026-02-11
version: "1.0"
---

# Midterm Generation: Deep Audit + Premium Upgrade Plan

## Skills Used
- `using-superpowers`: enforce skill-first workflow and rigorous process.
- `vercel-react-best-practices`: assess React/Next performance and state-flow quality.
- `frontend-design`: define premium UX direction for an actually valuable exam-prep experience.

## Executive Summary

The current Midterm feature works as a question picker and session viewer, but it does **not yet function as a high-value exam coaching product**.

What it currently does well:
- End-to-end generation from a configurable preset.
- Credit deduction + transaction logging.
- Session-level question navigation with timer and solution reveal.
- Custom config persistence in localStorage.

What is missing for premium value:
- No pedagogical scaffolding (recognize pattern -> choose method -> execute steps -> verify).
- No guided multiple-choice checkpoints that train exam decision-making.
- Weak link between slider settings and explainable selection outcomes.
- No post-session analytics, skill gap diagnosis, or next-step study prescription.
- API/frontend contract drift and docs drift reduce reliability and trust.

Bottom line: this is currently a generator, not a coaching engine.

---

## Current Implementation (How it Works Now)

### 1. Entry Point and User Flow

1. User opens Archive page and selects `Exam Simulation` mode.
2. User picks a preset card or customizes one.
3. Frontend posts `POST /api/midterm/generate` with `{ course_id, config }`.
4. Backend deducts credits, selects questions, returns `questions` + `midterm_id`.
5. Frontend stores result in `sessionStorage` and navigates to `/course/:slug/archive/midterm/:difficulty`.
6. Midterm page renders one question at a time, with optional full solution reveal.

Code references:
- `frontend/src/pages/course/CourseArchive.tsx:253`
- `frontend/src/pages/course/CourseMidterm.tsx:154`
- `worker/src/index.ts:2137`

### 2. Data Model and Config

Primary config contract (frontend):
- `weights`: `recency`, `repetition`, `coverage`, `difficulty`.
- `difficultyDistribution`: `easy`, `medium`, `hard` percentages.
- `filters`: sections, techniques, min frequency.
- `questionCount`, `targetDuration`, `creditCost`.

Code references:
- `frontend/src/types/midterm.ts:29`
- `frontend/src/data/midtermPresets.ts:24`

Presets in frontend today:
- `quick` (2 credits, 5Q)
- `standard` (3 credits, 7Q)
- `deep` (4 credits, 10Q)

Code reference:
- `frontend/src/data/midtermPresets.ts:30`

### 3. Backend Generation Algorithm

Backend generation pipeline:
1. Resolve credit cost and question count from config (or legacy difficulty).
2. Check credits and deduct immediately.
3. Load all candidate questions for course, then apply filters.
4. Compute `_score` for each candidate using weighted formula.
5. Allocate target counts by easy/medium/hard.
6. Pick top-scored questions per bucket.
7. Fill shortfall from global scored remainder.
8. Persist `user_midterms` row if possible.

Code reference:
- `worker/src/index.ts:2137`

Current scoring details:
- Recency: coarse bucket by year.
- Repetition: binary-ish proxy using canonical-form presence.
- Coverage: fixed bonus (`weights.coverage * 0.5`) regardless of actual section representation.
- Difficulty: penalizes distance from difficulty 3 only.
- Adds random jitter to score for tie-breaking.

Code reference:
- `worker/src/index.ts:2251`

### 4. Session UX

Midterm session UI currently provides:
- Progress bar, timer, previous/next.
- Mark complete per question.
- Show/hide full solution.

It does **not** provide:
- Step-level hints or staged reveal.
- Multiple-choice decision checkpoints.
- “Why this question was chosen” rationale.
- Exam-pattern tags with strategy prompts.
- Feedback loop after answer submission.

Code reference:
- `frontend/src/pages/course/CourseMidterm.tsx:261`

---

## Data Used by Midterm Generation

### Input data from DB
- `exam_questions` rows (question text, solution, difficulty, topic, section, techniques, canonical_form, frequency_score, source year, points).
- `topics` join for `topic_name`.
- `users` for credits and plan.
- `credit_transactions` for logging spend.
- `user_midterms` for optional persistence of generated session metadata.

Backend references:
- `worker/src/index.ts:2220`
- `worker/src/index.ts:2155`
- `worker/src/index.ts:2294`

### Client-side storage
- `sessionStorage.question_set`: generated questions for current tab session.
- `sessionStorage.midterm_config`: config used for generation.
- `sessionStorage.midterm_id`: server-generated session id (not fully leveraged afterward).
- `localStorage.epp_midterm_configs`: saved custom configurations.

References:
- `frontend/src/pages/course/CourseArchive.tsx:264`
- `frontend/src/pages/course/CourseMidterm.tsx:156`
- `frontend/src/lib/midtermStorage.ts:7`

---

## Critical Findings (Issues to Fix)

## 1) Product-Value Gap (Most Important)

The current experience optimizes **question selection**, not **student exam performance**.

Missing premium outcomes:
- Pattern recognition training under time pressure.
- Method-selection drills (MCQ that asks “Which method first?”).
- Step-order correctness checks.
- Common-trap exposure and anti-mistake feedback.
- Targeted remediation plan tied to weaknesses.

Impact:
- Students may consume credits without measurable exam readiness gains.
- Premium conversion is harder because perceived differentiation is low.

## 2) Frontend/Backend Contract Drift

Frontend and backend preset systems are out of sync.
- Frontend uses `quick|standard|deep`.
- Backend `/api/midterm/presets` returns six legacy IDs.

References:
- `frontend/src/data/midtermPresets.ts:24`
- `worker/src/index.ts:2068`

Documentation is also stale relative to implementation.
- Docs describe six presets and older request/response contracts.

References:
- `docs/reference/MIDTERM_GENERATOR.md:47`
- `docs/reference/API_REFERENCE.md:939`

## 3) Error Handling Bug in Upgrade Flow

`apiPost` throws plain `Error` without `response` metadata.
`CourseArchive` checks `err?.response?.status === 402`, which will never be true.

Result:
- Insufficient credits may fail silently to generic console error instead of routing to `/upgrade`.

References:
- `frontend/src/lib/api.ts:23`
- `frontend/src/pages/course/CourseArchive.tsx:272`

## 4) Scoring Logic Is Not Explainable Enough

Coverage weight does not actually model coverage state.
- `score += config.weights.coverage * 0.5` is constant per question.

No deterministic fallback when no config weights.
- Random score branch creates unpredictability and weak trust.

References:
- `worker/src/index.ts:2252`
- `worker/src/index.ts:2259`

## 5) Difficulty Distribution Can Degrade in Fallback

When bucket picks underfill, remainder fill ignores target bucket goals and just takes highest score overall.

Reference:
- `worker/src/index.ts:2286`

## 6) Midterm Session Is Not a Learning Workflow

Current flow is:
- read question -> optionally reveal full solution.

No in-between coaching states:
- no “first move” MCQ,
- no “next step” MCQ,
- no confidence capture,
- no adaptive hint release.

Reference:
- `frontend/src/pages/course/CourseMidterm.tsx:409`

## 7) Persistence Is Partial

`user_midterms` is written, but there is no resume/review endpoint tied to midterm_id lifecycle for a rich premium history and analytics loop.

Reference:
- `worker/src/index.ts:2294`

---

## Premium Vision (Target Experience)

The midterm should become a **Guided Exam Simulation Engine**, not just generated question list.

### Core Principle
Each question should train the student through the same decision sequence required in real exams:
1. Recognize pattern quickly.
2. Pick the right solving strategy.
3. Execute key steps in correct order.
4. Validate final answer and avoid common traps.

### Premium Session Loop Per Question
1. `Recognition Prompt` (MCQ): “Which archetype is this?”
2. `Method Prompt` (MCQ): “Best first method?”
3. `Step Prompt` (MCQ): “What is the next algebra/calculus move?”
4. `Common Trap Prompt` (MCQ): “Which error is most likely here?”
5. `Work Zone` (student solves).
6. `Adaptive Reveal` (hint 1 -> hint 2 -> full solution).
7. `Reflection` (confidence + error type tagging).

This creates measurable skill acquisition instead of passive solution consumption.

---

## Detailed Implementation Plan

## Phase 0 - Stabilize Contracts and Reliability (P0)

### P0.1 Unify Preset Source of Truth
- Choose one source of truth for presets (recommended: backend versioned config returned to frontend).
- Remove/bridge legacy IDs to avoid mismatch.
- Add contract tests for preset IDs and required fields.

### P0.2 Fix API Error Plumbing
- Enhance `apiPost/apiGet` to throw structured error object with status and payload.
- Update archive/midterm flows to route `402` to upgrade reliably.

### P0.3 Documentation Sync Pass
- Update API_REFERENCE, MIDTERM_GENERATOR, QUICK_START to current contract.
- Add “schema version” and compatibility notes.

Success criteria:
- 402 always routes to `/upgrade`.
- Presets displayed in UI exactly match backend contract.
- Docs generate no contradiction in manual verification.

## Phase 1 - Scoring and Selection Quality (P1)

### P1.1 Deterministic, Explainable Scoring
- Remove random fallback branch.
- Compute normalized component scores for recency/repetition/coverage/difficulty.
- Store component scores in response metadata per question.

### P1.2 Real Coverage Optimization
- Track selected sections/topics while selecting.
- Coverage score should favor underrepresented required sections.
- Add hard constraints for minimum section coverage (configurable by preset).

### P1.3 Difficulty Allocation Guardrails
- Preserve target distribution during shortfall fill with bucket-aware fallback.
- Emit diagnostics when target cannot be satisfied due to sparse pool.

Success criteria:
- Same config + same data yields deterministic ordering.
- Coverage variance reduced across generated sessions.
- Distribution error bounded and measurable.

## Phase 2 - Premium Learning Mechanics (P1)

### P2.1 Introduce Guided MCQ Layer
For each selected question, generate or map:
- pattern-recognition MCQ,
- method-selection MCQ,
- next-step MCQ,
- trap-avoidance MCQ.

Implementation options:
- Start rule-based from `topic_id`, `techniques`, `canonical_form`.
- Extend with AI-authored distractors once validated.

### P2.2 Stepwise Hint Engine
- Convert current all-at-once solution reveal into staged hints.
- Gate full solution behind at least one attempt or explicit skip.

### P2.3 Session Scoring Model
Track and score:
- recognition accuracy,
- method accuracy,
- step accuracy,
- hint dependency,
- time-per-question.

Success criteria:
- >80% questions include full guided flow.
- Students receive actionable feedback after each question.
- Session end includes skill-gap report.

## Phase 3 - Premium UX and Motion Reliability (P1)

### P3.1 Session Redesign
- Replace static question card with a 3-column or staged “exam cockpit”:
  - Question + scratch zone,
  - Guided MCQ panel,
  - Progress + timing + mastery indicators.

### P3.2 Functional Animation Policy
- Animations must enhance clarity, never hide core content.
- Add reduced-motion support and no-JS visibility fallback.
- Ensure transitions do not block interaction.

### P3.3 Explainability UI
- Show “why this question appears” tags (recency/pattern/coverage).
- Display target mix vs achieved mix in session header.

Success criteria:
- No hidden-content regressions.
- Guided controls remain usable on mobile and low-power devices.

## Phase 4 - Persistence, Analytics, and Monetization Fit (P1)

### P4.1 Midterm Session Lifecycle API
Add endpoints:
- start/resume session,
- save checkpoint,
- submit/complete,
- fetch past sessions.

### P4.2 Learning Analytics
Track per user:
- pattern recognition accuracy by topic,
- frequent trap types,
- time inefficiencies,
- readiness trend.

### P4.3 Premium Packaging
Define premium-only layer:
- guided MCQ coaching,
- adaptive hint engine,
- detailed readiness report,
- personalized next-session generator.

Success criteria:
- Clear free vs premium differentiation tied to outcomes.
- Measurable conversion and retention lift.

---

## Suggested Build Order (Fastest Path to Value)

1. Contract + error handling fixes (P0) to remove trust-breaking failures.
2. Scoring/coverage correctness (P1) so settings meaningfully affect output.
3. Guided MCQ + staged hints (P2) to create true exam performance value.
4. UX polish + explainability (P3).
5. Session analytics + premium packaging (P4).

---

## Acceptance Criteria for “Premium-Ready Midterm”

A midterm feature is premium-ready only if:
- User can complete a guided question flow with at least 3 decision checkpoints.
- Every generated question has explainability tags.
- End-of-session report identifies top 3 weaknesses and prescribes next actions.
- Insufficient-credit flow is reliable and intentional.
- Docs and API contract are consistent and test-verified.

---

## Open Decisions Needed Before Implementation

1. Premium boundary:
- Are guided MCQs premium-only, or partially free with limited daily count?

2. Content generation strategy:
- Rule-based MCQs first, or LLM-generated from day one with review constraints?

3. Success metric:
- Primary KPI: conversion, session completion, or measured score improvement?

---

## Immediate Next Step

Execute Phase 0 and Phase 1 first. They are mandatory prerequisites for any premium redesign because they fix reliability and selection quality, which the premium layer depends on.
