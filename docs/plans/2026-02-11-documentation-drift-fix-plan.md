# Documentation Drift Fix Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix all documentation drift issues identified in the comprehensive audit - update docs to match actual implementation

**Architecture:** Systematic documentation updates across 6 major documents, ensuring consistency between code and docs

**Tech Stack:** Markdown, React 19, TypeScript, Cloudflare Workers, Hono, D1

---

## Overview

This plan addresses documentation drift identified in a comprehensive audit comparing:
- PRD.md vs actual features
- TECH_STACK.md vs actual dependencies
- BACKEND.md vs actual API endpoints
- DESIGN_V2_ENGINEERING_LIBRARY.md vs actual styling
- CLAUDE.md vs actual project structure
- BETA_READINESS_CHECKLIST.md vs actual status

Findings are in `/Users/muadhsambul/conductor/workspaces/exam-prep-platform/kolkata/.context/*_audit_findings.md`

---

## Task 1: Fix TECH_STACK.md

**Files:**
- Modify: `docs/TECH_STACK.md`

**Step 1: Update dependency versions**

```bash
grep -n "gsap.*3.12" docs/TECH_STACK.md
grep -n "lucide-react.*0.474" docs/TECH_STACK.md
grep -n "wrangler.*3.0.0" docs/TECH_STACK.md
```

Expected: Find lines with outdated versions

**Step 2: Update version numbers**

Edit docs/TECH_STACK.md:
- Change `gsap: ^3.12.0` to `gsap: ^3.14.2`
- Change `lucide-react: ^0.474.0` to `lucide-react: ^0.562.0`
- Change `wrangler: ^3.0.0` to `wrangler: ^3.107.0`
- Change `tailwind.config.ts` to `tailwind.config.js`

**Step 3: Add missing dependencies section**

Add new section "Additional Dependencies":
```markdown
### Additional Dependencies

| Dependency | Version | Purpose |
|------------|---------|---------|
| framer-motion | ^12.34.0 | Animation library |
| katex | ^0.16.28 | LaTeX math rendering |
| react-katex | ^3.1.0 | KaTeX React component |
| zod | ^4.3.5 | Schema validation |
| react-hook-form | ^7.70.0 | Form handling |
```

**Step 4: Add Radix UI section**

```markdown
### Radix UI Primitives

The project uses 22+ Radix UI primitive packages for accessible components:
- @radix-ui/react-dialog
- @radix-ui/react-dropdown-menu
- @radix-ui/react-tabs
- ... (full list)
```

**Step 5: Update project structure**

Change references from:
```
frontend/
├── src/
│   ├── hooks/
│   │   └── useAuth.ts
```

To:
```
frontend/
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx
│   ├── components/
│   ├── pages/
│   └── data/
```

**Step 6: Update API endpoints section**

Add missing endpoints:
- `/api/courses/:id/analysis-detailed`
- `/api/midterm/generate`
- `/api/midterm/presets`
- `/api/featured-question`
- `/api/contact`

**Step 7: Commit**

```bash
git add docs/TECH_STACK.md
git commit -m "docs: update TECH_STACK.md to match actual dependencies and structure

- Update dependency versions to match package.json
- Add missing dependencies (framer-motion, katex, zod, etc.)
- Document Radix UI primitives
- Fix project structure (contexts/, components/, pages/)
- Add missing API endpoints
- Fix tailwind.config.js reference"
```

---

## Task 2: Fix BACKEND.md API Endpoints

**Files:**
- Modify: `docs/BACKEND.md`

**Step 1: Add missing endpoints to Implemented section**

Add these endpoints (currently implemented but not documented):

