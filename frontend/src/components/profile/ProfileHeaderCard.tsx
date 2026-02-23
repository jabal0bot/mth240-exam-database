import { motion } from 'framer-motion';
import { Calendar, Target, Percent } from 'lucide-react';

interface ProfileHeaderCardProps {
  user?: {
    name?: string;
    email: string;
    plan: string;
    created_at: string | number;
  };
  stats?: {
    midterms_generated: number;
  };
  progress?: {
    midtermReview: { accuracyPercent: number };
  };
}

// Animation variants
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.25, 0.1, 0.25, 1] as const,
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.1, 0.25, 1] as const,
    },
  },
};

// Helper to format date
const formatMemberSince = (value: string | number): string => {
  const rawNumber = typeof value === 'number' ? value : Number(value);
  const parsedDate = Number.isFinite(rawNumber)
    ? new Date(rawNumber < 1_000_000_000_000 ? rawNumber * 1000 : rawNumber)
    : new Date(String(value));

  if (Number.isNaN(parsedDate.getTime())) return 'Unknown';

  return parsedDate.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

// Helper to get plan display name
const getPlanDisplayName = (plan: string): string => {
  const planMap: Record<string, string> = {
    free: 'FREE',
    starter: 'STARTER',
    unlimited: 'UNLIMITED',
  };
  return planMap[plan.toLowerCase()] || plan.toUpperCase();
};

// Helper to get plan badge color
const getPlanBadgeStyles = (plan: string): string => {
  const planLower = plan.toLowerCase();
  if (planLower === 'unlimited') {
    return 'border-blueprint-navy text-blueprint-navy bg-blueprint-navy/5';
  }
  if (planLower === 'starter') {
    return 'border-amber-600 text-amber-700 bg-amber-50';
  }
  return 'border-blueprint-navy/30 text-blueprint-navy bg-blueprint-navy/5';
};

export function ProfileHeaderCard({ user, stats, progress }: ProfileHeaderCardProps) {
  const displayName = user?.name || user?.email.split('@')[0] || 'Student';
  const memberSince = user?.created_at ? formatMemberSince(user.created_at) : 'Unknown';
  const planName = user?.plan ? getPlanDisplayName(user.plan) : 'FREE';
  const planStyles = user?.plan ? getPlanBadgeStyles(user.plan) : getPlanBadgeStyles('free');

  // Stats with defaults - all from real data
  const midtermsGenerated = stats?.midterms_generated ?? 0;
  const accuracyPercent = progress?.midtermReview?.accuracyPercent ?? 0;

  return (
    <motion.div
      className="relative bg-white border border-blueprint-navy/15 p-6"
      style={{
        boxShadow: '1px 1px 0 rgba(26, 26, 46, 0.1), 2px 2px 0 rgba(26, 26, 46, 0.05)',
      }}
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Brass corner markers - top only */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-700/60" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-700/60" />

      {/* Header row with stamp, name, and plan badge */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        {/* Left side: Confidential stamp and user info */}
        <div className="flex flex-col gap-3">
          {/* CONFIDENTIAL PROFILE stamp */}
          <motion.div
            variants={itemVariants}
            className="inline-flex self-start"
          >
            <span
              className="px-3 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-paper-cream bg-ink-black"
              style={{ transform: 'rotate(-1deg)' }}
            >
              Confidential Profile
            </span>
          </motion.div>

          {/* Student name and email */}
          <motion.div variants={itemVariants}>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink-black leading-tight">
              {displayName}
            </h1>
            <p className="text-sm text-pencil-gray font-sans mt-1">
              {user?.email}
            </p>
          </motion.div>
        </div>

        {/* Right side: Plan badge */}
        <motion.div variants={itemVariants} className="flex-shrink-0">
          <motion.span
            className={`inline-flex items-center px-3 py-1.5 border-2 rounded-sm font-mono text-xs font-bold uppercase tracking-wider ${planStyles}`}
            whileHover={{ scale: 1.05, y: -2 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            {planName}
          </motion.span>
        </motion.div>
      </div>

      {/* Divider */}
      <motion.div
        variants={itemVariants}
        className="h-px bg-blueprint-navy/15 mb-6"
      />

      {/* Stats grid - responsive: 4 cols desktop, 2x2 tablet, stack mobile */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        {/* Member Since */}
        <motion.div
          className="flex items-center gap-3 p-3 bg-paper-cream/50 border border-blueprint-navy/10 cursor-default"
          whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(30, 58, 95, 0.08)' }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <motion.div
            className="w-10 h-10 flex items-center justify-center bg-white border border-blueprint-navy/20"
            whileHover={{ rotate: 5 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Calendar className="w-5 h-5 text-blueprint-navy" />
          </motion.div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-pencil-gray">
              Member Since
            </p>
            <p className="text-sm font-serif font-semibold text-ink-black">
              {memberSince}
            </p>
          </div>
        </motion.div>

        {/* Midterms Generated */}
        <motion.div
          className="flex items-center gap-3 p-3 bg-paper-cream/50 border border-blueprint-navy/10 cursor-default"
          whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(30, 58, 95, 0.08)' }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <motion.div
            className="w-10 h-10 flex items-center justify-center bg-white border border-blueprint-navy/20"
            whileHover={{ rotate: -5 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Target className="w-5 h-5 text-blueprint-navy" />
          </motion.div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-pencil-gray">
              Midterms Generated
            </p>
            <p className="text-sm font-serif font-semibold text-ink-black">
              {midtermsGenerated}
            </p>
          </div>
        </motion.div>

        {/* Accuracy */}
        <motion.div
          className="flex items-center gap-3 p-3 bg-paper-cream/50 border border-blueprint-navy/10 cursor-default"
          whileHover={{ y: -2, boxShadow: '0 4px 12px rgba(30, 58, 95, 0.08)' }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          <motion.div
            className="w-10 h-10 flex items-center justify-center bg-white border border-blueprint-navy/20"
            whileHover={{ scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            <Percent className="w-5 h-5 text-blueprint-navy" />
          </motion.div>
          <div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-pencil-gray">
              Accuracy
            </p>
            <p className="text-sm font-serif font-semibold text-ink-black">
              {accuracyPercent}%
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default ProfileHeaderCard;
