# Backend–Frontend Architecture & Content Audit Plan

**Date:** 2026-02-19  
**Status:** Plan  
**Scope:** Backend connections, feature flows, JSON content audit, midterm analysis solution errors

---

## 1. Backend–Frontend API Map

### 1.1 Auth & User

| Frontend | API Endpoint | Backend Handler | Notes |
|----------|--------------|-----------------|-------|
| `AuthContext` | `GET /api/auth/me` | `requireAuth` | JWT + cookie, returns user/plan |
| `LoginPage` | `POST /api/auth/login` | `requireTrustedOrigin` | Email + password |
| `SignupPage` | `POST /api/auth/register` | `requireTrustedOrigin` | Creates user |
| `ForgotPasswordPage` | `POST /api/auth/forgot-password` | - | Sends reset email |
| `ResetPasswordPage` | `POST /api/auth/reset-password/verify` | - | Validates token |
| `ResetPasswordPage` | `POST /api/auth/reset-password` | - | Sets new password |
| `ProfilePage`, `ReadinessCheckpointsBlueprint` | `POST /api/user/request-password-change` | - | Sends verification email |
| `ChangePasswordModal` | `POST /api/user/change-password` | - | Code + new password |
| `ProfilePage` | `GET /api/user/stats` | `requireAuth` | User stats |
| `ProfilePage` | `GET /api/user/technique-mastery` | `requireAuth` | Mastery records |
| `deleteAccount`, `DeleteAccountModal` | `POST /api/user/delete-account` | `requireAuth` | Soft delete |
| `TechniqueMastery` | `POST /api/user/technique-mastered` | `requireAuth` | Record mastery |

### 1.2 Courses & Analysis

| Frontend | API Endpoint | Backend Handler | Credits | Notes |
|----------|--------------|-----------------|---------|-------|
| `CourseHome` | `GET /api/courses/:id/stats` | `requireAuth` | - | Course stats |
| `CourseHome` | `GET /api/courses/:id/exams` | `requireAuth` | - | Exam list |
| `CourseAnalysis`, `CourseAnalysisChapter` | `GET /api/courses/:id/analysis-detailed` | `requireAuth` | 2 | Full analysis (paid) |
| `CourseAnalysis`, `TopicAnalysisDisplay` | `GET /api/courses/:id/analysis-detailed/public` | Public | - | Public fallback |
| `TopicAnalysisDetail` | `GET /api/courses/:slug/topics/:topicId` | `requireAuth` | 2 | CODEX briefing (paid) |
| `TopicAnalysisDetail` (IBP only) | `GET /api/courses/:slug/topics/:topicId/ibp-types` | Public | - | IBP 3-type content (worker `ibp-content.json`) |
| `DashboardPage`, `ProfilePage` | `GET /api/courses` | Public | - | Course list |
| `DashboardPage`, `ProfilePage`, `QuestionLibrary` | `GET /api/courses/:id/topics` | `requireAuth` | - | Topic list |

### 1.3 Questions & Archive

| Frontend | API Endpoint | Backend Handler | Credits | Notes |
|----------|--------------|-----------------|---------|-------|
| `QuestionPage` | `GET /api/questions/:id` | `requireAuth` | 1 | Single question |
| `QuestionLibrary` | `GET /api/questions` | `requireAuth` | - | Filtered list (starter+) |
| `QuestionLibrary` (public fallback) | `GET /api/questions/public` | Public | - | Limited preview |
| `TechniqueMastery` | `GET /api/courses/:id/techniques/:techniqueId/practice` | `requireAuth` | 1 | Practice questions |
| `TechniqueMastery` | `GET /api/courses/:id/techniques/:techniqueId/practice-preview` | `requireAuth` | - | Preview (4 questions) |
| `QuestionLibrary` | `GET /api/courses/:id/topics` | `requireAuth` | - | Topic filter options |
| `patternWorkbenchService` | `GET /api/pattern-workbench/patterns` | Public | - | Pattern catalog |
| `patternWorkbenchService` | `GET /api/pattern-workbench/patterns/:patternId` | Public | - | Pattern detail |
| `questionService` | `GET /api/questions/public` | Public | - | Public questions |
| `ArchiveBrowse` | `GET /api/questions/public` | Public | - | Landing archive |
| `ArchiveBrowse` | `GET /api/topics` | Public | - | Public topics |
| `TopicDeepDive`, `QuestionSpotlight` | `GET /api/featured-question` | Public | - | Random featured question |
| `TopicBreakdown` | `GET /api/courses/calc2/topics/public` | Public | - | Public topic list |