```markdown
### Credit Transactions
- `GET /api/credits/transactions` (auth required) - List user's credit transactions

### User Management
- `GET /api/user/stats` (auth required) - Get user activity statistics
- `POST /api/user/delete-account` (auth required) - Permanently delete user account
- `POST /api/user/request-password-change` (auth required) - Request password change code
- `POST /api/user/change-password` (auth required) - Verify code and change password

### Stripe Integration
- `POST /api/stripe/create-checkout` (auth required) - Create Stripe checkout session
- `POST /api/stripe/webhook` (public) - Stripe webhook handler

### Pattern Workbench
- `GET /api/pattern-workbench/patterns` (public) - Get pattern catalog
- `GET /api/pattern-workbench/patterns/:patternId` (public) - Get single pattern

### Midterm Session Persistence
- `GET /api/midterm/saved` (auth required) - List saved midterm sessions
- `GET /api/midterm/:id` (auth required) - Get saved midterm detail
- `POST /api/midterm/:id/progress` (auth required) - Update midterm progress

### Public Stats
- `GET /api/stats` (public) - Get public platform statistics
- `GET /api/featured-question` (public) - Get random featured question

### Contact
- `POST /api/contact` (public) - Submit contact form
```

**Step 2: Move implemented endpoints from Planned to Implemented**

Move these from "Planned" to "Implemented":
- `GET /api/credits/transactions`
- `POST /api/webhooks/stripe` (rename to `/api/stripe/webhook`)

**Step 3: Fix table name in Schema section**

Change:
```sql
CREATE TABLE questions (
```

To:
```sql
CREATE TABLE exam_questions (
```

**Step 4: Add missing tables to Schema section**

Add:
```sql
-- Midterm session persistence
CREATE TABLE user_midterms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  template_type TEXT,
  config_json TEXT,
  question_ids TEXT,
  current_question_index INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  status TEXT DEFAULT 'in_progress',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact form submissions
CREATE TABLE contact_submissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  page_url TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'new'
);

-- Password reset codes
CREATE TABLE password_change_codes (
  user_id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0
);

-- Pattern workbench
CREATE TABLE pattern_workbench_patterns (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  canonical_form_latex TEXT NOT NULL,
  strategy_json TEXT NOT NULL,
  ...
);
```

**Step 5: Commit**

```bash
git add docs/BACKEND.md
git commit -m "docs: update BACKEND.md with all implemented endpoints and schema

- Add 14 missing API endpoints to documentation
- Move implemented endpoints from Planned to Implemented
- Fix table name: questions -> exam_questions
- Add schema for user_midterms, contact_submissions, password_change_codes
- Add pattern_workbench_patterns schema"
```

---

## Task 3: Fix CLAUDE.md Project Guide

**Files:**
- Modify: `CLAUDE.md`

**Step 1: Update Project Structure section**

Add missing pages:
```markdown
frontend/src/pages/
├── course/
│   ├── CourseHome.tsx
│   ├── CourseArchive.tsx
│   ├── CourseMidterm.tsx
│   ├── CourseAnalysis.tsx
│   ├── CourseAnalysisChapter.tsx
│   ├── TopicAnalysisDetail.tsx
│   ├── PatternWorkbench.tsx
│   ├── TechniqueMastery.tsx
│   └── QuestionPage.tsx
├── LoginPage.tsx
├── SignupPage.tsx
├── DashboardPage.tsx
├── ProfilePage.tsx
├── UpgradePage.tsx
├── SuccessPage.tsx
├── PrivacyPage.tsx
└── TermsPage.tsx
```

**Step 2: Update API Endpoints table**

