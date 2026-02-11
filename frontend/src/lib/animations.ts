/**
 * Animation System - Engineering Library Aesthetic
 *
 * Core animation utilities and constants for the exam prep platform.
 * Uses Framer Motion for React components.
 */

import type { Transition, Variants } from 'framer-motion';

// ============================================================================
// EASING CURVES
// ============================================================================

export const EASING = {
  /** For UI elements (buttons, cards) - smooth deceleration */
  smooth: [0.4, 0, 0.2, 1] as const,
  /** For entrances - gentle ease-out */
  entrance: [0.0, 0, 0.2, 1] as const,
  /** For exits - quick ease-in */
  exit: [0.4, 0, 1, 1] as const,
  /** For playful elements - slight overshoot */
  bounce: [0.68, -0.55, 0.265, 1.55] as const,
  /** For precise movements - balanced */
  precision: [0.25, 0.46, 0.45, 0.94] as const,
  /** For dramatic reveals - slow start, fast end */
  dramatic: [0.22, 1, 0.36, 1] as const,
} as const;

// ============================================================================
// DURATION SCALE
// ============================================================================

export const DURATION = {
  /** Hover states - immediate feedback */
  micro: 0.15,
  /** Button clicks - snappy */
  fast: 0.25,
  /** Card transitions - noticeable */
  normal: 0.4,
  /** Page sections - deliberate */
  slow: 0.6,
  /** Hero reveals - cinematic */
  dramatic: 1.0,
} as const;

// ============================================================================
// STAGGER DELAYS
// ============================================================================

export const STAGGER = {
  /** Tight - for dense lists */
  tight: 0.05,
  /** Normal - for most content */
  normal: 0.1,
  /** Loose - for emphasis */
  loose: 0.15,
} as const;

// ============================================================================
// SPRING CONFIGURATIONS
// ============================================================================

export const SPRING = {
  /** Default spring - balanced */
  default: { stiffness: 300, damping: 20 },
  /** Gentle spring - slower, heavier feel */
  gentle: { stiffness: 200, damping: 25 },
  /** Snappy spring - quick response */
  snappy: { stiffness: 400, damping: 15 },
  /** Bouncy spring - playful */
  bouncy: { stiffness: 300, damping: 10 },
} as const;

// ============================================================================
// REDUCED MOTION SUPPORT
// ============================================================================

/**
 * Check if user prefers reduced motion
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Get animation config based on device capabilities
 */
export const getAnimationConfig = () => {
  const isMobile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = prefersReducedMotion();

  if (reducedMotion) {
    return {
      enabled: false,
      hover: false,
      spring: SPRING.gentle,
      duration: 0.1,
      stagger: 0,
    };
  }

  if (isMobile) {
    return {
      enabled: true,
      hover: false,
      spring: { stiffness: 400, damping: 30 },
      duration: 0.2,
      stagger: STAGGER.tight,
    };
  }

  return {
    enabled: true,
    hover: true,
    spring: SPRING.default,
    duration: DURATION.normal,
    stagger: STAGGER.normal,
  };
};

// ============================================================================
// VARIANT FACTORIES
// ============================================================================

/**
 * Fade in from a direction
 */
export const fadeInDirection = (
  direction: 'up' | 'down' | 'left' | 'right' = 'up',
  distance: number = 40
): Variants => {
  const directions = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { y: 0, x: distance },
    right: { y: 0, x: -distance },
  };

  return {
    hidden: { opacity: 0, ...directions[direction] },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      transition: {
        duration: DURATION.slow,
        ease: EASING.entrance,
      },
    },
  };
};

/**
 * Scale fade for cards and modals
 */
export const scaleFade: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.smooth,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: {
      duration: DURATION.fast,
      ease: EASING.exit,
    },
  },
};

/**
 * Slide in from edge for page transitions
 */
export const slideFromEdge = (direction: 'left' | 'right' = 'right'): Variants => {
  const xOffset = direction === 'left' ? -100 : 100;

  return {
    hidden: { opacity: 0, x: xOffset },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        duration: DURATION.slow,
        ease: EASING.entrance,
      },
    },
    exit: {
      opacity: 0,
      x: -xOffset,
      transition: {
        duration: DURATION.fast,
        ease: EASING.exit,
      },
    },
  };
};

/**
 * Stagger container for lists/grids
 */
export const staggerContainer = (staggerDelay: number = STAGGER.normal): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.1,
    },
  },
});

/**
 * Stagger item for children of stagger container
 */
export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

/**
 * Fade in up - simple entrance animation
 */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

/**
 * Card hover effect with lift
 */
export const cardHover = {
  rest: {
    y: 0,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    transition: { duration: DURATION.micro, ease: EASING.smooth },
  },
  hover: {
    y: -4,
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
    transition: { duration: DURATION.micro, ease: EASING.smooth },
  },
};

/**
 * Button press effect
 */
export const buttonPress = {
  rest: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.95 },
};

/**
 * 3D tilt effect for cards
 */
