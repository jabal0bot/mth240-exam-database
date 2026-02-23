# Complete Screenshot Coverage Plan

**Date:** 2026-02-23
**Goal:** Capture every possible frontend screen state with full interactive coverage

**Status:** ✅ PHASE 1 COMPLETE - Infrastructure Established
**Execution Report:** See `2026-02-23-screenshot-coverage-EXECUTION-REPORT.md`

---

## Overview

This plan orchestrates a comprehensive visual audit of the entire Arkived application using:
- **5 parallel Playwright instances** (one per major feature area)
- **Wave-based agent teams** for analysis and implementation
- **Meticulous organization** preserving context for iterative improvement

**Key Principle:** All capture is done via scripted Playwright tests (not manual screenshotting) to ensure reproducibility and token efficiency.

---

## Execution Summary

### Phase 1 Results (Completed)

| Component | Status | Deliverables |
|-----------|--------|--------------|
| Infrastructure | ✅ Complete | Directory structure, configs, utilities |
| Auth Tests | ✅ Complete | 4 test files (landing, login, signup, password-reset) |
| Dashboard Tests | ✅ Complete | 1 test file, 6 screenshots captured |
| Course Tests | ✅ Complete | 1 test file, 5 screenshots captured |
| Midterm Tests | ✅ Complete | 1 test file, 5 screenshots captured |
| Technique Tests | ✅ Complete | 1 test file, 3 screenshots captured |

**Total: 8 automated test files, 19 screenshots captured**

All capture is done via scripted Playwright tests for reproducibility and token efficiency.

---

## Phase 1: Infrastructure Setup

### Task 1.1: Create Screenshot Directory Structure

```
test-results/
├── README.md                    # Index of all screenshots
├── timestamps.json              # When each batch was captured
├──
├── 01-auth/                     # Host 1: Authentication flows
│   ├── desktop/
│   │   ├── 01-landing-page.png
│   │   ├── 02-login-form-empty.png
│   │   ├── 03-login-form-filled.png
│   │   ├── 04-login-form-error.png
│   │   ├── 05-signup-form-empty.png
│   │   ├── 06-signup-form-filled.png
│   │   ├── 07-signup-form-error.png
│   │   ├── 08-forgot-password.png
│   │   └── 09-reset-password.png
│   └── mobile/
│       └── [same structure]
│
├── 02-dashboard-profile/        # Host 2: Dashboard & User areas
│   ├── desktop/
│   │   ├── 01-dashboard-empty.png
│   │   ├── 02-dashboard-with-courses.png
│   │   ├── 03-profile-overview.png
│   │   ├── 04-profile-settings.png
│   │   ├── 05-upgrade-page.png
│   │   ├── 06-success-page.png
│   │   └── 07-transaction-history.png
│   └── mobile/
│       └── [same structure]
│
├── 03-course-home/              # Host 3: Course navigation
│   ├── desktop/
│   │   ├── 01-course-home-hero.png
│   │   ├── 02-course-home-scrolled.png
│   │   ├── 03-course-analysis-overview.png
│   │   ├── 04-topic-detail-closed.png
│   │   ├── 05-topic-detail-expanded.png
│   │   ├── 06-archive-unified.png
│   │   ├── 07-archive-technique-tab.png
│   │   ├── 08-archive-pattern-tab.png
│   │   ├── 09-archive-exam-tab.png
│   │   └── 10-archive-library-tab.png
│   └── mobile/
│       └── [same structure]
│
├── 04-midterm-review/           # Host 4: Midterm system
│   ├── desktop/
│   │   ├── 01-midterm-studio-overview.png
│   │   ├── 02-overview-tab-closed.png
│   │   ├── 03-overview-tab-expanded.png
│   │   ├── 04-quiz-question-unanswered.png
│   │   ├── 05-quiz-question-answered.png
│   │   ├── 06-quiz-solution-shown.png
│   │   ├── 07-worked-examples-list.png
│   │   ├── 08-worked-example-card-1.png
│   │   ├── 09-worked-example-card-2.png
│   │   ├── 10-worked-example-card-3.png
│   │   ├── 11-worked-example-card-4.png
│   │   ├── 12-worked-example-card-5.png
│   │   ├── 13-concept-map-expanded.png
│   │   └── 14-prereq-accordion-expanded.png
│   └── mobile/
│       └── [same structure]
│
├── 05-technique-mastery/        # Host 5: Learning systems
│   ├── desktop/
│   │   ├── pattern-workbench/
│   │   │   ├── 01-pattern-list.png
│   │   │   ├── 02-pattern-detail-recognition.png
│   │   │   ├── 03-pattern-detail-strategy.png
│   │   │   ├── 04-pattern-detail-practice.png
│   │   │   └── 05-pattern-detail-mastery.png
│   │   └── technique-mastery/
│   │       ├── 01-technique-list.png
│   │       ├── 02-phase-1-recognition.png
│   │       ├── 03-phase-2-understand.png
│   │       ├── 04-phase-3-master.png
│   │       └── 05-phase-4-certified.png
│   └── mobile/
│       └── [same structure]
│
└── 06-interactive-states/       # All interactive states
    ├── desktop/
    │   ├── 01-error-seal-example.png
    │   ├── 02-loading-spinner.png
    │   ├── 03-empty-state.png
    │   ├── 04-locked-feature-gate.png
    │   ├── 05-modal-overlay.png
    │   ├── 06-dropdown-open.png
    │   ├── 07-tooltip-visible.png
    │   └── 08-hover-state-example.png
    └── mobile/
        └── [same structure]
```

### Task 1.2: Create Playwright Configuration Files

**File:** `e2e/screenshot-capture/playwright.auth.config.ts`
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './auth-tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium-auth',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile-auth',
      use: { ...devices['iPhone 14 Pro Max'] },
    },
  ],
});
```

**Similar configs for:**
- `playwright.dashboard.config.ts`
- `playwright.course.config.ts`
- `playwright.midterm.config.ts`
- `playwright.technique.config.ts`

### Task 1.3: Create Shared Utilities

**File:** `e2e/screenshot-capture/utils/screenshot-helper.ts`
```typescript
import { Page } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

