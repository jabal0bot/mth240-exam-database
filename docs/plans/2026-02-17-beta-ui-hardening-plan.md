# Beta UI Hardening Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans OR arkived-work to implement this plan task-by-task.
> **CRITICAL CONSTRAINT:** Use ONLY agent teams (not subagents) for execution.

**Goal:** Harden the entire Arkived platform for beta launch by removing demo code, fixing API mismatches, validating LaTeX, ensuring security, and full feature audit.

**Architecture:** This is a comprehensive hardening pass across the entire stack - frontend, backend, security, content, and UX. Each task targets specific fixes identified in pre-launch analysis.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Cloudflare Workers, Hono, D1, Stripe, KaTeX

---

## Context

### Critical Issues Found

1. **Demo Mode Still Active in 20 Files** - Demo mode bypasses real auth/API calls
   - Files: DashboardPage, CourseArchive, CourseMidterm, QuestionPage, etc.
   - Must be replaced with production auth flow

2. **Password Change API Mismatch** - Frontend sends `currentPassword`, backend expects `code`
   - Location: `ReadinessCheckpointsBlueprint.tsx:71` and `api.ts:84`
   - Backend uses email verification code flow

3. **Missing Section 4.1 Questions** - Topic has 0 questions (documented as acceptable but needs content)

4. **Stripe Integration Status** - Keys configured but needs full flow verification

5. **LaTeX Content Validation** - Need to verify all 36 questions render correctly

6. **Security Hardening** - Admin endpoints, auth flow, input validation

---

## Task 1: Remove Demo Mode from All Files

**Files to Modify:**
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/pages/UpgradePage.tsx`
- `frontend/src/pages/SuccessPage.tsx`
- `frontend/src/pages/course/CourseArchive.tsx`
- `frontend/src/pages/course/CourseMidterm.tsx`
- `frontend/src/pages/course/QuestionPage.tsx`
- `frontend/src/pages/course/CourseMidtermReview.tsx`
- `frontend/src/pages/course/CourseHome.tsx`
- `frontend/src/pages/course/CourseAnalysisChapter.tsx`
- `frontend/src/pages/course/CourseAnalysis.tsx`
- `frontend/src/components/DashboardNavbar.tsx`
- `frontend/src/components/Navbar.tsx`
- `frontend/src/components/archive/QuestionLibrary.tsx`
- `frontend/src/components/MidtermReview/QuestionDetail.tsx`
- `frontend/src/components/MidtermReview/ManilaFolderCard.tsx`
- `frontend/src/components/MidtermReview/InlineTopicStamp.tsx`
- `frontend/src/hooks/useUserPlan.ts`
- `frontend/src/App.tsx`
- `frontend/src/layouts/CourseLayout.tsx`
- `frontend/src/lib/demoMode.ts`

**Step 1: Analyze current demo mode patterns**

In each file, look for:
```typescript
import { isDemoMode, mockUser } from '../lib/demoMode';
// or
import { DEMO_MODE } from '../lib/demoMode';
```

**Step 2: Replace demo mode checks with real auth**

Replace patterns like:
```typescript
// BEFORE
const user = DEMO_MODE ? mockUser : await fetchUser();

// AFTER
const { user, isAuthenticated } = useAuth();
if (!isAuthenticated) {
  navigate('/login');
  return;
}
```

**Step 3: Remove demo mode imports**

Remove all imports from `'../lib/demoMode'` or `'@/lib/demoMode'`.

**Step 4: Add production environment check to demoMode.ts**

Modify `frontend/src/lib/demoMode.ts`:
```typescript
// Add at the top
const isProduction = import.meta.env.VITE_API_URL?.includes('workers.dev') ||
                     window.location.hostname === 'arkived.org';

// Modify export
export const DEMO_MODE = !isProduction && import.meta.env.VITE_DEMO_MODE === 'true';
```

**Step 5: Verify each file after changes**

For each file:
- Build passes: `npm run build`
- No TypeScript errors: `npx tsc --noEmit`
- No demo mode references remain: `grep -r "mockUser\|isDemoMode" src/`

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: remove demo mode from all files for production"
```

