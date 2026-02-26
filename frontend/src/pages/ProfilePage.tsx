import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, apiPost } from '../lib/api';
import type { UserStats, StatsResponse } from '../types/profile';
import { createStudyProgressSnapshot, type StudyProgressSnapshot } from '../lib/studyProgress';
import DashboardNavbar from '../components/DashboardNavbar';
import ProfileHeaderCard from '../components/profile/ProfileHeaderCard';
import { StudyProgressPanel } from '../components/profile/StudyProgressPanel';
import { ReadinessCheckpointsBlueprint } from '../components/profile/ReadinessCheckpointsBlueprint';
import { AccountSettings } from '../components/profile/AccountSettings';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { DeleteAccountModal } from '../components/profile/DeleteAccountModal';

type PlanId = 'free' | 'starter' | 'unlimited';

interface UserData {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly plan: PlanId;
  readonly created_at: string;
  readonly credits?: number;
  readonly has_unlimited?: number;
}

interface TechniqueRecord {
  readonly mastery_status: number;
}

interface CourseRecord {
  readonly id?: string | number;
  readonly slug?: string;
}


const resolvePrimaryCourseSlug = (courses: readonly CourseRecord[]): string | null => {
  const calc2 = courses.find((course) => String(course.slug ?? course.id ?? '').toLowerCase() === 'calc2');
  const primary = calc2 ?? courses[0];
  const raw = primary?.slug ?? primary?.id;
  if (!raw) return null;
  const slug = String(raw).trim();
  return slug || null;
};

interface ProfileState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly user: UserData | null;
  readonly stats: UserStats | null;
  readonly progress: StudyProgressSnapshot | null;
  readonly courseSlug: string | null;
}

const initialState: ProfileState = {
  loading: true,
  error: null,
  user: null,
  stats: null,
  progress: null,
  courseSlug: null,
};

interface ModalState {
  changePassword: boolean;
  deleteAccount: boolean;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [state, setState] = useState<ProfileState>(initialState);
  const [modals, setModals] = useState<ModalState>({
    changePassword: false,
    deleteAccount: false,
  });

  useEffect(() => {
    const load = async () => {
      const [userRes, statsRes, techniquesRes, coursesRes] = await Promise.allSettled([
        apiGet<{ user: UserData }>('/api/auth/me'),
        apiGet<StatsResponse>('/api/user/stats'),
        apiGet<{ techniques: TechniqueRecord[] }>('/api/user/technique-mastery'),
        apiGet<{ courses: CourseRecord[] }>('/api/courses'),
      ]);

      if (userRes.status === 'rejected' && userRes.reason?.status === 401) {
        navigate('/login', { replace: true });
        return;
      }

      const user = userRes.status === 'fulfilled' ? userRes.value.user : null;
      const stats = statsRes.status === 'fulfilled' ? statsRes.value : null;
      const techniques = techniquesRes.status === 'fulfilled' ? techniquesRes.value.techniques ?? [] : [];
      const courses = coursesRes.status === 'fulfilled' ? coursesRes.value.courses ?? [] : [];
      const primaryCourseSlug = resolvePrimaryCourseSlug(courses);

      let topicCount = 0;
      if (primaryCourseSlug) {
        try {
          const topicRes = await apiGet<{ topics: unknown[] }>(`/api/courses/${primaryCourseSlug}/topics`);
          topicCount = topicRes.topics?.length ?? 0;
        } catch {
          topicCount = 0;
        }
      }

      const techniquesMastered = techniques.filter((row) => Number(row.mastery_status) === 1).length;

      const progress = createStudyProgressSnapshot({
        courseSlug: primaryCourseSlug ?? 'unknown',
        topicBriefingsTotal: topicCount || 0,
        techniquesMastered,
        midtermsGenerated: stats?.midterms_generated ?? 0,
        questionsAnswered: stats?.questions_viewed ?? 0,
      });

      setState({
        loading: false,
        error: null,
        user,
        stats,
        progress,
        courseSlug: primaryCourseSlug ?? null,
      });
    };

    void load();
  }, [navigate]);

  const handleDeleteAccount = async () => {
    await apiPost('/api/user/delete-account', {});
    navigate('/login', { replace: true });
  };

  if (state.loading) {
    return (
      <div className="min-h-screen" style={{ background: '#F5F1E8' }}>
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-white/50 rounded" />
            <div className="h-64 bg-white/50 rounded" />
          </div>
        </div>
      </div>
    );
  }

  const userCredits = state.user?.credits ?? 0;

  return (
    <div className="min-h-screen pb-20 relative bg-paper-cream">
      {/* Graph paper background layer - separate from content */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundColor: '#F5F1E8',
          backgroundImage: `
            linear-gradient(#1E3A5F33 1px, transparent 1px),
            linear-gradient(90deg, #1E3A5F33 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          backgroundPosition: '0 0',
          opacity: 0.15,
        }}
      />

      {/* Standard Dashboard Navbar */}
      <DashboardNavbar
        userName={state.user?.name}
        userEmail={state.user?.email}
        plan={state.user?.plan}
        credits={userCredits}
      />

      {/* Main Content - pt-24 to account for sticky navbar */}
      <main className="relative z-10 lg:ml-[var(--dashboard-sidebar-width)] pt-24 pb-8 transition-[margin] duration-300">
        <div className="max-w-6xl mx-auto px-6 space-y-8">
        <ProfileHeaderCard
          user={state.user || undefined}
          stats={state.stats || undefined}
          progress={state.progress || undefined}
        />
        <StudyProgressPanel
          stats={state.stats || undefined}
          progress={state.progress || undefined}
        />
        <ReadinessCheckpointsBlueprint
          progress={state.progress || undefined}
          courseSlug={state.courseSlug ?? undefined}
        />

        {/* Account Settings Section */}
        <section className="mt-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-blueprint-navy/15" />
            <span className="text-[10px] font-mono font-bold text-blueprint-navy uppercase tracking-[0.2em]">
              Account Maintenance
            </span>
            <div className="h-px flex-1 bg-blueprint-navy/15" />
          </div>
          <AccountSettings
            onChangePassword={() => setModals(prev => ({ ...prev, changePassword: true }))}
            onDeleteAccount={() => setModals(prev => ({ ...prev, deleteAccount: true }))}
          />
        </section>
        </div>
      </main>

      {/* Modals */}
      <ChangePasswordModal
        isOpen={modals.changePassword}
        onClose={() => setModals(prev => ({ ...prev, changePassword: false }))}
        userEmail={state.user?.email || ''}
      />
      <DeleteAccountModal
        isOpen={modals.deleteAccount}
        onClose={() => setModals(prev => ({ ...prev, deleteAccount: false }))}
        userName={state.user?.name || state.user?.email?.split('@')[0] || 'Student'}
        userEmail={state.user?.email || ''}
        onConfirmDelete={handleDeleteAccount}
      />

      {/* Footer */}
      <footer className="relative z-10 lg:ml-[var(--dashboard-sidebar-width)] border-t border-[#1E3A5F]/10 bg-white/50 py-8 mt-12 transition-[margin] duration-300">
        <div className="max-w-6xl mx-auto px-6 flex justify-between items-center text-xs font-mono text-[#1E3A5F]/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#1E3A5F] animate-pulse" />
            <span>SYSTEM ONLINE</span>
          </div>
          <p>ARKIVED © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
