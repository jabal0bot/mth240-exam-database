---
title: Scroll Changes - Session Context Document
description: Session notes for landing page scroll optimization and GSAP ScrollTrigger fixes
category: session
session_name: scroll change
date: 2026-02-09
project: Arkived (Exam Prep Platform)
working_directory: /Users/muadhsambul/exam-prep-platform/frontend
archived_from: /scroll changes.md
---

# Scroll Changes - Session Context Document

**Session Name:** scroll change
**Date:** 2026-02-09
**Project:** Arkived (Exam Prep Platform)
**Working Directory:** /Users/muadhsambul/exam-prep-platform/frontend

---

## Overview

This session focused on fixing landing page issues and optimizing scroll smoothness for the GSAP ScrollTrigger animations.

---

## Phase 1: Landing Page Fixes

### Issues Addressed
1. Grid patterns mismatched between sections
2. "Show hint" button not working
3. Quick practice card not covering "8 min" stamp from previous section
4. Scroll distance between featured problem and quick problem felt too long

### Files Modified

#### 1. `src/index.css` (Already Fixed)
**Change:** Grid pattern alignment
```css
.graph-paper {
  background-position: 0 0;  /* Changed from 'center center' */
}
```
**Purpose:** Ensures consistent grid alignment across all sections

---

#### 2. `src/sections/QuestionSpotlight.tsx`

**Change A:** Newline regex for hint functionality (Line ~234, ~241)
```typescript
// Before:
question.solution_steps?.split('\n')

// After:
question.solution_steps?.split(/\r?\n/)
```

**Change B:** ScrollTrigger configuration (Lines 67-77)
```typescript
const scrollTl = gsap.timeline({
  scrollTrigger: {
    trigger: section,
    start: 'top top',
    end: '+=140%',
    pin: true,
    scrub: true,           // Changed from 0.6
    anticipatePin: 1,      // Added
    fastScrollEnd: true,   // Added
  },
});
```

**Change C:** GPU acceleration (Line 142, Line 192)
```tsx
{/* Left text block */}
<div ref={textBlockRef} className="lg:max-w-sm lg:pt-8 will-change-transform">

{/* Right math card */}
<div ref={cardRef} className="... will-change-transform">
```

---

#### 3. `src/sections/TopicDeepDive.tsx`

**Change A:** Added solid background to cover previous section (Lines 202-206)
```tsx
{/* Solid background to cover previous section */}
<div className="absolute inset-0 bg-paper-cream" />

{/* Graph paper background */}
<div className="absolute inset-0 graph-paper" />
```

**Change B:** Added z-10 to container (Line 208)
```tsx
<div className="w-full px-8 lg:px-[8vw] relative z-10">
```

**Change C:** Newline regex for hint functionality (Lines 265, 347)
```typescript
// Before:
quickQuestion.solution_steps.split('\n')
examQuestion.solution_text.split('\n')

// After:
quickQuestion.solution_steps.split(/\r?\n/)
examQuestion.solution_text.split(/\r?\n/)
```

**Change D:** ScrollTrigger configuration (Lines 78-88)
```typescript
const scrollTl = gsap.timeline({
  scrollTrigger: {
    trigger: section,
    start: 'top top',
    end: '+=130%',
    pin: true,
    scrub: true,           // Changed from 0.6
    anticipatePin: 1,      // Added
    fastScrollEnd: true,   // Added
  },
});
```

**Change E:** GPU acceleration (Lines 214, 244, 290)
```tsx
{/* Background word */}
<div ref={bgWordRef} className="... will-change-transform">

{/* Left card */}
<div ref={leftCardRef} className="... will-change-transform">

{/* Right card */}
<div ref={rightCardRef} className="... will-change-transform">
```

---

#### 4. `tailwind.config.js` (Already Present)
**Configuration:** Custom z-index values (Lines 90-93)
```javascript
zIndex: {
  '60': '60',
  '70': '70',
},
```
**Purpose:** Enables z-60 and z-70 classes for proper section layering

---

