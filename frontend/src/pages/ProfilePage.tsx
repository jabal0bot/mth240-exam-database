import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

interface UserData {
  id: string;
  email: string;
  name?: string;
  created_at: string;
}

interface ProfileState {
  user: UserData | null;
  credits: CreditBalance | null;
  stats: UserStats | null;
  transactions: CreditTransaction[];
  loading: boolean;
  error: string | null;
}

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
    <div className="min-h-screen bg-paper-cream py-12 px-4">
      <div className="max-w-[960px] mx-auto space-y-6">
        <ProfileHeader
          user={state.user!}
          plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
          onUpgradeClick={() => navigate('/upgrade')}
        />

        <CreditDashboard
          credits={state.credits?.credits ?? 0}
          plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
          resetAt={state.credits?.credits_reset_at ?? null}
        />

        {state.stats && (
          <UsageStatistics
            stats={state.stats}
            plan={state.credits?.plan === 'unlimited' ? 'unlimited' : 'free'}
          />
        )}

        <ActivityHistory transactions={state.transactions} />

        {state.credits?.plan !== 'unlimited' && (
          <UpgradeCard onUpgrade={() => navigate('/upgrade')} />
        )}

        <AccountSettings
          onChangePassword={() => setShowChangePasswordModal(true)}
          onDeleteAccount={() => setShowDeleteModal(true)}
        />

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
    </div>
  );
}
