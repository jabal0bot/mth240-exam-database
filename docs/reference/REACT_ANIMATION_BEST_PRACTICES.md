# React Animation Best Practices

**Status**: Research Complete
**Last Updated**: 2026-02-15

---

## Executive Summary

For performant React animations, prioritize **CSS transforms and opacity** over layout-triggering properties. Use **Motion (Framer Motion)** for complex gestures and layout animations, and always respect **prefers-reduced-motion** for accessibility.

---

## 1. The Golden Rule: Transform and Opacity Only

### Why These Properties?

The browser rendering pipeline has five stages:
1. **JavaScript** - Your React code
2. **Style** - Calculate CSS styles
3. **Layout** - Calculate geometry (expensive!)
4. **Paint** - Fill pixels
5. **Composite** - Draw layers (GPU accelerated)

**Transform and opacity** skip Layout and Paint, going directly to Composite on the GPU.

### Property Performance Tiers

| Tier | Properties | Impact |
|------|------------|--------|
| **Best** | `transform`, `opacity` | GPU-only, 60fps guaranteed |
| **Good** | `filter` | GPU with some paint cost |
| **Avoid** | `width`, `height`, `top`, `left`, `margin` | Triggers layout recalculation |
| **Never** | `box-shadow` animation | High paint cost per frame |

### Code Example: Good vs Bad

```tsx
// ❌ BAD - Triggers layout recalculation
const badAnimation = {
  width: '0px',
  transition: 'width 0.3s ease',
};

// ✅ GOOD - GPU accelerated
const goodAnimation = {
  transform: 'scaleX(0)',
  transformOrigin: 'left',
  transition: 'transform 0.3s ease',
};

// ❌ BAD - Position properties cause layout
const slideBad = {
  left: '0px',
  transition: 'left 0.3s ease',
};

// ✅ GOOD - Transform is GPU-only
const slideGood = {
  transform: 'translateX(0)',
  transition: 'transform 0.3s ease',
};
```

---

## 2. CSS Transitions vs Animations

### When to Use Each

| Use Case | Solution |
|----------|----------|
| Simple hover states | CSS `transition` |
| Infinite loops (spinners) | CSS `@keyframes` + `animation` |
| Complex choreography | Motion library |
| Scroll-linked effects | `animation-timeline` or Motion |

### CSS Transition Best Practices

```tsx
// Component with performant hover effect
function Card() {
  return (
    <div className="
      transition-all duration-300 ease-out
      hover:scale-105 hover:shadow-lg
      will-change-transform
    ">
      <h3>Card Title</h3>
    </div>
  );
}
```

### Tailwind CSS Animation Classes

```tsx
// Standard transitions
<div className="transition duration-300 ease-in-out hover:scale-110" />

// Transform only (most performant)
<div className="transition-transform duration-300 hover:translate-x-2" />

// Opacity only
<div className="transition-opacity duration-200 hover:opacity-80" />

// Multiple properties
<div className="transition-all duration-300 hover:scale-105 hover:opacity-90" />
```

---

## 3. will-change Property

### What It Does

The `will-change` property hints to the browser that an element will animate, allowing it to:
- Promote the element to its own GPU layer ahead of time
- Avoid layer creation jank during animation
- Optimize memory allocation

### Usage Guidelines

```tsx
// ✅ Apply before animation starts
function AnimatedCard({ isAnimating }) {
  return (
    <div
      className={`
        transition-transform duration-300
        ${isAnimating ? 'will-change-transform' : ''}
      `}
      style={{
        transform: isAnimating ? 'translateX(100px)' : 'translateX(0)'
      }}
    />
  );
}
```

### Important Rules

1. **Add before, remove after**: Apply `will-change` just before animation, remove when done
2. **Don't overuse**: Too many layers consume GPU memory
3. **Prefer transform/opacity**: Only use on animatable properties

