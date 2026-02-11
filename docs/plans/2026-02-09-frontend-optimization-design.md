---
title: "frontend optimization design"
description: "Implementation plan for frontend optimization design"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Frontend Optimization Design Document

**Date**: 2026-02-09
**Scope**: Dashboard, Profile, Topic Analysis, Question Library, Midterm Pages
**Goal**: Minimize user strain, implement creative animations, maintain fast performance

---

## 1. Design Philosophy

### Aesthetic Direction: "Engineer's Precision with Kinetic Energy"

The current "Engineering Library" aesthetic (paper-cream, blueprint-navy, stamp-red) works well. We'll enhance it with:

- **Motion Physics**: Elements feel like they have weight and momentum
- **3D Depth**: Subtle perspective shifts and parallax layers
- **Micro-interactions**: Every click/hover provides satisfying feedback
- **Performance-First**: Animations use `transform` and `opacity` only for 60fps

### What Makes It Unforgettable

1. **The "Blueprint Unfold"**: Pages don't just load—they unfold like technical drawings
2. **Haptic-like Feedback**: Buttons compress, cards tilt, progress bars flow
3. **Living Data**: Statistics animate, charts grow, numbers count up
4. **Spatial Memory**: Each page has distinct motion personality

---

## 2. Animation System Architecture

### Core Technologies

```typescript
// Primary: Framer Motion for React
import { motion, AnimatePresence, useSpring, useScroll } from 'framer-motion';

// Secondary: CSS for simple transitions
// Tertiary: GSAP for complex sequences (if needed)
```

### Animation Tokens

```typescript
// Easing curves
const EASING = {
  // For UI elements (buttons, cards)
  smooth: [0.4, 0, 0.2, 1],
  // For entrances
  entrance: [0.0, 0, 0.2, 1],
  // For exits
  exit: [0.4, 0, 1, 1],
  // For playful elements
  bounce: [0.68, -0.55, 0.265, 1.55],
  // For precise movements
  precision: [0.25, 0.46, 0.45, 0.94],
};

// Duration scale
const DURATION = {
  micro: 0.15,    // Hover states
  fast: 0.25,     // Button clicks
  normal: 0.4,    // Card transitions
  slow: 0.6,      // Page sections
  dramatic: 1.0,  // Hero reveals
};

// Stagger delays
const STAGGER = {
  tight: 0.05,
  normal: 0.1,
  loose: 0.15,
};
```

### Performance Rules

1. **Only animate `transform` and `opacity`**
2. **Use `will-change` sparingly** - add before animation, remove after
3. **Implement `prefers-reduced-motion`** - respect user preferences
4. **Lazy load animation libraries** - code split where possible
5. **Use CSS for simple hover states** - reserve Framer Motion for complex sequences

---

## 3. Page-Specific Designs

### 3.1 Dashboard Page

#### Current Issues
- Static cards with no personality
- No visual hierarchy for progress
- Boring data presentation

#### Optimized Experience

**Hero Section - "The Command Center"**
```
Animation: Cards fan out like dealt cards on load
- Main stat card: Slides in from left with spring physics
- Secondary cards: Stagger in from right
- Progress ring: Draws itself (SVG stroke animation)
```

**Progress Visualization - "Living Blueprint"**
```
Animation: Circular progress with rotating blueprint grid background
- The ring fills with liquid-like motion
- Numbers count up with easing
- Checkmarks pop in with bounce
```

**Quick Actions - "Responsive Tools"**
```
Animation: Magnetic hover effect
- Buttons subtly follow cursor (CSS transform on :hover)
- Click creates ripple from click point
- Active state: Button compresses (scale 0.95)
```

**3D Element: Floating Stats Card**
```typescript
// Subtle 3D tilt on hover
const cardVariants = {
  rest: { rotateX: 0, rotateY: 0 },
  hover: {
    rotateX: 5,
    rotateY: -5,
    transition: { type: "spring", stiffness: 300 }
  }
};
```

---

### 3.2 Profile Page

