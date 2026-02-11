import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, Eye, FileText, CreditCard, Activity } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { EASING, DURATION } from '../../lib/animations';

// Readonly interfaces (react:components)
interface Transaction {
  readonly id: string;
  readonly amount: number;
  readonly type: string;
  readonly description: string;
  readonly created_at: string;
}

interface ActivityHistoryProps {
  readonly transactions: readonly Transaction[];
}

type FilterTab = 'all' | 'credits_used' | 'purchases';

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const tabContentVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: {
      duration: DURATION.fast,
      ease: EASING.entrance,
    },
  },
};

const listItemVariants = {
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

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function getTransactionIcon(type: string) {
  switch (type) {
    case 'analysis_view':
    case 'analysis_detailed':
      return BarChart3;
    case 'question_view':
      return Eye;
    case 'midterm':
      return FileText;
    case 'purchase':
      return CreditCard;
    default:
      return Activity;
  }
}

export function ActivityHistory({ transactions }: ActivityHistoryProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const filteredTransactions = transactions.filter((tx) => {
    switch (activeFilter) {
      case 'credits_used':
        return tx.amount < 0;
      case 'purchases':
        return tx.amount > 0;
      default:
        return true;
    }
  });

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All Activity' },
    { key: 'credits_used', label: 'Credits Used' },
    { key: 'purchases', label: 'Purchases' }
  ];

  if (transactions.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <EmptyState />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="index-card p-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Tabs */}
      <div className="flex gap-6 border-b border-pencil-gray/20 mb-4">
        {tabs.map((tab) => (
          <motion.button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-4 py-2 font-condensed text-xs uppercase tracking-wider transition-colors ${
              activeFilter === tab.key
                ? 'border-b-2 border-blueprint-navy text-blueprint-navy'
                : 'text-pencil-gray hover:text-ink-black'
            }`}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Transaction List with AnimatePresence for tab transitions */}
      <AnimatePresence mode="wait">
        {filteredTransactions.length === 0 ? (
          <motion.div
            key="empty"
            variants={tabContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <EmptyState
              title="No Transactions Found"
              message={`No ${activeFilter === 'credits_used' ? 'credit usage' : activeFilter === 'purchases' ? 'purchases' : 'activity'} to display.`}
            />
          </motion.div>
        ) : (
          <motion.div
            key={activeFilter}
            variants={tabContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {filteredTransactions.map((tx, index) => {
              const Icon = getTransactionIcon(tx.type);
              return (
                <motion.div
                  key={tx.id}
                  className="flex items-center justify-between py-3 border-b border-pencil-gray/10 last:border-b-0"
                  variants={listItemVariants}
                  initial="hidden"
                  animate="visible"
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ x: 4, backgroundColor: 'rgba(0, 0, 0, 0.02)' }}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-pencil-gray" />
                    <div>
                      <p className="text-ink-black">{tx.description}</p>
                      <span className="date-stamp">{formatDate(tx.created_at)}</span>
                    </div>
                  </div>
                  <span
                    className={`font-mono font-medium ${
                      tx.amount < 0 ? 'text-stamp-red' : 'text-green-600'
                    }`}
                  >
                    {tx.amount > 0 ? '+' : ''}
                    {tx.amount}
                  </span>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
