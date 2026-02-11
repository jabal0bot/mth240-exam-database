import { motion } from 'framer-motion';
import { Lock, Trash2 } from 'lucide-react';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface AccountSettingsProps {
  readonly onChangePassword?: () => void;
  readonly onDeleteAccount?: () => void;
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
    },
  },
};

const itemVariants = {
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

export function AccountSettings({ onChangePassword, onDeleteAccount }: AccountSettingsProps) {
  return (
    <motion.div
      className="index-card p-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.h3
        className="font-serif text-lg text-ink-black mb-4"
        variants={itemVariants}
      >
        Account Settings
      </motion.h3>

      <motion.div
        className="flex items-center justify-between py-3 border-b border-pencil-gray/10"
        variants={itemVariants}
        whileHover={{ x: 4, backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        <div className="flex items-center gap-3">
          <Lock className="w-5 h-5 text-pencil-gray" />
          <span className="text-ink-black">Change Password</span>
        </div>
        <motion.button
          onClick={onChangePassword}
          className="text-blueprint-navy hover:underline"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Change
        </motion.button>
      </motion.div>

      <motion.div
        className="flex items-center justify-between py-3"
        variants={itemVariants}
        whileHover={{ x: 4, backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        <div className="flex items-center gap-3">
          <Trash2 className="w-5 h-5 text-stamp-red" />
          <div>
            <p className="text-ink-black">Delete Account</p>
            <p className="text-xs text-pencil-gray">This action cannot be undone</p>
          </div>
        </div>
        <motion.button
          onClick={onDeleteAccount}
          className="text-stamp-red hover:text-red-700"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Delete
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