```tsx
// ❌ DON'T - Permanent will-change wastes memory
<div className="will-change-transform" /> // Always applied

// ✅ DO - Conditional application
const [isHovered, setIsHovered] = useState(false);
<div
  className={isHovered ? 'will-change-transform' : ''}
  onMouseEnter={() => setIsHovered(true)}
  onMouseLeave={() => setIsHovered(false)}
/>
```

---

## 4. Motion (Framer Motion)

### Installation

```bash
npm install motion
```

### When to Use Motion

| Feature | Use Case |
|---------|----------|
| **Gestures** | Drag, pan, pinch, hover |
| **Layout Animations** | Shared layout transitions |
| **Animate Presence** | Enter/exit animations |
| **Scroll** | Scroll-linked animations |
| **Stagger** | Choreographed sequences |

### Basic Motion Component

```tsx
import { motion } from 'motion/react';

function FadeInCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <h3>Fade In Content</h3>
    </motion.div>
  );
}
```

### Gesture Animations

```tsx
import { motion } from 'motion/react';

function DraggableCard() {
  return (
    <motion.div
      drag
      dragConstraints={{ left: -100, right: 100, top: -100, bottom: 100 }}
      dragElastic={0.2}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="cursor-grab active:cursor-grabbing"
    >
      Drag me!
    </motion.div>
  );
}
```

### Layout Animations

```tsx
import { motion, LayoutGroup } from 'motion/react';

function ExpandingCard({ isExpanded }) {
  return (
    <LayoutGroup>
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className={`
          bg-white rounded-lg shadow-lg
          ${isExpanded ? 'w-full h-96' : 'w-64 h-32'}
        `}
      >
        <motion.h3 layout="position">
          Card Title
        </motion.h3>
      </motion.div>
    </LayoutGroup>
  );
}
```

### AnimatePresence for Exit Animations

```tsx
import { motion, AnimatePresence } from 'motion/react';

function NotificationList({ notifications }) {
  return (
    <AnimatePresence mode="popLayout">
      {notifications.map((note) => (
        <motion.div
          key={note.id}
          layout
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
          transition={{ duration: 0.3 }}
        >
          {note.message}
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
```

---

## 5. useLayoutEffect for Layout Measurements

### When to Use useLayoutEffect

Use `useLayoutEffect` instead of `useEffect` when you need to:
- Measure DOM elements before paint
- Calculate positions for tooltips/dropdowns
- Prevent visual flicker on first render

```tsx
import { useLayoutEffect, useRef, useState } from 'react';

function Tooltip({ children, content }) {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      setPosition({
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2,
      });
    }
  }, []);

  return (
    <>
      <div ref={triggerRef}>{children}</div>
      <div
        className="fixed pointer-events-none"
        style={{
          top: position.top,
          left: position.left,
          transform: 'translateX(-50%)',
        }}
      >
        {content}
      </div>
    </>
  );
}
```

### useLayoutEffect vs useEffect

```tsx
// ❌ useEffect - May cause visual flicker
useEffect(() => {
  setWidth(ref.current.offsetWidth);
}, []);

// ✅ useLayoutEffect - Runs before paint
useLayoutEffect(() => {
  setWidth(ref.current.offsetWidth);
}, []);
```

---

## 6. Accessibility: prefers-reduced-motion

### Why It Matters

Some users experience:
- Vestibular disorders (motion sickness from animations)
- Cognitive disabilities (distraction from movement)
- Seizure disorders (flashing/flickering content)

### Implementation

```tsx
// CSS approach - respects user preference automatically
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### React Hook for Conditional Animation

```tsx
import { useEffect, useState } from 'react';

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const listener = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, []);

  return prefersReducedMotion;
}

// Usage with Motion
function AccessibleCard() {
  const shouldReduceMotion = usePrefersReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.5
      }}
    >
      Content
    </motion.div>
  );
}
```

### Tailwind CSS Approach

```tsx
// Tailwind has built-in support
<div className="motion-safe:animate-bounce" />
<div className="motion-reduce:transform-none" />

