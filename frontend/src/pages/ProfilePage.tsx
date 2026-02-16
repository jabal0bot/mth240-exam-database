import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Clock,
  Lock,
  Shield,
  Target,
  Trophy,
  UserRound,
  Zap,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { apiGet, deleteAccount } from '../lib/api';
import { EASING } from '../lib/animations';
import type { UserStats, StatsResponse } from '../types/profile';
import { createStudyProgressSnapshot, type StudyProgressSnapshot } from '../lib/studyProgress';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { DeleteAccountModal } from '../components/profile/DeleteAccountModal';

type PlanId = 'free' | 'starter' | 'unlimited';

interface UserData {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly plan: PlanId;
  readonly created_at: string;
}

interface TechniqueRecord {
  readonly mastery_status: number;
}

interface CourseRecord {
  readonly id?: string | number;
  readonly slug?: string;
}

interface ProfileState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly user: UserData | null;
  readonly stats: UserStats | null;
  readonly progress: StudyProgressSnapshot | null;
}

const initialState: ProfileState = {
  loading: true,
  error: null,
  user: null,
  stats: null,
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

const formatDate = (value: string): string => {
  const parsed = parseTimestamp(value);
  if (!parsed) return 'Unknown';
  return parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ProfileState>(initialState);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [userRes, statsRes, techniquesRes, coursesRes] = await Promise.all([
          apiGet<{ user: UserData }>('/api/auth/me'),
          apiGet<StatsResponse>('/api/user/stats'),
          apiGet<{ techniques: TechniqueRecord[] }>('/api/user/technique-mastery'),
          apiGet<{ courses: CourseRecord[] }>('/api/courses'),
        ]);

        const primaryCourseSlug = String(
          coursesRes.courses?.[0]?.slug ?? coursesRes.courses?.[0]?.id ?? 'calc2'
        );

        let topicCount = 0;
        try {
          const topicRes = await apiGet<{ topics: unknown[] }>(`/api/courses/${primaryCourseSlug}/topics`);
          topicCount = topicRes.topics?.length ?? 0;
        } catch {
          topicCount = 0;
        }

        const techniquesMastered = (techniquesRes.techniques ?? []).filter(
          (row) => Number(row.mastery_status) === 1
        ).length;

        const progress = createStudyProgressSnapshot({
          courseSlug: primaryCourseSlug,
          topicBriefingsTotal: topicCount,
          techniquesMastered,
          midtermsGenerated: statsRes.midterms_generated ?? 0,
        });

        setState({
          loading: false,
          error: null,
          user: userRes.user,
          stats: statsRes,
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

  const studyMetrics = useMemo(() => {
    if (!state.progress || !state.stats) return [];
    return [
      {
        id: 'questions',
        label: 'Questions',
        value: state.stats.questions_viewed ?? 0,
        icon: BookOpen,
      },
      {
        id: 'topics',
        label: 'Topics',
        value: `${state.progress.topicBriefingsRead}/${state.progress.topicBriefingsTotal}`,
        icon: Target,
      },
      {
        id: 'patterns',
        label: 'Patterns',
        value: `${state.progress.patternsMastered}/${state.progress.patternsTotal}`,
        icon: Zap,
      },
      {
        id: 'midterms',
        label: 'Midterms',
        value: state.progress.midtermsGenerated,
        icon: Trophy,
      },
      {
        id: 'time',
        label: 'Study Time',
        value: formatDuration(state.stats.total_study_minutes ?? 0),
        icon: Clock,
      },
      {
        id: 'accuracy',
        label: 'Accuracy',
        value: `${state.progress.midtermReview.accuracyPercent ?? 0}%`,
        icon: BarChart3,
      },
    ];
  }, [state.progress, state.stats]);

  const topicProgress = useMemo(() => {
    if (!state.progress) return [];
    return [
      { name: 'Integration by Parts', percent: state.progress.topicBriefingsCompleted ? 100 : 50 },
      { name: 'Trig Substitution', percent: state.progress.techniquesCompleted ? 100 : 75 },
      { name: 'Partial Fractions', percent: state.progress.patternsCompleted ? 100 : 25 },
    ];
  }, [state.progress]);

  if (state.loading) {
    return (
      <div className="min-h-screen bg-paper-cream">
        <Navbar plan="free" userName="" />
        <main className="px-4 sm:px-8 lg:px-[8vw] py-10">
          <div className="index-card p-8 animate-pulse h-48" />
        </main>
      </div>
    );
  }

  const userPlan = state.user?.plan ?? 'free';
  const hasUnlimited = userPlan === 'unlimited';

  return (
    <div className="min-h-screen bg-paper-cream paper-texture">
      <Navbar plan={userPlan} userName={state.user?.name ?? state.user?.email} />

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

        {/* Student Archive Header */}
        <motion.section variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-blueprint-navy/70 border border-blueprint-navy/20 px-2 py-1">
                    Student Archive
                  </span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl text-ink-black">
                  {state.user?.name || 'Student'}
                </h1>
                <p className="font-sans text-pencil-gray mt-1">{state.user?.email}</p>
              </div>
              <span
                className={`date-stamp self-start ${
                  hasUnlimited ? 'text-stamp-red border-stamp-red' : ''
                }`}
              >
                {userPlan.toUpperCase()}
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                  Member Since
                </p>
                <p className="font-serif text-lg text-ink-black">
                  {formatDate(state.user?.created_at || '')}
                </p>
              </div>
              <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                  Study Streak
                </p>
                <p className="font-serif text-lg text-ink-black">12 days</p>
              </div>
              <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                  Midterms Generated
                </p>
                <p className="font-serif text-lg text-ink-black">
                  {state.stats?.midterms_generated ?? 0}
                </p>
              </div>
              <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                  Accuracy
                </p>
                <p className="font-serif text-lg text-ink-black">
                  {state.progress?.midtermReview.accuracyPercent ?? 0}%
                </p>
              </div>
            </div>
          </article>
        </motion.section>

        {/* Study Statistics */}
        {state.progress && (
          <motion.section variants={sectionVariants}>
            <article className="index-card p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                <div>
                  <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-blueprint-navy/70 mb-1">
                    Academic Year 2024-2025
                  </p>
                  <h2 className="font-serif text-2xl text-ink-black">Study Statistics</h2>
                </div>
                <div className="text-left lg:text-right">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-pencil-gray/70">
                    Overall Progress
                  </p>
                  <p className="font-serif text-3xl text-ink-black">
                    {state.progress.completionPercent}%
                  </p>
                </div>
              </div>

              <div className="h-2 bg-paper-cream border border-pencil-gray/20 overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-blueprint-navy"
                  initial={{ width: 0 }}
                  animate={{ width: `${state.progress.completionPercent}%` }}
                  transition={{ duration: 0.6, ease: EASING.entrance }}
                />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {studyMetrics.map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <div key={metric.id} className="border border-pencil-gray/15 bg-paper-aged p-4 text-center">
                      <Icon className="w-5 h-5 text-blueprint-navy mx-auto mb-2" />
                      <p className="font-serif text-2xl text-ink-black">{metric.value}</p>
                      <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80 mt-1">
                        {metric.label}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Topic Progress */}
              <div className="border border-pencil-gray/15 bg-paper-aged p-4">
                <p className="font-condensed text-[11px] uppercase tracking-[0.14em] text-blueprint-navy/70 mb-4">
                  Progress by Topic
                </p>
                <div className="space-y-3">
                  {topicProgress.map((topic) => (
                    <div key={topic.name} className="flex items-center gap-4">
                      <span className="font-sans text-sm text-ink-black w-40 shrink-0">
                        {topic.name}
                      </span>
                      <div className="flex-1 h-2 bg-paper-cream border border-pencil-gray/20 overflow-hidden">
                        <motion.div
                          className="h-full bg-blueprint-navy"
                          initial={{ width: 0 }}
                          animate={{ width: `${topic.percent}%` }}
                          transition={{ duration: 0.4, ease: EASING.entrance }}
                        />
                      </div>
                      <span className="font-mono text-xs text-blueprint-navy w-10 text-right">
                        {topic.percent}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </motion.section>
        )}

        {/* Readiness Checkpoints */}
        {state.progress && (
          <motion.section variants={sectionVariants}>
            <article className="index-card p-6 sm:p-8">
              <h2 className="font-serif text-2xl text-ink-black mb-6">Readiness Checkpoints</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                {[
                  {
                    label: 'Topic Briefings',
                    complete: state.progress.topicBriefingsCompleted,
                    meta: `${state.progress.topicBriefingsRead}/${state.progress.topicBriefingsTotal}`,
                  },
                  {
                    label: 'Techniques',
                    complete: state.progress.techniquesCompleted,
                    meta: `${state.progress.techniquesMastered}/${state.progress.techniquesTotal}`,
                  },
                  {
                    label: 'Patterns',
                    complete: state.progress.patternsCompleted,
                    meta: `${state.progress.patternsMastered}/${state.progress.patternsTotal}`,
                  },
                  {
                    label: 'Midterms',
                    complete: state.progress.hasMidtermGenerated,
                    meta: `${state.progress.midtermsGenerated} completed`,
                  },
                  {
                    label: 'Analysis',
                    complete: state.progress.midtermAnalysisCompleted,
                    meta: hasUnlimited ? 'Unlocked' : 'Locked',
                    locked: !hasUnlimited,
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className={`border p-4 ${
                      item.complete
                        ? 'border-blueprint-navy/30 bg-blueprint-navy/5'
                        : 'border-pencil-gray/15 bg-paper-aged'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {item.complete ? (
                        <div className="w-4 h-4 bg-blueprint-navy flex items-center justify-center">
                          <svg className="w-3 h-3 text-paper-cream" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      ) : (
                        <div className="w-4 h-4 border border-pencil-gray/30" />
                      )}
                      <span className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                        {item.complete ? 'Complete' : 'In Progress'}
                      </span>
                    </div>
                    <p className="font-sans text-sm text-ink-black min-h-10">{item.label}</p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blueprint-navy mt-2 flex items-center gap-1">
                      {item.meta}
                      {'locked' in item && item.locked && <Lock className="w-3 h-3" />}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </motion.section>
        )}

        {/* Account Controls */}
        <motion.section variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
              <div>
                <h2 className="font-serif text-2xl text-ink-black">Account Controls</h2>
                <p className="font-sans text-sm text-pencil-gray mt-1">
                  Manage your account security and preferences.
                </p>
              </div>
              {!hasUnlimited && (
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
                className="text-left border border-pencil-gray/20 hover:border-blueprint-navy/30 hover:bg-blueprint-navy/5 transition-colors px-4 py-4"
              >
                <p className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
                  <Shield className="w-4 h-4" />
                  Change Password
                </p>
                <p className="font-sans text-sm text-pencil-gray mt-2">Secure your account with a new password.</p>
              </button>

              <button
                onClick={() => setShowDeleteModal(true)}
                className="text-left border border-pencil-gray/20 hover:border-stamp-red/30 hover:bg-stamp-red/5 transition-colors px-4 py-4"
              >
                <p className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest text-stamp-red">
                  <UserRound className="w-4 h-4" />
                  Delete Account
                </p>
                <p className="font-sans text-sm text-pencil-gray mt-2">Permanently remove your account and data.</p>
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