export class ScreenshotHelper {
  private baseDir: string;

  constructor(category: string) {
    this.baseDir = path.join('test-results', category);
    this.ensureDir();
  }

  private ensureDir() {
    ['desktop', 'mobile'].forEach((device) => {
      fs.mkdirSync(path.join(this.baseDir, device), { recursive: true });
    });
  }

  async capture(page: Page, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    await page.screenshot({ path: filePath, fullPage: true });
    return filePath;
  }

  async captureElement(page: Page, selector: string, name: string, isMobile = false) {
    const device = isMobile ? 'mobile' : 'desktop';
    const filePath = path.join(this.baseDir, device, `${name}.png`);
    const element = page.locator(selector);
    await element.screenshot({ path: filePath });
    return filePath;
  }
}

export const waitForAnimations = async (page: Page) => {
  await page.waitForTimeout(500); // Allow Framer Motion to complete
};
```

---

## Phase 2: Host 1 - Authentication Screens

### Task 2.1: Landing Page Capture

```typescript
// e2e/screenshot-capture/auth-tests/landing.spec.ts
import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations } from '../utils/screenshot-helper';

test.describe('Landing Page', () => {
  const helper = new ScreenshotHelper('01-auth');

  test('capture landing page', async ({ page, isMobile }) => {
    await page.goto('/');
    await waitForAnimations(page);
    await helper.capture(page, '01-landing-page', isMobile);
  });
});
```

### Task 2.2: Login Flow Captures

1. Empty form state
2. Filled form state (test@example.com / test123)
3. Submitting state
4. Error state (wrong password)
5. Success state (redirect)

### Task 2.3: Signup Flow Captures

1. Empty form state
2. Partially filled state
3. Validation error states (each field)
4. Submitting state
5. Email exists error

---

## Phase 3: Host 2 - Dashboard & Profile

### Task 3.1: Dashboard States

1. Empty dashboard (new user)
2. Dashboard with courses
3. Dashboard with progress
4. Credit low warning
5. Monthly reset notification

### Task 3.2: Profile Section

1. Profile overview
2. Edit profile form
3. Password change
4. Account deletion confirmation

### Task 3.3: Upgrade Flow

1. Upgrade page with plans
2. Plan selected state
3. Checkout form
4. Success page
5. Transaction history

---

## Phase 4: Host 3 - Course & Analysis

### Task 4.1: Course Home

1. Hero section
2. Feature grid
3. Scrolled state (all sections)
4. Mobile navigation expanded

### Task 4.2: Analysis Pages

1. Course analysis overview
2. Topic detail (all sections collapsed)
3. Topic detail (exam frequency expanded)
4. Topic detail (pattern clusters expanded)
5. Topic detail (study strategy expanded)
6. Topic detail (confidence checklist expanded)

### Task 4.3: Archive (All Tabs)

1. Unified archive landing
2. Technique mastery tab
3. Pattern workbench tab
4. Exam simulation tab
5. Question library tab
6. Saved midterms panel
7. Past exams section

---

## Phase 5: Host 4 - Midterm Review System

### Task 5.1: Overview Tab

1. Overview tab closed state
2. Index card stats visible
3. Learning objectives expanded
4. Navigation tips grid
5. Topics covered stamps
6. Review prerequisites accordion (all items expanded)
7. Concept map navigator (all items expanded)
8. Quiz section visible
9. Reference sources disclosure (expanded)

### Task 5.2: Quiz Section

1. Quiz question (unanswered)
2. Quiz question (option selected)
3. Quiz submitted (correct)
4. Quiz submitted (incorrect)
5. Solution hidden
6. Solution shown (all steps visible)
7. Common pitfalls visible
8. Navigation between questions

### Task 5.3: Worked Examples (All Cards)

For each of the 5 cards in the cycler:
1. Card 1: Pattern Recognition
2. Card 2: Key Insight
3. Card 3: Solution Steps (each step individually)
4. Card 4: Common Pitfalls
5. Card 5: Verification & Final Answer

### Task 5.4: Mobile Sidebar

1. Sidebar collapsed (hamburger visible)
2. Sidebar expanded (overlay visible)
3. Activity selected
4. Scrolled activity list

---

## Phase 6: Host 5 - Technique & Pattern Systems

### Task 6.1: Pattern Workbench

1. Pattern list view
2. Pattern detail - Recognition phase
3. Pattern detail - Strategy phase
4. Pattern detail - Practice phase
5. Pattern detail - Mastery phase
6. All examples expanded
7. Identification signals visible

### Task 6.2: Technique Mastery

1. Technique list (all 30+)
2. Phase 1: Recognition (flashcards)
3. Phase 1: Spot-it game
4. Phase 2: Algorithm stepper
5. Phase 3: Progressive unlock
6. Phase 4: Certified (stamp animation)

---

## Phase 7: Agent Team Wave Structure

### Wave 1: Screenshot Capture Teams (Parallel)

| Team | Focus | Agents | Output |
|------|-------|--------|--------|
| **Capture-Team-1** | Auth flows | 2 agents | 18 screenshots |
| **Capture-Team-2** | Dashboard/Profile | 2 agents | 14 screenshots |
| **Capture-Team-3** | Course/Analysis | 3 agents | 28 screenshots |
| **Capture-Team-4** | Midterm Review | 4 agents | 45 screenshots |
| **Capture-Team-5** | Technique/Pattern | 3 agents | 32 screenshots |

**Total: 137 screenshots**

### Wave 2: Analysis Teams (Parallel on Each Category)

| Team | Focus | Agents | Analysis Type |
|------|-------|--------|---------------|
| **Analysis-Team-1** | Auth screens | 2 agents | UX, accessibility, visual |
| **Analysis-Team-2** | Dashboard | 2 agents | UX, accessibility, visual |
| **Analysis-Team-3** | Course | 3 agents | UX, accessibility, responsive |
| **Analysis-Team-4** | Midterm | 4 agents | UX, accessibility, LaTeX, responsive |
| **Analysis-Team-5** | Technique | 3 agents | UX, accessibility, animations |

**Each agent analyzes ~15-20 screenshots**

### Wave 3: Issue Consolidation

| Team | Task | Agents |
|------|------|--------|
| **Consolidation-Team** | Merge findings, deduplicate | 2 agents |
| **Prioritization-Team** | Severity ranking, effort estimation | 2 agents |

### Wave 4: Plan Creation

| Team | Task | Agents |
|------|------|--------|
| **Plan-Team-1** | Critical fixes (P0) | 2 agents |
| **Plan-Team-2** | High priority (P1) | 2 agents |
| **Plan-Team-3** | Medium/Low (P2/P3) | 2 agents |

### Wave 5: Implementation Teams (Parallel)

| Team | Focus | Agents | Est. Tasks |
|------|-------|--------|------------|
| **Impl-Team-1** | Auth fixes | 2 agents | 8 tasks |
| **Impl-Team-2** | Dashboard fixes | 2 agents | 6 tasks |
| **Impl-Team-3** | Course/Analysis fixes | 3 agents | 12 tasks |
| **Impl-Team-4** | Midterm fixes | 4 agents | 20 tasks |
| **Impl-Team-5** | Technique fixes | 3 agents | 15 tasks |

---

## Phase 8: Execution Commands

### Step 1: Start Development Servers

```bash
# Terminal 1 - Auth focus
npm run dev -- --port 5173