export const tilt3D = {
  rest: { rotateX: 0, rotateY: 0 },
  hover: {
    rotateX: 5,
    rotateY: -5,
    transition: { type: 'spring' as const, ...SPRING.default },
  },
};

// ============================================================================
// PAGE TRANSITIONS
// ============================================================================

/**
 * Default page transition
 */
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    transition: {
      duration: DURATION.fast,
      ease: EASING.exit,
    },
  },
};

/**
 * Blueprint unfold transition - pages unfold like technical drawings
 */
export const blueprintUnfold: Variants = {
  hidden: {
    opacity: 0,
    rotateX: -15,
    y: 30,
    transformOrigin: 'top center',
  },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: {
      duration: DURATION.dramatic,
      ease: EASING.dramatic,
    },
  },
  exit: {
    opacity: 0,
    rotateX: 10,
    y: -20,
    transition: {
      duration: DURATION.normal,
      ease: EASING.exit,
    },
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Create a transition object with reduced motion support
 */
export const createTransition = (
  duration: number = DURATION.normal,
  ease: readonly number[] = EASING.smooth
): Transition => {
  if (prefersReducedMotion()) {
    return { duration: 0.1 };
  }
  return { duration, ease: ease as [number, number, number, number] };
};

/**
 * Get viewport settings for scroll reveal
 */
export const scrollRevealViewport = {
  once: true,
  margin: '-100px' as const,
};

/**
 * Number counter animation config
 */
export const counterAnimation = {
  duration: 1.5,
  ease: EASING.smooth,
};

// ============================================================================
// PROGRESS ANIMATIONS
// ============================================================================

/**
 * Progress bar fill animation
 */
export const progressFill = (progress: number): Variants => ({
  hidden: { width: 0 },
  visible: {
    width: `${progress}%`,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
});

/**
 * Circular progress draw animation
 */
export const circularProgress = (progress: number): Variants => {
  const circumference = 2 * Math.PI * 50; // radius 50
  const offset = circumference - (progress / 100) * circumference;

  return {
    hidden: { strokeDashoffset: circumference },
    visible: {
      strokeDashoffset: offset,
      transition: {
        duration: DURATION.dramatic,
        ease: EASING.entrance,
      },
    },
  };
};

// ============================================================================
// EXAM-SPECIFIC ANIMATIONS
// ============================================================================

/**
 * Timer digit flip animation
 */
export const timerDigit: Variants = {
  initial: { rotateX: -90, opacity: 0 },
  animate: {
    rotateX: 0,
    opacity: 1,
    transition: { duration: 0.3, ease: EASING.smooth },
  },
  exit: {
    rotateX: 90,
    opacity: 0,
    transition: { duration: 0.2, ease: EASING.exit },
  },
};

/**
 * Question card page turn effect
 */
export const pageTurn = (direction: 'next' | 'prev' = 'next'): Variants => {
  const xOffset = direction === 'next' ? 50 : -50;

  return {
    hidden: { opacity: 0, x: xOffset, rotateY: direction === 'next' ? 15 : -15 },
    visible: {
      opacity: 1,
      x: 0,
      rotateY: 0,
      transition: {
        duration: DURATION.slow,
        ease: EASING.entrance,
      },
    },
    exit: {
      opacity: 0,
      x: -xOffset,
      rotateY: direction === 'next' ? -15 : 15,
      transition: {
        duration: DURATION.fast,
        ease: EASING.exit,
      },
    },
  };
};

/**
 * Solution unfold animation
 */
export const solutionUnfold: Variants = {
  hidden: {
    opacity: 0,
    height: 0,
    originY: 0,
  },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      duration: DURATION.fast,
      ease: EASING.exit,
    },
  },
};

// ============================================================================
// SAFE ANIMATION VARIANTS - Content Always Visible
// ============================================================================

import { useState, useEffect } from 'react';

/**
 * Safe variants that ensure content is always visible
 * Use these instead of standard variants for critical UI
 */
export const safeStaggerContainer = (staggerDelay: number = STAGGER.normal): Variants => ({
  hidden: { opacity: 1 }, // NEVER hide content
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: 0.1,
    },
  },
});

export const safeFadeInUp: Variants = {
  hidden: { opacity: 1, y: 0 }, // Start visible, no offset
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

/**
 * Blueprint panel that starts visible with subtle settle animation
 * Maximum rotateX: -8 degrees (never perpendicular to viewport)
 */
export const safeBlueprintUnfold: Variants = {
  hidden: {
    opacity: 1,        // Always visible
    rotateX: -8,       // Tilted but readable
    y: 10,
    transformOrigin: 'top center',
  },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.dramatic,
    },
  },
};

// ============================================================================
// REDUCED MOTION HOOK
// ============================================================================

/**
 * Hook to detect reduced motion preference
 * Updates live when user changes system preference
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(media.matches);

    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    media.addEventListener('change', handler);
    return () => media.removeEventListener('change', handler);
  }, []);

  return reduced;
}
