import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import type { ReactNode } from 'react';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface EmptyStateProps {
  readonly title?: string;
  readonly message?: string;
  readonly icon?: ReactNode;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
      staggerChildren: 0.1,
    },
  },
};

const iconVariants = {
  hidden: { opacity: 0, scale: 0.5, rotate: -10 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.bounce,
    },
  },
};

const textVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

export function EmptyState({
  title = "No Activity Yet",
  message = "Welcome! Start exploring to see your activity here.",
  icon
}: EmptyStateProps) {
  return (
    <motion.div
      className="index-card p-8 text-center"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={iconVariants}>
        {icon || (
          <Activity className="w-12 h-12 text-pencil-gray/40 mx-auto mb-4" />
        )}
      </motion.div>
      <motion.h3
        className="font-serif text-lg text-ink-black mb-2"
        variants={textVariants}
      >
        {title}
      </motion.h3>
      <motion.p
        className="text-pencil-gray text-sm"
        variants={textVariants}
      >
        {message}
      </motion.p>
    </motion.div>
  );
}
