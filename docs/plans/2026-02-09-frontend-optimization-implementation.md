---
title: "frontend optimization implementation"
description: "Implementation plan for frontend optimization implementation"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Frontend Optimization Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Optimize Dashboard, Profile, Topic Analysis, Question Library, and Midterm pages with Framer Motion animations, 3D effects, and performance improvements while maintaining fast load times.

**Architecture:** Create reusable animation components, implement page-specific motion designs, add reduced-motion support, and optimize for both desktop and mobile experiences.

**Tech Stack:** React 19, TypeScript, Tailwind CSS 4, Framer Motion, existing Engineering Library design system

---

## Prerequisites

- Node.js 18+
- Framer Motion installed: `npm install framer-motion`
- Existing codebase with React 19 + TypeScript
- Design document: `docs/plans/2026-02-09-frontend-optimization-design.md`

---

## Phase 1: Foundation (Tasks 1-5)

### Task 1: Install Framer Motion

**Files:**
- Modify: `frontend/package.json`

**Step 1: Install the package**

Run: `cd frontend && npm install framer-motion`

Expected: Package installs successfully, package.json updated

**Step 2: Verify installation**

Run: `npm list framer-motion`

Expected: Shows framer-motion version installed

**Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "deps: install framer-motion for animations"
```

---

### Task 2: Create Animation Constants

**Files:**
- Create: `frontend/src/lib/animations.ts`

**Step 1: Create the constants file**

```typescript
/**
 * Animation Constants
 *
 * Centralized animation configuration for consistent motion across the app.
 * All durations in seconds, following Framer Motion conventions.
 */

export const EASING = {
  /** Smooth for UI elements (buttons, cards) */
  smooth: [0.4, 0, 0.2, 1] as const,
  /** For entrance animations */
  entrance: [0.0, 0, 0.2, 1] as const,
  /** For exit animations */
  exit: [0.4, 0, 1, 1] as const,
  /** Playful bounce effect */
  bounce: [0.68, -0.55, 0.265, 1.55] as const,
  /** Precise mechanical movement */
  precision: [0.25, 0.46, 0.45, 0.94] as const,
};

export const DURATION = {
  /** Hover states */
  micro: 0.15,
  /** Button clicks */
  fast: 0.25,
  /** Card transitions */
  normal: 0.4,
  /** Page sections */
  slow: 0.6,
  /** Hero reveals */
  dramatic: 1.0,
};

export const STAGGER = {
  tight: 0.05,
  normal: 0.1,
  loose: 0.15,
};