#### Current Issues
- Form-heavy with no visual interest
- Credit display is static
- Account actions feel disconnected

#### Optimized Experience

**Header - "Identity Card"**
```
Animation: Card flips in from edge
- Avatar: Scales up with bounce
- Name: Types in (character reveal)
- Member since: Fades in last
```

**Credit Display - "Vault Counter"**
```
Animation: Mechanical counter feel
- Numbers: Slot machine style roll
- Coin icon: Gentle rotation
- Low credits: Subtle pulse warning
```

**Form Fields - "Precision Input"**
```
Animation: Focus states with intention
- Label: Floats up and scales down
- Border: Draws itself from center
- Valid: Green checkmark slides in
- Error: Red shake animation
```

**Danger Zone - "Sealed Chamber"**
```
Animation: Requires deliberate action
- Section: Slightly desaturated until hovered
- Delete button: Requires hold (progress fills)
- Confirmation: Modal slides up with backdrop blur
```

---

### 3.3 Topic Analysis Pages

#### Current Issues
- Dense text with poor scannability
- No sense of topic progression
- Static difficulty indicators

#### Optimized Experience

**Topic Header - "Mission Briefing"**
```
Animation: Classified document reveal
- Header: Red "stamp" animates on
- Title: Slides in with typewriter effect
- Frequency badge: Pops with elastic
```

**Content Sections - "Unfolding Intel"**
```
Animation: Accordion with personality
- Section headers: Click to expand
- Content: Unfolds like a map
- Images/Diagrams: Fade in with slight scale
```

**Strategy Steps - "Tactical Sequence"**
```
Animation: Numbered steps reveal in sequence
- Numbers: Count up as you scroll
- Connectors: Draw between steps
- Current step: Glows/pulses
```

**3D Element: Rotating Topic Cube**
```
// For topic navigation - each face is a related topic
// Click to rotate to that topic
const cubeVariants = {
  front: { rotateY: 0 },
  right: { rotateY: -90 },
  back: { rotateY: -180 },
  left: { rotateY: -270 }
};
```

---

### 3.4 Question Library

#### Current Issues
- Cards are static rectangles
- No feedback when filtering
- Truncation breaks LaTeX (already fixed)

#### Optimized Experience

**Filter Bar - "Control Panel"**
```
Animation: Responsive controls
- Pills: Compress on select, expand others
- Search: Icon morphs to clear button
- Sort: Dropdown slides with staggered items
```

**Question Cards - "Index Cards with Weight"**
```
Animation: Physical card feel
- Hover: Card lifts (translateY -4px) + shadow deepens
- Click: Brief press (scale 0.98) then navigate
- Load: Stagger in from bottom
```

**Empty State - "Empty File Drawer"**
```
Animation: Playful nothing-found
- Icon: Gentle floating animation
- Text: Types out
- Suggestion: Pulses subtly
```

**Infinite Scroll - "Continuous Feed"**
```
Animation: Smooth continuation
- New cards: Fade in at bottom
- Loading: Skeleton cards with shimmer
- End: Gentle bounce at bottom
```

---

### 3.5 Midterm Pages

#### Current Issues
- Static progress bar
- No sense of exam progression
- Timer is just numbers

#### Optimized Experience

**Timer - "Mission Clock"**
```
Animation: Ticking urgency
- Digits: Flip animation (like airport boards)
- Warning: Color shift + pulse under 5 min
- Complete: Confetti burst
```

**Progress Bar - "Journey Tracker"**
```
Animation: Fluid progress
- Segments: Fill with wave motion
- Current: Glows/pulses
- Completed: Checkmark draws in
```

**Question Card - "Exam Paper"**
```
Animation: Page turn feel
- Transition: Slide like turning pages
- LaTeX: Renders with typewriter effect
- Solution: Unfolds from top
```

**Navigation - "Exam Controls"**
```
Animation: Satisfying clicks
- Buttons: Depress on click
- Disabled: Fade with strikethrough
- Submit: Requires double-tap with countdown
```

