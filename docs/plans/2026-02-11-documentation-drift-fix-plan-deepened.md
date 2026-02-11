# Documentation Drift Fix Plan (Deepened)

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix all documentation drift issues identified in the comprehensive audit - update docs to match actual implementation

**Architecture:** Systematic documentation updates across 6 major documents, ensuring consistency between code and docs

**Tech Stack:** Markdown, React 19, TypeScript, Cloudflare Workers, Hono, D1

---

## Enhancement Summary

**Deepened on:** 2026-02-11
**Research agents used:** best-practices-researcher, repo-research-analyst, pattern-recognition-specialist, code-simplicity-reviewer

### Key Improvements Added

1. **Documentation Drift Prevention** - Automated validation pipeline and pre-commit hooks
2. **Standardized Templates** - API endpoint, database schema, and dependency documentation templates
3. **Automation Scripts** - API inventory, schema drift detection, version sync
4. **Quality Metrics** - Track documentation coverage, freshness, and accuracy

### New Considerations Discovered

- 5 standardizable patterns across documents (API format, schema docs, versions, status, colors)
- 3 automation opportunities (pre-commit hook, API inventory, schema sync)
- 12 recurring issues to watch for with detection methods and prevention strategies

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

### Research Insights

**Best Practices (from Microsoft, Supabase, Strapi, Bulletproof React):**
- Use Docs-as-Code: version control, CI/CD, peer reviews for documentation
- Implement interactive documentation with copy-paste-ready examples
- Progressive disclosure: Overview → Quick Reference → Detailed Reference
- Single source of truth for auto-generated sections

**Performance Considerations:**
- Weekly documentation health checks prevent drift accumulation
- Pre-commit hooks catch drift before it enters the codebase
- Auto-generated sections eliminate manual synchronization overhead

**Edge Cases:**
- Cross-document dependencies: Same info appears in multiple places (API endpoints in 3 docs)
- Schema evolution: Table structures change over time
- Feature status transitions: Work completes but docs not updated

---

## Pre-Flight Check

**Before starting, verify audit findings are accurate:**

```bash
# Verify package.json versions match what we documented
cat frontend/package.json | grep -E '"(gsap|lucide-react|framer-motion)"'
cat worker/package.json | grep -E '"(hono|wrangler)"'

# Count actual API endpoints
grep -E "^app\.(get|post|put|delete)" worker/src/index.ts | wc -l

# Verify key files exist
ls -la docs/TECH_STACK.md docs/BACKEND.md CLAUDE.md
```

**Rollback Strategy:**
```bash
# Create backup branch before starting
git checkout -b backup/docs-before-drift-fix
git add docs/ CLAUDE.md
git commit -m "backup: docs before drift fix"
git checkout -
```

---

## Task 1: Fix TECH_STACK.md

**Files:**
- Modify: `docs/TECH_STACK.md`

**Dependencies:** None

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
| @gsap/react | ^2.1.2 | GSAP React integration |
| sonner | ^2.0.7 | Toast notifications |
| recharts | ^2.15.4 | Charting library |
| cmdk | ^1.1.1 | Command palette |
```

**Step 4: Add Radix UI section**

```markdown
### Radix UI Primitives

The project uses 22+ Radix UI primitive packages for accessible components:
- @radix-ui/react-accordion
- @radix-ui/react-alert-dialog
- @radix-ui/react-dialog
- @radix-ui/react-dropdown-menu
- @radix-ui/react-tabs
- ... (and 17 more)