#### 5. `src/pages/LandingPage.tsx` (Reference Only - No Changes)
**Existing z-index structure:**
```tsx
<HeroSection className="z-10" />
<ArchiveBrowse className="z-20" />
<TopicBreakdown className="z-30" />
<QuestionSpotlight className="z-40" />
<TopicDeepDive className="z-50" />
<StudyFlow className="z-60" />
<ContactSection className="z-70" />
```

---

## Phase 2: Scroll Smoothness Optimizations

### Problem
Scroll felt smooth initially but became janky after the hero section, particularly during the pinned QuestionSpotlight and TopicDeepDive sections.

### Solution Applied

#### 1. Immediate Scroll Response (`scrub: true`)
- **Before:** `scrub: 0.6` (0.6 second lag between scroll and animation)
- **After:** `scrub: true` (immediate response)
- **Effect:** Animations now follow scroll position instantly

#### 2. Pin Anticipation (`anticipatePin: 1`)
- **Added:** `anticipatePin: 1` to both ScrollTrigger configurations
- **Effect:** Prevents the slight jump that occurs when pinning starts

#### 3. Fast Scroll End (`fastScrollEnd: true`)
- **Added:** `fastScrollEnd: true` to both ScrollTrigger configurations
- **Effect:** When user scrolls quickly, animations snap to end state instead of lagging behind

#### 4. GPU Acceleration (`will-change-transform`)
- **Applied to:** All animated elements (text blocks, cards, background word)
- **Effect:** Browser promotes elements to separate GPU layers, reducing paint times

---

## Technical Notes

### Scroll Distance Values (Preserved)
- `QuestionSpotlight`: `end: '+=140%'`
- `TopicDeepDive`: `end: '+=130%'`

These were kept at original values after an attempted reduction caused animation breakage.

### Newline Handling
The regex `/\r?\n/` handles both Unix (`\n`) and Windows (`\r\n`) line endings, ensuring hint functionality works regardless of how the API returns data.

### Section Layering
Each pinned section has increasing z-index to ensure proper overlay behavior:
- z-40 → z-50 → z-60 → z-70

---

## Files Summary

| File | Lines Changed | Changes |
|------|--------------|---------|
| `src/index.css` | ~92 | Grid pattern position |
| `src/sections/QuestionSpotlight.tsx` | 67-77, 142, 192, 234, 241 | ScrollTrigger config, GPU accel, regex |
| `src/sections/TopicDeepDive.tsx` | 78-88, 202-208, 214, 244, 265, 290, 347 | Background, ScrollTrigger, GPU accel, regex |
| `tailwind.config.js` | 90-93 | z-index config (pre-existing) |

---

## Testing Checklist

- [ ] Grid patterns align consistently across all sections
- [ ] "Show hint" button reveals solution steps
- [ ] Quick practice card covers "8 min" stamp from QuestionSpotlight
- [ ] Scroll animations feel responsive (no lag)
- [ ] No jank when pinned sections start
- [ ] Fast scrolling snaps appropriately
- [ ] All existing animations still work

---

## Related Files (Context)

### Component Dependencies
- `src/components/LatexRenderer.tsx` - Renders math in hints
- `src/components/ErrorApology.tsx` - Error fallback
- `src/lib/api.ts` - API_URL for fetching questions

### Data Structure
Featured question API response:
```typescript
interface FeaturedQuestion {
  id: string;
  question_text: string;
  solution_steps: string;  // newline-separated steps
  topic_name: string;
  exam_year: number;
  exam_semester: string;
  exam_type: string;
  points: number;
  difficulty: number;
  estimated_time: number;
  section: string;
}
```

### GSAP Setup
```typescript
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
```

---

## Next Steps (If Needed)

1. **Further scroll optimization:** Consider reducing `+=140%` and `+=130%` distances if sections still feel too long (test carefully - previous reduction broke animations)

2. **Mobile optimization:** Test touch scroll behavior with new `scrub: true` setting

3. **Performance audit:** Use Chrome DevTools Performance tab to verify GPU layer promotion

---

## Session Continuation Notes

If resuming work:
1. All changes are in the working directory
2. Run `npm run build` to verify no TypeScript errors
3. Test scroll behavior in browser
4. Check that hint functionality works with actual API data
