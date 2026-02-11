---
title: "critical launch blockers fix"
description: "Implementation plan for critical launch blockers fix"
category: plan
status: current
created: 2026-02-08
updated: 2026-02-08
version: "1.0"
---

# Critical Launch Blockers Fix - Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Fix the 5 critical launch blockers preventing production deployment of the Arkived exam prep platform.

**Architecture:** Fix database initialization to create correct tables, add missing table for midterm persistence, fix API response shapes, and align frontend auth flow. All changes are surgical modifications to existing files.

**Tech Stack:** Cloudflare Workers (Hono), D1 Database, React 19, TypeScript

---

## Pre-Flight Checklist

Before starting, verify current state:

```bash
cd /Users/muadhsambul/exam-prep-platform

# Check git status
git status
# Expected: Working tree clean

# Verify TypeScript compiles
cd frontend && npx tsc --noEmit
# Expected: No errors

# Verify build works
npm run build
# Expected: Build succeeds
```

---

## Task 1: Fix `/init` Endpoint - Create `exam_questions` Table

**Problem:** The `/init` endpoint creates `questions` table, but all API queries use `exam_questions`. Fresh deployments fail.

**Files:**
- Modify: `worker/src/index.ts:389-414` (table creation SQL)
- Reference: `worker/scripts/schema-overhaul.sql:85-128` (correct schema)

**Step 1: Read current `/init` table creation**

Read `worker/src/index.ts` lines 389-414 to see current table creation.

**Step 2: Replace table creation SQL**

Replace the `questions` table creation with `exam_questions` table:

```typescript
// OLD (lines 389-414):
await c.env.DB.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    course_id TEXT,
    topic_id TEXT,
    exam_id TEXT,
    question_number INTEGER,
    question_text TEXT,
    solution_steps TEXT,
    difficulty INTEGER,
    techniques TEXT
  );
`);

// NEW:
await c.env.DB.exec(`
  CREATE TABLE IF NOT EXISTS exam_questions (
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
    difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
    is_tricky INTEGER DEFAULT 0,
    estimated_time INTEGER,
    has_subparts INTEGER DEFAULT 0,
    subparts_json TEXT,
    canonical_form TEXT,
    similar_to_exams TEXT,
    source_exam_year INTEGER NOT NULL,
    source_exam_type TEXT NOT NULL,
    source_points INTEGER NOT NULL,
    source_type TEXT DEFAULT 'exam_archive',
    is_generated INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (topic_id) REFERENCES topics(id)
  );
`);
```

**Step 3: Verify TypeScript compiles**

```bash
cd /Users/muadhsambul/exam-prep-platform/worker
npx tsc --noEmit
# Expected: No errors
```

**Step 4: Commit**

```bash
git add worker/src/index.ts
git commit -m "fix: create exam_questions table in /init instead of questions

- Fixes critical bug where fresh deployments failed
- All API endpoints query exam_questions, not questions
- Schema matches seed-exam-questions-clean.sql"
```

---

## Task 2: Add Missing `user_midterms` Table

**Problem:** Midterm generation tries to persist to `user_midterms` table that doesn't exist.

**Files:**
- Modify: `worker/src/index.ts:389-414` (add after exam_questions creation)

**Step 1: Add user_midterms table creation**

After the `exam_questions` table creation in `/init`, add:

```typescript
// Add after exam_questions table creation (around line 414):
await c.env.DB.exec(`
  CREATE TABLE IF NOT EXISTS user_midterms (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    course_id TEXT NOT NULL,
    template_type TEXT NOT NULL,
    question_ids TEXT NOT NULL,
    answers TEXT,
    current_question_index INTEGER DEFAULT 0,
    time_spent_seconds INTEGER DEFAULT 0,
    status TEXT DEFAULT 'in_progress',
    score INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id)
  );
`);
```

**Step 2: Verify TypeScript compiles**

```bash
cd /Users/muadhsambul/exam-prep-platform/worker
npx tsc --noEmit
# Expected: No errors
```

**Step 3: Commit**

```bash
git add worker/src/index.ts
git commit -m "fix: add user_midterms table creation to /init