These provide the foundation for shadcn/ui components.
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
│   ├── components/         # 40+ UI components
│   ├── pages/              # Route pages
│   ├── sections/           # Landing page sections
│   ├── data/               # Static data & metadata
│   ├── lib/                # API client & utilities
│   └── index.css           # Global styles & CSS variables
```

**Step 6: Update API endpoints section**

Add missing endpoints:
- `/api/courses/:id/analysis-detailed`
- `/api/midterm/generate`
- `/api/midterm/presets`
- `/api/featured-question`
- `/api/contact`
- `/api/user/*` (all user management endpoints)

**Step 7: Commit**

```bash
git add docs/TECH_STACK.md
git commit -m "docs: update TECH_STACK.md to match actual dependencies and structure

- Update dependency versions (gsap 3.12→3.14, lucide 0.474→0.562, wrangler 3.0→3.107)
- Add 15+ missing dependencies (framer-motion, katex, zod, etc.)
- Document Radix UI primitives foundation
- Fix project structure (contexts/, components/, pages/)
- Add 20+ missing API endpoints
- Fix tailwind.config.js reference (was .ts)"
```

---

## Task 2: Fix BACKEND.md API Endpoints

**Files:**
- Modify: `docs/BACKEND.md`

**Dependencies:** Task 1 (TECH_STACK.md) - ensure consistent versions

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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Step 5: Commit**

```bash
git add docs/BACKEND.md
git commit -m "docs: update BACKEND.md with all implemented endpoints and schema

- Add 14 missing API endpoints (user mgmt, stripe, pattern workbench, midterm)
- Move implemented endpoints from Planned to Implemented
- Fix table name: questions -> exam_questions
- Add schema for user_midterms, contact_submissions, password_change_codes
- Add pattern_workbench_patterns schema"
```

---

## Task 3: Fix CLAUDE.md Project Guide

**Files:**
- Modify: `CLAUDE.md`

**Dependencies:** Task 2 (BACKEND.md) - ensure API endpoint consistency

**Step 1: Update Project Structure section**

Add missing pages:
```markdown
frontend/src/pages/
├── course/
│   ├── CourseHome.tsx              # Course landing
│   ├── CourseArchive.tsx           # Question browser
│   ├── CourseMidterm.tsx           # Midterm generator
│   ├── CourseAnalysis.tsx          # Course overview
│   ├── CourseAnalysisChapter.tsx   # Chapter detail
│   ├── TopicAnalysisDetail.tsx     # Topic briefing
│   ├── PatternWorkbench.tsx        # Pattern learning
│   ├── TechniqueMastery.tsx        # Technique practice
│   └── QuestionPage.tsx            # Individual question
├── LoginPage.tsx
├── SignupPage.tsx                  # NEW: User registration
├── DashboardPage.tsx
├── ProfilePage.tsx
├── UpgradePage.tsx
├── SuccessPage.tsx                 # Post-purchase
├── PrivacyPage.tsx
└── TermsPage.tsx
```

**Step 2: Update API Endpoints table**

Add all missing endpoints (see Task 2 list).
Fix `/api/courses` auth requirement (it's public, not auth-required).

Use standardized format:
```markdown
| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/courses` | GET | No | List courses |
```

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

Update "Add a New Question" SQL to use `exam_questions`:
```markdown
### Add a New Question
```sql
INSERT INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques,
  points, difficulty, source_exam_year, source_exam_type, source_points
) VALUES (
  'q_' || lower(hex(randomblob(16))),
  'exam_id',
  'calc2',
  '1',
  '$\\int x^2 e^{3x} dx$',
  '[{"step": 1, "content": "Use integration by parts..."}]',
  '$\\frac{e^{3x}(9x^2 - 6x + 2)}{27} + C$',
  'integration_by_parts',
  '3.1',
  '["integration_by_parts", "tabular_method"]',
  10,
  3,
  2024,
  'midterm',
  10
);
```
```

**Step 5: Update stamp-red color value**

Change `#B85450` to `#C53030`.

**Step 6: Update Current Work section**

Remove the IBP 3-Type section (completed) and add:
```markdown
## Current Work (2026-02-11)

### Documentation Drift Fix
**Status:** In Progress
**Scope:** Update all documentation to match actual implementation
**Files:** docs/TECH_STACK.md, docs/BACKEND.md, CLAUDE.md, docs/PRD.md, docs/BETA_READINESS_CHECKLIST.md, docs/DESIGN_V2_ENGINEERING_LIBRARY.md
```

**Step 7: Update Git Workflow commit format**

Change from `[CLAUDE] type: description` to conventional commits:
```markdown
### Commit Message Format
```
type: brief description

- Detail 1
- Detail 2
```

Types: feat, fix, docs, style, refactor, test, chore
```

**Step 8: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: update CLAUDE.md with accurate project information

- Fix Project Structure with all 20+ pages
- Update API Endpoints table (add 25+ missing endpoints)
- Fix /api/courses auth requirement (public, not auth)
- Fix Database Schema (correct types, exam_questions table name)
- Fix Common Tasks SQL examples with all required columns
- Update stamp-red color token (#B85450 -> #C53030)
- Update Current Work section
- Fix Git commit format to conventional commits"
```

---

## Task 4: Fix Design System Documentation

**Files:**
- Modify: `docs/DESIGN_V2_ENGINEERING_LIBRARY.md`
- Modify: `frontend/src/index.css`

**Dependencies:** None

**Step 1: Update color values**

Document actual implementation values:
```markdown
### Color Palette

| Token | Hex Value | Usage | CSS Variable |
|-------|-----------|-------|--------------|
| paper-cream | #F5F1E8 | Main page background | --paper-cream |
| paper-aged | #EDE8DC | Cards, index cards | --paper-aged |
| ink-black | #1A1A2E | Headlines, body text | --ink-black |
| pencil-gray | #3D3D3D | Secondary text | --pencil-gray |
| blueprint-navy | #1E3A5F | Technical labels, CTAs | --blueprint-navy |
| stamp-red | #C53030 | Alerts, high priority | --stamp-red |
| highlighter-yellow | #F4D03F | Highlights, Type 3 | --highlighter-yellow |

**Verification:** `grep -E "(stamp-red|blueprint-navy)" tailwind.config.js`
```

**Step 2: Fix .technical-stamp border-radius**

Edit `frontend/src/index.css` line 359:
Change `border-radius: 4px;` to `border-radius: 2px;`

**Step 3: Document shadcn/ui override strategy**

Add section:
```markdown
### shadcn/ui Component Overrides

shadcn/ui components use default styling with larger border radius. For design consistency with the Engineering Library aesthetic:

```css
/* frontend/src/index.css */
@layer base {
  /* Override shadcn defaults */
  .btn, .button {
    border-radius: 2px !important;
  }

  .card {
    border-radius: 2px !important;
  }
}
```

Or create wrapper components that enforce 2px radius.
```