---

## Task 2: Fix Password Change API Mismatch

**Files:**
- Modify: `frontend/src/lib/api.ts:84`
- Modify: `frontend/src/components/profile/ReadinessCheckpointsBlueprint.tsx:71`

**Step 1: Update API types in api.ts**

Replace:
```typescript
// BEFORE (line 84)
currentPassword: string;

// AFTER
code: string;  // 6-digit verification code from email
```

**Step 2: Fix ReadinessCheckpointsBlueprint component**

Update the password change flow:
```typescript
// The component already has 3-step flow: request code → verify code → set password
// Ensure step 2 sends 'code' not 'currentPassword'

const handleVerifyCode = async () => {
  await apiPost('/api/user/change-password', {
    code: verificationCode,  // 6-digit from email
    newPassword: newPassword
  });
};
```

**Step 3: Update form state types**

```typescript
interface PasswordFormState {
  step: 'request' | 'verify' | 'success';
  email: string;
  verificationCode: string;
  newPassword: string;
  confirmPassword: string;
}
```

**Step 4: Test the flow**

1. Click "Change Password"
2. Request verification code
3. Check backend logs for code (email sending is stubbed)
4. Enter code and new password
5. Verify password updated successfully

**Step 5: Commit**

```bash
git add frontend/src/lib/api.ts frontend/src/components/profile/ReadinessCheckpointsBlueprint.tsx
git commit -m "fix: password change API field mismatch - use verification code flow"
```

---

## Task 3: LaTeX Content Validation

**Files:**
- Verify: `worker/src/data/exam-questions.json` (or database)
- Create: `worker/scripts/validate-latex-production.py`

**Step 1: Create comprehensive LaTeX validator**

```python
#!/usr/bin/env python3
"""Validate all LaTeX in exam questions before production."""

import json
import re
import sys

def validate_latex_delimiters(text: str) -> list[str]:
    """Check for balanced $ and $$ delimiters."""
    errors = []
    # Count unescaped $ (odd count = unbalanced)
    singles = re.findall(r'(?<!\\)\$(?!\$)', text)
    doubles = re.findall(r'(?<!\\)\$\$', text)

    if len(singles) % 2 != 0:
        errors.append(f"Unbalanced single $: {len(singles)} found")
    if len(doubles) % 2 != 0:
        errors.append(f"Unbalanced double $$: {len(doubles)} found")

    return errors

def validate_math_functions(text: str) -> list[str]:
    """Check for unescaped math functions."""
    errors = []
    # Functions that need \ prefix in math mode
    math_funcs = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp']

    for func in math_funcs:
        # Find unescaped function calls (not preceded by \)
        pattern = rf'(?<!\\){func}\s*\('
        matches = re.findall(pattern, text)
        if matches:
            errors.append(f"Unescaped {func}: found {len(matches)} times")

    return errors

def validate_question(question: dict) -> dict:
    """Validate a single question."""
    errors = {
        'id': question.get('id'),
        'question_errors': [],
        'solution_errors': [],
        'answer_errors': []
    }

    # Validate question_text
    q_text = question.get('question_text', '')
    errors['question_errors'].extend(validate_latex_delimiters(q_text))
    errors['question_errors'].extend(validate_math_functions(q_text))

    # Validate solution_steps
    solution = question.get('solution_steps', '')
    if isinstance(solution, str):
        errors['solution_errors'].extend(validate_latex_delimiters(solution))
        errors['solution_errors'].extend(validate_math_functions(solution))
    elif isinstance(solution, list):
        for step in solution:
            if isinstance(step, dict) and 'content' in step:
                content = step['content']
                errors['solution_errors'].extend(validate_latex_delimiters(content))
                errors['solution_errors'].extend(validate_math_functions(content))

    # Validate answer
    answer = question.get('answer', '')
    errors['answer_errors'].extend(validate_latex_delimiters(answer))
    errors['answer_errors'].extend(validate_math_functions(answer))

    return errors

def main():
    # Load from database via API or JSON file
    # For now, assume we have a JSON export
    with open('worker/src/data/exam-questions.json') as f:
        questions = json.load(f)

    all_errors = []
    for q in questions:
        result = validate_question(q)
        if result['question_errors'] or result['solution_errors'] or result['answer_errors']:
            all_errors.append(result)

    if all_errors:
        print(f"❌ Found {len(all_errors)} questions with LaTeX errors:")
        for err in all_errors:
            print(f"\nQuestion {err['id']}:")
            if err['question_errors']:
                print(f"  Question: {err['question_errors']}")
            if err['solution_errors']:
                print(f"  Solution: {err['solution_errors']}")
            if err['answer_errors']:
                print(f"  Answer: {err['answer_errors']}")
        sys.exit(1)
    else:
        print(f"✅ All {len(questions)} questions have valid LaTeX")
        sys.exit(0)

if __name__ == '__main__':
    main()
```