### 1.4 Midterm & Exams

| Frontend | API Endpoint | Backend Handler | Credits | Notes |
|----------|--------------|-----------------|---------|-------|
| `CourseArchive` | `POST /api/midterm/generate` | `requireAuth` | 2–4 | Generate midterm |
| `CourseArchive` | `GET /api/midterm/saved` | `requireAuth` | - | In-progress midterms |
| `CourseArchive` | `GET /api/midterm/:id` | `requireAuth` | - | Load midterm |
| `CourseArchive` | `POST /api/midterm/:id/delete` | `requireAuth` | - | Delete midterm |
| `CourseMidterm` | `POST /api/midterm/generate` | `requireAuth` | 2–4 | Generate midterm |
| `CourseMidterm` | `POST /api/midterm/:id/progress` | `requireAuth` | - | Save progress |
| `PastExams` | `GET /api/courses/:slug/exams` | `requireAuth` | - | Exam list |
| `PastExams` | `GET /api/exams/:examId/questions` | `requireAuth` | - | Exam questions |
| `PastExams` | `POST /api/midterm/generate` | `requireAuth` | - | Past exam midterm |

### 1.5 Stripe & Payments

| Frontend | API Endpoint | Backend Handler | Notes |
|----------|--------------|-----------------|-------|
| `EmbeddedCheckout` | `POST /api/stripe/subscribe` | `requireAuth` | Create subscription |
| `EmbeddedCheckout` | `POST /api/stripe/setup-intent` | `requireAuth` | Payment method |
| `CustomerPortal` | `GET /api/stripe/subscription` | `requireAuth` | Subscription status |
| `CustomerPortal` | `POST /api/stripe/update-payment-method` | `requireAuth` | Update card |
| `CustomerPortal` | `GET /api/stripe/invoices` | `requireAuth` | Invoice list |
| `CustomerPortal` | `POST /api/stripe/cancel-subscription` | `requireAuth` | Cancel |
| `SuccessPage` | `GET /api/stripe/session/:sessionId` | `requireAuth` | Post-checkout |
| `SuccessPage` | `GET /api/stripe/session/public/:sessionId` | Public | Public session |

### 1.6 Misc

| Frontend | API Endpoint | Backend Handler | Notes |
|----------|--------------|-----------------|-------|
| `HeroSection` | `GET /api/stats` | Public | Platform stats |
| `ContactSection` | `POST /api/contact` | Public | Contact form |
| `CourseLayout` | `GET /api/auth/me` | `requireAuth` | Credits, plan |

---

## 2. Feature Flow Summary

### 2.1 Topic Analysis (CODEX Briefing)

**Flow:**
1. User visits `/course/:slug/analysis/:topicId`.
2. `TopicAnalysisDetail` loads.
3. **IBP** (`integration_by_parts`): Uses `topic analysis data/ibp.json` directly in frontend via `IBPBriefingPage`. No API call for content.
4. **Other topics** (trig_integrals, trig_substitution, partial_fractions, improper_integrals, separable_de, first_order_linear_de): Use `TopicBriefingPage` with content from `TOPIC_CONTENT_MAP` (imports from `topic analysis data/*.json`).
5. **API** `GET /api/courses/:slug/topics/:topicId`: Used only when topic has no local JSON. Returns stats, patterns, examples, pitfalls, etc. Static content for those topics comes from **hardcoded** `getTopicStaticContent(topicId)` in `worker/src/index.ts` (description, pitfalls, study_strategy, confidence_checklist).
6. **IBP Types API** `GET /api/courses/:slug/topics/:topicId/ibp-types`: Used by Technique Mastery IBP practice. Returns `worker/src/data/ibp-content.json`.

**Content source duality:**
- **Topic briefing UI content** (patterns, worked examples, study strategy): From `topic analysis data/*.json` (frontend imports).
- **Backend topic briefing** (description, pitfalls, study_strategy, confidence_checklist for API fallback): Hardcoded in `worker/index.ts` via `getTopicStaticContent()`.
- **IBP**: `topic analysis data/ibp.json` (frontend) vs `worker/src/data/ibp-content.json` (API `/ibp-types`). Both should be kept in sync.

