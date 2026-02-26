import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import DashboardNavbar from '../components/DashboardNavbar';
import { ApiError, CREDITS_UPDATED_EVENT, apiGet } from '../lib/api';

interface MeResponse {
  user?: {
    name?: string;
    email?: string;
    credits?: number;
    plan?: 'free' | 'starter' | 'unlimited';
    is_admin?: boolean;
  };
}

export default function CourseLayout() {
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [credits, setCredits] = useState<number>(0);
  const [plan, setPlan] = useState<'free' | 'starter' | 'unlimited'>('free');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await apiGet<MeResponse>('/api/auth/me');
        const user = response.user;
        setUserName(user?.name ?? '');
        setUserEmail(user?.email ?? '');
        setCredits(Number(user?.credits) || 0);
        setPlan(user?.plan ?? 'free');
        setIsAdmin(Boolean(user?.is_admin));
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 401)) {
          console.error('Failed to load course layout user:', err);
        }
        setUserName('');
        setUserEmail('');
        setCredits(0);
        setPlan('free');
        setIsAdmin(false);
      }
    };

    void loadUser();

    const handleCreditsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ credits?: number }>;
      const nextCredits = customEvent.detail?.credits;
      if (typeof nextCredits === 'number' && Number.isFinite(nextCredits)) {
        setCredits(nextCredits);
      }
    };

    window.addEventListener(CREDITS_UPDATED_EVENT, handleCreditsUpdated as EventListener);
    return () => {
      window.removeEventListener(CREDITS_UPDATED_EVENT, handleCreditsUpdated as EventListener);
    };
  }, []);

  return (
    <div className="min-h-screen bg-paper-cream">
      <DashboardNavbar
        userName={userName}
        userEmail={userEmail}
        plan={plan}
        credits={credits}
        isAdmin={isAdmin}
      />
      <main className="lg:ml-[var(--dashboard-sidebar-width)] min-h-screen transition-[margin] duration-300">
        <Outlet />
      </main>
    </div>
  );
}