- Fixes midterm persistence that was failing silently
- Table schema matches usage in /api/midterm/generate"
```

---

## Task 3: Add `name` Field to User API Response

**Problem:** Frontend expects `name` field, backend doesn't return it.

**Files:**
- Modify: `worker/src/index.ts:719-730` (GET /api/auth/me response)
- Modify: `worker/src/index.ts:685-705` (POST /api/auth/login response)
- Modify: `worker/src/index.ts:654-682` (POST /api/auth/register response)

**Step 1: Update /api/auth/me response**

Find lines 719-730 and add `name` field:

```typescript
// OLD:
return c.json({
  user: {
    id: user.id,
    email: user.email,
    credits: user.credits,
    has_unlimited: user.has_unlimited,
    unlimited_until: user.unlimited_until,
    credits_reset_at: user.credits_reset_at,
    plan: user.plan,
    monthly_credits: user.monthly_credits,
  },
});

// NEW:
return c.json({
  user: {
    id: user.id,
    name: user.name || user.email.split('@')[0], // Fallback to email prefix
    email: user.email,
    credits: user.credits,
    has_unlimited: user.has_unlimited,
    unlimited_until: user.unlimited_until,
    credits_reset_at: user.credits_reset_at,
    plan: user.plan,
    monthly_credits: user.monthly_credits,
  },
});
```

**Step 2: Update /api/auth/login response**

Find lines 685-705 and add `name` field:

```typescript
// OLD:
return c.json({
  success: true,
  token: sessionId,
  user: { id: user.id, email: user.email, credits: user.credits, plan: user.plan, has_unlimited: user.has_unlimited },
});

// NEW:
return c.json({
  success: true,
  token: sessionId,
  user: {
    id: user.id,
    name: user.name || user.email.split('@')[0],
    email: user.email,
    credits: user.credits,
    plan: user.plan,
    has_unlimited: user.has_unlimited
  },
});
```

**Step 3: Update /api/auth/register response**

Find lines 654-682 and add `name` field:

```typescript
// OLD:
return c.json({
  success: true,
  token: sessionId,
  user: { id: userId, email: body.email, credits: 5, plan: 'free', has_unlimited: 0 },
});

// NEW:
return c.json({
  success: true,
  token: sessionId,
  user: {
    id: userId,
    name: body.email.split('@')[0], // Use email prefix as default name
    email: body.email,
    credits: 5,
    plan: 'free',
    has_unlimited: 0
  },
});
```

**Step 4: Verify TypeScript compiles**

```bash
cd /Users/muadhsambul/exam-prep-platform/worker
npx tsc --noEmit
# Expected: No errors
```

**Step 5: Commit**

```bash
git add worker/src/index.ts
git commit -m "fix: add name field to user API responses

- Fixes DashboardPage expecting name field
- Falls back to email prefix if name not set
- Updated /auth/me, /auth/login, /auth/register"
```

---

## Task 4: Fix SignupPage Auth Flow

**Problem:** SignupPage sets localStorage directly, bypassing AuthContext.

**Files:**
- Modify: `frontend/src/pages/SignupPage.tsx:1-30` (imports and handleSubmit)

**Step 1: Read current SignupPage**

Read `frontend/src/pages/SignupPage.tsx` to see current implementation.

**Step 2: Add AuthContext import and usage**

```typescript
// Add to imports (around line 3):
import { useAuth } from '../contexts/AuthContext';

// Inside SignupPage component (after state declarations):
const { login } = useAuth();

// In handleSubmit, replace:
// OLD:
localStorage.setItem('session', response.token);
navigate('/dashboard');