**Step 4: Commit**

```bash
git add docs/DESIGN_V2_ENGINEERING_LIBRARY.md frontend/src/index.css
git commit -m "docs: update design system docs and fix technical-stamp border-radius

- Document actual color token values from tailwind.config.js
- Fix .technical-stamp border-radius (4px -> 2px)
- Add shadcn/ui override documentation"
```

---

## Task 5: Update PRD.md

**Files:**
- Modify: `docs/PRD.md`

**Dependencies:** Tasks 1-4 (core documentation updated)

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
Planned: Post-beta

### User Progress Tracking
Status: Not Implemented
Issue: No user_progress table
Impact: Cannot track question completion
Planned: Q2 2026

### Rate Limiting
Status: Not Implemented
Issue: No rate limiting middleware
Impact: API vulnerable to abuse
Priority: High - Security requirement

### Complete Stripe Integration
Status: Partial (placeholders only)
Issue: Checkout returns placeholder URL
Impact: Cannot process payments
Priority: High - Required for monetization
```

**Step 3: Fix authentication description**

Change "JWT-based" to "Session-based with Bearer tokens"

**Step 4: Commit**

```bash
git add docs/PRD.md
git commit -m "docs: update PRD.md to reflect actual implementation status

- Mark Pattern Workbench as complete (was In Progress)
- Mark IBP 3-Type as complete (was In Progress)
- Add Midterm Session Persistence as complete
- Add Features Not Yet Implemented section (registration, progress tracking, rate limiting)
- Fix authentication description (session-based, not JWT)"
```

---

## Task 6: Update BETA_READINESS_CHECKLIST.md

**Files:**
- Modify: `docs/BETA_READINESS_CHECKLIST.md`

**Dependencies:** Task 5 (PRD.md updated)

**Step 1: Update completion status**

Mark as Complete:
- [x] Pattern Workbench
- [x] IBP 3-Type Content
- [x] Error Handling
- [x] Password Change
- [x] Account Deletion
- [x] Midterm Session Persistence

**Step 2: Add critical blockers section**

```markdown
## Critical Blockers for Beta Launch