**Step 2: Run validation**

```bash
cd /Users/muadhsambul/conductor/workspaces/exam-prep-platform/paris
python3 worker/scripts/validate-latex-production.py
```

**Step 3: Fix any errors found**

For each error:
- Fix in database via SQL update OR
- Fix in source JSON and re-import

**Step 4: Verify frontend rendering**

Open each question type and verify LaTeX renders:
- Integration by Parts questions
- Trigonometric integrals
- Partial fractions
- Improper integrals
- Differential equations

**Step 5: Commit**

```bash
git add worker/scripts/validate-latex-production.py
git commit -m "feat: add production LaTeX validation script"
```

---

## Task 4: Security Hardening

**Files:**
- Modify: `worker/src/index.ts`
- Modify: `frontend/src/contexts/AuthContext.tsx`

**Step 1: Verify admin endpoint protection**

Ensure all `/api/admin/*` endpoints check `x-admin-key` header:
```typescript
// Verify in worker/src/index.ts
app.use('/api/admin/*', async (c, next) => {
  const adminKey = c.req.header('x-admin-key');
  const expectedKey = c.env.ADMIN_API_KEY || c.env.JWT_SECRET;

  if (!adminKey || adminKey !== expectedKey) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  await next();
});
```

**Step 2: Add rate limiting to auth endpoints**

```typescript
// In worker/src/index.ts, add before auth routes
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

const rateLimit = (limit: number, windowMs: number) => {
  return async (c: Context, next: Next) => {
    const ip = c.req.header('cf-connecting-ip') || 'unknown';
    const now = Date.now();
    const record = rateLimitMap.get(ip);

    if (!record || now > record.resetTime) {
      rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    } else if (record.count >= limit) {
      return c.json({ error: 'Too many requests' }, 429);
    } else {
      record.count++;
    }

    await next();
  };
};

// Apply to auth endpoints
app.post('/api/auth/login', rateLimit(5, 15 * 60 * 1000), async (c) => { ... });
```

**Step 3: Verify CORS configuration**

```typescript
// Ensure CORS is properly configured in worker
app.use('*', cors({
  origin: [
    'https://arkived.org',
    'https://www.arkived.org',
    'http://localhost:5173'  // Dev only
  ],
  credentials: true,
  allowHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  exposeHeaders: ['Content-Length', 'X-Kuma-Revision'],
  maxAge: 86400
}));
```

**Step 4: Add security headers**

```typescript
// Add middleware for security headers
app.use('*', async (c, next) => {
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  await next();
});
```

**Step 5: Commit**

```bash
git add worker/src/index.ts
git commit -m "security: add rate limiting, CORS restrictions, security headers"
```

---

## Task 5: Stripe Integration Verification

**Files:**
- Verify: `frontend/src/components/CustomerPortal.tsx`
- Verify: `frontend/src/pages/UpgradePage.tsx`
- Verify: `worker/src/index.ts` (Stripe endpoints)

**Step 1: Verify environment variables**

Check `.env` and wrangler secrets:
```bash
# Frontend
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...  # Should be test key for now

# Backend (wrangler secrets)
wrangler secret list  # Verify STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
```

**Step 2: Test checkout flow**

