## Arkived content surface map (high level)

### Topic briefings

- JSON: `topic analysis data/*.json`
- Backend: not used directly; these are imported into the frontend.
- Frontend:
  - `[frontend/src/pages/course/TopicAnalysisDetail.tsx]` imports:
    - `ibp.json`
    - `improper_integrals.json`
    - `trig_integration.json`
    - `trig_sub.json`
    - `partial_fractions.json`
    - `separable_DE.json`
    - `linear_DE.json`
  - Rendering & schemas:
    - `[frontend/src/components/TopicBriefing/schemas.ts]` – Zod schemas.
    - `TopicHero.tsx`, `TopicOverviewTab.tsx`, `TopicPatternTab.tsx`, `TopicBriefingPage.tsx`.

### Technique Mastery

- JSON: `frontend/src/data/techniques/technique-*.json`
- Metadata/types: `frontend/src/data/techniqueMetadata.ts`
- Frontend:
  - `pages/course/TechniqueMastery.tsx`
  - `components/technique-mastery/*`
  - Tests reference sample JSONs (e.g. `technique-cyclic_integration.json`, `technique-separation_of_variables.json`).

### Pattern Workbench & Pattern Tutor

- Backend seed:
  - `worker/src/data/patternWorkbenchSeed.ts`
  - Backed by D1 table `pattern_workbench_patterns` in `worker/src/index.ts`.
- Frontend:
  - `pages/course/PatternWorkbench.tsx`
  - `components/pattern-workbench/*`
  - Pattern tutor:
    - `frontend/src/features/pattern-tutor/content/db/*.json`
    - `frontend/src/features/pattern-tutor/content/duah/patternTutor.duah.json`
    - `frontend/src/features/pattern-tutor/services/patternWorkbenchService.ts`
    - `frontend/src/features/pattern-tutor/services/questionService.ts`

### Midterms & exams

- Backend:
  - D1 `exam_questions` table: created and seeded in `worker/src/index.ts` and `worker/scripts/seed-exam-questions-clean.sql`.
  - `courses`, `topics`, and `user_midterms` tables in `worker/src/index.ts`.
  - Midterm endpoints:
    - `/api/midterm/presets`
    - `/api/midterm/generate`
    - `/api/midterm/saved`
    - `/api/midterm/:id`
    - `/api/midterm/:id/progress`
    - `/api/midterm/:id/delete`
    - Exam list/question list:
      - `/api/courses/:slug/exams`
      - `/api/exams/:examId/questions`
- Frontend:
  - `pages/course/CourseArchive.tsx` (midterm presets + archive modes).
  - `pages/course/CourseMidterm.tsx` (live midterm session).
  - `pages/course/PastExams.tsx` and `components/archive/PastExamsSection.tsx` (past exams UI).
  - `pages/course/QuestionPage.tsx` (single question view).
  - `components/archive/*` (archive cards, filters, error boundaries, skeletons).

### Midterm analysis (MidtermReview)

- Types: `frontend/src/types/midtermReview.ts`
- Frontend:
  - `pages/course/CourseMidtermReview.tsx`
  - `components/MidtermReview/*`:
    - `OverviewTab.tsx`
    - `WorkedExamplesTab.tsx`
    - `AlgebraicTab.tsx`
    - `QuizTab.tsx`
    - `InlineTopicStamp.tsx`
    - `QuestionDetail.tsx`
  - Study progress:
    - `frontend/src/lib/studyProgress.ts` (midtermReview progress metrics).

### Stripe / Upgrade

- Frontend:
  - `pages/UpgradePage.tsx`
  - Stripe-aware nav components:
    - `components/Navbar.tsx`
    - `components/DashboardNavbar.tsx`
- Backend:
  - `/api/stripe/*` routes in `worker/src/index.ts` for subscribe, setup intent, subscription status, invoices, update payment method, cancel subscription, and checkout sessions.