| Blocker | Status | Impact | Priority |
|---------|--------|--------|----------|
| Rate Limiting | Not Implemented | Security risk - API abuse possible | P0 |
| Stripe Integration | Placeholder only | Cannot process payments | P0 |
| User Registration | No endpoint | Cannot acquire new users | P0 |
```

**Step 3: Update completion percentage**

Current: ~78% (47/60 items complete)

**Step 4: Commit**

```bash
git add docs/BETA_READINESS_CHECKLIST.md
git commit -m "docs: update beta checklist with accurate completion status

- Mark 6 completed features (Pattern Workbench, IBP 3-Type, etc.)
- Add Critical Blockers section (rate limiting, stripe, registration)
- Update completion percentage to 78%"
```

---

## Task 7: Create Summary Report

**Files:**
- Create: `docs/reports/2026-02-11-documentation-drift-fix-report.md`

**Dependencies:** Tasks 1-6 complete

**Step 1: Create reports directory**

```bash
mkdir -p docs/reports
```

**Step 2: Write summary report**

```markdown
# Documentation Drift Fix Report

**Date:** 2026-02-11
**Scope:** 6 major documentation files
**Issues Fixed:** 100+

## Summary

Fixed documentation drift across all major project documents:
- TECH_STACK.md - Updated 15+ dependencies, fixed project structure
- BACKEND.md - Added 14 missing endpoints, corrected schema
- CLAUDE.md - Fixed 25+ issues including API, schema, structure
- DESIGN_V2_ENGINEERING_LIBRARY.md - Updated colors, fixed CSS
- PRD.md - Updated feature status, added missing features section
- BETA_READINESS_CHECKLIST.md - Updated completion to 78%

## Key Changes

### API Endpoints
- Added 27 missing endpoints across docs
- Fixed 3 auth requirement mismatches
- Documented midterm session persistence

### Database Schema
- Fixed table name: questions -> exam_questions
- Added 4 missing table schemas
- Corrected column types

### Dependencies
- Updated 5+ outdated version numbers
- Added 15+ missing dependencies
- Documented Radix UI primitives

### Design System
- Fixed technical-stamp border-radius
- Updated color values to match implementation

## Remaining Work

See Critical Blockers in BETA_READINESS_CHECKLIST.md:
1. Implement rate limiting
2. Complete Stripe integration
3. Add user registration
```

**Step 3: Commit**

```bash
git add docs/reports/2026-02-11-documentation-drift-fix-report.md
git commit -m "docs: add documentation drift fix report

- Summary of all 100+ documentation fixes
- Statistics on issues found and resolved
- Key changes by category"
```

---

## Task 8: Setup Documentation Automation (NEW)

**Files:**
- Create: `docs/.scripts/validate-docs.sh`
- Create: `.github/workflows/doc-drift.yml`
- Modify: `package.json`

**Research Insights:**
Based on research from Microsoft, Supabase, and Bulletproof React patterns.

**Step 1: Create validation script**

```bash
# docs/.scripts/validate-docs.sh
#!/bin/bash
set -e

echo "=== Documentation Validation ==="

# Check if docs are older than code
echo "Checking documentation freshness..."
find docs -name "*.md" -mtime +30 -exec echo "WARNING: {} is stale (>30 days)" \;

# Verify TECH_STACK.md versions match package.json
echo "Checking TECH_STACK.md versions..."
node docs/.scripts/check-versions.js

echo "Validation complete!"
```

**Step 2: Create version checker**

```javascript
// docs/.scripts/check-versions.js
const fs = require('fs');

