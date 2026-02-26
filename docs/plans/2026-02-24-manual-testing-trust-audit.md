# Manual Testing & Trust Audit Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Conduct comprehensive manual testing of Arkived exam prep platform using agent teams to identify trust-decreasing issues (poor formatting, bad LaTeX, DB text errors) and validate Stripe checkout flow from a broke student perspective.

**Architecture:** Browser-based manual testing using agent swarms to simulate real user journeys through Technique Mastery, Pattern Workbench, Topic Analysis, Midterm Practice, and Question Library. Each agent tests as a specific persona (broke student, premium user, struggling learner) to uncover UX friction and trust issues.

**Tech Stack:** Playwright MCP, Chrome DevTools MCP, Agent teams, Manual validation

---

## Prerequisites

- [ ] Frontend running at http://localhost:5173
- [ ] Backend running (wrangler dev)
- [ ] Test account: test@example.com / test123
- [ ] Stripe test mode enabled
- [ ] Agent teams configured

---

## Phase 1: Agent Team Setup & Environment Validation

### Task 1: Verify Environment Readiness

**Step 1: Check frontend is running**

Navigate to: http://localhost:5173

Expected: Landing page loads with "Engineering Library" aesthetic
Look for: Paper-cream background, blueprint-navy text, no console errors

**Step 2: Check backend connectivity**

Navigate to: http://localhost:5173/login
Try logging in with test@example.com / test123

Expected: Successful login, redirects to dashboard
Look for: No API errors in console, auth token set

**Step 3: Verify Stripe test keys**

Navigate to: http://localhost:5173/upgrade

Expected: Pricing page loads with "Monthly" and "Annual" options
Look for: Stripe publishable key loaded (check console for stripe errors)

---

## Phase 2: Trust Audit - Content Quality Testing

### Task 2: Technique Mastery - Content Quality Check

**Files to examine:**
- `frontend/src/data/techniqueMetadata.ts` - Technique definitions
- `frontend/src/components/technique-mastery/` - UI components
- `frontend/src/pages/course/TechniqueMastery.tsx` - Main page

**Agent Assignment:** Content Auditor Agent

**Test Steps:**

1. Navigate to: http://localhost:5173/course/technique-mastery
2. Select a random technique (e.g., "Integration by Parts")

**Check for trust issues:**
- [ ] **LaTeX Rendering:** All math formulas render correctly (no raw \int, \frac visible)
- [ ] **Text Alignment:** No awkward line breaks in the middle of math expressions
- [ ] **DB Content Issues:** Check if any technique descriptions show `[object Object]` or raw JSON
- [ ] **Missing Content:** Verify all 4 phases have content (Learn → Guided → Practice → Mastery)
- [ ] **Placeholder Text:** Look for "Lorem ipsum", "TODO", or empty sections

**Document findings in:** `test-results/technique-mastery-trust-issues.md`

---

### Task 3: Pattern Workbench - Pattern Quality Check

**Files to examine:**
- `frontend/src/data/patterns.json` - Pattern definitions
- `frontend/src/components/pattern-workbench/` - UI components
- `frontend/src/pages/course/PatternWorkbench.tsx` - Main page

**Agent Assignment:** Pattern Tester Agent

**Test Steps:**

1. Navigate to: http://localhost:5173/course/pattern-workbench
2. Select a random pattern category
3. Work through the 4-phase flow

**Check for trust issues:**
- [ ] **Pattern Examples:** Do all examples have properly formatted LaTeX?
- [ ] **Progressive Disclosure:** Does content unlock properly between phases?
- [ ] **Visual Clarity:** Are pattern diagrams clear and not pixelated?
- [ ] **Math Consistency:** Do formulas match the pattern descriptions?

**Document findings in:** `test-results/pattern-workbench-trust-issues.md`

---

### Task 4: Topic Analysis (CODEX) - 14-Element Briefing

**Files to examine:**
- `frontend/src/components/TopicBriefing/` - CODEX components
- `frontend/src/pages/course/TopicAnalysisDetail.tsx` - Detail page

**Agent Assignment:** CODEX Reviewer Agent

**Test Steps:**

1. Navigate to: http://localhost:5173/course/analysis
2. Select any chapter/topic
3. Review the 14-element CODEX briefing

