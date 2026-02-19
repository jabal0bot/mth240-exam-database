# Pre-Launch Website Hardening Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Harden the entire Arkived website for production launch by fixing all errors, removing demo features, ensuring frontend-backend alignment, and validating all user flows.

**Architecture:** Multi-phase hardening with parallel agent teams auditing different feature areas (auth, study tools, billing, admin), followed by coordinated fixes and comprehensive testing.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Cloudflare Workers, Hono, D1, Stripe, LaTeX

**Launch Target:** Tonight (2026-02-17)

---

## Critical Context for Agents

### Design System (Engineering Library Aesthetic)
- **Colors:** paper-cream (#F5F1E8), ink-black (#1A1A2E), blueprint-navy (#1E3A5F), stamp-red (#C53030)
- **Typography:** font-serif (Source Serif 4), font-condensed (IBM Plex Sans Condensed), font-mono
- **Components:** Sharp corners (2px radius), blueprint grid backgrounds, technical stamps

### Key Files Structure
```
frontend/src/
  ├── pages/
  │   ├── LoginPage.tsx
  │   ├── SignupPage.tsx
  │   ├── DashboardPage.tsx
  │   ├── ProfilePage.tsx
  │   ├── UpgradePage.tsx
  │   ├── SuccessPage.tsx
  │   └── course/
  │       ├── CourseHome.tsx
  │       ├── CourseArchive.tsx
  │       ├── CourseMidterm.tsx
  │       ├── CourseAnalysis.tsx
  │       ├── TopicAnalysisDetail.tsx
  │       ├── PatternWorkbench.tsx
  │       ├── TechniqueMastery.tsx
  │       └── QuestionPage.tsx
  ├── components/
  │   ├── CustomerPortal.tsx
  │   ├── LatexRenderer.tsx
  │   └── profile/
  │       ├── ProfileHeaderCard.tsx
  │       ├── StudyProgressPanel.tsx
  │       └── ReadinessCheckpointsBlueprint.tsx
  └── lib/
      ├── api.ts
      └── demoMode.ts

worker/src/
  └── index.ts (API routes)
```

### Database Tables
- `users` - User accounts, credits, plan info
- `sessions` - Auth sessions
- `exam_questions` - Question content
- `user_midterms` - Saved midterm sessions
- `credit_transactions` - Billing history
- `pattern_workbench_patterns` - Pattern content

---

## Phase 1: User Authentication & Account Flow Audit

### Task 1.1: Test Real User Signup Flow

**Files:**
- Test: `frontend/src/pages/SignupPage.tsx`
- API: `worker/src/index.ts` (signup route)
- DB: Verify user creation in D1

**Step 1: Navigate to signup page in browser**

Navigate to: `http://localhost:5173/signup`

**Step 2: Create test account with real email**

Fill form:
- Name: "Test User"
- Email: `test+launch2026@example.com`
- Password: "LaunchTest123!"

**Step 3: Submit and verify redirect**

Expected: Redirect to `/dashboard` with auth token set

**Step 4: Verify user in database**

Run in wrangler:
```bash
cd worker && wrangler d1 execute arkived-db --local --command="SELECT * FROM users WHERE email='test+launch2026@example.com'"
```

**Step 5: Document any errors**

If errors found, create detailed issue report with:
- Error message
- Console logs
- Network tab response

---

### Task 1.2: Test Login Flow with Real Credentials

**Files:**
- Test: `frontend/src/pages/LoginPage.tsx`
- API: `worker/src/index.ts` (login route)

**Step 1: Logout and navigate to login**

Clear cookies/localStorage, navigate to `/login`

**Step 2: Login with test account**

Use credentials from Task 1.1

**Step 3: Verify auth state persistence**

Refresh page - should remain logged in

**Step 4: Test session expiry handling**

Simulate expired session (modify cookie), verify graceful redirect to login

---

### Task 1.3: Test Password Change Flow

**Files:**
- Component: `frontend/src/components/profile/ReadinessCheckpointsBlueprint.tsx`
- API: `worker/src/index.ts` (password change routes)

**Step 1: Login and navigate to profile**

`/profile`

**Step 2: Click "Change Password"**

Open modal

**Step 3: Test validation**

- Empty fields - should show error
- Mismatched passwords - should show error
- Weak password - should show error

**Step 4: Successfully change password**

Current: "LaunchTest123!"
New: "NewPass456!"

**Step 5: Verify logout and re-login works**

Logout, login with new password

**Step 6: Reset to original for subsequent tests**

Change back to "LaunchTest123!"

---

### Task 1.4: Test Account Deletion Flow

**Files:**
- Component: `frontend/src/components/profile/ReadinessCheckpointsBlueprint.tsx`
- API: `worker/src/index.ts` (delete account route)

**Step 1: Click "Delete Account"**

Open confirmation modal

**Step 2: Verify confirmation required**

Should require typing "DELETE" or email

**Step 3: Test cancel flow**

Click cancel - account should remain

**Step 4: Create temporary test account for deletion**

Use signup to create `delete-me@example.com`

**Step 5: Delete the temporary account**

Confirm deletion

**Step 6: Verify account removed from database**

Query D1 - user should not exist

---

## Phase 2: Subscription & Billing Flow Audit

### Task 2.1: Test Stripe Checkout Flow

**Files:**
- Page: `frontend/src/pages/UpgradePage.tsx`
- API: `worker/src/index.ts` (create-checkout route)

**Step 1: Navigate to upgrade page**

`/upgrade`

**Step 2: Select Unlimited plan**

Click "Get Unlimited Access"

**Step 3: Verify Stripe checkout loads**

Should redirect to Stripe test checkout

**Step 4: Complete test payment**

Use Stripe test card: `4242 4242 4242 4242`

**Step 5: Verify redirect to success page**

Should show `/success?session_id=...`

**Step 6: Verify user upgraded in database**

```sql
SELECT plan, has_unlimited, stripe_subscription_id FROM users WHERE id='[user_id]'
```

---

### Task 2.2: Test Manage Subscription Portal

**Files:**
- Component: `frontend/src/components/CustomerPortal.tsx`
- API: `worker/src/index.ts` (subscription routes)

**Step 1: Navigate to profile page**

`/profile`

**Step 2: Click "Manage Subscription"**

Modal should open

**Step 3: Verify subscription details display**

- Plan name
- Price
- Status
- Renewal date

**Step 4: Test "Update Payment Method"**

Should open Stripe customer portal

**Step 5: Test "View Invoices"**

Should show billing history

**Step 6: Test "Cancel Subscription"**

Should show confirmation, then cancel at period end

---

### Task 2.3: Test Credit System

**Files:**
- API: `worker/src/index.ts` (credit routes)
- Context: Credit display across pages

**Step 1: Verify credit display in navbar**

Dashboard should show credit count

**Step 2: Test credit deduction on question view**

View a question - credits should decrease by 1

**Step 3: Test credit deduction on midterm generation**

Generate midterm - credits should decrease appropriately

**Step 4: Verify credit transaction logging**

```sql
SELECT * FROM credit_transactions WHERE user_id='[user_id]' ORDER BY created_at DESC
```

**Step 5: Test free user credit limit**

Create free account, verify limited to 5 credits/month

---

## Phase 3: Study Features Audit

### Task 3.1: Test Course Home Page

**Files:**
- Page: `frontend/src/pages/course/CourseHome.tsx`

**Step 1: Navigate to course home**

`/course/calc2`

**Step 2: Verify all 4 action cards render**

- Topic Analysis
- Practice Questions
- Exam Archive
- Practice Midterm

**Step 3: Test card hover states**

Should have engineering library hover effects

**Step 4: Test navigation from each card**

Each should route to correct page

---

### Task 3.2: Test Topic Analysis Pages

**Files:**
- Page: `frontend/src/pages/course/CourseAnalysis.tsx`
- Page: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Navigate to course analysis**

`/course/calc2/analysis`

**Step 2: Verify all topics display**

Should list all 8 sections (3.1-3.4, 3.7, 4.1-4.2, 4.5)

**Step 3: Click into a topic**

Navigate to topic detail page

**Step 4: Verify CODEX 14-element structure**

All sections should render:
1. Topic overview
2. Exam frequency
3. Recency weighting
4. Question pattern clusters
5. Typical question types
6. Difficulty distribution
7. Time expectations
8. Common tricks/pitfalls
9. Technique breakdown
10. Representative examples
11. Study strategy
12. Practice recommendations
13. Confidence checklist
14. Cross-topic links

**Step 5: Verify LaTeX renders correctly**

All math formulas should display properly

**Step 6: Test "Practice This Topic" button**

Should route to questions filtered by topic

---

### Task 3.3: Test Pattern Workbench (CRITICAL)

**Files:**
- Page: `frontend/src/pages/course/PatternWorkbench.tsx`
- Component: PatternCard, PatternTutor

**Step 1: Navigate to Pattern Workbench**

`/course/calc2/patterns`

**Step 2: Verify all 8 patterns load from API**

NOT hardcoded - should fetch from `/api/pattern-workbench/patterns`

**Step 3: Verify pattern cards render correctly**

Each should show:
- Pattern name
- Canonical form (LaTeX)
- Identification signals
- Difficulty badge

**Step 4: Click into a pattern**

**Step 5: CRITICAL: Verify step-by-step walkthrough uses real questions**

Current bug: Walkthrough references questions that don't exist

Check API response for `tutor_json` field - should contain valid question references

**Step 6: Verify all referenced questions exist**

For each question ID in walkthrough:
```sql
SELECT id FROM exam_questions WHERE id='[question_id]'
```

**Step 7: Fix any broken question references**

If questions don't exist:
- Update pattern_workbench_patterns table with valid question IDs
- OR remove reference from walkthrough
- OR create placeholder content

---

### Task 3.4: Test Technique Mastery Pages

**Files:**
- Page: `frontend/src/pages/course/TechniqueMastery.tsx`

**Step 1: Navigate to technique mastery**

`/course/calc2/techniques`

**Step 2: Verify techniques list from API**

Should fetch from `/api/user/technique-mastery`

**Step 3: Test technique practice flow**

Click technique → practice questions → mark mastered

**Step 4: Verify mastery status persists**

Refresh page - status should remain

---

### Task 3.5: Test Exam Archive

**Files:**
- Page: `frontend/src/pages/course/CourseArchive.tsx`

**Step 1: Navigate to exam archive**

`/course/calc2/archive`

**Step 2: Verify question browser loads**

Should show filterable question list

**Step 3: Test filters**

- Section filter
- Difficulty filter
- Topic filter
- Points filter

**Step 4: Click question to view**

Should show QuestionPage with:
- Question text (LaTeX)
- Solution steps
- Answer
- Source exam info

**Step 5: Verify credit deduction on view**

Credits should decrease by 1

---

### Task 3.6: Test Midterm Generator

**Files:**
- Page: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Navigate to midterm generator**

`/course/calc2/midterm`

**Step 2: Verify presets load**

Should show 6 smart presets

**Step 3: Test preset selection**

Click preset → should populate configuration

**Step 4: Test custom configuration**

Adjust sliders, verify question count updates

**Step 5: Generate midterm**

Click generate

**Step 6: Verify questions selected from database**

NOT hardcoded - should query `/api/midterm/generate`

**Step 7: Test midterm session persistence**

Refresh page during midterm - should restore progress

**Step 8: Complete midterm and verify scoring**

Submit answers, verify score calculation

---

## Phase 4: Demo Feature Removal

### Task 4.1: Identify All Demo Mode Code

**Files to Search:**
- `frontend/src/**/*.tsx`
- `frontend/src/**/*.ts`

**Step 1: Search for demo mode references**

```bash
grep -r "isDemoModeEnabled\|demo=true\|DEMO_" frontend/src/ --include="*.tsx" --include="*.ts"
```

**Step 2: List all demo mode usages**

Document each file using demo mode:
- ProfilePage.tsx
- CustomerPortal.tsx
- [others]

---

### Task 4.2: Remove Demo Mode from CustomerPortal

**Files:**
- Modify: `frontend/src/components/CustomerPortal.tsx`

**Step 1: Remove demo mode import**

```typescript
// REMOVE: import { isDemoModeEnabled } from '../lib/demoMode';
```

**Step 2: Remove DEMO_SUBSCRIPTION constant**

**Step 3: Remove demo mode conditional**

Simplify useEffect to always fetch real data

**Step 4: Update error handling**

If 401, show "Please sign in to manage subscription" message

---

### Task 4.3: Remove Demo Mode from ProfilePage

**Files:**
- Modify: `frontend/src/pages/ProfilePage.tsx`

**Step 1: Remove demo mode checks from data loading**

All API calls should use real endpoints, not demo mock data

**Step 2: Remove isDemo from useEffect dependencies**

**Step 3: Ensure 401 redirects to login**

If not authenticated, redirect to `/login`

---

### Task 4.4: Remove Demo Mode from Other Components

**Files:** [TBD based on grep results]

For each file using demo mode:
1. Remove demo imports
2. Remove demo constants/mock data
3. Remove demo conditionals
4. Keep only real API flows

---

### Task 4.5: Audit URL Params for Demo

**Files:**
- `frontend/src/lib/demoMode.ts`

**Step 1: Check if demo param bypasses auth**

Verify no security issues with `?demo=true`

**Step 2: Disable demo mode in production**

Add environment check:
```typescript
if (import.meta.env.PROD) return false;
```

---

## Phase 5: Frontend-Backend Alignment

### Task 5.1: Audit API Response Types

**Files:**
- `frontend/src/lib/api.ts`
- `frontend/src/types/*.ts`

**Step 1: Compare TypeScript types with API schema**

For each endpoint in `api.ts`, verify response types match worker API

**Step 2: Fix mismatched fields**

Common issues:
- Snake_case vs camelCase
- Optional vs required fields
- Number vs string types

---

### Task 5.2: Audit Error Handling

**Files:**
- All API call sites

**Step 1: Verify consistent error handling**

All API calls should:
- Catch errors
- Display user-friendly messages
- Handle 401 (redirect to login)
- Handle 404 (show not found)
- Handle 500 (show error apology)

**Step 2: Add ErrorApology component where missing**

Replace generic error messages with ErrorApology component

---

### Task 5.3: Audit Loading States

**Files:**
- All data-fetching pages

**Step 1: Verify loading skeletons exist**

Every page should show loading state while fetching

**Step 2: Ensure no "undefined" flash**

Data should be null-checked before rendering

---

## Phase 6: Visual Polish & Interaction Design

### Task 6.1: Apply Interaction Design Skill

**Skill:** @interaction-design

**Step 1: Audit all interactive elements**

- Buttons: hover, active, disabled states
- Cards: hover lift effects
- Inputs: focus states
- Links: underline animations

**Step 2: Add microinteractions**

- Button press effects (scale 0.98 on click)
- Card hover lift (y: -2, shadow increase)
- Focus ring animations
- Loading spinners

**Step 3: Ensure prefers-reduced-motion support**

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

---

### Task 6.2: Apply Vercel React Best Practices

**Skill:** @vercel-react-best-practices

**Step 1: Run performance audit**

Check for:
- Unnecessary re-renders
- Missing useMemo/useCallback
- Large bundle imports
- Waterfall API calls

**Step 2: Optimize data fetching**

- Parallelize independent API calls with Promise.all
- Add React.memo for expensive components
- Lazy load heavy components

---

### Task 6.3: Verify Responsive Design

**Step 1: Test mobile (375px)**

- All pages usable on small screens
- No horizontal scroll
- Touch targets >= 44px

**Step 2: Test tablet (768px)**

- Layout adapts appropriately
- Sidebars become drawers/hidden

**Step 3: Test desktop (1440px)**

- Max-width containers
- Comfortable line lengths

---

## Phase 7: Comprehensive Testing

### Task 7.1: End-to-End User Flow Test

**Flow:**
1. Sign up
2. Verify email (if required)
3. Login
4. Browse course home
5. View topic analysis
6. Practice questions
7. Generate midterm
8. Upgrade subscription
9. Manage subscription
10. Change password
11. Logout

**Verify:** No errors at any step

---

### Task 7.2: LaTeX Rendering Test

**Files:**
- `frontend/src/components/LatexRenderer.tsx`

**Step 1: Test complex formulas**

Navigate to questions with:
- Integrals: `\int x^2 e^{3x} dx`
- Fractions: `\frac{d}{dx}`
- Sums: `\sum_{n=1}^{\infty}`
- Limits: `\lim_{x \to 0}`

**Step 2: Verify no rendering errors**

Check console for KaTeX errors

**Step 3: Test fallback display**

If LaTeX fails, should show raw text

---

### Task 7.3: Accessibility Audit

**Skill:** @wcag-audit-patterns

**Step 1: Run automated audit**

Check for:
- Missing alt text
- Low contrast ratios
- Missing form labels
- Keyboard navigation issues

**Step 2: Manual keyboard test**

Navigate entire site using only Tab/Enter/Space

**Step 3: Screen reader test**

Verify semantic HTML and ARIA labels

---

## Phase 8: Final Verification & Launch Prep

### Task 8.1: Database Seeding Verification

**Step 1: Verify all questions seeded**

```sql
SELECT COUNT(*) FROM exam_questions;
```

Should be 33 questions

**Step 2: Verify all topics seeded**

```sql
SELECT COUNT(*) FROM topics WHERE course_id='calc2';
```

Should be 8 topics

**Step 3: Verify pattern workbench seeded**

```sql
SELECT COUNT(*) FROM pattern_workbench_patterns;
```

Should be 8 patterns

---

### Task 8.2: Environment Configuration

**Files:**
- `frontend/.env.production`
- `worker/wrangler.toml`

**Step 1: Verify API URL**

Production frontend should point to `https://arkived.clawdbotinstaller.workers.dev`

**Step 2: Verify Stripe keys**

Should use production Stripe keys (not test)

**Step 3: Verify D1 database ID**

Should point to production database

---

### Task 8.3: Deploy to Production

**Step 1: Deploy worker**

```bash
cd worker && wrangler deploy
```

**Step 2: Deploy frontend**

```bash
cd frontend && npm run build && npm run deploy
```

**Step 3: Verify production deployment**

Test critical flows on `https://arkived.org`

---

## Acceptance Criteria

### Must Have (Launch Blockers)
- [ ] User can sign up, login, logout
- [ ] User can view questions (credit system works)
- [ ] User can generate midterms
- [ ] Stripe checkout works
- [ ] Manage subscription works
- [ ] Pattern workbench shows real content
- [ ] All demo features removed
- [ ] No console errors
- [ ] Mobile responsive

### Should Have (Launch Day)
- [ ] Password change works
- [ ] Account deletion works
- [ ] All LaTeX renders correctly
- [ ] Loading states on all pages
- [ ] Error handling on all API calls

### Nice to Have (Post-Launch)
- [ ] Animations polished
- [ ] Accessibility AAA compliance
- [ ] Performance 90+ Lighthouse

---

## Agent Team Assignments

### Team Alpha: Auth & Billing
- Tasks: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 4.2, 4.3
- Focus: User auth flows, Stripe integration, demo removal

### Team Bravo: Study Features
- Tasks: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6
- Focus: Course pages, pattern workbench, midterm generator

### Team Charlie: Alignment & Polish
- Tasks: 5.1, 5.2, 5.3, 6.1, 6.2, 6.3
- Focus: API alignment, interactions, responsive design

### Team Delta: Testing & Launch
- Tasks: 7.1, 7.2, 7.3, 8.1, 8.2, 8.3
- Focus: E2E testing, accessibility, deployment

---

## Execution Command

After plan approval:
```
/arkived:work docs/plans/2026-02-17-pre-launch-hardening-plan.md --swarm
```
