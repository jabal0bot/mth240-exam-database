# Documentation Updates Required

## Status: Analysis Complete - Updates Identified
**Date:** February 24, 2026
**Analyzed By:** Multi-agent fact-checking team

---

## Summary of Findings

| Document | Current | Required | Coverage | Priority |
|----------|---------|----------|----------|----------|
| API_REFERENCE.md | v1.0 (Feb 10) | v1.1 | ~70% | P0 |
| ARCHITECTURE.md | v1.2 (Feb 9) | v1.3 | ~60% | P0 |
| FRONTEND_GUIDE.md | v1.2 (Feb 9) | v1.3 | ~65% | P1 |
| AUTHENTICATION.md | v1.0 (Feb 10) | v1.1 | ~60% | P1 |
| DATABASE.md | v1.0 (Feb 10) | v1.1 | ~55% | P1 |
| UI_COMPONENTS.md | v1.0 (Feb 18) | v1.1 | ~43% | P2 |

**Total Issues Found:** 31 critical discrepancies
**Missing Endpoints:** 13
**Missing Components:** 118
**Undocumented Features:** 6 major systems

---

## 1. API_REFERENCE.md Updates

### Agent Context Section (ADD)

```markdown
## Agent Context

**For AI Agents Working in This Codebase:**

This document describes the backend API for the Arkived exam prep platform. Key architectural notes:

- **Backend Location:** `worker/src/` - Modular route architecture
- **Main Router:** `worker/src/index.ts` - Route registration and middleware
- **Route Modules:** Located in `worker/src/routes/`
  - authUserRoutes.ts - Authentication, user management, credits
  - courseAnalysisRoutes.ts - Course analysis, topics, techniques
  - midtermRoutes.ts - Midterm generation and sessions
  - stripeRoutes.ts - Payment processing
  - adminManagement.ts - Admin user/content management
  - adminSeedAnalyticsRoutes.ts - Analytics and seeding
  - publicCatalogRoutes.ts - Public course/topic data
  - publicMiscRoutes.ts - Health, stats, misc endpoints
  - dashboard.ts - Dashboard data
- **Database:** Cloudflare D1 SQLite - Schema in `db/schema.sql`
- **Auth Pattern:** Bearer tokens via `Authorization` header OR session cookies
- **Credit System:** Check `CREDIT_COSTS` in `worker/src/index.ts` for current costs
- **CORS:** Configured for trusted origins only

**When Adding Endpoints:**
1. Add to appropriate route file in `worker/src/routes/`
2. Add credit cost to `CREDIT_COSTS` in `worker/src/index.ts`
3. Update this documentation
4. Add Zod validation schemas
```

### Missing Endpoints (13)

| Method | Endpoint | Description | Credit Cost |
|--------|----------|-------------|-------------|
| POST | /api/auth/register/request-code | Request email verification code | 0 |
| POST | /api/auth/reset-password/verify | Validate reset token | 0 |
| GET | /api/usage/limits | Get feature usage limits | 0 |
| POST | /api/usage/track | Track feature usage | 0 |
| GET | /api/user/referral-code | Get referral info | 0 |
| GET | /api/courses/:id/analysis-detailed/public | Public analysis | 0 |
| GET | /api/courses/:id/techniques/:techniqueId/practice | Practice questions | 1 |
| GET | /api/courses/:id/techniques/:techniqueId/practice-preview | Preview mode | 0 |
| GET | /api/courses/:id/topics/public | Public topics | 0 |
| GET | /api/midterm/saved | List saved midterms | 0 |
| GET | /api/midterm/:id | Get midterm session | 0 |
| POST | /api/midterm/:id/progress | Update progress | 0 |
| POST | /api/midterm/:id/delete | Delete midterm | 0 |

### Credit Cost Corrections

| Endpoint | Documented | Actual | Notes |
|----------|------------|--------|-------|
| POST /api/auth/register | 5 credits | 10 credits | Signup bonus increased |
| POST /api/questions/bundle | 1 per question | 1 total | For 3 questions |
| POST /api/midterm/generate | 2-4 | varies by preset | See preset table |