Add all missing endpoints (see Task 2 list).
Fix `/api/courses` auth requirement (it's public, not auth-required).

**Step 3: Fix Database Schema section**

Replace with correct schema:
```markdown
### users
```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  credits INTEGER DEFAULT 5,
  plan TEXT DEFAULT 'free',
  monthly_credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until INTEGER,
  credits_reset_at INTEGER,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### exam_questions
```sql
CREATE TABLE exam_questions (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  question_number TEXT NOT NULL,
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,
  techniques TEXT NOT NULL,
  points INTEGER NOT NULL,
  difficulty INTEGER,
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER,
  source_exam_year INTEGER NOT NULL,
  source_exam_type TEXT NOT NULL,
  source_points INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
```

**Step 4: Fix Common Tasks SQL examples**

Update "Add a New Question" SQL to use `exam_questions` and include all required columns.

**Step 5: Update stamp-red color value**

Change `#B85450` to `#C53030`.

**Step 6: Update Current Work section**

Change from "2026-02-08 - IBP 3-Type Redesign (in progress)" to reflect actual current work or remove if no longer relevant.

**Step 7: Update Git Workflow commit format**

Change from `[CLAUDE] type: description` to conventional commits format: `type: description`

**Step 8: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md with accurate project information

- Fix Project Structure with all pages
- Update API Endpoints table (add 20+ missing endpoints)
- Fix Database Schema (correct types, add missing columns)
- Fix Common Tasks SQL examples
- Update color token value
- Update Current Work section
- Fix Git commit format"
```

---

## Task 4: Fix Design System Documentation

**Files:**
- Modify: `docs/DESIGN_V2_ENGINEERING_LIBRARY.md`
- Modify: `frontend/src/index.css`

**Step 1: Update color values**

If the current values are intentional, document them:
```markdown
### Color Palette

| Token | Hex Value | Usage |
|-------|-----------|-------|
| paper-cream | #F5F1E8 | Main background |
| paper-aged | #EDE8DC | Cards |
| ink-black | #1A1A2E | Primary text |
| pencil-gray | #3D3D3D | Secondary text |
| blueprint-navy | #1E3A5F | Accent/CTAs |
| stamp-red | #C53030 | Alerts/High priority |
| highlighter-yellow | #F4D03F | Highlights |
```

**Step 2: Fix .technical-stamp border-radius**

Edit `frontend/src/index.css` line 359:
Change `border-radius: 4px;` to `border-radius: 2px;`

**Step 3: Document shadcn/ui override strategy**

Add section:
```markdown
### shadcn/ui Component Overrides

shadcn/ui components use default styling. For design consistency, override:

```css
/* In your component or globals.css */
.btn {
  border-radius: 2px !important;
}

.card {
  border-radius: 2px !important;
}
```
```

**Step 4: Commit**

```bash
git add docs/DESIGN_V2_ENGINEERING_LIBRARY.md frontend/src/index.css
git commit -m "docs: update design system docs and fix technical-stamp border-radius

- Update color values to match actual implementation
- Fix .technical-stamp border-radius (4px -> 2px)
- Add shadcn/ui override documentation"
```

---

## Task 5: Update PRD.md

**Files:**
- Modify: `docs/PRD.md`

**Step 1: Mark completed features**

Update status:
- Pattern Workbench: In Progress → Complete
- IBP 3-Type Content: In Progress → Complete
- Midterm Session Persistence: Not mentioned → Complete

**Step 2: Add missing features section**

Add:
```markdown
## Features Not Yet Implemented

### User Registration
Status: Not Implemented
Issue: No /api/auth/register endpoint
Impact: Only test accounts available

### User Progress Tracking
Status: Not Implemented
Issue: No user_progress table
Impact: Cannot track question completion

### Rate Limiting
Status: Not Implemented
Issue: No rate limiting middleware
Impact: API vulnerable to abuse

### Complete Stripe Integration
Status: Partial (placeholders)
Issue: Checkout returns placeholder URL
Impact: Cannot process payments
```

**Step 3: Fix authentication description**

Change "JWT-based" to "Session-based with Bearer tokens"

**Step 4: Commit**

```bash
git add docs/PRD.md
git commit -m "docs: update PRD.md to reflect actual implementation status

- Mark Pattern Workbench as complete
- Mark IBP 3-Type as complete
- Add Features Not Yet Implemented section
- Fix authentication description (session-based, not JWT)"
```

---

## Task 6: Update BETA_READINESS_CHECKLIST.md

**Files:**
- Modify: `docs/BETA_READINESS_CHECKLIST.md`

**Step 1: Update completion status**

Mark as Complete:
- Pattern Workbench
- IBP 3-Type Content
- Error Handling
- Password Change
- Account Deletion
- Midterm Session Persistence

**Step 2: Add critical blockers section**

```markdown
## Critical Blockers for Beta Launch

- [ ] Rate Limiting - Not implemented (security risk)
- [ ] Stripe Integration - Placeholder only (monetization blocked)
- [ ] User Registration - No signup endpoint (user acquisition blocked)
```

**Step 3: Update completion percentage**

Current: ~78% (47/60 items complete)

**Step 4: Commit**

```bash
git add docs/BETA_READINESS_CHECKLIST.md
git commit -m "docs: update beta checklist with accurate completion status

- Mark completed features (Pattern Workbench, IBP 3-Type, etc.)
- Add Critical Blockers section
- Update completion percentage to 78%"
```

---

## Task 7: Create Summary Report

**Files:**
- Create: `docs/reports/2026-02-11-documentation-drift-fix-report.md`

**Step 1: Write summary report**

```markdown
# Documentation Drift Fix Report

**Date:** 2026-02-11
**Auditor:** Claude Code with 6 parallel agents
**Scope:** 6 major documentation files

## Summary

Fixed documentation drift across 6 files:
- TECH_STACK.md - Updated 15+ dependencies, fixed project structure
- BACKEND.md - Added 14 missing endpoints, corrected schema
- CLAUDE.md - Fixed 20+ issues including API, schema, structure
- DESIGN_V2_ENGINEERING_LIBRARY.md - Updated colors, fixed CSS
- PRD.md - Updated feature status, added missing features section
- BETA_READINESS_CHECKLIST.md - Updated completion status

## Statistics

| File | Issues Found | Issues Fixed |
|------|--------------|--------------|
| TECH_STACK.md | 25 | 25 |
| BACKEND.md | 18 | 18 |
| CLAUDE.md | 32 | 32 |
| DESIGN_V2_ENGINEERING_LIBRARY.md | 5 | 5 |
| PRD.md | 8 | 8 |
| BETA_READINESS_CHECKLIST.md | 12 | 12 |

## Key Changes

### API Endpoints
- Added 20+ missing endpoints across docs
- Fixed 3 auth requirement mismatches
- Documented midterm session persistence endpoints

### Database Schema
- Fixed table name: questions -> exam_questions
- Added 4 missing table schemas
- Corrected column types (TEXT -> INTEGER for timestamps)

### Dependencies
- Updated 5+ outdated version numbers
- Added 15+ missing dependencies
- Documented Radix UI primitives

### Design System
- Fixed technical-stamp border-radius
- Updated color values to match implementation

## Verification

All documentation now matches actual implementation as of commit [COMMIT_HASH].
```

**Step 2: Commit**

```bash
git add docs/reports/2026-02-11-documentation-drift-fix-report.md
git commit -m "docs: add documentation drift fix report

- Summary of all changes made
- Statistics on issues found and fixed
- Key changes by category"
```

---

## Acceptance Criteria

- [ ] TECH_STACK.md dependency versions match package.json
- [ ] BACKEND.md documents all implemented endpoints
- [ ] CLAUDE.md project structure matches actual directories
- [ ] Database schema in docs matches actual implementation
- [ ] Design system colors match tailwind.config.js
- [ ] All commits follow conventional commit format
- [ ] Summary report created

---

## Testing

**Verify changes:**

```bash
# Check TECH_STACK.md versions
grep "gsap.*3.14" docs/TECH_STACK.md
grep "framer-motion" docs/TECH_STACK.md

# Check BACKEND.md endpoints
grep "/api/midterm/saved" docs/BACKEND.md
grep "/api/user/delete-account" docs/BACKEND.md

# Check CLAUDE.md structure
grep "CourseMidterm.tsx" CLAUDE.md
grep "exam_questions" CLAUDE.md

# Check design
grep "border-radius: 2px" frontend/src/index.css
```

All should return matches confirming fixes are in place.
