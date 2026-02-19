import { motion } from 'framer-motion';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface CreditDashboardProps {
  readonly credits: number;
  readonly plan: 'free' | 'starter' | 'unlimited';
  readonly resetAt: string | null;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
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

const counterVariants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.bounce,
    },
  },
};

function getDaysUntilReset(resetAt: string | null): number {
  if (!resetAt) return 0;
  const reset = new Date(resetAt);
  const now = new Date();
  const diff = reset.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getProgressPercentage(resetAt: string | null): number {
  if (!resetAt) return 100;
  const reset = new Date(resetAt).getTime();
  const now = Date.now();
  const total = 30 * 24 * 60 * 60 * 1000; // 30 days in ms
  const remaining = reset - now;
  return Math.max(0, Math.min(100, (remaining / total) * 100));
}

export function CreditDashboard({ credits, plan, resetAt }: CreditDashboardProps) {
  const days = getDaysUntilReset(resetAt);
  const progress = getProgressPercentage(resetAt);
  const isUnlimited = plan === 'unlimited';
  const planLabel = plan === 'unlimited' ? 'Unlimited' : plan === 'starter' ? 'Starter' : 'Free';

  return (
    <motion.div
      className="index-card p-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance with vault counter animation */}
        <motion.div className="text-center" variants={itemVariants}>
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Available Credits
          </p>
          <motion.p
            className="font-mono text-4xl font-medium text-ink-black mt-2"
            variants={counterVariants}
          >
            {plan === 'unlimited' ? '∞' : credits}
          </motion.p>
        </motion.div>

        {/* Plan Badge */}
        <motion.div className="text-center" variants={itemVariants}>
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Current Plan
          </p>
          <motion.span
            className={`technical-stamp inline-block mt-2 ${
              isUnlimited
                ? 'border-blueprint-navy text-blueprint-navy bg-blueprint-navy/5'
                : plan === 'starter'
                  ? 'border-amber-600 text-amber-700 bg-amber-50'
                  : 'border-pencil-gray text-pencil-gray'
            }`}
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            {planLabel}
          </motion.span>
        </motion.div>

        {/* Reset Countdown */}
        <motion.div className="text-center" variants={itemVariants}>
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Next Reset
          </p>
          {isUnlimited ? (
            <p className="text-ink-black mt-2">Never</p>
          ) : (
            <>
              <div className="h-2 bg-pencil-gray/20 rounded-full overflow-hidden mt-2">
                <motion.div
                  className="h-full bg-blueprint-navy"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: EASING.entrance, delay: 0.5 }}
                />
              </div>
              <p className="text-sm text-pencil-gray mt-1">
                Next reset in {days} days
              </p>
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
