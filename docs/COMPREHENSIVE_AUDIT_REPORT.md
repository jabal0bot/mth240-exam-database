# Comprehensive Audit Report

> **Date:** 2026-02-08  
> **Scope:** Full repo audit (docs → frontend → backend → data seeds)  
> **Goal:** Identify promised features not delivered, front/back mismatches, and learning-value gaps.

---

## Executive Summary

**Highest-risk gaps (P0/P1):**
1. **Credit/session schema mismatch**: `/init` does not create `has_unlimited`, `unlimited_until`, `plan`, `monthly_credits`, yet code uses them.  
2. **Admin endpoints are public**: `/api/admin/seed-mth240` and `/api/admin/create-test-users` are unauthenticated.  
3. **Test user hashing mismatch**: bcrypt hashes inserted but PBKDF2 is used for login.  
4. **Midterm distribution not honored**: difficulty distribution applies to whole midterm, not per-question.  
5. **Practice → analysis-detailed call can cost 2 credits** for technique filter (unintended).  
6. **Topic analysis detail uses public endpoint** (no credit deduction), undermining monetization logic.  

**Learning value risks:**
- Several solutions are **not truly step-by-step** (“Parent with subparts...”, “See solution”).  
- Topic analysis “traps/strategies” are **static text**, not data-driven.  

**MVP note (intentional):**
- Some **review JSON and copy blocks are hardcoded for MVP** to keep editing simple. These are not considered bugs unless they block core flows.
  
**Design adherence (Engineering Library V2):** Mostly aligned, but there are deviations (see section below).

---

## Method & Coverage

- **Docs reviewed:** PRD, APP_FLOW, APP_FLOW_AND_MONETIZATION, BACKEND, DESIGN_V2_ENGINEERING_LIBRARY, TECH_STACK, BETA_READINESS_CHECKLIST, CODEX_TOPIC_ANALYSIS_FIX_DOC.  
- **Frontend reviewed:** `frontend/src` routes, API calls, and key pages (Landing, CourseAnalysis, TopicAnalysisDetail, CourseArchive, CoursePractice, QuestionPage).  
- **Backend reviewed:** `worker/src/index.ts`, `worker/scripts/*.sql`.  
- **Data reviewed:** `docs/data questions.md`, seed SQL, sample `solution_steps` patterns.  

Note: The repo contains ~18,977 files. Full line-by-line human review is infeasible; coverage is achieved via targeted code inspection plus broad automated scans.

---

## Promised Features vs Actual (Key Mismatches)

### 1) AI-generated practice questions
**Docs promise:** AI-generated, pattern-based questions.  
**MVP decision:** AI generation is intentionally **deferred** (too heavy for MVP).  
**Reality:** Only seeded, static questions. No AI generation pipeline in code.  
**Impact:** Update docs/marketing copy to avoid AI claims until implemented.

### Scope Note (MVP Content Coverage)
**Current coverage:** Integration + Differential Equations only.  
**Not yet covered:** Series/other Calc 2 topics are intentionally deferred.  
**Impact:** Ensure UI and docs reflect partial coverage so expectations match reality.

### 2) Stripe payments + webhooks
**Docs promise:** Stripe Checkout + webhook delivery.  
**Reality:** `/api/credits/purchase` returns placeholder URL, no webhooks.  
**Impact:** Paid tiers not functional.

### 3) Analysis dashboard
**Docs promise:** topic frequency, difficulty distribution, points allocation.  
**Reality:** `/api/courses/:id/analysis` returns **placeholder** data.  
`/analysis-detailed` is DB-based but **section coverage is incomplete** (series topics excluded).  
**Impact:** Analysis value is partial/incorrect.

### 4) Midterm presets
**Docs/flows:** 6 presets described.  
**Frontend:** 6 presets in `midtermPresets.ts`.  
**Backend:** only 4 presets returned by `/api/midterm/presets`.  
**Impact:** UI/Backend mismatch; preset IDs not aligned.

### 5) Auth/token handling
**Docs:** JWT in localStorage, monthly reset on the 1st.  
**Actual:** Opaque sessions stored in D1; rolling 30‑day reset.  
**Impact:** Docs out of date; test flows may fail.

---

## Frontend ↔ Backend Mismatches

1. **TopicAnalysisDetail uses public endpoint**  
   - UI route: `/course/:slug/analysis/:topicId` (protected).  
   - Fetches `/api/topics/:topicId/public` (no auth, no credit deduction).  
   - Expected: use `/api/courses/:courseId/topics/:topicId` (auth, analysis-driven).  

