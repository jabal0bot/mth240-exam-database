import { motion } from 'framer-motion';
import { Eye, BarChart3, FileText, Coins } from 'lucide-react';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface UsageStatisticsProps {
  readonly stats: {
    readonly questions_viewed: number;
    readonly analyses_run: number;
    readonly midterms_generated: number;
    readonly total_credits_used: number;
  };
  readonly plan: 'free' | 'starter' | 'unlimited';
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const titleVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const iconVariants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.bounce,
    },
  },
};

const numberVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

export function UsageStatistics({ stats, plan }: UsageStatisticsProps) {
  const metrics = [
    {
      icon: Eye,
      label: 'Questions Viewed',
      value: stats.questions_viewed,
      show: true,
    },
    {
      icon: BarChart3,
      label: 'Analyses Run',
      value: stats.analyses_run,
      show: true,
    },
    {
      icon: FileText,
      label: 'Midterms Generated',
      value: stats.midterms_generated,
      show: true,
    },
    {
      icon: Coins,
      label: 'Credits Saved',
      value: stats.total_credits_used,
      show: plan === 'unlimited',
    },
  ];

  const visibleMetrics = metrics.filter((metric) => metric.show);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.h3
        className="font-serif text-lg mb-4"
        variants={titleVariants}
      >
        Usage Statistics
      </motion.h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.label}
              className="index-card p-6 text-center"
              variants={cardVariants}
              whileHover={{ y: -4, boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <motion.div variants={iconVariants}>
                <Icon className="w-8 h-8 text-blueprint-navy mx-auto mb-3" />
              </motion.div>
              <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                {metric.label}
              </p>
              <motion.p
                className="font-mono text-3xl font-medium text-ink-black mt-1"
                variants={numberVariants}
              >
                {metric.value}
              </motion.p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