**Completion - "Mission Accomplished"**
```
Animation: Victory sequence
- Score: Counts up rapidly
- Stats: Bars grow from zero
- Badge: Spins in with shine effect
```

---

## 4. Shared Animation Components

### 4.1 Page Transition Wrapper

```typescript
// Wrap each page for consistent entry/exit
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.4, ease: EASING.entrance }}
  >
    {children}
  </motion.div>
);
```

### 4.2 Stagger Container

```typescript
// For lists/grids that stagger in
const StaggerContainer = ({ children, staggerDelay = 0.1 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { staggerChildren: staggerDelay }
      }
    }}
  >
    {children}
  </motion.div>
);
```

### 4.3 Magnetic Button

```typescript
// Button that subtly follows cursor
const MagneticButton = ({ children, ...props }) => {
  const x = useSpring(0, { stiffness: 300, damping: 20 });
  const y = useSpring(0, { stiffness: 300, damping: 20 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) * 0.2);
    y.set((e.clientY - rect.top - rect.height / 2) * 0.2);
  };

  return (
    <motion.button
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      whileTap={{ scale: 0.95 }}
      {...props}
    >
      {children}
    </motion.button>
  );
};
```

### 4.4 Scroll Reveal

```typescript
// Elements that animate when scrolled into view
const ScrollReveal = ({ children, direction = 'up' }) => {
  const directions = {
    up: { y: 40, x: 0 },
    down: { y: -40, x: 0 },
    left: { y: 0, x: 40 },
    right: { y: 0, x: -40 }
  };

  return (
    <motion.div
      initial={{ opacity: 0, ...directions[direction] }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, ease: EASING.entrance }}
    >
      {children}
    </motion.div>
  );
};
```

---

## 5. Mobile Optimization

### Touch-Specific Animations

```typescript
// Reduce motion complexity on mobile
const isMobile = window.matchMedia('(pointer: coarse)').matches;

const animationConfig = isMobile ? {
  // Simpler animations for touch devices
  hover: false,
  spring: { stiffness: 400, damping: 30 },
  duration: 0.2
} : {
  // Full animations for desktop
  hover: true,
  spring: { stiffness: 300, damping: 20 },
  duration: 0.4
};
```

### Responsive Animation Rules

1. **No hover-dependent animations on mobile**
2. **Reduce stagger count** (max 5 items on mobile)
3. **Shorter durations** (0.2s vs 0.4s)
4. **Disable 3D transforms** on low-power mode

---

## 6. Implementation Order

### Phase 1: Foundation
1. Install Framer Motion
2. Create animation utility components
3. Set up reduced-motion support

### Phase 2: Page by Page
1. **Dashboard** - Highest impact, most visited
2. **Question Library** - Immediate user benefit
3. **Topic Analysis** - Content-heavy, needs scannability
4. **Profile** - Form improvements
5. **Midterm** - Exam experience polish

### Phase 3: Polish
1. Performance audit
2. Mobile testing
3. Accessibility review

---

## 7. Success Metrics

- **Performance**: Maintain 60fps during animations
- **Accessibility**: Pass WCAG 2.1 motion guidelines
- **User Experience**: Reduced perceived load time
- **Engagement**: Increased time-on-page

---

## 8. Files to Modify

### Dashboard
- `frontend/src/pages/DashboardPage.tsx`

### Profile
- `frontend/src/pages/ProfilePage.tsx`

### Topic Analysis
- `frontend/src/pages/course/TopicAnalysisDetail.tsx`
- `frontend/src/pages/course/CourseAnalysis.tsx`

### Question Library
- `frontend/src/components/archive/QuestionLibrary.tsx`
- `frontend/src/components/archive/QuestionCard.tsx`

### Midterm
- `frontend/src/pages/course/CourseMidterm.tsx`

### Shared Components
- `frontend/src/components/LatexRenderer.tsx` (ensure animations don't break LaTeX)

---

Ready for implementation planning.
