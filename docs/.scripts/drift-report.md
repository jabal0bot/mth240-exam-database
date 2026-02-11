# Documentation Drift Report

**Generated:** 2026-02-10
**Project:** Arkived

---

## Overview

This report identifies where documentation has drifted from the actual codebase.

---

## API Endpoint Drift

### Documented Endpoints
⚠️ API_REFERENCE.md not found

### Actual Endpoints (from code)

- Uget *
- Uget /api/auth/me
- Uget /api/courses
- Uget /api/courses/:courseId/topics/:topicId
- Uget /api/courses/:courseId/topics/:topicId/ibp-types
- Uget /api/courses/:id/analysis
- Uget /api/courses/:id/analysis-detailed
- Uget /api/courses/:id/exams
- Uget /api/courses/:id/questions
- Uget /api/courses/:id/stats
- Uget /api/courses/:id/techniques/:techniqueId/count
- Uget /api/courses/:id/topics
- Uget /api/courses/:id/topics/public
- Uget /api/credits/balance
- Uget /api/credits/transactions
- Uget /api/exams/:examId/questions
- Uget /api/featured-question
- Uget /api/health
- Uget /api/midterm/presets
- Uget /api/questions
- Uget /api/questions/:id
- Uget /api/questions/public
- Uget /api/stats
- Uget /api/topics
- Uget /api/topics/:topicId/public
- Uget /api/user/stats
- Uget limit
- Uget offset
- Uget userId
- Upost /api/admin/create-test-users
- Upost /api/admin/seed-mth240
- Upost /api/auth/login
- Upost /api/auth/logout
- Upost /api/auth/register
- Upost /api/contact
- Upost /api/credits/purchase
- Upost /api/midterm/generate
- Upost /api/questions/bundle
- Upost /api/questions/practice
- Upost /api/stripe/create-checkout
- Upost /api/stripe/webhook
- Upost /api/user/change-password
- Upost /api/user/delete-account
- Upost /api/user/request-password-change
- Upost /init

---

## Component Drift

**Total Components:**      155

### Recent Components (last 10 modified)

- sections/TopicDeepDive.tsx
- sections/QuestionSpotlight.tsx
- pages/course/PatternWorkbench.tsx
- components/profile/EmptyState.tsx
- components/profile/UpgradeCard.tsx
- pages/course/CourseMidterm.tsx
- sections/ArchiveBrowse.tsx
- pages/DashboardPage.tsx
- pages/ProfilePage.tsx
- pages/course/TopicAnalysisDetail.tsx

---

## Database Schema Drift

⚠️ DATABASE.md not found

---

## Potentially Outdated Documentation

Files not updated in 60+ days:


---

## Recommendations

1. Review API endpoints - ensure all are documented
2. Update component documentation for new components
3. Refresh outdated documentation (60+ days)
4. Run validation: `./docs/.scripts/validate-docs.sh`