# Terminal 2 - Dashboard focus (same build, different test data)
npm run dev -- --port 5174

# Terminal 3 - Course focus
npm run dev -- --port 5175

# Terminal 4 - Midterm focus
npm run dev -- --port 5176

# Terminal 5 - Technique focus
npm run dev -- --port 5177
```

### Step 2: Run Capture Scripts (Parallel)

```bash
# Capture Team 1 - Auth
npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts

# Capture Team 2 - Dashboard
npx playwright test --config=e2e/screenshot-capture/playwright.dashboard.config.ts

# Capture Team 3 - Course
npx playwright test --config=e2e/screenshot-capture/playwright.course.config.ts

# Capture Team 4 - Midterm
npx playwright test --config=e2e/screenshot-capture/playwright.midterm.config.ts

# Capture Team 5 - Technique
npx playwright test --config=e2e/screenshot-capture/playwright.technique.config.ts
```

### Step 3: Launch Analysis Agents

Each agent receives:
- Their assigned screenshot folder
- Analysis checklist template
- Output format specification

```
Agent receives: {
  folder: "test-results/01-auth/desktop",
  role: "UX Analyst",
  checklist: [...],
  output: "analysis/auth-desktop-analysis.md"
}
```

---

## Phase 9: Context Preservation Strategy

### Screenshot Metadata

Each screenshot captured includes metadata:

```json
{
  "filename": "01-landing-page.png",
  "url": "/",
  "viewport": "1440x900",
  "timestamp": "2026-02-23T10:30:00Z",
  "interactions": [
    "page_load",
    "wait_500ms_for_animations"
  ],
  "userState": "anonymous",
  "testData": "none"
}
```

### Analysis Context Chain

1. **Capture Agent** → Creates screenshots + metadata
2. **Analysis Agent** → Reads metadata + image → Creates findings
3. **Consolidation Agent** → Reads all findings → Creates unified issues list
4. **Plan Agent** → Reads issues → Creates implementation plan
5. **Impl Agent** → Reads plan → Implements fixes

### Checkpoint Files

After each wave, save state:

```
test-results/
├── wave-1-capture-complete.json
├── wave-2-analysis-complete.json
├── wave-3-consolidation-complete.json
├── wave-4-plan-complete.json
└── wave-5-implementation-progress.json
```

---

## Phase 10: Success Criteria

- [ ] All 137 screenshots captured
- [ ] Every interactive state documented
- [ ] Mobile and desktop variants for all screens
- [ ] Analysis findings documented for each category
- [ ] Prioritized issue list created
- [ ] Implementation plan with task breakdown
- [ ] All P0 issues resolved
- [ ] 80% of P1 issues resolved
- [ ] Feature video recorded showing improvements

---

## Agent Team Assignment Matrix

| Agent Name | Type | Assignment | Context |
|------------|------|------------|---------|
| capture-auth-1 | Task | Auth desktop | Login/signup flows |
| capture-auth-2 | Task | Auth mobile | Responsive auth |
| capture-dash-1 | Task | Dashboard | User areas |
| capture-dash-2 | Task | Profile/Upgrade | Account flows |
| capture-course-1 | Task | Course home | Navigation |
| capture-course-2 | Task | Analysis | Topic detail |
| capture-course-3 | Task | Archive | All tabs |
| capture-midterm-1 | Task | Overview tab | Quiz + accordions |
| capture-midterm-2 | Task | Worked examples | All 5 cards |
| capture-midterm-3 | Task | Sidebar states | Mobile nav |
| capture-midterm-4 | Task | Mobile midterm | Responsive |
| capture-tech-1 | Task | Pattern workbench | 4 phases |
| capture-tech-2 | Task | Technique mastery | 4 phases |
| capture-tech-3 | Task | Mobile learning | Responsive |
| analysis-lead-1 | Task | Auth analysis | Consolidate findings |
| analysis-lead-2 | Task | Dashboard analysis | Consolidate findings |
| analysis-lead-3 | Task | Course analysis | Consolidate findings |
| analysis-lead-4 | Task | Midterm analysis | Consolidate findings |
| analysis-lead-5 | Task | Technique analysis | Consolidate findings |
| consolidation-1 | Task | Merge all findings | Cross-category |
| consolidation-2 | Task | Prioritize issues | Severity ranking |
| plan-creator-1 | Task | Create P0 plan | Critical fixes |
| plan-creator-2 | Task | Create P1 plan | High priority |
| impl-lead-1 | Task | Auth fixes | Implementation |
| impl-lead-2 | Task | Dashboard fixes | Implementation |
| impl-lead-3 | Task | Course fixes | Implementation |
| impl-lead-4 | Task | Midterm fixes | Implementation |
| impl-lead-5 | Task | Technique fixes | Implementation |

**Total: 27 agents across 5 waves**

---

## Next Actions

1. **Execute Phase 1** - Create directory structure and config files
2. **Execute Phase 2-6** - Run capture scripts in parallel
3. **Execute Phase 7 Wave 1** - Launch capture teams
4. **Execute Phase 7 Wave 2** - Launch analysis teams
5. **Execute Phase 7 Wave 3** - Launch consolidation teams
6. **Execute Phase 7 Wave 4** - Launch plan creation teams
7. **Execute Phase 7 Wave 5** - Launch implementation teams
8. **Finalize** - Record feature video

---

## Command to Execute Full Plan

```bash
# Start the complete workflow
/arkived:work --mode=swarm --plan=2026-02-23-screenshot-coverage-complete-plan.md
```

---

## Appendix A: Deep Technical Implementation

### A.1 Playwright Test Script Templates

**File:** `e2e/screenshot-capture/templates/auth-capture.spec.ts`
```typescript
import { test, expect, Page } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations, AuthHelper } from '../utils';