// Full example
function AnimatedButton() {
  return (
    <button className="
      transition-transform duration-300
      hover:scale-105
      motion-reduce:transition-none
      motion-reduce:hover:scale-100
    ">
      Click me
    </button>
  );
}
```

---

## 7. React 19 Animation Patterns

### Transitions for Non-Urgent Updates

```tsx
import { useTransition } from 'react';

function TabContainer() {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState('home');

  const handleTabChange = (tab: string) => {
    startTransition(() => {
      setActiveTab(tab);
    });
  };

  return (
    <>
      {isPending && <LoadingSpinner />}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0 }}
        animate={{ opacity: isPending ? 0.5 : 1 }}
      >
        <TabContent tab={activeTab} />
      </motion.div>
    </>
  );
}
```

### Concurrent Features with Animation

```tsx
import { Suspense } from 'react';
import { motion } from 'motion/react';

function App() {
  return (
    <Suspense fallback={<SkeletonLoader />}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <LazyLoadedContent />
      </motion.div>
    </Suspense>
  );
}
```

---

## 8. Performance Checklist

### Before Shipping Animations

- [ ] Animations use only `transform` and `opacity`
- [ ] `will-change` is applied conditionally (not permanently)
- [ ] `prefers-reduced-motion` is respected
- [ ] No layout thrashing (measure then mutate)
- [ ] Animations are 60fps on mid-tier devices
- [ ] No animation on page load critical path

### Debugging Performance

```tsx
// Use React DevTools Profiler
// Chrome DevTools Performance tab:
// 1. Record
// 2. Perform animation
// 3. Look for:
//    - Long "Layout" tasks (should be 0)
//    - "Paint" events (should be minimal)
//    - "Composite" layers (expected for transforms)
```

### Common Pitfalls

```tsx
// ❌ Animating on scroll without throttling
window.addEventListener('scroll', () => {
  setScrollY(window.scrollY); // Runs every frame!
});

// ✅ Use requestAnimationFrame or CSS sticky
// Or use Motion's scroll-linked animations
import { useScroll, useTransform } from 'motion/react';

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return <motion.div style={{ scaleX }} className="origin-left" />;
}
```

---

## 9. Quick Reference: Animation Library Selection

| Library | Best For | Bundle Size | Learning Curve |
|---------|----------|-------------|----------------|
| **CSS/Tailwind** | Simple hover states, toggles | 0kb | Low |
| **Motion** | Complex gestures, layout animations | ~30kb | Medium |
| **GSAP** | Timeline sequences, advanced effects | ~90kb | High |
| **React Spring** | Physics-based animations | ~25kb | Medium |

### Recommendation

- Start with **CSS/Tailwind** for simple interactions
- Upgrade to **Motion** when you need gestures or layout animations
- Use **GSAP** only for complex timeline sequences

---

## 10. Example: Complete Accessible Animated Card

```tsx
import { motion } from 'motion/react';
import { useState } from 'react';

function AnimatedCard({ title, content }: { title: string; content: string }) {
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Check reduced motion preference
  useState(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
  });

  return (
    <motion.div
      className={`
        relative p-6 bg-white rounded-lg shadow-md
        ${isHovered && !prefersReducedMotion ? 'will-change-transform' : ''}
      `}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={prefersReducedMotion ? {} : {
        y: -8,
        boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
      }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 20
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600">{content}</p>
    </motion.div>
  );
}
```

---

## Sources

- [web.dev Animations Guide](https://web.dev/animations-guide)
- [Motion Documentation](https://motion.dev)
- [React useLayoutEffect](https://react.dev/reference/react/useLayoutEffect)
- [Josh Comeau's Sparkles Tutorial](https://www.joshwcomeau.com/react/animated-sparkles-in-react/)
- [Vercel Package Optimization](https://vercel.com/blog/how-we-optimized-package-imports-in-next-js)

---

**Next Steps**: Apply these patterns incrementally. Start with CSS transforms, add Motion for complex interactions, and always test with reduced motion enabled.
