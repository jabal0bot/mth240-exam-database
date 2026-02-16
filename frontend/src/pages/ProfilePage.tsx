import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  CalendarClock,
  CircleCheck,
  CircleDashed,
  CreditCard,
  Gauge,
  Shield,
  UserRound,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { apiGet, deleteAccount } from '../lib/api';
import { EASING } from '../lib/animations';
import type {
  CreditBalance,
  UserStats,
  CreditTransaction,
  TransactionsResponse,
  StatsResponse,
} from '../types/profile';
import { createStudyProgressSnapshot, type StudyProgressSnapshot } from '../lib/studyProgress';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { DeleteAccountModal } from '../components/profile/DeleteAccountModal';

interface UserData {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly created_at: string;
}

interface TechniqueRecord {
  readonly mastery_status: number;
}

interface ProfileState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly user: UserData | null;
  readonly credits: CreditBalance | null;
  readonly stats: UserStats | null;
  readonly transactions: readonly CreditTransaction[];
  readonly progress: StudyProgressSnapshot | null;
}

const initialState: ProfileState = {
  loading: true,
  error: null,
  user: null,
  credits: null,
  stats: null,
  transactions: [],
  progress: null,
};

const pageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3, ease: EASING.entrance } },
};

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: EASING.entrance } },
};