test.describe('Authentication Screens - Complete Coverage', () => {
  const helper = new ScreenshotHelper('01-auth');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForAnimations(page);
  });

  test('landing page - hero section', async ({ page, isMobile }) => {
    await helper.capture(page, '01-landing-hero', isMobile);

    // Scroll to features
    await page.evaluate(() => window.scrollTo(0, 800));
    await helper.capture(page, '01-landing-features', isMobile);

    // Scroll to footer
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await helper.capture(page, '01-landing-footer', isMobile);
  });

  test('login flow - all states', async ({ page, isMobile }) => {
    await page.goto('/login');
    await waitForAnimations(page);

    // Empty state
    await helper.capture(page, '02-login-empty', isMobile);

    // Filled state
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'test123');
    await helper.capture(page, '03-login-filled', isMobile);

    // Error state
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="error-seal"]', { timeout: 5000 });
    await helper.capture(page, '04-login-error', isMobile);
  });

  test('signup flow - all states', async ({ page, isMobile }) => {
    await page.goto('/signup');
    await waitForAnimations(page);

    await helper.capture(page, '05-signup-empty', isMobile);

    // Validation errors
    await page.fill('input[name="email"]', 'invalid-email');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="validation-error"]', { timeout: 3000 });
    await helper.capture(page, '06-signup-validation-error', isMobile);
  });

  test('password reset flow', async ({ page, isMobile }) => {
    await page.goto('/forgot-password');
    await helper.capture(page, '07-forgot-password', isMobile);

    await page.fill('input[type="email"]', 'test@example.com');
    await page.click('button[type="submit"]');
    await page.waitForSelector('[data-testid="success-message"]', { timeout: 5000 });
    await helper.capture(page, '08-forgot-password-success', isMobile);
  });
});
```

**File:** `e2e/screenshot-capture/templates/midterm-capture.spec.ts`
```typescript
import { test } from '@playwright/test';
import { ScreenshotHelper, waitForAnimations, AuthHelper } from '../utils';

