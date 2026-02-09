/**
 * PageTransition - Wraps pages for consistent entry/exit animations
 *
 * Provides the "Blueprint Unfold" effect where pages unfold like technical drawings.
 * Supports reduced motion preferences.
 */

import { motion, type Variants } from 'framer-motion';
import { prefersReducedMotion, EASING, DURATION } from '../../lib/animations';
import type { ReactNode } from 'react';

interface PageTransitionProps {
  children: ReactNode;
  variant?: 'default' | 'blueprint' | 'slide';
  className?: string;
}

const variants: Record<string, Variants> = {
  default: {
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
  },
  blueprint: {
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
  },
  slide: {
    hidden: { opacity: 0, x: 30 },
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
      x: -30,
      transition: {
        duration: DURATION.fast,
        ease: EASING.exit,
      },
    },
  },
};

export default function PageTransition({
  children,
  variant = 'blueprint',
  className = '',
}: PageTransitionProps) {
  // Respect reduced motion preference
  const shouldReduceMotion = prefersReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={variants[variant]}
      className={className}
      style={{ perspective: 1000 }}
    >
      {children}
    </motion.div>
  );
}