const parseTimestamp = (value: unknown): Date | null => {
  if (value === null || value === undefined) return null;

  if (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) {
    const num = Number(value);
    if (!Number.isFinite(num)) return null;
    const ms = num > 1_000_000_000_000 ? num : num * 1000;
    const date = new Date(ms);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatCountdown = (value: unknown, plan?: string): string => {
  if (plan === 'unlimited') return 'No monthly reset';
  const resetDate = parseTimestamp(value);
  if (!resetDate) return 'Reset date unavailable';

  const diffMs = resetDate.getTime() - Date.now();
  if (diffMs <= 0) return 'Reset incoming';

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(diffHours / 24);
  const hours = diffHours % 24;

  if (days > 0) return `${days}d ${hours}h remaining`;
  return `${hours}h remaining`;
};

const formatDate = (value: string): string => {
  const parsed = parseTimestamp(value);
  if (!parsed) return 'Unknown';
  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const transactionTypeLabel = (type: string): string => {
  if (type.includes('refund')) return 'Refund';
  if (type.includes('subscription')) return 'Subscription';
  if (type.includes('midterm')) return 'Midterm';
  if (type.includes('analysis')) return 'Analysis';
  if (type.includes('question')) return 'Questions';
  return 'Activity';
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ProfileState>(initialState);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [userRes, creditsRes, statsRes, transactionsRes, techniquesRes] = await Promise.all([
          apiGet<{ user: UserData }>('/api/auth/me'),
          apiGet<CreditBalance>('/api/credits/balance'),
          apiGet<StatsResponse>('/api/user/stats'),
          apiGet<TransactionsResponse>('/api/credits/transactions?limit=24'),
          apiGet<{ techniques: TechniqueRecord[] }>('/api/user/technique-mastery'),
        ]);

        let topicCount = 0;
        try {
          const topicRes = await apiGet<{ topics: any[] }>('/api/courses/calc2/topics');
          topicCount = topicRes.topics?.length ?? 0;
        } catch {
          topicCount = 0;
        }

        const techniquesMastered = (techniquesRes.techniques ?? []).filter(
          (row) => Number(row.mastery_status) === 1
        ).length;

        const progress = createStudyProgressSnapshot({
          courseSlug: 'calc2',
          topicBriefingsTotal: topicCount,
          techniquesMastered,
          midtermsGenerated: statsRes.midterms_generated ?? 0,
        });

        setState({
          loading: false,
          error: null,
          user: userRes.user,
          credits: creditsRes,
          stats: statsRes,
          transactions: transactionsRes.transactions ?? [],
          progress,
        });
      } catch (error: any) {
        if (error?.status === 401) {
          navigate('/login', { replace: true });
          return;
        }
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error?.message || 'Unable to load profile right now.',
        }));
      }
    };

    void load();
  }, [navigate]);

  const handleDeleteAccount = async () => {
    await deleteAccount();
    localStorage.removeItem('session');
    navigate('/', { replace: true });
    window.location.reload();
  };

  const goals = useMemo(() => {
    if (!state.progress) return [];
    return [
      {
        id: 'briefings',
        label: 'Topic briefings',
        meta: `${state.progress.topicBriefingsRead}/${state.progress.topicBriefingsTotal}`,
        complete: state.progress.topicBriefingsCompleted,
      },
      {
        id: 'techniques',
        label: 'Techniques mastered',
        meta: `${state.progress.techniquesMastered}/${state.progress.techniquesTotal}`,
        complete: state.progress.techniquesCompleted,
      },
      {
        id: 'patterns',
        label: 'Patterns mastered',
        meta: `${state.progress.patternsMastered}/${state.progress.patternsTotal}`,
        complete: state.progress.patternsCompleted,
      },
      {
        id: 'midterms',
        label: 'Midterm sessions',
        meta: `${state.progress.midtermsGenerated} completed`,
        complete: state.progress.hasMidtermGenerated,
      },
      {
        id: 'review',
        label: 'Midterm analysis module',
        meta: `${state.progress.midtermReview.attemptedQuestions}/${state.progress.midtermReview.totalQuestions} quiz`,
        complete: state.progress.midtermAnalysisCompleted,
      },
    ];
  }, [state.progress]);

  if (state.loading) {
    return (
      <div className="min-h-screen bg-paper-cream">
        <Navbar credits={0} plan="free" userName="" />
        <main className="px-4 sm:px-8 lg:px-[8vw] py-10">
          <div className="index-card p-8 animate-pulse h-48" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream paper-texture">
      <Navbar
        credits={state.credits?.credits ?? 0}
        plan={(state.credits?.plan as 'free' | 'starter' | 'unlimited' | undefined) ?? 'free'}
        userName={state.user?.name ?? state.user?.email}
      />

      <motion.main
        className="px-4 sm:px-8 lg:px-[8vw] py-10 space-y-8"
        initial="hidden"
        animate="visible"
        variants={pageVariants}
      >
        {state.error && (
          <motion.section variants={sectionVariants}>
            <div className="border border-stamp-red/30 bg-stamp-red/10 p-4 font-sans text-sm text-stamp-red">
              {state.error}
            </div>
          </motion.section>
        )}

        <motion.section variants={sectionVariants}>
          <div className="grid grid-cols-1 xl:grid-cols-[1.5fr_1fr] gap-4">
            <article className="index-card p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                    Profile
                  </p>
                  <h1 className="font-serif text-3xl text-ink-black mt-1">
                    {state.user?.name || 'Student Archive'}
                  </h1>
                  <p className="font-sans text-pencil-gray mt-1">{state.user?.email}</p>
                </div>
                <span className="date-stamp">
                  {(state.credits?.plan || 'free').toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Member Since</p>
                  <p className="font-serif text-lg text-ink-black">{formatDate(state.user?.created_at || '')}</p>
                </div>
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Credit Reset</p>
                  <p className="font-serif text-lg text-ink-black">
                    {formatCountdown(state.credits?.credits_reset_at ?? null, state.credits?.plan)}
                  </p>
                </div>
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Review Accuracy</p>
                  <p className="font-serif text-lg text-ink-black">
                    {state.progress?.midtermReview.accuracyPercent ?? 0}%
                  </p>
                </div>
              </div>
            </article>

            <article className="index-card p-6 sm:p-8">
              <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75 mb-4">
                Account Snapshot
              </p>
              <div className="space-y-3">
                <div className="flex items-center justify-between border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <CreditCard className="w-4 h-4 text-blueprint-navy" />
                    Remaining Credits
                  </span>
                  <span className="font-mono text-sm text-blueprint-navy uppercase tracking-widest">
                    {state.credits?.plan === 'unlimited' ? 'Unlimited' : state.credits?.credits ?? 0}
                  </span>
                </div>
                <div className="flex items-center justify-between border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <Gauge className="w-4 h-4 text-blueprint-navy" />
                    Credits Used
                  </span>
                  <span className="font-mono text-sm text-blueprint-navy uppercase tracking-widest">
                    {state.stats?.total_credits_used ?? 0}
                  </span>
                </div>
                <div className="flex items-center justify-between border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <CalendarClock className="w-4 h-4 text-blueprint-navy" />
                    Midterms Generated
                  </span>
                  <span className="font-mono text-sm text-blueprint-navy uppercase tracking-widest">
                    {state.stats?.midterms_generated ?? 0}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </motion.section>

        {state.progress && (
          <motion.section variants={sectionVariants}>
            <article className="index-card p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
                <div>
                  <h2 className="font-serif text-2xl text-ink-black">Comprehensive Progress</h2>
                  <p className="font-sans text-sm text-pencil-gray mt-1">
                    Course readiness from briefings, pattern workbench, techniques, and midterm review.
                  </p>
                </div>
                <div className="text-left lg:text-right">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-pencil-gray/70">Completion</p>
                  <p className="font-serif text-3xl text-ink-black">{state.progress.completionPercent}%</p>
                </div>
              </div>

              <div className="h-2 bg-paper-cream border border-pencil-gray/20 overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-blueprint-navy"
                  initial={{ width: 0 }}
                  animate={{ width: `${state.progress.completionPercent}%` }}
                  transition={{ duration: 0.28, ease: EASING.entrance }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                {goals.map((goal) => (
                  <div key={goal.id} className="border border-pencil-gray/15 bg-paper-aged p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {goal.complete ? (
                        <CircleCheck className="w-4 h-4 text-blueprint-navy" />
                      ) : (
                        <CircleDashed className="w-4 h-4 text-pencil-gray" />
                      )}
                      <span className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                        {goal.complete ? 'Complete' : 'In Progress'}
                      </span>
                    </div>
                    <p className="font-sans text-sm text-ink-black min-h-10">{goal.label}</p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blueprint-navy mt-2">{goal.meta}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Analyses Run</p>
                  <p className="font-serif text-xl text-ink-black">{state.stats?.analyses_run ?? 0}</p>
                </div>
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Questions Viewed</p>
                  <p className="font-serif text-xl text-ink-black">{state.stats?.questions_viewed ?? 0}</p>
                </div>
                <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Review Activities</p>
                  <p className="font-serif text-xl text-ink-black">
                    {state.progress.midtermReview.viewedActivities}/{state.progress.midtermReview.totalActivities}
                  </p>
                </div>
              </div>
            </article>
          </motion.section>
        )}

        <motion.section variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h2 className="font-serif text-2xl text-ink-black">Activity Log</h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil-gray/70">Recent Transactions</span>
            </div>

            {state.transactions.length === 0 ? (
              <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-6 text-center font-sans text-sm text-pencil-gray">
                No activity yet.
              </div>
            ) : (
              <div className="space-y-2">
                {state.transactions.slice(0, 10).map((transaction) => {
                  const isCreditGain = transaction.amount > 0;
                  return (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between border border-pencil-gray/15 bg-paper-aged px-4 py-3"
                    >
                      <div>
                        <p className="font-sans text-sm text-ink-black">{transaction.description}</p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-pencil-gray/70 mt-1">
                          {transactionTypeLabel(transaction.type)} • {formatDate(transaction.created_at)}
                        </p>
                      </div>
                      <span
                        className={`font-mono text-sm uppercase tracking-widest ${
                          isCreditGain ? 'text-blueprint-navy' : 'text-stamp-red'
                        }`}
                      >
                        {isCreditGain ? '+' : ''}
                        {transaction.amount}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </article>
        </motion.section>

        <motion.section variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
              <div>
                <h2 className="font-serif text-2xl text-ink-black">Account Controls</h2>
                <p className="font-sans text-sm text-pencil-gray mt-1">
                  Manage billing, password security, and account lifecycle.
                </p>
              </div>
              {state.credits?.plan !== 'unlimited' && (
                <Link
                  to="/upgrade"
                  className="inline-flex items-center gap-2 px-4 py-3 border border-stamp-red/30 bg-stamp-red/10 text-stamp-red hover:bg-stamp-red hover:text-paper-cream transition-colors self-start"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span className="font-condensed text-xs uppercase tracking-widest">Upgrade Plan</span>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                onClick={() => setShowChangePasswordModal(true)}
                className="text-left border border-blueprint-navy/25 bg-blueprint-navy/10 hover:bg-blueprint-navy/15 transition-colors px-4 py-4"
              >
                <p className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
                  <Shield className="w-4 h-4" />
                  Change Password
                </p>
                <p className="font-sans text-sm text-ink-black mt-2">Secure your account with a new password.</p>
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                className="text-left border border-stamp-red/30 bg-stamp-red/10 hover:bg-stamp-red/15 transition-colors px-4 py-4"
              >
                <p className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest text-stamp-red">
                  <UserRound className="w-4 h-4" />
                  Delete Account
                </p>
                <p className="font-sans text-sm text-ink-black mt-2">Permanently remove your account and data.</p>
              </button>
            </div>
          </article>
        </motion.section>
      </motion.main>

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
  );
}