1. Navigate to `/upgrade`
2. Click "Upgrade to Unlimited"
3. Verify Stripe checkout loads with test mode badge
4. Use test card: `4242 4242 4242 4242`
5. Verify successful redirect to `/success`
6. Verify credits updated in database

**Step 3: Test webhook handling**

```bash
# Simulate webhook (or use Stripe CLI)
curl -X POST https://arkived.clawdbotinstaller.workers.dev/api/stripe/webhook \
  -H "Content-Type: application/json" \
  -d '{"type":"checkout.session.completed","data":{"object":{"client_reference_id":"USER_ID"}}}'
```

**Step 4: Verify subscription status sync**

After payment:
1. Check user has `has_unlimited = 1`
2. Check `unlimited_until` is set to 30 days from now
3. Verify subscription appears in CustomerPortal

**Step 5: Commit**

```bash
git commit -m "feat: verify Stripe integration end-to-end" --allow-empty
```

---

## Task 6: Add Section 4.1 Questions

**Files:**
- Modify: Database via SQL or admin endpoint

**Step 1: Identify Section 4.1 topics**

Section 4.1 covers: Directly Integrable Differential Equations
- Form: dy/dx = f(x)
- Solution: y = ∫f(x)dx

**Step 2: Create minimum 3 questions**

```sql
-- Example questions for 4.1
INSERT INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques, points, difficulty
) VALUES
('q_4_1_001', 'placeholder', 'calc2', '1',
 '$\frac{dy}{dx} = 3x^2 + 2x$',
 '[{"step":1,"content":"Integrate both sides with respect to x"},
   {"step":2,"content":"$y = \\int (3x^2 + 2x) dx = x^3 + x^2 + C$"}]',
 '$y = x^3 + x^2 + C$',
 'directly_integrable_de', '4.1', '["direct_integration"]', 5, 1),

('q_4_1_002', 'placeholder', 'calc2', '2',
 '$\frac{dy}{dx} = e^{2x} + \\sin(x)$',
 '[{"step":1,"content":"Integrate term by term"},
   {"step":2,"content":"$y = \\frac{1}{2}e^{2x} - \\cos(x) + C$"}]',
 '$y = \\frac{1}{2}e^{2x} - \\cos(x) + C$',
 'directly_integrable_de', '4.1', '["direct_integration"]', 6, 2);
```

**Step 3: Verify in frontend**

Navigate to Section 4.1 topic page and verify:
1. Questions load correctly
2. LaTeX renders properly
3. Solutions display step-by-step

**Step 4: Commit**

```bash
git add worker/scripts/seed-section-4-1.sql
git commit -m "content: add Section 4.1 (Directly Integrable DE) questions"
```

---

## Task 7: Full Feature Audit with Agent Teams

**Goal:** Use agent teams to thoroughly test every feature

**Agent Team Assignments:**

### Team A: Authentication & User Management
- Login flow (success and failure cases)
- Signup with email verification
- Password reset flow
- Account deletion
- Session persistence across page reloads

### Team B: Credit System & Payments
- Credit display accuracy
- Credit deduction on question view
- Credit deduction on midterm generation
- Monthly reset functionality
- Stripe upgrade flow
- Unlimited plan benefits

### Team C: Question & Content System
- Question browsing (all filters)
- Question detail pages
- LaTeX rendering on all question types
- Topic analysis pages
- Course analysis pages

### Team D: Midterm Generator
- All 6 preset configurations
- Custom question selection
- Question randomization
- Saved midterm loading
- Progress tracking
- Score calculation

### Team E: Pattern Workbench
- Pattern browsing
- Individual pattern pages
- Tool selection interactions
- Mastery tracking

### Team F: Mobile & Responsive
- All pages on mobile viewport (375px)
- Tablet viewport (768px)
- Touch interactions
- Navigation menu

**Step 1: Create audit checklist for each team**

```markdown
## Team A: Auth Audit Checklist

- [ ] Login with valid credentials works
- [ ] Login with invalid credentials shows error
- [ ] Signup creates new account
- [ ] Duplicate email signup blocked
- [ ] Password reset email sent
- [ ] Password reset code validates
- [ ] Account deletion requires confirmation
- [ ] Session persists after page reload
- [ ] Logout clears session
- [ ] Protected routes redirect when not logged in
```

