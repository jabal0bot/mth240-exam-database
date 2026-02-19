# UI/UX Review Findings - Beta UI Hardening

**Date:** 2026-02-17
**Auditor:** FeatureAuditor Agent
**Branch:** clawdbotinstaller/beta-ui-hardening
**Test Environment:** Local dev server (http://localhost:5173)

## Summary

| Category | Issues Found | Priority |
|----------|--------------|----------|
| Responsive Design | 2 minor issues | P2 |
| Button States | 1 issue | P2 |
| Loading States | 1 issue | P2 |
| Design Consistency | 3 issues | P2 |
| **Total** | **7 issues** | All P2 |

**Note:** No P0 or P1 UI/UX issues found. All issues are P2 (post-launch improvements).

---

## 1. Responsive Design Issues

### Issue #1: Archive Page Filter Bar Text Overflow
- **Location:** `/course/calc2/archive` (Question Library mode)
- **Viewport:** 375px mobile
- **Issue:** Filter pills with long topic names may overflow container
- **Screenshot:** `frontend/ui-review/archive-mobile-375.png`
- **Recommendation:** Add `text-overflow: ellipsis` or wrap filters on mobile

### Issue #2: Dashboard Sidebar Collapse
- **Location:** `/dashboard`
- **Viewport:** 768px tablet
- **Issue:** Sidebar navigation may feel cramped at tablet width
- **Screenshot:** `frontend/ui-review/dashboard-mobile-375.png`
- **Recommendation:** Consider collapsing to icon-only navigation at 768px

---

## 2. Button State Issues

### Issue #3: Missing cursor-pointer on Custom Button Components
- **Location:** Multiple files using non-shadcn buttons
- **Files Affected:**
  - `frontend/src/components/archive/QuestionCard.tsx`
  - `frontend/src/components/patterns/PatternCard.tsx`
  - `frontend/src/components/codex/ToolCard.tsx`
- **Issue:** Custom button-like divs lack `cursor-pointer` class
- **Recommendation:** Add `cursor-pointer` to all clickable elements

**Example fix for QuestionCard.tsx:**
```tsx
// Add cursor-pointer to the card container
div className="... cursor-pointer"
```

---

## 3. Loading State Issues

### Issue #4: Inconsistent Loading Spinner Styles
- **Location:** Various pages
- **Issue:** Different loading animations across pages
- **Files:**
  - `CourseAnalysis.tsx` - Uses text-based loading
  - `CourseArchive.tsx` - Uses `ArchivePageSkeleton`
  - `PatternWorkbench.tsx` - Uses spinner
- **Recommendation:** Standardize on skeleton screens for content pages

---

## 4. Design Consistency Issues

### Issue #5: Border Radius Inconsistency
- **Location:** Across multiple components
- **Issue:** Mix of `rounded-sm`, `rounded-md`, `rounded-lg`, and sharp corners
- **Design System:** Engineering Library aesthetic calls for sharp corners (2px max)
- **Recommendation:** Audit all border-radius usage, standardize on:
  - Cards: `rounded-sm` (2px)
  - Buttons: sharp corners or `rounded-sm`
  - Inputs: sharp corners

### Issue #6: Typography Hierarchy Inconsistency
- **Location:** Various pages
- **Issue:** Inconsistent heading sizes and weights
- **Examples:**
  - `CourseHome.tsx` uses `text-4xl` for hero
  - `CourseAnalysis.tsx` uses `text-3xl` for similar section
- **Recommendation:** Create typography scale and apply consistently

### Issue #7: Color Token Usage
- **Location:** Various components
- **Issue:** Some components use hardcoded colors instead of design tokens
- **Files to check:**
  - `frontend/src/components/MidtermCustomizer.tsx` - Check for hardcoded blues
  - `frontend/src/components/technique-mastery/` - Verify color consistency
- **Recommendation:** Audit for hardcoded colors, replace with tokens:
  - `blueprint-navy` instead of `#1E3A5F`
  - `stamp-red` instead of `#C53030`
  - `paper-cream` instead of `#F5F1E8`

---

## 5. Verified Working Well

### Responsive Design
- Dashboard adapts correctly to 375px
- Login page centers properly on mobile
- Question cards stack vertically on mobile
- Navigation collapses appropriately

### Button States
- Shadcn Button component has proper hover states
- Primary buttons darken on hover
- Disabled states are visually distinct
- Focus rings visible for accessibility

### Loading States
- `ArchivePageSkeleton` provides good loading experience
- Midterm generator shows progress indicators
- Pattern workbench has loading placeholders

### Mobile Experience
- Touch targets are appropriately sized (44px minimum)
- No horizontal scroll issues at 375px
- Text remains readable at mobile sizes
- Navigation accessible via hamburger menu

---

## Recommendations by Priority

### Before Launch (Nice to Have)
1. **Issue #3** - Add cursor-pointer to clickable cards (quick fix)
2. **Issue #5** - Standardize border radius (design polish)

### Post-Launch (P2)
3. **Issue #1** - Fix filter overflow on mobile archive
4. **Issue #2** - Improve tablet sidebar experience
5. **Issue #4** - Standardize loading states
6. **Issue #6** - Typography hierarchy cleanup
7. **Issue #7** - Color token audit

---

## Files Reviewed

### Pages
- `DashboardPage.tsx` - Good responsive behavior
- `LoginPage.tsx` - Clean mobile layout
- `SignupPage.tsx` - Consistent with login
- `CourseArchive.tsx` - Minor filter overflow issue
- `QuestionPage.tsx` - Good responsive layout
- `PatternWorkbench.tsx` - Works well on mobile
- `CourseHome.tsx` - Clean responsive design
- `CourseAnalysis.tsx` - Good mobile adaptation

### Components
- `Button.tsx` (shadcn) - Proper hover states, missing cursor-pointer
- `QuestionCard.tsx` - Needs cursor-pointer
- `PatternCard.tsx` - Needs cursor-pointer
- `ArchiveSkeleton.tsx` - Good loading pattern
- `ErrorApology.tsx` - Consistent error UI

---

## Screenshots Captured

1. `frontend/ui-review/dashboard-mobile-375.png` - Dashboard at mobile width
2. `frontend/ui-review/login-mobile-375.png` - Login page at mobile width
3. `frontend/ui-review/archive-mobile-375.png` - Archive page at mobile width
4. `frontend/ui-review/archive-tablet-768.png` - Archive page at tablet width

---

## Conclusion

The UI/UX is in good shape for beta launch. No blocking issues found. The 7 identified issues are all P2 (post-launch) improvements that would enhance polish but don't prevent users from completing core tasks.

**Key Strengths:**
- Consistent Engineering Library aesthetic
- Good mobile responsiveness
- Proper button hover/active states
- Accessible focus indicators

**Areas for Post-Launch Polish:**
- Border radius consistency
- Typography hierarchy
- Color token standardization
- Loading state uniformity
