import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface ProfileHeaderProps {
  readonly user: {
    readonly id: string;
    readonly email: string;
    readonly name?: string;
    readonly created_at: string | number;
  };
  readonly plan: 'free' | 'starter' | 'unlimited';
  readonly onUpgradeClick?: () => void;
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

const avatarVariants = {
  hidden: { opacity: 0, scale: 0.8, rotate: -10 },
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

const badgeVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.bounce,
    },
  },
};

export function ProfileHeader({ user, plan, onUpgradeClick }: ProfileHeaderProps) {
  // Get initial from name or email
  const initial = user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase() || '?';

  // Get display name from name or email prefix
  const displayName = user.name || user.email.split('@')[0];

  // Format join date
  const rawCreatedAt = typeof user.created_at === 'number' ? user.created_at : Number(user.created_at);
  const createdAtDate = Number.isFinite(rawCreatedAt)
    ? new Date(rawCreatedAt < 1_000_000_000_000 ? rawCreatedAt * 1000 : rawCreatedAt)
    : new Date(String(user.created_at));
  const joinDate = Number.isNaN(createdAtDate.getTime())
    ? 'Unknown'
    : createdAtDate.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <motion.div
      className="index-card p-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Avatar with identity card flip effect */}
        <motion.div
          className="w-20 h-20 rounded-full bg-blueprint-navy flex items-center justify-center text-white font-serif text-2xl flex-shrink-0"
          variants={avatarVariants}
          whileHover={{ scale: 1.05, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {initial}
        </motion.div>

        {/* User Info */}
        <div className="flex-1 text-center md:text-left">
          <motion.h2
            className="font-serif text-xl text-ink-black"
            variants={textVariants}
          >
            {displayName}
          </motion.h2>
          <motion.p
            className="text-pencil-gray text-sm"
            variants={textVariants}
          >
            {user.email}
          </motion.p>
          <motion.span
            className="date-stamp mt-2 inline-block"
            variants={textVariants}
          >
            Member since {joinDate}
          </motion.span>
        </div>

        {/* Upgrade CTA */}
        <motion.div
          className="flex-shrink-0"
          variants={badgeVariants}
        >
          {plan === 'unlimited' ? (
            <motion.div
              className="technical-stamp border-2 border-blueprint-navy rounded px-3 py-2 flex items-center gap-2 text-blueprint-navy"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <Crown className="w-4 h-4" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">Unlimited</span>
            </motion.div>
          ) : plan === 'starter' ? (
            <motion.div
              className="technical-stamp border-2 border-amber-600 rounded px-3 py-2 flex items-center gap-2 text-amber-700 bg-amber-50"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400 }}
            >
              <Crown className="w-4 h-4" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">Starter</span>
            </motion.div>
          ) : (
            <motion.button
              onClick={onUpgradeClick}
              className="btn-blueprint inline-flex items-center gap-2"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Crown className="w-4 h-4" />
              <span>Upgrade</span>
            </motion.button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