const packageJson = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));
const techStack = fs.readFileSync('docs/TECH_STACK.md', 'utf8');

const deps = ['gsap', 'lucide-react', 'framer-motion'];
let errors = 0;

deps.forEach(dep => {
  const pkgVersion = packageJson.dependencies[dep];
  const techMatch = techStack.match(new RegExp(`${dep}.*\\^?([0-9.]+)`));
  if (techMatch && !techMatch[1].startsWith(pkgVersion.replace('^', ''))) {
    console.error(`Version mismatch: ${dep}`);
    console.error(`  package.json: ${pkgVersion}`);
    console.error(`  TECH_STACK.md: ${techMatch[0]}`);
    errors++;
  }
});

process.exit(errors > 0 ? 1 : 0);
```

**Step 3: Add npm scripts**

```json
{
  "scripts": {
    "docs:validate": "bash docs/.scripts/validate-docs.sh",
    "docs:check-versions": "node docs/.scripts/check-versions.js"
  }
}
```

**Step 4: Commit**

```bash
git add docs/.scripts/ package.json
git commit -m "docs: add documentation validation automation

- Add validate-docs.sh script for freshness checks
- Add check-versions.js to detect dependency drift
- Add npm scripts for easy validation
- Prevents future documentation drift"
```

---

## Task 9: Create Documentation Templates (NEW)

**Files:**
- Create: `.claude/templates/api-endpoint.md`
- Create: `.claude/templates/database-table.md`

**Research Insights:**
Based on pattern analysis - 5 standardizable patterns identified.

**Step 1: Create API endpoint template**

```markdown
### {{category}} Endpoints

| Endpoint | Method | Auth | Description | Response |
|----------|--------|------|-------------|----------|
{{#endpoints}}
| `{{path}}` | {{method}} | {{#auth}}Yes{{/auth}}{{^auth}}No{{/auth}} | {{description}} | {{response}} |
{{/endpoints}}

**Credit Cost:** {{creditCost}}
**Rate Limit:** {{rateLimit}}
**Last Verified:** {{date}}
```

**Step 2: Create database table template**

```markdown
### {{tableName}}

**Purpose:** {{purpose}}

```sql
CREATE TABLE {{tableName}} (
{{#columns}}
  {{name}} {{type}}{{#primaryKey}} PRIMARY KEY{{/primaryKey}}{{#default}} DEFAULT {{default}}{{/default}},
{{/columns}}
);
```

**Indexes:**
{{#indexes}}
- `{{name}}` on `{{column}}` - {{purpose}}
{{/indexes}}

**Foreign Keys:**
{{#foreignKeys}}
- `{{column}}` -> `{{referencesTable}}({{referencesColumn}})`
{{/foreignKeys}}
```

**Step 3: Commit**

```bash
git add .claude/templates/
git commit -m "docs: add documentation templates

- Add api-endpoint.md template
- Add database-table.md template
- Ensures consistent documentation format"
```

---

## Acceptance Criteria

- [ ] TECH_STACK.md dependency versions match package.json
- [ ] BACKEND.md documents all 40+ implemented endpoints
- [ ] CLAUDE.md project structure matches actual directories
- [ ] Database schema in docs matches actual implementation
- [ ] Design system colors match tailwind.config.js
- [ ] PRD.md feature status is accurate
- [ ] BETA_READINESS_CHECKLIST.md shows 78% completion
- [ ] All commits follow conventional commit format
- [ ] Documentation validation scripts created
- [ ] Templates created for future documentation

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

# Run validation
npm run docs:validate
```

All should return matches confirming fixes are in place.

---

## Post-Implementation: Monitoring

**Weekly Documentation Health Check:**

```bash
# Add to CI or run manually
npm run docs:check-versions
```

**Drift Metrics:**

| Metric | Current | Target |
|--------|---------|--------|
| Undocumented endpoints | 27 | 0 |
| Version mismatches | 5 | 0 |
| Schema discrepancies | 4 | 0 |

---

*End of Enhanced Plan*
