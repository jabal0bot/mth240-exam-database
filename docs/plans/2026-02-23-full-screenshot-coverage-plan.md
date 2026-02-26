# Full Screenshot Coverage Plan - Phase 3

**Date:** 2026-02-23
**Goal:** Run all screenshot tests with fixed auth, analyze results, consolidate findings

## Test Coverage Summary

| Category | Test File | Tests | Desktop | Mobile | Total |
|----------|-----------|-------|---------|--------|-------|
| 01-auth | 4 files | 14 | 14 | 14 | 28 |
| 02-dashboard | dashboard-capture.spec.ts | 9 | 9 | 9 | 18 |
| 03-course-home | course-screenshots.spec.ts | 20 | 20 | 20 | 40 |
| 04-midterm-review | 2 files | 44 | 44 | 44 | 88 |
| 05-technique-mastery | technique-capture.spec.ts | 12 | 12 | 12 | 24 |
| **TOTAL** | **9 files** | **99** | **99** | **99** | **198** |

## Auth Fix Applied

All configs now use Playwright's `storageState` pattern:
- Setup project performs login once
- All test projects load auth from `playwright/.auth/user.json`
- No manual login in test files

## Execution Plan

### Phase 1: Capture (All Categories)
Run in order to reuse auth state:
1. Auth tests (public pages, no auth needed)
2. Dashboard tests (with auth)
3. Course-home tests (with auth)
4. Midterm tests (with auth)
5. Technique tests (with auth)

### Phase 2: Analysis
Spawn analysis agents for each category:
- analyze-auth-agent (28 screenshots)
- analyze-dashboard-agent (18 screenshots)
- analyze-course-agent (40 screenshots)
- analyze-midterm-agent (88 screenshots)
- analyze-technique-agent (24 screenshots)

### Phase 3: Consolidation
- consolidate-findings-agent merges all reports
- Creates master findings document
- Prioritizes issues by severity

## Success Criteria

- [ ] All 99 tests pass
- [ ] Screenshots show actual content (not login pages)
- [ ] Analysis reports completed for all 5 categories
- [ ] Master consolidation report created
- [ ] Critical issues documented with recommendations

## Command Reference

```bash
# Run all tests
cd /Users/muadhsambul/exam-prep-platform/frontend

# Auth tests (no setup needed)
npx playwright test --config=e2e/screenshot-capture/playwright.auth.config.ts

# Dashboard tests (with auth setup)
npx playwright test --config=e2e/screenshot-capture/playwright.dashboard.config.ts

# Course tests (with auth setup)
npx playwright test --config=e2e/screenshot-capture/playwright.course.config.ts

# Midterm tests (with auth setup)
npx playwright test --config=e2e/screenshot-capture/playwright.midterm.config.ts

# Technique tests (with auth setup)
npx playwright test --config=e2e/screenshot-capture/playwright.technique.config.ts
```

## Output Locations

All screenshots saved to:
- `test-results/01-auth/{desktop,mobile}/`
- `test-results/02-dashboard-profile/{desktop,mobile}/`
- `test-results/03-course-home/{desktop,mobile}/`
- `test-results/04-midterm-review/{desktop,mobile}/`
- `test-results/05-technique-mastery/{desktop,mobile}/`
