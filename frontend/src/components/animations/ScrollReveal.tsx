/**
 * ScrollReveal - Elements animate when scrolled into view
 *
 * Uses Intersection Observer via Framer Motion's whileInView.
 * Triggers once per element (won't re-animate on scroll back).
 */

import { motion } from 'framer-motion';
import { prefersReducedMotion, EASING, DURATION } from '../../lib/animations';
import type { ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  once?: boolean;
}

export default function ScrollReveal({
  children,
  direction = 'up',
  distance = 40,
  delay = 0,
  duration = DURATION.slow,
  className = '',
  once = true,
}: ScrollRevealProps) {
  const shouldReduceMotion = prefersReducedMotion();

  const directions = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { y: 0, x: distance },
    right: { y: 0, x: -distance },
  };

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, ...directions[direction] }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: '-100px' }}
      transition={{
        duration,
        delay,
        ease: EASING.entrance,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * StaggeredScrollReveal - Multiple children reveal with stagger on scroll
 */
interface StaggeredScrollRevealProps {
  children: ReactNode[];
  direction?: 'up' | 'down' | 'left' | 'right';
  staggerDelay?: number;
  className?: string;
  itemClassName?: string;
}

export function StaggeredScrollReveal({
  children,
  direction = 'up',
  staggerDelay = 0.1,
  className = '',
  itemClassName = '',
}: StaggeredScrollRevealProps) {
  const shouldReduceMotion = prefersReducedMotion();

  const directions = {
    up: { y: 40, x: 0 },
    down: { y: -40, x: 0 },
    left: { y: 0, x: 40 },
    right: { y: 0, x: -40 },
  };

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children.map((child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, ...directions[direction] },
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
          className={itemClassName}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