// NEW:
login(response.token);
// Note: login() handles navigation
```

**Step 3: Full corrected handleSubmit**

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setLoading(true);

  try {
    const response = await apiPost<{ token: string }>('/api/auth/register', formData);
    login(response.token); // Use AuthContext instead of direct localStorage
  } catch (err: any) {
    setError(err.message || 'Registration failed');
  } finally {
    setLoading(false);
  }
};
```

**Step 4: Verify TypeScript compiles**

```bash
cd /Users/muadhsambul/exam-prep-platform/frontend
npx tsc --noEmit
# Expected: No errors
```

**Step 5: Verify build succeeds**

```bash
npm run build
# Expected: Build succeeds
```

**Step 6: Commit**

```bash
git add frontend/src/pages/SignupPage.tsx
git commit -m "fix: SignupPage use AuthContext login() instead of direct localStorage

- Fixes auth state inconsistency between login and signup
- Properly initializes AuthContext state"
```

---

## Task 5: Fix Stripe Placeholder (Optional - Hide or Implement)

**Problem:** Stripe returns fake checkout URL.

**Option A: Hide Payment UI (Quick Fix)**

If not implementing Stripe today, hide the upgrade button in frontend.

**Files:**
- Modify: `frontend/src/pages/UpgradePage.tsx` or relevant component

Add a coming soon message:

```typescript
// In UpgradePage render:
return (
  <div className="max-w-2xl mx-auto py-12 text-center">
    <h1 className="font-serif text-3xl mb-4">Upgrade Coming Soon</h1>
    <p className="text-pencil-gray">
      We're working on our payment system. Check back soon!
    </p>
  </div>
);
```

**Option B: Return 501 Not Implemented (Backend)**

```typescript
// In worker/src/index.ts around line 750:
app.post('/api/credits/purchase', requireAuth, async (c) => {
  return c.json({ error: 'Payment system coming soon' }, 501);
});
```

**Step 1: Choose option and implement**

**Step 2: Commit**

```bash
git add frontend/src/pages/UpgradePage.tsx # or worker/src/index.ts
git commit -m "fix: hide/disable payments until Stripe integration complete

- Returns 501 or shows coming soon message
- Prevents users from reaching fake checkout URL"
```

---

## Final Verification

### Step 1: Full TypeScript Check

```bash
cd /Users/muadhsambul/exam-prep-platform

# Frontend
cd frontend && npx tsc --noEmit
# Expected: No errors

# Worker
cd ../worker && npx tsc --noEmit
# Expected: No errors
```

### Step 2: Frontend Build

```bash
cd /Users/muadhsambul/exam-prep-platform/frontend
npm run build
# Expected: Build succeeds
```

### Step 3: Git Status

```bash
git status
# Expected: All changes committed
```

### Step 4: Final Commit Summary

```bash
git log --oneline -5
# Expected: 5 commits for the 5 fixes
```

---

## Risk Assessment

| Task | Risk Level | Mitigation |
|------|------------|------------|
| 1. Fix /init table | **HIGH** | Only affects fresh deployments; existing DBs unaffected |
| 2. Add user_midterms | LOW | New table, no existing data to break |
| 3. Add name field | LOW | Backward compatible fallback |
| 4. Fix SignupPage | MEDIUM | Test auth flow after change |
| 5. Stripe placeholder | LOW | UX change only |

**Testing Priority:**
1. Fresh database initialization (Task 1)
2. Signup → Dashboard flow (Task 4)
3. Midterm generation (Task 2)

---

## Post-Deployment Verification

After deploying to production:

1. **Test fresh signup:**
   - Register new account
   - Verify name appears in dashboard
   - Verify auth persists on refresh

2. **Test midterm generation:**
   - Generate a midterm
   - Check D1 for user_midterms row

3. **Test database init:**
   - Run `/init` on fresh D1
   - Verify exam_questions table exists
   - Verify queries work

---

**Plan complete. Ready for execution with superpowers:executing-plans.**