**Step 2: Execute parallel audits**

Each agent team tests their assigned features and documents:
- Bugs found (with screenshots)
- UX issues
- Performance problems
- Security concerns

**Step 3: Consolidate findings**

Create `docs/audit-findings-2026-02-17.md` with all issues organized by priority.

**Step 4: Fix critical issues**

Address all P0 (blocking) and P1 (critical) issues before launch.

---

## Task 8: Browser Testing

**Test Matrix:**

| Browser | Desktop | Mobile |
|---------|---------|--------|
| Chrome | ✓ | ✓ |
| Safari | ✓ | ✓ |
| Firefox | ✓ | - |
| Edge | ✓ | - |

**Test Pages:**
1. Landing page
2. Login/Signup
3. Dashboard
4. Course Analysis
5. Question Browser
6. Question Detail
7. Midterm Generator
8. Midterm Review
9. Pattern Workbench
10. Profile
11. Upgrade

**Step 1: Run automated tests with Playwright**

```bash
cd frontend
npx playwright test --project=chromium --project=webkit
```

**Step 2: Manual testing checklist**

For each page on each browser:
- [ ] Page loads without errors
- [ ] All images load
- [ ] LaTeX renders correctly
- [ ] Buttons are clickable
- [ ] Forms submit correctly
- [ ] No console errors
- [ ] Responsive layout works

**Step 3: Document browser-specific issues**

Create `docs/browser-compatibility-report.md`

---

## Task 9: Performance Optimization

**Files:**
- Analyze: `frontend/src/**/*.tsx`

**Step 1: Run Lighthouse audit**

```bash
# In Chrome DevTools, run Lighthouse on:
# 1. Landing page
# 2. Dashboard
# 3. Question page
```

**Step 2: Target metrics**

- Performance: >90
- Accessibility: >95
- Best Practices: >95
- SEO: >90

**Step 3: Common optimizations**

- Lazy load images below the fold
- Code split routes
- Optimize LaTeX rendering (don't re-render on every keystroke)
- Cache API responses where appropriate

**Step 4: Commit optimizations**

```bash
git commit -m "perf: optimize bundle size and loading performance"
```

---

## Task 10: Final Verification & Launch Checklist

**Pre-Launch Verification:**

- [ ] All demo mode removed
- [ ] Password change works end-to-end
- [ ] All 36+ questions render LaTeX correctly
- [ ] Stripe payments work in test mode
- [ ] Security headers present
- [ ] Rate limiting active
- [ ] Admin endpoints protected
- [ ] Mobile responsive on all pages
- [ ] Lighthouse scores >90
- [ ] No console errors on any page
- [ ] Login/signup flow smooth
- [ ] Credit system accurate
- [ ] Midterm generation works with all presets

**Launch Steps:**

1. Deploy worker: `cd worker && wrangler deploy`
2. Deploy frontend: Push to main, GitHub Actions deploys
3. Verify production: https://arkived.org
4. Run smoke tests
5. Monitor error logs

---

## Appendix: Known Issues to Fix

### Issue 1: ProfileHeaderCard TypeScript Error (FIXED)
- Status: ✅ Fixed with `as const` on ease arrays

### Issue 2: Stripe Key Mismatch (FIXED)
- Status: ✅ Frontend now uses pk_test matching backend

### Issue 3: Manage Subscription Demo Mode
- Status: Partially fixed in CustomerPortal
- Action: Verify with real Stripe customer

### Issue 4: Section 4.1 Empty
- Status: Needs 2-3 sample questions
- Action: Task 6

### Issue 5: Demo Mode in 20 Files
- Status: Needs removal
- Action: Task 1

### Issue 6: Password Change API Mismatch
- Status: Frontend sends wrong field name
- Action: Task 2

---

**Plan Created:** 2026-02-17
**Status:** Ready for execution with agent teams
**Estimated Tasks:** 10 major tasks with sub-tasks
**Constraint:** Use ONLY agent teams, never subagents