2. **Practice page triggers paid analysis call**  
   - `CoursePractice` loads `/analysis-detailed` to count technique usage.  
   - That endpoint **deducts 2 credits**, so visiting practice with `?technique=` costs credits.  
   - Expected: use a non-billing endpoint for counts.

3. **QuestionPage login check uses wrong token**  
   - Checks `localStorage.getItem('token')`, while app stores `session`.  
   - Result: logged-in users see locked steps.

4. **CourseArchive topic filter mismatch**  
   - `selectedTopic` stores **topic ID**, but filter compares to **topic name**.  
   - Result: topic filtering often fails.

5. **Midterm preset mismatch (UI vs API)**  
   - UI assumes 6 presets; backend serves 4.  
   - Result: config mismatch and inconsistent UX.

6. **Technique filters ignored**  
   - Frontend sends `config.filters` (includeSections, focusTechniques, minExamFrequency).  
   - Backend ignores filters entirely.

---

## Learning Value Audit (Step‑by‑Step Quality)

### Findings (Verified in Repo)
- **Placeholders in seed data**:
  - `worker/scripts/seed-full.sql` contains multiple rows where the parent question’s `solution_steps` is **“Parent with subparts (a) and (b).”**
  - `worker/src/index.ts` seed path inserts `'See solution'` as `answer` while `solution_steps` is abbreviated.
- **Subparts carry the real steps**, but the parent question often does **not** include the full step sequence.

### Impact
The product promise is “step‑by‑step solutions.” Placeholder or abbreviated solutions reduce perceived value and trust, especially for paid users.

### Fix Plan (Concrete)
1. **Normalize subparts**  
   - Either split each subpart into its own question record (preferred), or  
   - Generate a composite parent solution by concatenating subparts into a numbered sequence.
2. **Enforce formatting rules**  
   - Every `solution_steps` must contain multi‑line text with **Step 1/2/3...** markers.
   - Reject or flag any row where `solution_steps` matches placeholder patterns (`Parent with subparts`, `See solution`).
3. **Seed pipeline update**  
   - Replace placeholder rows in `seed-full.sql` with expanded steps.
   - Remove the abbreviated seed logic in `worker/src/index.ts` or make it call a full seed file.
4. **Verification**  
   - Add a quick validation script or SQL query to count rows missing “Step 1”.

---

## Credit System & Monetization Alignment

**Actual behavior:**
- Credits stored in `users.credits`.  
- Deducted on analysis (2), practice (1 per question), bundles (1), midterm (2–4).  
- `credits_reset_at` uses rolling 30‑day reset, not month boundary.  

**Docs mismatch:**
- Monthly reset “1st of month” vs rolling.
- JWT vs session token.
- Stripe purchase path is placeholder.

---

## Prioritized Fix List

**P0 / Must Fix**
1. Add missing user columns (`has_unlimited`, `unlimited_until`, `plan`, `monthly_credits`) in `/init`.
2. Protect or remove admin endpoints.
3. Fix test user hashing to PBKDF2.
4. Fix midterm difficulty distribution.
5. Prevent `CoursePractice` from charging credits to get technique counts.

**P1**
6. Align analysis endpoint usage (`TopicAnalysisDetail` should use auth route + billing).
7. Normalize step-by-step solutions (remove “Parent with subparts” placeholders).
8. Align midterm presets between frontend and backend.

**P2**
9. Update docs to reflect session auth + rolling reset.
10. Adjust CSS palette to match v2 spec exactly (optional).

---

## Appendix: Specific Evidence

- `frontend/src/pages/course/TopicAnalysisDetail.tsx` → calls `/api/topics/:topicId/public` (no credits)  
- `frontend/src/pages/course/CoursePractice.tsx` → calls `/analysis-detailed` to compute technique counts (costs credits)  
- `frontend/src/pages/course/QuestionPage.tsx` → checks `localStorage.token` (not `session`)  
- `frontend/src/pages/course/CourseArchive.tsx` → topic filter compares ID to name  
- `frontend/src/data/midtermPresets.ts` vs `/api/midterm/presets` mismatch  
- `worker/scripts/seed-full.sql` → “Parent with subparts”  
- `worker/src/index.ts` `/api/credits/purchase` → placeholder URL  