### 2.2 Technique Mastery

**Flow:**
1. User visits `/course/:slug/technique/:techniqueId`.
2. Technique content loaded from `frontend/src/data/techniques/technique-{id}.json` (dynamic import).
3. Practice questions: `GET /api/courses/:id/techniques/:techniqueId/practice` (charges 1 credit).
4. IBP 3-type content: `GET /api/courses/:slug/topics/integration_by_parts/ibp-types` returns `ibp-content.json`.

### 2.3 Pattern Workbench

**Flow:**
1. Content from D1 `pattern_workbench_patterns` table.
2. Seed from `worker/src/data/patternWorkbenchSeed.ts`.
3. `GET /api/pattern-workbench/patterns` and `GET /api/pattern-workbench/patterns/:patternId`.

### 2.4 Midterm Generator

**Flow:**
1. `GET /api/midterm/presets` (public).
2. `POST /api/midterm/generate` with preset or config (charges 2–4 credits).
3. Questions from D1 `exam_questions`.
4. Progress: `POST /api/midterm/:id/progress` saves to `user_midterms`.

### 2.5 Midterm Review (Lecture + Quizzes)

**Flow:**
- **Frontend-only**: No API.
- Content from `frontend/src/data/midtermReviewLecture.json` and `frontend/src/data/midtermReviewQuizzes.json`.
- Components: `WorkedExamplesTab`, `QuizTab`, `OverviewTab`, `AlgebraicTab`, etc.

---

## 3. JSON Content Audit

### 3.1 Topic Analysis Data (`topic analysis data/`)

| File | Purpose | Frontend Usage | Schema | Status |
|------|---------|----------------|--------|--------|
| `ibp.json` | IBP 3-type briefing (Type 1/2/3) | `IBPBriefingPage` via `TopicAnalysisDetail` | `TopicContent` (validated) | ✓ Frontend-ready, detailed |
| `trig_integration.json` | Trig integrals briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |
| `trig_sub.json` | Trig substitution briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |
| `partial_fractions.json` | Partial fractions briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |
| `improper_integrals.json` | Improper integrals briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |
| `separable_DE.json` | Separable DE briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |
| `linear_DE.json` | Linear DE briefing | `TopicBriefingPage` | `TopicContent` | ✓ Frontend-ready |

**Purpose fulfilled:** Yes. All topic JSONs provide:
- `meta` (display_name, course_context, professor_methodology, core_formula, description)
- `patterns` (recognition_signal, canonical_forms, logic, worked_example with solution_steps)
- `study_strategy` and `confidence_checklist`

**Frontend readiness:** Content is validated via `validateTopicContent()` (Zod) and normalized via `normalizeTopicContent()`. LaTeX validation passes.

**Gaps:**
- `ibp.json` vs `worker/src/data/ibp-content.json`: Potential drift. IBP briefing uses `ibp.json`; API `/ibp-types` uses `ibp-content.json`. Recommend syncing or single source.

**Fix applied:** Typo `"Integrate v repeatedy"` → `"Integrate v repeatedly"` in both `ibp.json` and `ibp-content.json`.
- `integration_by_parts` is **excluded** from `TOPIC_CONTENT_MAP`; it uses `IBPBriefingPage` with `IBP_CONTENT_JSON` (ibp.json) directly. No API for that UI path.

### 3.2 Midterm Review Content (`frontend/src/data/`)

| File | Purpose | Usage | Status |
|------|---------|-------|--------|
| `midtermReviewLecture.json` | Lecture activities, worked examples, concept map | `CourseMidtermReview`, `WorkedExamplesTab`, etc. | ✓ Structure OK |
| `midtermReviewQuizzes.json` | Quiz questions, solutionSteps, finalAnswerLatex | `QuizTab`, `QuizQuestion`, etc. | ✓ Structure OK |

**LaTeX validation:** `npm run validate:latex` passes (validates `topic analysis data/` and technique JSONs; midterm content may be partially covered).

---

## 4. Midterm Analysis Solution Errors & Findings

### 4.1 Worker Seed Fallback

