import { motion } from 'framer-motion';
import { Check, Zap } from 'lucide-react';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interface (react:components)
interface UpgradeCardProps {
  readonly onUpgrade?: () => void;
}

const benefits = [
  'Unlimited access to all features',
  'No credit anxiety - study freely',
  'Support ongoing development',
];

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

const checkVariants = {
  hidden: { opacity: 0, scale: 0 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.bounce,
    },
  },
};

const priceVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.bounce,
      delay: 0.3,
    },
  },
};

export function UpgradeCard({ onUpgrade }: UpgradeCardProps) {
  return (
    <motion.div
      className="index-card p-6 bg-blueprint-navy/5 border-blueprint-navy/20"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.h3
        className="font-serif text-2xl text-ink-black mb-4"
        variants={itemVariants}
      >
        Upgrade to Unlimited
      </motion.h3>
      <ul className="space-y-2 mb-6">
        {benefits.map((benefit, index) => (
          <motion.li
            key={benefit}
            className="flex items-center gap-2"
            variants={itemVariants}
            custom={index}
          >
            <motion.div variants={checkVariants}>
              <Check className="w-4 h-4 text-green-600" />
            </motion.div>
            <span className="text-pencil-gray">{benefit}</span>
          </motion.li>
        ))}
      </ul>
      <div className="flex items-center justify-between">
        <motion.span
          className="technical-stamp border-stamp-red text-stamp-red"
          variants={priceVariants}
        >
          $12 one-time
        </motion.span>
        <motion.button
          onClick={onUpgrade}
          className="btn-blueprint inline-flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Zap className="w-4 h-4" />
          Upgrade Now
        </motion.button>
      </div>
    </motion.div>
  );
}