**Check for trust issues:**
- [ ] **All 14 Elements Present:** Verify no missing sections
- [ ] **LaTeX in Briefings:** Math renders correctly in quick reference cards
- [ ] **Typography Consistency:** Headers, body text, and math have proper hierarchy
- [ ] **Navigation:** Can navigate between all 14 elements smoothly?
- [ ] **Mobile Rendering:** Elements don't overflow on smaller screens

**Document findings in:** `test-results/codex-trust-issues.md`

---

### Task 5: Question Library/Archive - Database Content Audit

**Files to examine:**
- `frontend/src/components/archive/` - Archive components
- `frontend/src/pages/course/CourseArchive.tsx` - Main archive page

**Agent Assignment:** Content Database Auditor Agent

**Test Steps:**

1. Navigate to: http://localhost:5173/course/archive
2. Switch between all 3 modes (Browse, Practice, Exam)
3. Open 10+ random questions

**Check for trust issues:**
- [ ] **Question Text:** No `[object Object]`, `undefined`, or raw JSON
- [ ] **LaTeX Integrity:** All math expressions render (check fractions, integrals, summations)
- [ ] **Answer Choices:** Properly formatted, no truncation
- [ ] **Solution Explanations:** Step-by-step solutions have correct math formatting
- [ ] **Images:** Any diagrams load properly (not broken links)

**Document findings in:** `test-results/archive-trust-issues.md`

---

### Task 6: Midterm Practice - Session Flow

**Files to examine:**
- `frontend/src/components/MidtermReview/` - Review components
- `frontend/src/pages/course/CourseMidterm.tsx` - Active session
- `frontend/src/lib/midterm*.ts` - Logic modules

**Agent Assignment:** Midterm Tester Agent

**Test Steps:**

1. Navigate to: http://localhost:5173/course/midterm
2. Start a new practice midterm
3. Answer 5-10 questions (mix of correct and incorrect)
4. Complete and review results

**Check for trust issues:**
- [ ] **Timer Display:** Formatted correctly (MM:SS)
- [ ] **Question Navigation:** Can jump between questions?
- [ ] **Answer Persistence:** Answers saved when navigating away?
- [ ] **Results Page:** Score calculation is clear and correct
- [ ] **Review Mode:** Explanations show proper LaTeX

**Document findings in:** `test-results/midterm-trust-issues.md`

---

## Phase 3: Broke Student Persona - Subscription Flow

### Task 7: Free User Experience - Friction Points

**Agent Assignment:** Broke Student Persona Agent

**Scenario:** You have $20 in your bank account. You're struggling with Calculus 2 and found this platform. Test if you'd actually pay.

**Test Steps:**

1. **Landing Page First Impression**
   - Navigate to: http://localhost:5173/
   - **Check:** Does it immediately communicate value?
   - **Check:** Is pricing transparent or hidden behind "Upgrade" buttons?
   - **Check:** Any typos or grammar issues that scream "scam"?

2. **Free Content Exploration**
   - Try accessing: http://localhost:5173/course/technique-mastery
   - **Check:** As a free user, what content is locked vs unlocked?
   - **Check:** Is the paywall message respectful or aggressive?
   - **Check:** Can you see enough free content to evaluate quality?

3. **Value Proposition Clarity**
   - Navigate to: http://localhost:5173/upgrade
   - **Check:** Is the pricing clear ($X/month)?
   - **Check:** Any hidden fees mentioned?
   - **Check:** Refund policy visible?

**Document findings in:** `test-results/broke-student-friction.md`

---

### Task 8: Stripe Checkout - Trust & UX Audit

**Agent Assignment:** Checkout Flow Tester Agent

**Test Steps:**

1. **Pricing Page Analysis**
   - Navigate to: http://localhost:5173/upgrade
   - **Check:** SSL padlock visible in browser
   - **Check:** No mixed content warnings (check console)
   - **Check:** Pricing matches what you saw in marketing

2. **Checkout Initiation**
   - Click "Upgrade" or "Subscribe"
   - **Check:** Stripe.js loads (check network tab)
   - **Check:** No sketchy redirects to external domains

3. **Stripe Payment Form**
   - **Check:** Stripe branding visible (trusted payment processor)
   - **Check:** Form fields properly labeled
   - **Check:** Error messages are helpful, not scary

