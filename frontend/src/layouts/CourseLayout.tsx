import { useEffect, useState } from 'react';
import { Outlet, Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import { Home, BarChart3, Search, Zap, ChevronLeft, User, Menu, X, Infinity as InfinityIcon } from 'lucide-react';
import { apiGet, ApiError, CREDITS_UPDATED_EVENT } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

export default function CourseLayout() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [userCredits, setUserCredits] = useState(0);
  const [plan, setPlan] = useState<'free' | 'starter' | 'unlimited'>('free');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const courseName = 'Calculus 2';

  const navItems: NavItem[] = [
    { path: `/course/${slug}`, label: 'Course Home', icon: Home },
    { path: `/course/${slug}/analysis`, label: 'Analysis', icon: BarChart3 },
    { path: `/course/${slug}/archive`, label: 'Archive', icon: Search },
  ];

  const isActive = (path: string) => {
    const [pathname] = path.split('?');
    return location.pathname === pathname || location.pathname.startsWith(`${pathname}/`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const loadBalance = async () => {
      try {
        const me = await apiGet<{
          user?: {
            credits?: number;
            plan?: 'free' | 'starter' | 'unlimited';
          };
        }>('/api/auth/me');
        setUserCredits(Number(me.user?.credits) || 0);
        setPlan(me.user?.plan ?? 'free');
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 401)) {
          console.error(err);
        }
        setUserCredits(0);
        setPlan('free');
      }
    };

    void loadBalance();
  }, [location.pathname]);

  useEffect(() => {
    const onCreditsUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ credits?: number }>;
      const nextCredits = customEvent.detail?.credits;
      if (typeof nextCredits === 'number' && Number.isFinite(nextCredits)) {
        setUserCredits(nextCredits);
      }

      void apiGet<{
        user?: {
          credits?: number;
          plan?: 'free' | 'starter' | 'unlimited';
        };
      }>('/api/auth/me')
        .then((me) => {
          setUserCredits(Number(me.user?.credits) || 0);
          setPlan(me.user?.plan ?? 'free');
        })
        .catch((err) => {
          if (!(err instanceof ApiError && err.status === 401)) {
            console.error(err);
          }
          setUserCredits(0);
          setPlan('free');
        });
    };

    window.addEventListener(CREDITS_UPDATED_EVENT, onCreditsUpdated as EventListener);
    return () => {
      window.removeEventListener(CREDITS_UPDATED_EVENT, onCreditsUpdated as EventListener);
    };
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex bg-paper-cream">
      <aside className="hidden h-screen w-64 shrink-0 sticky top-0 bg-paper-aged border-r border-pencil-gray/10 lg:flex lg:flex-col">
        <div className="p-6 border-b border-pencil-gray/10">
          <Link to="/dashboard" className="flex items-center gap-2 text-pencil-gray hover:text-ink-black mb-4">
            <ChevronLeft className="w-4 h-4" />
            <span className="font-sans text-sm">Back to Dashboard</span>
          </Link>
          <h2 className="font-serif font-semibold text-ink-black text-xl">{courseName}</h2>
          <span className="date-stamp mt-2 inline-block">Calc II</span>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                      active
                        ? 'bg-blueprint-navy text-paper-cream'
                        : 'text-pencil-gray hover:bg-pencil-gray/10 hover:text-ink-black'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-pencil-gray/10">
          <Link
            to="/upgrade"
            className="flex items-center gap-2 px-3 py-2 bg-blueprint-navy/10 hover:bg-blueprint-navy/20 transition-colors"
          >
            {plan === 'unlimited' ? (
              <InfinityIcon className="w-4 h-4 text-blueprint-navy" />
            ) : (
              <Zap className="w-4 h-4 text-blueprint-navy" />
            )}
            <span className="font-mono text-sm text-blueprint-navy">
              {plan === 'unlimited' ? 'Unlimited' : `${userCredits} credits`}
            </span>
          </Link>

          <div className="flex items-center justify-between mt-4">
            <Link to="/profile" className="flex items-center gap-2 text-pencil-gray hover:text-ink-black">
              <User className="w-4 h-4" />
              <span className="font-sans text-sm">Profile</span>
            </Link>
            <button
              onClick={handleLogout}
              className="font-sans text-sm text-pencil-gray hover:text-ink-black"
            >
              Sign out
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-pencil-gray/10">
            <div className="font-mono text-[7px] text-pencil-gray/40 uppercase tracking-tighter">
              SYS: ONLINE • DOC: 0082-C2
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="md:hidden sticky top-0 z-40 border-b border-pencil-gray/20 bg-paper-aged/95 backdrop-blur">
          <div className="flex items-center justify-between gap-2 px-3 py-2 min-w-0">
            <button
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="shrink-0 rounded-sm border border-pencil-gray/25 bg-white/60 p-2 text-pencil-gray"
              aria-label={mobileNavOpen ? 'Close course navigation' : 'Open course navigation'}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <h2 className="font-serif text-lg font-semibold text-ink-black truncate min-w-0">
              {courseName}
            </h2>
            <Link
              to="/dashboard"
              className="shrink-0 rounded-sm border border-pencil-gray/25 bg-white/60 px-2 py-1 font-condensed text-[10px] uppercase tracking-[0.12em] text-pencil-gray"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <main className="min-h-screen bg-paper-cream">
          <Outlet />
        </main>
      </div>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-ink-black/35"
            aria-label="Close navigation overlay"
          />
          <aside className="relative h-full w-[78vw] max-w-[320px] bg-paper-aged border-r border-pencil-gray/20 flex flex-col">
            <div className="p-5 border-b border-pencil-gray/15">
              <div className="flex items-center justify-between gap-3 mb-3">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 text-pencil-gray hover:text-ink-black min-w-0 flex-1"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span className="font-sans text-sm truncate">Back to Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="shrink-0 rounded-sm border border-pencil-gray/25 bg-white/60 p-2 text-pencil-gray hover:text-ink-black"
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <h2 className="font-serif font-semibold text-ink-black text-xl">{courseName}</h2>
              <span className="date-stamp mt-2 inline-block">Calc II</span>
            </div>

            <nav className="flex-1 p-4">
              <ul className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={() => setMobileNavOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-blueprint-navy text-paper-cream'
                            : 'text-pencil-gray hover:bg-pencil-gray/10 hover:text-ink-black'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="p-4 border-t border-pencil-gray/15">
              <Link
                to="/upgrade"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-2 px-3 py-2 bg-blueprint-navy/10 hover:bg-blueprint-navy/20 transition-colors"
              >
                {plan === 'unlimited' ? (
                  <InfinityIcon className="w-4 h-4 text-blueprint-navy" />
                ) : (
                  <Zap className="w-4 h-4 text-blueprint-navy" />
                )}
                <span className="font-mono text-sm text-blueprint-navy">
                  {plan === 'unlimited' ? 'Unlimited' : `${userCredits} credits`}
                </span>
              </Link>

              <div className="flex items-center justify-between mt-4">
                <Link
                  to="/profile"
                  onClick={() => setMobileNavOpen(false)}
                  className="flex items-center gap-2 text-pencil-gray hover:text-ink-black"
                >
                  <User className="w-4 h-4" />
                  <span className="font-sans text-sm">Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="font-sans text-sm text-pencil-gray hover:text-ink-black"
                >
                  Sign out
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