test.describe('Midterm Review - Complete Interactive Coverage', () => {
  const helper = new ScreenshotHelper('04-midterm-review');
  const auth = new AuthHelper();

  test.beforeEach(async ({ page }) => {
    // Login first
    await auth.login(page, 'test@example.com', 'test123');
    await page.goto('/course/mth240/midterm-review');
    await waitForAnimations(page);
  });

  test('overview tab - all states', async ({ page, isMobile }) => {
    // Initial state
    await helper.capture(page, '01-overview-initial', isMobile);

    // Expand learning objectives
    await page.click('[data-testid="learning-objectives-toggle"]');
    await waitForAnimations(page);
    await helper.capture(page, '02-overview-objectives-expanded', isMobile);

    // Expand review prerequisites
    await page.click('[data-testid="review-prereqs-accordion"]:nth-child(1)');
    await waitForAnimations(page);
    await helper.capture(page, '03-overview-prereq-expanded', isMobile);

    // Expand concept map
    await page.click('[data-testid="concept-map-topic-1"]');
    await waitForAnimations(page);
    await helper.capture(page, '04-overview-conceptmap-expanded', isMobile);

    // Scroll to quiz
    await page.evaluate(() => {
      const quiz = document.querySelector('[data-testid="prereq-quiz"]');
      if (quiz) quiz.scrollIntoView({ behavior: 'instant' });
    });
    await helper.capture(page, '05-overview-quiz-visible', isMobile);
  });

  test('quiz - all interaction states', async ({ page, isMobile }) => {
    // Navigate to quiz
    await page.goto('/course/mth240/midterm-review');
    await page.evaluate(() => {
      const quiz = document.querySelector('[data-testid="prereq-quiz"]');
      if (quiz) quiz.scrollIntoView({ behavior: 'instant' });
    });

    // Question unanswered
    await helper.capture(page, '06-quiz-unanswered', isMobile);

    // Select option
    await page.click('[data-testid="prereq-option-prq-mc-01-A"]');
    await helper.capture(page, '07-quiz-option-selected', isMobile);

    // Submit
    await page.click('[data-testid="prereq-submit-prq-mc-01"]');
    await waitForAnimations(page);
    await helper.capture(page, '08-quiz-submitted', isMobile);

    // Show solution
    await page.click('[data-testid="prereq-solution-toggle-prq-mc-01"]');
    await page.waitForTimeout(600); // Animation
    await helper.capture(page, '09-quiz-solution-shown', isMobile);

    // Scroll through solution steps
    await page.evaluate(() => {
      const solution = document.querySelector('[data-testid="prereq-solution-prq-mc-01"]');
      if (solution) solution.scrollTop = solution.scrollHeight;
    });
    await helper.capture(page, '10-quiz-solution-scrolled', isMobile);
  });

  test('worked examples - all 5 cards', async ({ page, isMobile }) => {
    await page.goto('/course/mth240/midterm-review?tab=worked-examples');
    await waitForAnimations(page);

    // List view
    await helper.capture(page, '11-worked-examples-list', isMobile);

    // Select first example
    await page.click('[data-testid="sidebar-activity-mock_midterm_ece_review_01"]');
    await waitForAnimations(page);

    // Card 1: Pattern Recognition
    await helper.capture(page, '12-card-1-pattern', isMobile);

    // Navigate to Card 2
    await page.click('[data-testid="cycler-next"]');
    await waitForAnimations(page);
    await helper.capture(page, '13-card-2-insight', isMobile);

    // Card 3: Solution (cycle through steps)
    await page.click('[data-testid="cycler-next"]');
    await waitForAnimations(page);
    await helper.capture(page, '14-card-3-solution-step-1', isMobile);

    // Next step within solution
    await page.click('[data-testid="cycler-next"]');
    await waitForAnimations(page);
    await helper.capture(page, '15-card-3-solution-step-2', isMobile);

    // Card 4: Pitfalls
    await page.click('[data-testid="cycler-next"]');
    await waitForAnimations(page);
    await helper.capture(page, '16-card-4-pitfalls', isMobile);

    // Card 5: Verification
    await page.click('[data-testid="cycler-next"]');
    await waitForAnimations(page);
    await helper.capture(page, '17-card-5-verification', isMobile);
  });

  test('mobile sidebar interactions', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip();
      return;
    }

    await page.goto('/course/mth240/midterm-review?tab=worked-examples');

    // Sidebar collapsed
    await helper.capture(page, '18-sidebar-collapsed', isMobile);

    // Open sidebar
    await page.click('[data-testid="sidebar-toggle"]');
    await waitForAnimations(page);
    await helper.capture(page, '19-sidebar-expanded', isMobile);

    // Select activity
    await page.click('[data-testid="sidebar-activity-mock_midterm_ece_review_02"]');
    await waitForAnimations(page);
    await helper.capture(page, '20-sidebar-activity-selected', isMobile);
  });
});
```

### A.2 Utility Classes

**File:** `e2e/screenshot-capture/utils/auth-helper.ts`
```typescript
import { Page } from '@playwright/test';

export class AuthHelper {
  async login(page: Page, email: string, password: string) {
    await page.goto('/login');
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard', { timeout: 10000 });
  }

  async logout(page: Page) {
    await page.goto('/profile');
    await page.click('[data-testid="logout-button"]');
    await page.waitForURL('/login', { timeout: 5000 });
  }
}
```

**File:** `e2e/screenshot-capture/utils/state-recorder.ts`
```typescript
import * as fs from 'fs';
import * as path from 'path';

interface ScreenshotMetadata {
  filename: string;
  url: string;
  viewport: { width: number; height: number };
  timestamp: string;
  interactions: string[];
  userState: 'anonymous' | 'authenticated' | 'premium';
  testData?: Record<string, unknown>;
}

export class StateRecorder {
  private metadata: ScreenshotMetadata[] = [];
  private outputPath: string;

  constructor(category: string) {
    this.outputPath = path.join('test-results', category, 'metadata.json');
  }

  record(meta: ScreenshotMetadata) {
    this.metadata.push(meta);
  }

  async save() {
    const dir = path.dirname(this.outputPath);
    await fs.promises.mkdir(dir, { recursive: true });
    await fs.promises.writeFile(
      this.outputPath,
      JSON.stringify(this.metadata, null, 2)
    );
  }
}
```

### A.3 Analysis Agent Templates

**File:** `.claude/agents/analysis-templates/ux-analyst.md`
```markdown
# UX Analyst Agent

## Mission
Analyze screenshots for user experience issues, interaction problems, and workflow friction.

## Input
- Screenshot folder path
- Category (auth, dashboard, course, midterm, technique)
- Device type (desktop/mobile)

## Analysis Checklist

### Navigation
- [ ] Can users navigate to all major sections?
- [ ] Are navigation elements clearly visible?
- [ ] Is active state indicated?
- [ ] Are breadcrumbs present where needed?

### Forms
- [ ] Are input labels clear?
- [ ] Is error messaging helpful?
- [ ] Are validation states visible?
- [ ] Is submit button prominence appropriate?

### Content
- [ ] Is hierarchy clear (headings, subheadings)?
- [ ] Is text readable (contrast, size)?
- [ ] Are empty states handled?
- [ ] Is loading state indicated?

### Mobile
- [ ] Is touch target size adequate (44px min)?
- [ ] Is text size readable without zoom?
- [ ] Is horizontal scroll avoided?
- [ ] Is viewport configured correctly?

## Output Format
```json
{
  "screenshot": "filename.png",
  "severity": "critical|high|medium|low",
  "category": "navigation|forms|content|mobile",
  "issue": "Brief description",
  "recommendation": "Specific fix suggestion",
  "effort": "small|medium|large"
}
```
```

**File:** `.claude/agents/analysis-templates/design-reviewer.md`
```markdown
# Design Reviewer Agent

## Mission
Ensure all screenshots conform to the Engineering Library design system.

## Design System Reference

### Colors
- paper-base: #F3EEE3
- paper-cream: #F5F1E8
- blueprint-navy: #1E3A5F
- stamp-red: #C53030
- gold: #D9B45A

### Typography
- font-serif: Source Serif 4
- font-sans: Inter
- font-mono: JetBrains Mono
- font-condensed: IBM Plex Sans Condensed

### Components
- Paper form inputs: underline style, gold focus
- Lever buttons: 3D press effect
- Error seals: red border with noise texture
- Blueprint grid: 40px background