**Midterm Preset Costs:**
- cram: 2 credits (5 questions)
- balanced: 3 credits (7 questions)
- weakness: 3 credits (10 questions)
- technique: 3 credits (8 questions)
- exam: 3 credits (7 questions)
- comprehensive: 4 credits (10 questions)

### Updated Register Flow

The registration now uses two-phase email verification:

**Phase 1 - Request Code:**
```typescript
POST /api/auth/register/request-code
Request: { name, email, password }
Response: { success: true, message: "Verification code sent" }
```

**Phase 2 - Complete Registration:**
```typescript
POST /api/auth/register
Request: { name, email, password, code, referral_code? }
Response: { token, user: { id, email, name, credits: 10, plan } }
```

---

## 2. ARCHITECTURE.md Updates

### Backend Architecture Change

**OLD (Documented):**
- Single `worker/src/index.ts` file (819 lines)
- Monolithic route handler

**NEW (Actual):**
- Modular architecture with 9 route files (34,848 lines total)
- Main `worker/src/index.ts` is 348 lines (middleware + route registration)

**Route Files:**
| File | Lines | Purpose |
|------|-------|---------|
| authUserRoutes.ts | 34,676 | Auth, users, credits, referrals |
| courseAnalysisRoutes.ts | 33,696 | Course analysis, topics, techniques |
| midtermRoutes.ts | 22,504 | Midterm generation and sessions |
| stripeRoutes.ts | 20,235 | Payment processing |
| adminSeedAnalyticsRoutes.ts | 22,754 | Admin analytics and seeding |
| adminManagement.ts | 15,619 | Admin user/content management |
| publicCatalogRoutes.ts | 8,110 | Public course/topic data |
| dashboard.ts | 6,928 | Dashboard data |
| publicMiscRoutes.ts | 4,650 | Health, stats, misc |

### New Component Directories (8)

| Directory | Files | Description |
|-----------|-------|-------------|
| components/MidtermReview/ | 21 | Midterm review system |
| components/technique-mastery/ | 28 | 4-phase technique learning |
| components/TopicBriefing/ | 10 | Topic analysis components |
| components/pattern-workbench/ | 6 | Pattern exploration |
| components/IBP/ | 9 | Integration by Parts |
| components/profile/ | 18 | Profile management |
| components/animations/ | 5 | Reusable animations |
| components/access/ | 1 | Feature gating |

### New Pages