4. **Test Card Flow**
   Use Stripe test cards:
   - Success: `4242 4242 4242 4242`
   - Decline: `4000 0000 0000 0002`

   **Check:** Success case redirects properly
   **Check:** Decline case shows helpful error (not scary red alert)

5. **Post-Purchase Experience**
   - **Check:** Clear confirmation message
   - **Check:** Immediate access to premium features
   - **Check:** No "processing, wait 24 hours" messages

**Document findings in:** `test-results/stripe-checkout-trust.md`

---

## Phase 4: LaTeX-Specific Quality Audit

### Task 9: Math Rendering Comprehensive Check

**Agent Assignment:** LaTeX Quality Auditor Agent

**Common LaTeX Issues to Find:**

1. **Inline Math:** `$...$` expressions
   - Check: `frontend/src/components/technique-mastery/`
   - Look for: Variables like `$x$`, `$dx$`, simple expressions

2. **Display Math:** `$$...$$` or `\[...\]`
   - Check: Complex equations, integrals, summations
   - Look for: `\int`, `\sum`, `\frac`, `\lim`

3. **Special Characters:**
   - Greek letters: `\alpha`, `\beta`, `\theta`, `\pi`
   - Operators: `\cdot`, `\times`, `\pm`, `\infty`
   - Relations: `\leq`, `\geq`, `\neq`, `\approx`

4. **Environments:**
   - `align`, `equation`, `cases` for piecewise functions

**Test Locations:**
- [ ] Technique Mastery → All 4 phases
- [ ] Pattern Workbench → Pattern examples
- [ ] Topic Analysis → Quick reference cards
- [ ] Question Library → Question text + solutions
- [ ] Midterm → All questions

**Document findings in:** `test-results/latex-rendering-issues.md`

---

## Phase 5: Cross-Agent Review & Synthesis

### Task 10: Compile Trust Issues Report

**Agent Assignment:** Report Synthesizer Agent

**Steps:**

1. Collect all findings from:
   - `test-results/technique-mastery-trust-issues.md`
   - `test-results/pattern-workbench-trust-issues.md`
   - `test-results/codex-trust-issues.md`
   - `test-results/archive-trust-issues.md`
   - `test-results/midterm-trust-issues.md`
   - `test-results/broke-student-friction.md`
   - `test-results/stripe-checkout-trust.md`
   - `test-results/latex-rendering-issues.md`

2. Categorize issues by severity:
   - **CRITICAL:** Would prevent purchase (payment broken, major errors)
   - **HIGH:** Significant trust decrease (bad LaTeX, missing content)
   - **MEDIUM:** UX friction (confusing navigation, slow loading)
   - **LOW:** Polish issues (minor typos, spacing)

3. Generate consolidated report:
   - `test-results/trust-audit-final-report.md`

---

## Execution Command Reference

### Start Frontend
```bash
cd /Users/muadhsambul/exam-prep-platform/frontend
npm run dev
```

### Start Backend
```bash
cd /Users/muadhsambul/exam-prep-platform/worker
wrangler dev
```

### Launch Agent Teams
```bash
# Use Task tool to spawn parallel agents for each testing area
```

---

## Success Criteria

- [ ] All 5 feature areas tested (Technique, Pattern, CODEX, Archive, Midterm)
- [ ] Stripe checkout flow fully validated
- [ ] Broke student persona documented
- [ ] At least 50 questions checked for LaTeX quality
- [ ] Trust issues categorized and documented
- [ ] Final report generated

---

## Output Files

| File | Purpose |
|------|---------|
| `test-results/technique-mastery-trust-issues.md` | Technique Mastery findings |
| `test-results/pattern-workbench-trust-issues.md` | Pattern Workbench findings |
| `test-results/codex-trust-issues.md` | CODEX briefing findings |
| `test-results/archive-trust-issues.md` | Question Library findings |
| `test-results/midterm-trust-issues.md` | Midterm Practice findings |
| `test-results/broke-student-friction.md` | Subscription UX findings |
| `test-results/stripe-checkout-trust.md` | Payment flow findings |
| `test-results/latex-rendering-issues.md` | Math quality findings |
| `test-results/trust-audit-final-report.md` | Consolidated report |

---

## Next Steps

After this plan completes:
1. Review `trust-audit-final-report.md`
2. Prioritize critical and high-severity issues
3. Create fix tickets for development team
4. Re-test after fixes deployed