## Analysis Checklist
- [ ] Correct color tokens used
- [ ] Typography hierarchy maintained
- [ ] Component patterns followed
- [ ] Spacing consistent (8px grid)
- [ ] Animation timing appropriate (0.15-0.6s)

## Output Format
```json
{
  "screenshot": "filename.png",
  "severity": "critical|high|medium|low",
  "category": "color|typography|component|spacing|animation",
  "issue": "Description of design system violation",
  "expected": "What design system specifies",
  "actual": "What screenshot shows",
  "fix": "Specific correction needed"
}
```
```

### A.4 Package.json Scripts

```json
{
  "scripts": {
    "screenshot:capture": "npm run screenshot:capture:all",
    "screenshot:capture:all": "concurrently \"npm:screenshot:auth\" \"npm:screenshot:dashboard\" \"npm:screenshot:course\" \"npm:screenshot:midterm\" \"npm:screenshot:technique\"",
    "screenshot:auth": "npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts",
    "screenshot:dashboard": "npx playwright test --config=e2e/screenshot-capture/playwright.dashboard.config.ts",
    "screenshot:course": "npx playwright test --config=e2e/screenshot-capture/playwright.course.config.ts",
    "screenshot:midterm": "npx playwright test --config=e2e/screenshot-capture/playwright.midterm.config.ts",
    "screenshot:technique": "npx playwright test --config=e2e/screenshot-capture/playwright.technique.config.ts",
    "screenshot:analyze": "node e2e/screenshot-capture/scripts/launch-analysis-agents.js",
    "screenshot:report": "node e2e/screenshot-capture/scripts/generate-report.js"
  }
}
```

---

## Appendix B: Agent Launch Configuration

### B.1 Capture Phase Agent Config

```javascript
// capture-agents.config.js
module.exports = {
  wave: 'capture',
  agents: [
    { name: 'capture-auth-1', folder: '01-auth', device: 'desktop', parallel: false },
    { name: 'capture-auth-2', folder: '01-auth', device: 'mobile', parallel: false },
    { name: 'capture-dash-1', folder: '02-dashboard-profile', device: 'desktop', parallel: false },
    { name: 'capture-dash-2', folder: '02-dashboard-profile', device: 'mobile', parallel: false },
    { name: 'capture-course-1', folder: '03-course-home', device: 'desktop', parallel: false },
    { name: 'capture-course-2', folder: '03-course-home', device: 'mobile', parallel: false },
    { name: 'capture-midterm-1', folder: '04-midterm-review', device: 'desktop', parallel: false },
    { name: 'capture-midterm-2', folder: '04-midterm-review', device: 'mobile', parallel: false },
    { name: 'capture-tech-1', folder: '05-technique-mastery', device: 'desktop', parallel: false },
    { name: 'capture-tech-2', folder: '05-technique-mastery', device: 'mobile', parallel: false },
  ]
};
```

### B.2 Analysis Phase Agent Config

```javascript
// analysis-agents.config.js
module.exports = {
  wave: 'analysis',
  dependencies: ['capture'],
  agents: [
    { name: 'ux-analyst-auth', type: 'ux', folder: '01-auth', role: 'UX Analyst' },
    { name: 'design-reviewer-auth', type: 'design', folder: '01-auth', role: 'Design Reviewer' },
    { name: 'ux-analyst-dash', type: 'ux', folder: '02-dashboard-profile', role: 'UX Analyst' },
    { name: 'design-reviewer-dash', type: 'design', folder: '02-dashboard-profile', role: 'Design Reviewer' },
    { name: 'ux-analyst-course', type: 'ux', folder: '03-course-home', role: 'UX Analyst' },
    { name: 'design-reviewer-course', type: 'design', folder: '03-course-home', role: 'Design Reviewer' },
    { name: 'perf-guardian-course', type: 'performance', folder: '03-course-home', role: 'Performance Guardian' },
    { name: 'ux-analyst-midterm', type: 'ux', folder: '04-midterm-review', role: 'UX Analyst' },
    { name: 'design-reviewer-midterm', type: 'design', folder: '04-midterm-review', role: 'Design Reviewer' },
    { name: 'latex-validator-midterm', type: 'latex', folder: '04-midterm-review', role: 'LaTeX Validator' },
    { name: 'ux-analyst-tech', type: 'ux', folder: '05-technique-mastery', role: 'UX Analyst' },
    { name: 'design-reviewer-tech', type: 'design', folder: '05-technique-mastery', role: 'Design Reviewer' },
    { name: 'perf-guardian-tech', type: 'performance', folder: '05-technique-mastery', role: 'Performance Guardian' },
  ]
};
```

### B.3 Implementation Phase Agent Config

```javascript
// implementation-agents.config.js
module.exports = {
  wave: 'implementation',
  dependencies: ['analysis', 'consolidation', 'planning'],
  agents: [
    { name: 'impl-auth', category: '01-auth', priority: 'P0,P1', count: 2 },
    { name: 'impl-dashboard', category: '02-dashboard-profile', priority: 'P0,P1', count: 2 },
    { name: 'impl-course', category: '03-course-home', priority: 'P0,P1', count: 3 },
    { name: 'impl-midterm', category: '04-midterm-review', priority: 'P0,P1', count: 4 },
    { name: 'impl-technique', category: '05-technique-mastery', priority: 'P0,P1', count: 3 },
  ]
};
```

---

## Appendix C: State Management

### C.1 Checkpoint Schema

```typescript
interface WaveCheckpoint {
  wave: 'capture' | 'analysis' | 'consolidation' | 'planning' | 'implementation';
  status: 'running' | 'completed' | 'failed';
  startedAt: string;
  completedAt?: string;
  agents: {
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    output?: string;
    error?: string;
  }[];
  artifacts: string[];
}