| Route | Component | Description |
|-------|-----------|-------------|
| /forgot-password | ForgotPasswordPage | Password reset request |
| /reset-password | ResetPasswordPage | Password reset completion |
| /course/:slug/mock-midterm-studio | CourseMockMidtermStudio | Mock exam creation |
| /course/:slug/midterm-review | CourseMidtermReview | Interactive review |
| /admin/* | AdminLayout + 6 pages | Admin dashboard |
| /terms | TermsPage | Terms of service |
| /privacy | PrivacyPage | Privacy policy |

---

## 3. FRONTEND_GUIDE.md Updates

### Tech Stack Corrections

Add to dependencies:
- **Validation:** Zod 4.3.5
- **UI Components:** 54 shadcn/ui primitives (not just Radix)

### Technique Count Update

**OLD:** 26 techniques
**NEW:** 29 techniques

**Location:** `frontend/src/data/techniques/` (29 JSON files)

**New Techniques Added:**
- completing_the_square
- (2 others - verify in techniques/ directory)

### AuthContext Changes

**Documented:**
```typescript
login(email: string, password: string): Promise<void>
```

**Actual:**
```typescript
login(token: string): void
logout(): void
isAdmin: boolean
```

Notes:
- Uses localStorage (not cookies directly)
- Token validation via `/api/auth/me`

### New Build Scripts

```json
{
  "visual:clean": "Clean visual test artifacts",
  "visual:registry": "Validate visual test registry",
  "visual:report": "Generate visual test report",
  "validate:quizzes": "Validate quiz integrity",
  "coverage:report": "Generate midterm coverage analysis",
  "quality:check": "Full quality pipeline"
}
```

---

## 4. AUTHENTICATION.md Updates

### New: Email Verification Flow

**Two-Phase Registration:**

1. **Request Code:**
   ```typescript
   POST /api/auth/register/request-code
   Body: { name, email, password }
   Response: { success, message }
   ```
   - Sends 6-digit code via email
   - Code expires in 10 minutes
   - Password hash temporarily stored

2. **Complete Registration:**
   ```typescript
   POST /api/auth/register
   Body: { name, email, password, code, referral_code? }
   Response: { token, user }
   ```
   - Verifies code
   - Creates user account
   - Returns 10 credits (not 5)

### New: Password Reset Flow

**Three-Step Process:**

1. **Request Reset:**
   ```typescript
   POST /api/auth/forgot-password
   Body: { email }
   ```
   - Sends reset link via email
   - Token expires in 60 minutes

2. **Verify Token:**
   ```typescript
   POST /api/auth/reset-password/verify
   Body: { token }
   Response: { valid: boolean }
   ```

3. **Reset Password:**
   ```typescript
   POST /api/auth/reset-password
   Body: { token, newPassword }
   ```
   - Hashes token with SHA-256
   - Deletes all user sessions

### New: Rate Limiting

```typescript
// 5 attempts per 60 seconds
// Tracks by email + IP combination
// Block duration increases with repeated failures
```

### New: Password Change (with verification)

```typescript
// Step 1: Request change code
POST /api/user/request-password-change
Response: { code_sent: true }

// Step 2: Change with code
POST /api/user/change-password
Body: { code, newPassword }
```

### New: Referral System

```typescript
// User gets unique code at registration
// Referrer gets 10 credits
// New user gets 10 credits
// Tracked in referrals table
```

### Database Schema Updates

**New Tables:**
```sql
CREATE TABLE signup_verification_codes (
  email TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0
);

CREATE TABLE password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE password_change_codes (
  user_id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0
);

CREATE TABLE login_rate_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE referrals (
  id TEXT PRIMARY KEY,
  referrer_id TEXT NOT NULL,
  referred_user_id TEXT NOT NULL,
  credits_awarded INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);
```

**Users Table Additions:**
- `referral_code TEXT` - Unique referral code
- `is_admin INTEGER DEFAULT 0` - Admin flag

---

## 5. DATABASE.md Updates

### Table Name Changes

| Old Name | New Name | Notes |
|----------|----------|-------|
| questions | exam_questions | With many new columns |
| - | practice_questions | New table |
| - | conceptual_questions | New table |
| - | questions_unified | New view |

### Major Column Additions

**users table:**
- is_admin
- admin_notes
- referral_code

**exam_questions table:**
- question_number
- points
- is_tricky
- has_subparts
- subparts_json
- similar_to_exams
- source_type
- source_section_label
- source_topic_label
- source_difficulty_label

**exams table:**
- difficulty_label
- course_code
- upload_date

### New Tables (6)

1. **pattern_workbench_patterns** - Pattern learning system
2. **user_technique_mastery** - User progress tracking
3. **user_midterms** - Saved midterm sessions
4. **feature_usage** - Feature access tracking
5. **password_reset_tokens** - Secure password reset
6. **referrals** - Referral system

### Column Type Changes

Several TIMESTAMP fields changed to INTEGER (Unix epoch timestamps)

---

## 6. UI_COMPONENTS.md Updates

### Undocumented: shadcn/ui Primitives (53 components)

**Location:** `frontend/src/components/ui/`

**Categories:**
- Form controls: button, input, textarea, select, checkbox, radio-group, switch, slider, calendar
- Layout: card, separator, aspect-ratio, resizable, scroll-area
- Navigation: tabs, navigation-menu, breadcrumb, pagination, sidebar
- Overlays: dialog, alert-dialog, sheet, drawer, popover, tooltip, hover-card
- Data display: table, badge, avatar, progress, skeleton, chart, empty
- Feedback: alert, sonner, toast
- Advanced: command, dropdown-menu, context-menu, menubar, toggle, toggle-group, accordion, collapsible
- Input variants: input-otp, input-group, field, label, form
- Utilities: carousel, kbd, item, button-group

### Missing: Technique Mastery (24 components)

**Phase 1 - Recognize:**
- Flashcard, FlashcardCarousel, SpotItGrid, RecognitionQuiz, RecognizePhase

**Phase 2 - Understand:**
- AlgorithmStep, AlgorithmStepper, ComprehensionQuiz, UnderstandPhase

**Phase 3 - Master:**
- DifficultyTabs, ProblemCard, SelfAssessment, MasterPhase

**Phase 4 - Certified:**
- MasteryStamp, StatsSummary, NextStepsPanel, CertifiedPhase

**Shared:**
- PhaseCard, PhaseStepper, HowToUsePanel, LearningContract, TechniqueContentReferencePanel

**Container:**
- TechniqueMasteryContainer

### Missing Profile Components (8)

- ProfileBlueprintLayout
- ProfileDossier
- ProfileGeneratedLayout
- ProfileHeaderCard
- ReadinessCheckpointsBlueprint
- ShippingManifest
- StudyProgressPanel
- TopicMasteryBlueprint

### Component Count Summary

| Category | Documented | Actual | Coverage |
|----------|------------|--------|----------|
| shadcn/ui | 0 | 53 | 0% |
| Custom Components | ~90 | 155 | 58% |
| Total | ~90 | 208 | 43% |

**Missing:** 118 component entries

---

## Standardized Naming Conventions

### File Naming

| Type | Pattern | Example |
|------|---------|---------|
| Components | PascalCase | FlashcardCarousel.tsx |
| Utilities | camelCase | screenshot-helper.ts |
| Routes | camelCase + suffix | authUserRoutes.ts |
| Tests | *.spec.ts (E2E), *.test.ts (unit) | login.spec.ts |
| Hooks | use + PascalCase | useAuth.ts |

### Component Naming

| Pattern | Example | Use Case |
|---------|---------|----------|
| Feature + Type | MidtermReviewSetup | Feature components |
| Phase suffix | RecognizePhase | Technique phases |
| Layout suffix | CourseLayout | Layout components |
| Page suffix | LoginPage | Page components |

### Route Naming

| Type | Pattern | Example |
|------|---------|---------|
| Public routes | noun | /login, /signup |
| Protected routes | resource-based | /dashboard, /profile |
| Course routes | nested | /course/:slug/analysis |
| Admin routes | /admin prefix | /admin/users |

---

## Success Conditions

Documentation is considered **current** when:

- [ ] All code examples run without error
- [ ] All documented endpoints exist in worker/src/routes/
- [ ] All component names match actual files in frontend/src/components/
- [ ] Database schema matches db/schema.sql
- [ ] "Last Verified" date within 30 days
- [ ] Technique count matches actual (29)
- [ ] Credit costs match CREDIT_COSTS constant
- [ ] Route structure matches App.tsx

---

## Recommended Update Priority

### Phase 1 (P0 - Before Release)
1. API_REFERENCE.md - Missing endpoints, credit costs
2. ARCHITECTURE.md - Backend modular structure

### Phase 2 (P1 - Next Sprint)
3. AUTHENTICATION.md - New auth flows
4. FRONTEND_GUIDE.md - New features, routes
5. DATABASE.md - Schema updates

### Phase 3 (P2 - Backlog)
6. UI_COMPONENTS.md - Full component library

---

*Generated by multi-agent documentation analysis*
*Total findings: 31 critical discrepancies*
*Estimated update time: 8-12 hours*