**File:** `worker/src/index.ts` (line ~1653)

```ts
(q as { answer?: string }).answer ?? 'See solution',
```

When seeding MTH240 via admin, questions without `answer` get `'See solution'` as fallback. This can introduce placeholder answers into D1 if the seed JSON omits answers.

**Recommendation:** Remove fallback or use a more explicit placeholder (e.g., `'[Answer not yet provided]'`) and ensure seed JSON always includes answers.

### 4.2 Midterm Lecture `workedExamples`

**File:** `frontend/src/data/midtermReviewLecture.json`

- Activities 1–10 have `steps` with `latex`, `explanation`, `keyConcept`, `watchOutFor`.
- `solutionStrategy` provides high-level approach.
- No "See solution" or obvious placeholder text found in sampled content.
- LaTeX uses `\(` and `\)` for inline math in some `explanation` strings; KaTeX/LatexRenderer should handle these.

### 4.3 Midterm Quizzes `solutionSteps`

**File:** `frontend/src/data/midtermReviewQuizzes.json`

- Each quiz question has `solutionSteps` array with `step`, `latex`, `explanation`, `keyConcept`, `watchOutFor`.
- `finalAnswerLatex` present.
- Sampled content (e.g., q-activity-1, q-activity-2, q-activity-3) appears complete.
- No "See solution" or TODO placeholders in sampled content.

### 4.4 Midterm Content Scan Results

**Scanned for:** `See solution`, `TBD`, `TODO`, `placeholder`, `Same as`, `[.*]`

**Findings:**
- No "See solution", "TBD", or "TODO" placeholders in `midtermReviewLecture.json` or `midtermReviewQuizzes.json`.
- LaTeX in both files uses valid patterns (`\(...\)` for inline, `\int`, `\frac`, etc.). KaTeX/LatexRenderer handles these.
- Solution steps are complete: `step`, `latex`, `explanation`, `keyConcept`, `watchOutFor` present.
- `finalAnswerLatex` present for all quiz questions sampled.

### 4.5 Possible Solution Error Types to Scan For (Future)

1. **Placeholder text:** "See solution", "TBD", "TODO"
2. **LaTeX errors:** Unbalanced `{`, `}`, `\`, missing escapes
3. **Empty steps:** Steps with empty `latex` or `explanation`
4. **Wrong math:** Sign errors, wrong coefficients (requires manual review)
5. **Broken cross-references:** References to `\(I\)` or similar that might not render

**Automated check:** `npm run validate:latex` passes for topic analysis and technique JSONs. Midterm content not currently in that scope; consider extending.

---

## 5. Recommendations

### 5.1 Content Sync

- **IBP:** Decide single source of truth. Options: (a) `topic analysis data/ibp.json` as canonical, copy to `worker/src/data/ibp-content.json` on build; (b) API fetches from shared JSON. Current duplication risks drift.
- **Topic static content:** `getTopicStaticContent()` in worker is hardcoded. Consider migrating to `topic analysis data/*.json` or a shared module to avoid dual maintenance.

### 5.2 Seed & Answer Handling

- Audit `worker/scripts/seed-exam-questions-clean.sql` and seed JSON to ensure all questions have non-placeholder `answer`.
- Change `'See solution'` fallback in seed to fail or use explicit sentinel; never persist placeholder to D1.

### 5.3 Midterm Content Audit Script

- Add script to scan `midtermReviewLecture.json` and `midtermReviewQuizzes.json` for: placeholder strings, empty steps, and LaTeX anomalies.
- Integrate into `npm run quality:check` or `validate:latex`.

### 5.4 Documentation

- Add `docs/API_MAP.md` (or extend `reference/API_REFERENCE.md`) with this backend–frontend map.
- Document content sources: which JSONs feed which UI paths and APIs.

---

## 6. Summary

| Area | Status | Action |
|------|--------|--------|
| Backend–Frontend API map | Documented | Use for onboarding and debugging |
| Topic analysis JSONs | Frontend-ready | Monitor IBP sync with worker |
| Midterm lecture/quizzes | Structurally OK | Add automated scan for solution errors |
| Worker seed fallback | Risk | Remove/replace 'See solution' fallback |
| IBP content duplication | Risk | Unify ibp.json and ibp-content.json |