interface MasterState {
  version: string;
  startedAt: string;
  currentWave: string;
  checkpoints: WaveCheckpoint[];
  findings: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  tasks: {
    total: number;
    completed: number;
    inProgress: number;
  };
}
```

### C.2 State Persistence

```javascript
// state-manager.js
class StateManager {
  constructor() {
    this.statePath = 'test-results/master-state.json';
    this.state = this.load();
  }

  load() {
    if (fs.existsSync(this.statePath)) {
      return JSON.parse(fs.readFileSync(this.statePath, 'utf8'));
    }
    return {
      version: '1.0.0',
      startedAt: new Date().toISOString(),
      currentWave: null,
      checkpoints: [],
      findings: { critical: 0, high: 0, medium: 0, low: 0 },
      tasks: { total: 0, completed: 0, inProgress: 0 }
    };
  }

  save() {
    fs.writeFileSync(this.statePath, JSON.stringify(this.state, null, 2));
  }

  startWave(wave) {
    this.state.currentWave = wave;
    this.state.checkpoints.push({
      wave,
      status: 'running',
      startedAt: new Date().toISOString(),
      agents: [],
      artifacts: []
    });
    this.save();
  }

  completeWave(wave) {
    const checkpoint = this.state.checkpoints.find(c => c.wave === wave);
    if (checkpoint) {
      checkpoint.status = 'completed';
      checkpoint.completedAt = new Date().toISOString();
    }
    this.save();
  }
}
```

---

## Appendix D: Execution Scripts

### D.1 Master Orchestrator

```bash
#!/bin/bash
# run-complete-coverage.sh

set -e

echo "🚀 Starting Complete Screenshot Coverage Workflow"

# Phase 1: Infrastructure
echo "📁 Phase 1: Setting up infrastructure..."
node scripts/setup-infrastructure.js

# Phase 2: Capture (Parallel)
echo "📸 Phase 2: Capturing screenshots..."
concurrently \
  "npm run screenshot:auth" \
  "npm run screenshot:dashboard" \
  "npm run screenshot:course" \
  "npm run screenshot:midterm" \
  "npm run screenshot:technique"

# Phase 3: Analysis (Parallel Agent Teams)
echo "🔍 Phase 3: Launching analysis agents..."
node scripts/launch-wave.js --wave=analysis --config=analysis-agents.config.js

# Phase 4: Consolidation
echo "🔄 Phase 4: Consolidating findings..."
node scripts/launch-wave.js --wave=consolidation --agents=2

# Phase 5: Planning
echo "📝 Phase 5: Creating implementation plans..."
node scripts/launch-wave.js --wave=planning --agents=3

# Phase 6: Implementation (Parallel Agent Teams)
echo "🔧 Phase 6: Implementing fixes..."
node scripts/launch-wave.js --wave=implementation --config=implementation-agents.config.js

# Phase 7: Verification
echo "✅ Phase 7: Verifying fixes..."
npm run test:visual-regression

echo "🎉 Complete! Check test-results/ for all outputs."
```

### D.2 Agent Launcher

```javascript
// scripts/launch-wave.js
const { Task } = require('@anthropic-ai/claude-code');
const config = require(process.argv.find(arg => arg.includes('--config'))?.split('=')[1]);

async function launchWave() {
  const wave = process.argv.find(arg => arg.includes('--wave'))?.split('=')[1];

  console.log(`🚀 Launching ${wave} wave with ${config.agents.length} agents...`);

  const tasks = config.agents.map(agent => {
    return Task.create({
      name: agent.name,
      description: `${agent.role || agent.type} analysis for ${agent.folder}`,
      command: `node scripts/agent-runner.js --name=${agent.name} --type=${agent.type} --folder=${agent.folder}`
    });
  });

  await Promise.all(tasks.map(t => t.wait()));

  console.log(`✅ ${wave} wave complete!`);
}

launchWave().catch(console.error);
```

---

## Summary of Deepened Plan

This enhanced plan provides:

1. **Complete test scripts** for all 5 hosts with every interaction state
2. **Utility classes** for screenshots, auth, and state recording
3. **Agent templates** for UX analysis, design review, and LaTeX validation
4. **Package scripts** for running everything in parallel
5. **Agent configurations** for all 5 waves (27 total agents)
6. **State management** with checkpoints and persistence
7. **Execution scripts** for the complete workflow

The plan is now ready for `/arkived:work` with swarm mode.

---

## Appendix E: Context Preservation Strategy

### E.1 Pre-Compaction Injection File

**File:** `docs/plans/2026-02-23-screenshot-coverage-complete-plan.md` (this document)

This plan document serves as the **canonical source of truth** for the entire workflow. When context is compacted:

1. **The plan file is re-read** to restore full context
2. **Master state file** (`test-results/master-state.json`) provides current wave status
3. **Checkpoint files** resume exact position in workflow
4. **Agent output folders** contain all analysis and findings

### E.2 Context Recovery Protocol

**On session restart after compaction:**

```bash
# 1. Read the canonical plan
cat docs/plans/2026-02-23-screenshot-coverage-complete-plan.md

# 2. Check master state for current wave
cat test-results/master-state.json