/** Check if user prefers reduced motion */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/** Get animation config based on user preference */
export const getAnimationConfig = () => {
  const reduced = prefersReducedMotion();
  return {
    enabled: !reduced,
    duration: reduced ? 0 : DURATION.normal,
    stagger: reduced ? 0 : STAGGER.normal,
  };
};
```

**Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 3: Commit**

```bash
git add src/lib/animations.ts
git commit -m "feat: add animation constants and utilities"
```

---

### Task 3: Create PageTransition Component

**Files:**
- Create: `frontend/src/components/animations/PageTransition.tsx`

**Step 1: Create the component**

```typescript
/**
 * PageTransition - Wrapper for consistent page entry/exit animations
 *
 * Usage: Wrap page content with this component
 */

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { EASING, DURATION, prefersReducedMotion } from '../../lib/animations';

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  const reducedMotion = prefersReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{
        duration: DURATION.normal,
        ease: EASING.entrance,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;
```

**Step 2: Add to animations index**

Create: `frontend/src/components/animations/index.ts`

```typescript
export { PageTransition } from './PageTransition';
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Commit**

```bash
git add src/components/animations/PageTransition.tsx src/components/animations/index.ts
git commit -m "feat: add PageTransition animation component"
```

---

### Task 4: Create StaggerContainer Component

**Files:**
- Create: `frontend/src/components/animations/StaggerContainer.tsx`

**Step 1: Create the component**

```typescript
/**
 * StaggerContainer - Animates children with staggered delays
 *
 * Usage: Wrap lists/grids for staggered entrance animations
 */

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { EASING, DURATION, STAGGER, prefersReducedMotion } from '../../lib/animations';

interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export function StaggerContainer({
  children,
  className,
  staggerDelay = STAGGER.normal,
  direction = 'up',
}: StaggerContainerProps) {
  const reducedMotion = prefersReducedMotion();

  const directions = {
    up: { y: 30, x: 0 },
    down: { y: -30, x: 0 },
    left: { y: 0, x: 30 },
    right: { y: 0, x: -30 },
  };

  const offset = directions[direction];

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.1,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  direction = 'up',
}: {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
}) {
  const reducedMotion = prefersReducedMotion();

  const directions = {
    up: { y: 30, x: 0 },
    down: { y: -30, x: 0 },
    left: { y: 0, x: 30 },
    right: { y: 0, x: -30 },
  };

  const offset = directions[direction];

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, ...offset },
        visible: {
          opacity: 1,
          y: 0,
          x: 0,
          transition: {
            duration: DURATION.normal,
            ease: EASING.entrance,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

**Step 2: Update animations index**

Modify: `frontend/src/components/animations/index.ts`

```typescript
export { PageTransition } from './PageTransition';
export { StaggerContainer, StaggerItem } from './StaggerContainer';
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Commit**

```bash
git add src/components/animations/StaggerContainer.tsx src/components/animations/index.ts
git commit -m "feat: add StaggerContainer and StaggerItem components"
```

---

### Task 5: Create ScrollReveal Component

**Files:**
- Create: `frontend/src/components/animations/ScrollReveal.tsx`

**Step 1: Create the component**

```typescript
/**
 * ScrollReveal - Animates elements when they scroll into view
 *
 * Usage: Wrap elements that should animate on scroll
 */

import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { EASING, DURATION, prefersReducedMotion } from '../../lib/animations';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  direction?: 'up' | 'down' | 'left' | 'right';
  delay?: number;
}

export function ScrollReveal({
  children,
  className,
  direction = 'up',
  delay = 0,
}: ScrollRevealProps) {
  const reducedMotion = prefersReducedMotion();

  const directions = {
    up: { y: 40, x: 0 },
    down: { y: -40, x: 0 },
    left: { y: 0, x: 40 },
    right: { y: 0, x: -40 },
  };

  const offset = directions[direction];

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{
        duration: DURATION.slow,
        ease: EASING.entrance,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default ScrollReveal;
```

**Step 2: Update animations index**

Modify: `frontend/src/components/animations/index.ts`

```typescript
export { PageTransition } from './PageTransition';
export { StaggerContainer, StaggerItem } from './StaggerContainer';
export { ScrollReveal } from './ScrollReveal';
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Commit**

```bash
git add src/components/animations/ScrollReveal.tsx src/components/animations/index.ts
git commit -m "feat: add ScrollReveal animation component"
```

---

## Phase 2: Dashboard Optimization (Tasks 6-10)

### Task 6: Read Current DashboardPage

**Files:**
- Read: `frontend/src/pages/DashboardPage.tsx`

**Step 1: Read the file**

Run: Read the entire DashboardPage.tsx file to understand current structure

**Step 2: Document key sections**

Note:
- Header section with welcome message
- Stats cards layout
- Progress indicators
- Quick action buttons
- Course list/grid

**Step 3: Identify animation opportunities**

Mark areas for:
- Page entrance animation
- Card stagger effects
- Number counting animations
- Button hover states

---

### Task 7: Add PageTransition to Dashboard

**Files:**
- Modify: `frontend/src/pages/DashboardPage.tsx`

**Step 1: Import PageTransition**

Add to imports:
```typescript
import { PageTransition } from '../components/animations';
```

**Step 2: Wrap page content**

Find the root div of the page content and wrap with PageTransition:

```typescript
// Before:
return (
  <div className="min-h-screen bg-paper-cream">
    {/* content */}
  </div>
);

// After:
return (
  <PageTransition className="min-h-screen bg-paper-cream">
    {/* content */}
  </PageTransition>
);
```

**Step 3: Verify the change**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Navigate to dashboard, verify page fades in smoothly

**Step 5: Commit**

```bash
git add src/pages/DashboardPage.tsx
git commit -m "feat: add page transition animation to Dashboard"
```

---

### Task 8: Animate Dashboard Stats Cards

**Files:**
- Modify: `frontend/src/pages/DashboardPage.tsx`

**Step 1: Import Stagger components**

Add to imports:
```typescript
import { StaggerContainer, StaggerItem } from '../components/animations';
```

**Step 2: Find stats cards section**

Locate the grid of stat cards (usually showing credits, progress, etc.)

**Step 3: Wrap with StaggerContainer**

```typescript
// Before:
<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  {stats.map(stat => (
    <div key={stat.id} className="index-card">...</div>
  ))}
</div>

// After:
<StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-4">
  {stats.map(stat => (
    <StaggerItem key={stat.id}>
      <div className="index-card">...</div>
    </StaggerItem>
  ))}
</StaggerContainer>
```

**Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 5: Test in browser**

Verify cards stagger in on page load

**Step 6: Commit**

```bash
git add src/pages/DashboardPage.tsx
git commit -m "feat: add stagger animation to dashboard stats cards"
```

---

### Task 9: Add Hover Animations to Dashboard Cards

**Files:**
- Modify: `frontend/src/pages/DashboardPage.tsx`

**Step 1: Import motion from framer-motion**

Add to imports:
```typescript
import { motion } from 'framer-motion';
import { EASING, DURATION } from '../lib/animations';
```

**Step 2: Replace static card div with motion.div**

```typescript
// Before:
<div className="index-card p-6">
  {/* card content */}
</div>

// After:
<motion.div
  className="index-card p-6"
  whileHover={{
    y: -4,
    boxShadow: '0 12px 24px rgba(30, 58, 95, 0.15)',
  }}
  transition={{
    duration: DURATION.micro,
    ease: EASING.smooth,
  }}
>
  {/* card content */}
</motion.div>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Hover over cards, verify they lift and shadow deepens

**Step 5: Commit**

```bash
git add src/pages/DashboardPage.tsx
git commit -m "feat: add hover lift animation to dashboard cards"
```

---

### Task 10: Add Button Press Animation

**Files:**
- Modify: `frontend/src/pages/DashboardPage.tsx`

**Step 1: Create AnimatedButton wrapper or use motion.button**

For primary buttons on dashboard:

```typescript
// Before:
<button className="btn-blueprint">
  Start Practice
</button>

// After:
<motion.button
  className="btn-blueprint"
  whileTap={{ scale: 0.95 }}
  transition={{ duration: DURATION.micro }}
>
  Start Practice
</motion.button>
```

**Step 2: Apply to all primary action buttons**

Find all main CTA buttons and add whileTap animation

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Click buttons, verify they compress on click

**Step 5: Commit**

```bash
git add src/pages/DashboardPage.tsx
git commit -m "feat: add button press animation to dashboard"
```

---

## Phase 3: Question Library Optimization (Tasks 11-15)

### Task 11: Read QuestionLibrary and QuestionCard

**Files:**
- Read: `frontend/src/components/archive/QuestionLibrary.tsx`
- Read: `frontend/src/components/archive/QuestionCard.tsx`

**Step 1: Read both files**

Understand:
- How questions are rendered
- Filter/sort functionality
- Card structure

**Step 2: Document animation opportunities**

- Card list entrance
- Filter transitions
- Card hover states
- Empty state animation

---

### Task 12: Add Stagger to Question Cards

**Files:**
- Modify: `frontend/src/components/archive/QuestionLibrary.tsx`

**Step 1: Import animation components**

```typescript
import { StaggerContainer, StaggerItem } from './animations';
```

**Step 2: Find the question list rendering**

Locate where QuestionCard components are mapped

**Step 3: Wrap with StaggerContainer**

```typescript
// Before:
<div className="space-y-4">
  {filteredQuestions.map((question) => (
    <QuestionCard key={question.id} ... />
  ))}
</div>

// After:
<StaggerContainer className="space-y-4" staggerDelay={0.05}>
  {filteredQuestions.map((question) => (
    <StaggerItem key={question.id}>
      <QuestionCard ... />
    </StaggerItem>
  ))}
</StaggerContainer>
```

**Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 5: Test in browser**

Verify cards stagger in when list loads

**Step 6: Commit**

```bash
git add src/components/archive/QuestionLibrary.tsx
git commit -m "feat: add stagger animation to question library cards"
```

---

### Task 13: Add Hover Animation to QuestionCard

**Files:**
- Modify: `frontend/src/components/archive/QuestionCard.tsx`

**Step 1: Import motion**

```typescript
import { motion } from 'framer-motion';
import { EASING, DURATION } from '../../lib/animations';
```

**Step 2: Replace root div with motion.div**

```typescript
// Before:
<div
  onClick={onClick}
  className="index-card p-6 cursor-pointer ..."
>

// After:
<motion.div
  onClick={onClick}
  className="index-card p-6 cursor-pointer ..."
  whileHover={{
    x: 4,
    boxShadow: '0 8px 20px rgba(30, 58, 95, 0.12)',
  }}
  whileTap={{ scale: 0.99 }}
  transition={{
    duration: DURATION.micro,
    ease: EASING.smooth,
  }}
>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Hover over question cards, verify they slide right

**Step 5: Commit**

```bash
git add src/components/archive/QuestionCard.tsx
git commit -m "feat: add hover animation to question cards"
```

---

### Task 14: Add Filter Transition Animation

**Files:**
- Modify: `frontend/src/components/archive/QuestionLibrary.tsx`

**Step 1: Import AnimatePresence**

```typescript
import { motion, AnimatePresence } from 'framer-motion';
```

**Step 2: Wrap filtered list with AnimatePresence**

```typescript
// Before:
{filteredQuestions.map((question) => (
  <QuestionCard key={question.id} ... />
))}

// After:
<AnimatePresence mode="popLayout">
  {filteredQuestions.map((question) => (
    <motion.div
      key={question.id}
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
    >
      <QuestionCard ... />
    </motion.div>
  ))}
</AnimatePresence>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Apply filters, verify cards animate in/out smoothly

**Step 5: Commit**

```bash
git add src/components/archive/QuestionLibrary.tsx
git commit -m "feat: add filter transition animations to question library"
```

---

### Task 15: Add Empty State Animation

**Files:**
- Modify: `frontend/src/components/archive/QuestionLibrary.tsx`

**Step 1: Find empty state section**

Locate the "No questions found" empty state

**Step 2: Add animation to empty state**

```typescript
// Before:
{filteredQuestions.length === 0 && (
  <div className="text-center py-16 index-card">
    {/* empty state content */}
  </div>
)}

// After:
{filteredQuestions.length === 0 && (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay: 0.2 }}
    className="text-center py-16 index-card"
  >
    {/* empty state content */}
  </motion.div>
)}
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Apply filter that returns no results, verify empty state animates in

**Step 5: Commit**

```bash
git add src/components/archive/QuestionLibrary.tsx
git commit -m "feat: add empty state animation to question library"
```

---

## Phase 4: Topic Analysis Optimization (Tasks 16-20)

### Task 16: Read TopicAnalysisDetail Page

**Files:**
- Read: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Read the file**

Understand:
- Page structure
- Content sections
- How topic data is displayed

**Step 2: Document animation opportunities**

- Header entrance
- Section reveals on scroll
- Strategy steps sequence
- Content unfold animations

---

### Task 17: Add ScrollReveal to Topic Sections

**Files:**
- Modify: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Import ScrollReveal**

```typescript
import { ScrollReveal } from '../../components/animations';
```

**Step 2: Wrap main content sections**

Find major sections and wrap with ScrollReveal:

```typescript
// Before:
<section className="index-card p-6">
  <h2>Strategy</h2>
  {/* content */}
</section>

// After:
<ScrollReveal direction="up">
  <section className="index-card p-6">
    <h2>Strategy</h2>
    {/* content */}
  </section>
</ScrollReveal>
```

**Step 3: Apply to all major sections**

Wrap:
- Overview section
- Strategy section
- Examples section
- Common errors section
- Cheat sheet section

**Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 5: Test in browser**

Scroll down page, verify sections animate in

**Step 6: Commit**

```bash
git add src/pages/course/TopicAnalysisDetail.tsx
git commit -m "feat: add scroll reveal animations to topic analysis"
```

---

### Task 18: Animate Strategy Steps

**Files:**
- Modify: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Import animation components**

```typescript
import { StaggerContainer, StaggerItem } from '../../components/animations';
```

**Step 2: Find strategy steps list**

Locate where strategy steps are rendered

**Step 3: Wrap with stagger animation**

```typescript
<StaggerContainer className="space-y-4" staggerDelay={0.1}>
  {strategySteps.map((step, index) => (
    <StaggerItem key={index}>
      <div className="flex gap-4">
        <span className="step-number">{index + 1}</span>
        <p>{step}</p>
      </div>
    </StaggerItem>
  ))}
</StaggerContainer>
```

**Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 5: Test in browser**

Verify steps stagger in when section comes into view

**Step 6: Commit**

```bash
git add src/pages/course/TopicAnalysisDetail.tsx
git commit -m "feat: add stagger animation to strategy steps"
```

---

### Task 19: Add Header Animation

**Files:**
- Modify: `frontend/src/pages/course/TopicAnalysisDetail.tsx`

**Step 1: Import motion**

```typescript
import { motion } from 'framer-motion';
```

**Step 2: Animate the header**

```typescript
// Before:
<header className="mb-8">
  <h1 className="font-serif text-3xl">{topic.name}</h1>
  <p>{topic.description}</p>
</header>

// After:
<motion.header
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
  className="mb-8"
>
  <h1 className="font-serif text-3xl">{topic.name}</h1>
  <p>{topic.description}</p>
</motion.header>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Verify header animates in on page load

**Step 5: Commit**

```bash
git add src/pages/course/TopicAnalysisDetail.tsx
git commit -m "feat: add header entrance animation to topic analysis"
```

---

## Phase 5: Profile Page Optimization (Tasks 20-23)

### Task 20: Read ProfilePage

**Files:**
- Read: `frontend/src/pages/ProfilePage.tsx`

**Step 1: Read the file**

Understand:
- Form structure
- Credit display
- Account actions

**Step 2: Document animation opportunities**

- Form field focus states
- Credit display animation
- Button interactions
- Section reveals

---

### Task 21: Add Form Field Focus Animations

**Files:**
- Modify: `frontend/src/pages/ProfilePage.tsx`

**Step 1: Import motion**

```typescript
import { motion } from 'framer-motion';
```

**Step 2: Create animated input wrapper**

For form inputs, add focus animation:

```typescript
// Wrap input fields with motion
<motion.div
  whileFocus={{ scale: 1.01 }}
  className="relative"
>
  <input
    className="w-full px-4 py-2 border border-pencil-gray/30 ..."
    {...props}
  />
</motion.div>
```

**Step 3: Add floating label animation**

For labeled inputs:

```typescript
<motion.label
  initial={false}
  animate={{
    y: isFocused || value ? -24 : 0,
    scale: isFocused || value ? 0.85 : 1,
  }}
  className="absolute left-4 top-2 text-pencil-gray"
>
  Label
</motion.label>
```

**Step 4: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 5: Commit**

```bash
git add src/pages/ProfilePage.tsx
git commit -m "feat: add form field focus animations to profile"
```

---

### Task 22: Add Credit Counter Animation

**Files:**
- Modify: `frontend/src/pages/ProfilePage.tsx`

**Step 1: Create animated counter component**

```typescript
import { useSpring, useTransform, motion } from 'framer-motion';

function AnimatedCounter({ value }: { value: number }) {
  const spring = useSpring(0, { stiffness: 100, damping: 20 });
  const display = useTransform(spring, (current) =>
    Math.round(current)
  );

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  return <motion.span>{display}</motion.span>;
}
```

**Step 2: Use in credit display**

```typescript
// Before:
<span className="text-4xl font-bold">{credits}</span>

// After:
<span className="text-4xl font-bold">
  <AnimatedCounter value={credits} />
</span>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Verify credit number animates when page loads

**Step 5: Commit**

```bash
git add src/pages/ProfilePage.tsx
git commit -m "feat: add animated credit counter to profile"
```

---

## Phase 6: Midterm Page Optimization (Tasks 23-27)

### Task 23: Read CourseMidterm Page

**Files:**
- Read: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Read the file**

Understand:
- Question display
- Progress bar
- Timer
- Navigation

**Step 2: Document animation opportunities**

- Question transitions
- Progress bar fill
- Timer urgency
- Completion celebration

---

### Task 24: Add Question Transition Animation

**Files:**
- Modify: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Import AnimatePresence and motion**

```typescript
import { motion, AnimatePresence } from 'framer-motion';
```

**Step 2: Wrap question card with AnimatePresence**

```typescript
<AnimatePresence mode="wait">
  <motion.div
    key={currentQuestion}
    initial={{ opacity: 0, x: 50 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -50 }}
    transition={{ duration: 0.3 }}
    className="index-card"
  >
    {/* question content */}
  </motion.div>
</AnimatePresence>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Navigate between questions, verify slide animation

**Step 5: Commit**

```bash
git add src/pages/course/CourseMidterm.tsx
git commit -m "feat: add question transition animation to midterm"
```

---

### Task 25: Animate Progress Bar

**Files:**
- Modify: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Import motion**

```typescript
import { motion } from 'framer-motion';
```

**Step 2: Animate progress segments**

For each progress segment:

```typescript
<motion.div
  className={`h-full rounded-sm ${
    i + 1 === currentQuestion
      ? 'bg-blueprint-navy'
      : completed.has(i + 1)
      ? 'bg-green-400'
      : 'bg-pencil-gray/20'
  }`}
  initial={false}
  animate={{
    scale: i + 1 === currentQuestion ? 1.1 : 1,
    backgroundColor: completed.has(i + 1) ? '#4ade80' : undefined,
  }}
  transition={{ duration: 0.2 }}
/>
```

**Step 3: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 4: Test in browser**

Navigate questions, verify progress bar animates

**Step 5: Commit**

```bash
git add src/pages/course/CourseMidterm.tsx
git commit -m "feat: animate progress bar in midterm"
```

---

### Task 26: Add Solution Reveal Animation

**Files:**
- Modify: `frontend/src/pages/course/CourseMidterm.tsx`

**Step 1: Animate solution section**

```typescript
{showSolution && (
  <motion.div
    initial={{ opacity: 0, height: 0 }}
    animate={{ opacity: 1, height: 'auto' }}
    exit={{ opacity: 0, height: 0 }}
    transition={{ duration: 0.3 }}
    className="bg-paper-aged/50 border-l-4 border-blueprint-navy p-6"
  >
    {/* solution content */}
  </motion.div>
)}
```

**Step 2: Verify TypeScript compiles**

Run: `npx tsc --noEmit`

Expected: No errors

**Step 3: Test in browser**

Click "Show Solution", verify unfolds smoothly

**Step 4: Commit**

```bash
git add src/pages/course/CourseMidterm.tsx
git commit -m "feat: add solution reveal animation to midterm"
```

---

## Phase 7: Final Polish (Tasks 27-30)

### Task 27: Test All Animations

**Step 1: Test each page**

- [ ] Dashboard - page transition, card hover, button press
- [ ] Question Library - card stagger, filter transitions, hover
- [ ] Topic Analysis - scroll reveal, header animation
- [ ] Profile - form focus, credit counter
- [ ] Midterm - question transitions, progress bar, solution reveal

**Step 2: Test reduced motion**

Enable "Reduce motion" in OS settings, verify animations are disabled

**Step 3: Test mobile**

- [ ] Animations work on touch devices
- [ ] No hover-dependent animations on mobile
- [ ] Performance is smooth

---

### Task 28: Performance Audit

**Step 1: Run Lighthouse**

```bash
npm run build
# Then run Lighthouse in Chrome DevTools
```

**Step 2: Check for:**

- [ ] No layout shifts during animations
- [ ] 60fps during animations
- [ ] No long tasks blocking main thread

**Step 3: Optimize if needed**

- Use `will-change` sparingly
- Ensure only transform/opacity animated
- Lazy load heavy animation components

---

### Task 29: Accessibility Review

**Step 1: Verify reduced motion support**

All animation components check `prefers-reduced-motion`

**Step 2: Verify focus states**

- [ ] All interactive elements have visible focus
- [ ] Focus order is logical
- [ ] No focus traps

**Step 3: Verify screen readers**

- [ ] Animation doesn't interfere with screen reader announcements
- [ ] Status changes are announced

---

### Task 30: Final Commit and Summary

**Step 1: Create summary document**

Create: `docs/frontend-optimization-summary.md`

```markdown
# Frontend Optimization Summary

## Changes Made

### Animation System
- Created reusable animation components
- Added reduced-motion support
- Implemented performance optimizations

### Pages Optimized
1. **Dashboard** - Page transitions, card hover, button press
2. **Question Library** - Card stagger, filter transitions
3. **Topic Analysis** - Scroll reveal, strategy steps
4. **Profile** - Form focus, credit counter
5. **Midterm** - Question transitions, progress bar

## Performance
- All animations use transform/opacity only
- Reduced motion respected
- Mobile-optimized

## Accessibility
- WCAG 2.1 compliant
- Reduced motion support
- Focus states maintained
```

**Step 2: Final commit**

```bash
git add docs/frontend-optimization-summary.md
git commit -m "docs: add frontend optimization summary"
```

---

## Testing Commands

```bash
# TypeScript check
npx tsc --noEmit

# Build
npm run build

# Dev server
npm run dev
```

## Rollback Plan

If issues arise:

1. Revert specific commit: `git revert <commit-hash>`
2. Disable animations: Set `prefersReducedMotion()` to always return true
3. Remove Framer Motion: Revert to static components

---

Plan complete. Ready for implementation.
