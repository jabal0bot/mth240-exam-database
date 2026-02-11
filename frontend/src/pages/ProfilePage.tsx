import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiGet, deleteAccount } from '../lib/api';
import type {
  CreditBalance,
  UserStats,
  CreditTransaction,
  TransactionsResponse,
  StatsResponse
} from '../types/profile';
import { ProfileSkeleton } from '../components/profile/ProfileSkeleton';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { CreditDashboard } from '../components/profile/CreditDashboard';
import { UsageStatistics } from '../components/profile/UsageStatistics';
import { ActivityHistory } from '../components/profile/ActivityHistory';
import { UpgradeCard } from '../components/profile/UpgradeCard';
import { AccountSettings } from '../components/profile/AccountSettings';
import { DeleteAccountModal } from '../components/profile/DeleteAccountModal';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import ErrorApology from '../components/ErrorApology';
import {
  EASING,
  DURATION,
  STAGGER,
} from '../lib/animations';

// Readonly interfaces (react:components)
interface UserData {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly created_at: string;
}

interface ProfileState {
  readonly user: UserData | null;
  readonly credits: CreditBalance | null;
  readonly stats: UserStats | null;
  readonly transactions: readonly CreditTransaction[];
  readonly loading: boolean;
  readonly error: string | null;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
      staggerChildren: STAGGER.normal,
      delayChildren: 0.1,
    },
  },
};

const sectionVariants = {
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

export default function ProfilePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ProfileState>({
    user: null,
    credits: null,
    stats: null,
    transactions: [],
    loading: true,
    error: null
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount();
      // Clear local storage and redirect to home
      localStorage.removeItem('session');
      navigate('/', { replace: true });
      window.location.reload(); // Force reload to clear all state
    } catch (err: any) {
      throw err; // Let modal handle the error
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch user data
        const userRes = await apiGet<{ user: UserData }>('/api/auth/me');

        // Fetch credits
        const creditsRes = await apiGet<CreditBalance>('/api/credits/balance');

        // Fetch stats and transactions in parallel
        const [statsRes, txRes] = await Promise.all([
          apiGet<StatsResponse>('/api/user/stats'),
          apiGet<TransactionsResponse>('/api/credits/transactions?limit=20')
        ]);

        setState({
          user: userRes.user,
          credits: creditsRes,
          stats: statsRes,
          transactions: txRes.transactions,
          loading: false,
          error: null
        });
      } catch (err: any) {
        if (err.status === 401) {
          navigate('/login');
          return;
        }
        setState(prev => ({ ...prev, loading: false, error: err.message }));
      }
    }

    fetchData();
  }, [navigate]);

  if (state.loading) {
    return (
      <div className="min-h-screen bg-paper-cream py-12 px-4">
        <ProfileSkeleton />
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="min-h-screen bg-paper-cream py-12 px-4">
        <ErrorApology
          title="Couldn't load profile"
          message={state.error}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-paper-cream py-12 px-4"
      initial="hidden"
      animate="visible"
      variants={pageVariants}
    >
      <div className="max-w-[960px] mx-auto space-y-6">
        <motion.div variants={sectionVariants}>
          <ProfileHeader
            user={state.user!}
            plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
            onUpgradeClick={() => navigate('/upgrade')}
          />
        </motion.div>

        <motion.div variants={sectionVariants}>
          <CreditDashboard
            credits={state.credits?.credits ?? 0}
            plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
            resetAt={state.credits?.credits_reset_at ?? null}
          />
        </motion.div>

        {state.stats && (
          <motion.div variants={sectionVariants}>
            <UsageStatistics
              stats={state.stats}
              plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
            />
          </motion.div>
        )}

        <motion.div variants={sectionVariants}>
          <ActivityHistory transactions={state.transactions} />
        </motion.div>

        {state.credits?.plan !== 'unlimited' && (
          <motion.div variants={sectionVariants}>
            <UpgradeCard onUpgrade={() => navigate('/upgrade')} />
          </motion.div>
        )}

        <motion.div variants={sectionVariants}>
          <AccountSettings
            onChangePassword={() => setShowChangePasswordModal(true)}
            onDeleteAccount={() => setShowDeleteModal(true)}
          />
        </motion.div>

        <ChangePasswordModal
          isOpen={showChangePasswordModal}
          onClose={() => setShowChangePasswordModal(false)}
          userEmail={state.user?.email || ''}
        />

        <DeleteAccountModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          userName={state.user?.name || state.user?.email || 'User'}
          userEmail={state.user?.email || ''}
          onConfirmDelete={handleDeleteAccount}
        />
      </div>
    </motion.div>
  );
}