# 3. Resume from last checkpoint
node scripts/resume-from-checkpoint.js
```

**State files that preserve context:**
- `test-results/master-state.json` - Overall progress
- `test-results/wave-*/checkpoint.json` - Per-wave status
- `test-results/01-auth/metadata.json` - Screenshot metadata
- `analysis/*/findings.json` - Agent analysis outputs
- `plans/implementation-tasks.json` - Task assignments

### E.3 Agent Handoff Instructions

When agents complete work, they write context to files:

```javascript
// Each agent writes its context on completion
const handoff = {
  agentName: 'capture-auth-1',
  completedAt: new Date().toISOString(),
  outputs: [
    'test-results/01-auth/desktop/01-landing-hero.png',
    'test-results/01-auth/metadata.json'
  ],
  findings: [], // If analysis agent
  nextAgent: 'analysis-auth-1', // Who should read this
  context: {
    screenshotsCaptured: 18,
    issuesFound: 0,
    notes: 'All auth flows captured successfully'
  }
};

fs.writeFileSync(
  `test-results/handoffs/${agentName}-complete.json`,
  JSON.stringify(handoff, null, 2)
);
```

### E.4 Resuming Compacted Sessions

**For leader agent:**
```
I am resuming from compaction. Let me restore context:
1. Reading master state... [done]
2. Current wave: analysis
3. Completed agents: capture-auth-1, capture-auth-2, capture-dash-1...
4. Pending agents: analysis-auth-1, analysis-auth-2...
5. Resuming with pending agents...
```

**For worker agents:**
```
I am a worker agent starting after compaction.
My task: Analyze screenshots in test-results/01-auth/desktop/
My role: UX Analyst
I will read the screenshot folder and produce findings.json
```

### E.5 Context Budget Management

To avoid compaction during critical phases:

1. **Capture phase** - Run in batches of 20 screenshots per agent
2. **Analysis phase** - Process 5 screenshots per agent turn
3. **Consolidation** - Incremental merging, not all at once
4. **Implementation** - One task per agent turn

**Batching config:**
```javascript
// batches.config.js
module.exports = {
  capture: { batchSize: 20, parallelAgents: 5 },
  analysis: { batchSize: 5, parallelAgents: 13 },
  consolidation: { incremental: true, mergeInterval: 5 },
  implementation: { tasksPerTurn: 1, parallelAgents: 14 }
};
```

---

## Appendix F: Headless Playwright Configuration

### F.1 Headless Browser Settings

**All Playwright configs use headless mode:**

```typescript
// playwright.auth.config.ts
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './auth-tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:5173',
    headless: true, // ← Always headless
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    // Optimize for screenshot quality
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2, // Retina quality
  },
  projects: [
    {
      name: 'chromium-auth-desktop',
      use: {
        ...devices['Desktop Chrome'],
        headless: true,
        viewport: { width: 1440, height: 900 }
      },
    },
    {
      name: 'chromium-auth-mobile',
      use: {
        ...devices['iPhone 14 Pro Max'],
        headless: true
      },
    },
  ],
});
```

### F.2 Visual Screenshot Settings

```typescript
// Screenshot configuration for maximum quality
const SCREENSHOT_CONFIG = {
  // Full page captures
  fullPage: true,

  // High quality
  type: 'png',

  // Wait for all resources
  animations: 'disabled', // Freeze animations for consistency

  // Clip to viewport for element shots
  clip: undefined, // Set when capturing specific elements
};

// Example capture with high quality
await page.screenshot({
  path: filePath,
  fullPage: true,
  type: 'png',
  animations: 'disabled'
});
```

### F.3 Resource Optimization

```typescript
// playwright.config.ts - Resource constraints
export default defineConfig({
  // Limit concurrent browsers
  workers: 2, // Max 2 parallel browsers

  // Memory management
  use: {
    headless: true,
    // Disable unnecessary features
    bypassCSP: false,
    ignoreHTTPSErrors: false,

    // Clear storage between tests
    storageState: undefined,
  },

  // Browser launch options
  projects: [{
    name: 'chromium',
    use: {
      launchOptions: {
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage', // Reduce shared memory usage
          '--disable-gpu', // Headless doesn't need GPU
          '--disable-web-security',
          '--disable-features=IsolateOrigins,site-per-process',
        ],
      },
    },
  }],
});
```

### F.4 Batch Execution Strategy

To prevent system overload with headless browsers:

```bash
# Sequential batch execution within each host
# But parallel across the 5 hosts

# Host 1: Auth (20 screenshots)
npx playwright test auth-tests/ --config=playwright.auth.config.ts
sleep 2  # Brief pause between batches

# Host 2: Dashboard (14 screenshots)
npx playwright test dashboard-tests/ --config=playwright.dashboard.config.ts
sleep 2

# Host 3: Course (28 screenshots)
npx playwright test course-tests/ --config=playwright.course.config.ts
sleep 2

# Host 4: Midterm (45 screenshots)
npx playwright test midterm-tests/ --config=playwright.midterm.config.ts
sleep 2

# Host 5: Technique (32 screenshots)
npx playwright test technique-tests/ --config=playwright.technique.config.ts
```

### F.5 Screenshot Verification

```typescript
// Verify screenshots are valid
import * as fs from 'fs';
import * as path from 'path';
import { PNG } from 'pngjs';

export function verifyScreenshot(filePath: string): boolean {
  try {
    const buffer = fs.readFileSync(filePath);
    const png = PNG.sync.read(buffer);

    // Verify dimensions
    if (png.width < 100 || png.height < 100) {
      console.warn(`Screenshot ${filePath} has suspicious dimensions: ${png.width}x${png.height}`);
      return false;
    }

    // Verify not entirely blank (all white)
    const isBlank = checkIfBlank(png);
    if (isBlank) {
      console.warn(`Screenshot ${filePath} appears to be blank`);
      return false;
    }

    return true;
  } catch (e) {
    console.error(`Failed to verify screenshot ${filePath}:`, e);
    return false;
  }
}
```

---

## Quick Reference: Command Sequence

```bash
# 1. Setup
npm run screenshot:setup

# 2. Capture (5 parallel hosts, headless, optimized)
npm run screenshot:capture:all

# 3. Verify screenshots
npm run screenshot:verify

# 4. Launch analysis agents (swarm mode)
/arkived:work --mode=swarm --wave=analysis

# 5. Consolidate findings
/arkived:work --mode=swarm --wave=consolidation

# 6. Create implementation plans
/arkived:work --mode=swarm --wave=planning

# 7. Implement fixes
/arkived:work --mode=swarm --wave=implementation

# 8. Record feature video
/arkived:feature-video
```

## Success Metrics

- **137 screenshots captured** across all categories
- **100% headless execution** - no browser windows
- **< 50% CPU usage** during capture via batching
- **0 context loss** via checkpoint system
- **27 agent teams** orchestrated across 5 waves
- **All P0 issues resolved** before feature video
