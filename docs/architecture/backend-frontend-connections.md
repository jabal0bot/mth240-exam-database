# Backend–Frontend Connections Map

> Feature-to-endpoint-to-data mapping for the Arkived exam-prep platform.

## 1. Authentication & User

| Frontend | Endpoint | D1 Table | Notes |
|----------|----------|----------|-------|
| Login/Signup forms | `POST /api/auth/login`, `POST /api/auth/register` | `users`, `sessions` | Cookie-based session auth |
| `AuthContext` / `useAuth` | `GET /api/auth/me` | `users` | Returns plan, credits, unlimited status |
| Password change | `POST /api/user/request-password-change`, `POST /api/user/change-password` | `password_change_codes` | Email verification via Resend |
| Password reset | `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` | `password_reset_tokens` | Email link flow |
| Account deletion | `POST /api/user/delete-account` | `users` (cascade) | **TODO**: Stripe cleanup commented out |

## 2. Topic Briefings

| Frontend | Data Source | Backend | Notes |
|----------|------------|---------|-------|
| `TopicAnalysisDetail.tsx` + 6 TopicBriefing components | 7 JSONs in `topic analysis data/` | None (static import) | Validated by `validate-topic-json.ts` |

## 3. Technique Mastery

| Frontend | Data Source | Backend | Notes |
|----------|------------|---------|-------|
| `TechniqueMastery.tsx` + 29 components | 27 JSONs in `frontend/src/data/techniques/` | None (static import) | Validated by `validate-techniques-json.ts` |
| Mastery progress | `POST /api/user/technique-mastered` | `user_technique_mastery` | Upsert per technique |
| Mastery status | `GET /api/user/technique-mastery` | `user_technique_mastery` | All techniques for user |

## 4. Pattern Workbench

| Frontend | Data Source | Backend | Notes |
|----------|------------|---------|-------|
| `PatternWorkbench.tsx` + 6 components | `patterns.json` (frontend) | `POST /api/pattern-workbench/init` | Seeds DB from `patternWorkbenchSeed.ts` |
| Pattern tutor | 17 pattern-tutor components | `pattern_workbench_patterns` table | Tutor steps, fast checks, common mistakes |
| Pattern data | `patternsData.ts` | `GET /api/pattern-workbench/:courseId/patterns` | Hybrid: JSON + DB |

## 5. Midterm Review

| Frontend | Data Source | Backend | Notes |
|----------|------------|---------|-------|
| `CourseMidtermReview.tsx` + 16 components | `midtermReviewLecture.json` (70KB), `midtermReviewQuizzes.json` (57KB) | None (static import) | Concept map, activities, quizzes |

## 6. Exam Archive & Midterm Generator

| Frontend | Data Source | Backend | Notes |
|----------|------------|---------|-------|
| `CourseArchive.tsx` (4 modes) | `midtermPresets.ts` | `POST /api/midterm/generate` | Weighted question selection |
| `PastExams.tsx` | D1 `exams` table | `GET /api/courses/:slug/exams`, `GET /api/exams/:id/questions` | Real past exam content |
| `QuestionPage.tsx` | D1 `exam_questions` table | `GET /api/questions/:id` | Individual question + solution |
| Midterm sessions | Session storage + D1 | `POST /api/midterm/generate`, `GET /api/midterm/:id`, `POST /api/midterm/:id/delete` | `user_midterms` table |
| Question Library | D1 `exam_questions` | `GET /api/courses/:slug/questions` | Filterable, paginated |

## 7. Credits & Usage

| Frontend | Endpoint | D1 Table | Notes |
|----------|----------|----------|-------|
| Credit balance display | `GET /api/credits/balance` | `users` | Auto-refills monthly via `ensureMonthlyCredits` |
| Transaction history | `GET /api/credits/transactions` | `credit_transactions` | Paginated |
| User stats | `GET /api/user/stats` | `credit_transactions` (aggregated) | Questions viewed, midterms generated |
| Feature usage limits | `GET /api/usage/limits` | `feature_usage` | 3 techniques + 3 patterns / 30 days (free tier) |
| Usage tracking | `POST /api/usage/track` | `feature_usage` | Per technique/pattern session start |

## 8. Stripe & Subscriptions

| Frontend | Endpoint | D1 Fields | Notes |
|----------|----------|-----------|-------|
| `UpgradePage.tsx` | `POST /api/stripe/create-checkout` | `users.stripe_customer_id` | Redirect to Stripe Checkout |
| `EmbeddedCheckout.tsx` | `POST /api/stripe/setup-intent`, `POST /api/stripe/subscribe` | `users.stripe_subscription_id` | Inline payment + subscription creation |
| `SuccessPage.tsx` | `GET /api/stripe/session/:id`, `GET /api/stripe/session/public/:id` | Plan fulfillment via `setUserPaidPlan` | Post-checkout verification |
| `CustomerPortal.tsx` | `GET /api/stripe/subscription`, `POST /api/stripe/cancel-subscription` | `users.plan`, `users.has_unlimited` | Subscription management |
| Webhook | `POST /api/stripe/webhook` | All user plan fields | `checkout.session.completed`, `customer.subscription.*` events |

## 9. Plan Gating

| Plan | Access Level |
|------|-------------|
| **Free** | 3 techniques + 3 patterns per 30 days, basic question viewing |
| **Starter** ($10/mo) | Full question library, all exam presets, topic analysis, midterm review |
| **Unlimited** ($20/mo) | Everything + custom midterm weighting, unlimited sessions |

Gating is enforced via:
- **Frontend**: `hasPlanAccess()` + `LockedFeatureGate` component (8 locations)
- **Backend**: `requireEntitlement` middleware + `FEATURE_LOCKED`/`INSUFFICIENT_CREDITS` error codes
- **Free-tier limits**: `useFeatureUsage` hook + `POST /api/usage/track` endpoint

## Simplification Proposals

1. **Centralize teaching blocks**: Techniques, patterns, and topic briefings all use similar what/why/pitfall structures. A shared `TeachingBlock` type and renderer would reduce duplication.
2. **Manifest-driven content loading**: Replace hardcoded imports in `TopicAnalysisDetail.tsx` and `techniqueMetadata.ts` with a `course.manifest.json` that maps content families to file paths.
3. **Unify pattern data sources**: Pattern data is split between `patterns.json` (frontend) and `patternWorkbenchSeed.ts` (backend). Consolidate into a single JSON source that seeds both.
4. **Move credit logic to middleware**: Credit deduction is currently inline in endpoint handlers. Extract to a `requireCredits(amount)` middleware for consistency.
