import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Crown, Infinity as InfinityIcon, Zap, BookOpen, Target, Layers, Grid3X3, FileText, BarChart3, Sparkles, Home, User, Menu, X } from 'lucide-react';
import { Logo } from './Logo';

interface DashboardNavbarProps {
  userName?: string;
  userEmail?: string;
  plan?: 'free' | 'starter' | 'unlimited';
  credits?: number;
  isAdmin?: boolean;
}

const NavSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mb-6">
    <h3 className="px-3 mb-2 text-[9px] font-mono font-bold text-pencil-gray/50 uppercase tracking-[0.2em]">
      {title}
    </h3>
    {children}
  </div>
);

const NavLink = ({
  to,
  icon: Icon,
  label,
  isActive,
  badge,
}: {
  to: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  badge?: string;
}) => (
  <Link
    to={to}
    className={`group flex items-center gap-2.5 px-3 py-2 text-sm transition-all duration-200 border-l-2 ${
      isActive
        ? 'border-gold bg-gold/5 text-ink-black'
        : 'border-transparent text-ink-muted hover:text-ink-black hover:bg-paper-aged/50'
    }`}
  >
    <Icon className={`w-4 h-4 ${isActive ? 'text-gold' : 'text-pencil-gray group-hover:text-ink-black'}`} />
    <span className="font-sans">{label}</span>
    {badge && (
      <span className="ml-auto text-[9px] font-mono font-bold text-amber-700 bg-amber-100 px-1.5 py-0.5 uppercase tracking-wider">
        {badge}
      </span>
    )}
  </Link>
);

export default function DashboardNavbar({
  userName,
  userEmail,
  plan = 'free',
  credits = 0,
  isAdmin = false,
}: DashboardNavbarProps) {
  const location = useLocation();
  const { slug } = useParams();
  const courseSlug = slug || 'calc2';
  const isProfilePage = location.pathname === '/profile';
  const isUpgradePage = location.pathname === '/upgrade';
  const isDashboardPage = location.pathname === '/dashboard';
  const hasUnlimited = plan === 'unlimited';
  const hasStarter = plan === 'starter';
  const displayCredits = Number.isFinite(credits) ? Math.max(0, Math.floor(credits)) : 0;

  const isTechniquePath = location.pathname.includes('/technique/');
  const isPatternPath = location.pathname.includes('/pattern/');
  const isArchivePath = location.pathname.includes('/archive');
  const isAnalysisPath = location.pathname.includes('/analysis') && !location.pathname.includes('/analysis/');
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const stored = localStorage.getItem('arkived:dashboard-sidebar-open:v1');
    if (stored === '0') return false;
    if (stored === '1') return true;
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem('arkived:dashboard-sidebar-open:v1', isDesktopSidebarOpen ? '1' : '0');
    document.documentElement.style.setProperty(
      '--dashboard-sidebar-width',
      isDesktopSidebarOpen ? '16rem' : '0rem'
    );
  }, [isDesktopSidebarOpen]);

  return (
    <>
      {/* Desktop Toggle Button */}
      <button
        type="button"
        onClick={() => setIsDesktopSidebarOpen((previous) => !previous)}
        className="hidden lg:flex fixed top-[max(1rem,env(safe-area-inset-top))] z-40 items-center gap-1.5 rounded-sm border border-pencil-gray/35 bg-paper-cream/95 px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-ink-black shadow-md backdrop-blur-sm transition-[left,background-color] duration-300 hover:bg-paper-aged"
        style={{ left: isDesktopSidebarOpen ? '16.75rem' : '1.25rem' }}
        aria-label={isDesktopSidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
      >
        {isDesktopSidebarOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
        {isDesktopSidebarOpen ? 'Hide' : 'Menu'}
      </button>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed left-0 top-0 h-screen w-64 bg-paper-cream border-r border-pencil-gray/20 z-50 transition-transform duration-300 ${
          isDesktopSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-pencil-gray/20">
          <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Logo size="sm" variant="default" />
            <span className="text-[10px] font-mono text-pencil-gray/60">v1.0</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-3">
          <NavSection title="Home">
            <NavLink
              to="/dashboard"
              icon={Home}
              label="Dashboard"
              isActive={isDashboardPage}
            />
            <NavLink
              to="/profile"
              icon={User}
              label="Profile"
              isActive={isProfilePage}
            />
          </NavSection>

          <NavSection title="Learn">
            <NavLink
              to={`/course/${courseSlug}`}
              icon={BookOpen}
              label="Course Home"
              isActive={location.pathname === `/course/${courseSlug}`}
            />
            <NavLink
              to={`/course/${courseSlug}/analysis`}
              icon={BarChart3}
              label="Topic Analysis"
              isActive={isAnalysisPath}
            />
            <NavLink
              to={`/course/${courseSlug}/archive?mode=technique`}
              icon={Target}
              label="Technique Mastery"
              isActive={isTechniquePath || (isArchivePath && location.search.includes('technique'))}
            />
            <NavLink
              to={`/course/${courseSlug}/archive?mode=patterns`}
              icon={Layers}
              label="Pattern Workbench"
              isActive={isPatternPath || (isArchivePath && location.search.includes('patterns'))}
            />
          </NavSection>

          <NavSection title="Practice">
            <NavLink
              to={`/course/${courseSlug}/archive?mode=exam`}
              icon={FileText}
              label="Midterm Exam"
              isActive={isArchivePath && location.search.includes('exam')}
            />
            <NavLink
              to={`/course/${courseSlug}/archive?mode=library`}
              icon={Grid3X3}
              label="Question Library"
              isActive={isArchivePath && location.search.includes('library')}
              badge={hasStarter || hasUnlimited ? 'PRO' : undefined}
            />
          </NavSection>

          {isAdmin && (
            <NavSection title="Admin">
              <NavLink
                to="/admin"
                icon={Sparkles}
                label="Admin Panel"
                isActive={location.pathname === '/admin'}
              />
            </NavSection>
          )}
        </nav>

        {/* Bottom: Credits & Upgrade */}
        <div className="p-4 border-t border-pencil-gray/20 space-y-3">
          {/* Credits indicator */}
          <Link
            to="/upgrade"
            className="flex items-center justify-between px-3 py-2 border border-blueprint-navy/25 bg-blueprint-navy/5 hover:bg-blueprint-navy/10 transition-colors"
          >
            <div className="flex items-center gap-2">
              {hasUnlimited ? (
                <InfinityIcon className="w-4 h-4 text-blueprint-navy" />
              ) : (
                <Zap className="w-4 h-4 text-blueprint-navy" />
              )}
              <span className="font-mono text-[10px] text-blueprint-navy uppercase tracking-widest">
                {hasUnlimited ? 'Unlimited' : 'Credits'}
              </span>
            </div>
            {!hasUnlimited && (
              <span className="font-mono text-sm font-bold text-blueprint-navy">
                {displayCredits}
              </span>
            )}
          </Link>

          {/* Upgrade CTA - only show for free users */}
          {!hasUnlimited && !isUpgradePage && (
            <Link
              to="/upgrade"
              className="group flex items-center justify-center gap-2 w-full px-3 py-2.5 bg-amber-50 border border-amber-600/40 hover:border-amber-600 hover:bg-amber-100 transition-all"
            >
              <Crown className="w-3.5 h-3.5 text-amber-700" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-800">
                {hasStarter ? 'Upgrade to Unlimited' : 'Upgrade Plan'}
              </span>
            </Link>
          )}

          {/* Unlimited badge */}
          {hasUnlimited && (
            <div className="flex items-center justify-center gap-2 px-3 py-2 bg-amber-50 border border-amber-600/40">
              <InfinityIcon className="w-3.5 h-3.5 text-amber-700" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-amber-800">
                Infinite Access
              </span>
            </div>
          )}

          {/* User */}
          <Link
            to="/profile"
            className="flex items-center gap-3 pt-3 border-t border-pencil-gray/20"
          >
            <div className="h-9 w-9 bg-paper-aged rounded-full overflow-hidden border border-ink-black grayscale">
              <img
                alt="Student profile"
                className="w-full h-full object-cover"
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                  userName || userEmail || 'Student'
                )}&background=F5F1E8&color=1A1A2E`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-serif font-bold text-ink-black truncate">
                {userName || userEmail || 'Student'}
              </p>
              <p className="text-[9px] font-mono text-pencil-gray uppercase tracking-wider">
                {plan} plan
              </p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Mobile/Tablet Header */}
      <header className="lg:hidden w-full bg-paper-cream/95 backdrop-blur-sm border-b border-pencil-gray/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Logo size="sm" variant="default" />
            <span className="text-[10px] font-mono text-pencil-gray/60">v1.0</span>
          </Link>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Credits indicator */}
            <Link
              to="/upgrade"
              className="flex items-center gap-1.5 px-2.5 py-1.5 border border-blueprint-navy/25 bg-blueprint-navy/5"
            >
              {hasUnlimited ? (
                <InfinityIcon className="w-3.5 h-3.5 text-blueprint-navy" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-blueprint-navy" />
              )}
              <span className="font-mono text-[10px] text-blueprint-navy uppercase tracking-widest">
                {hasUnlimited ? 'Unlimited' : `${displayCredits} cr`}
              </span>
            </Link>

            {/* Upgrade Button - Engineering Library Style */}
            {!isUpgradePage && !hasUnlimited && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <Link
                  to="/upgrade"
                  className="group flex items-center gap-1.5 bg-paper-aged border border-amber-600/40 hover:border-amber-600 px-2.5 py-1.5 transition-all duration-300"
                  style={{
                    boxShadow: '0 1px 2px rgba(217, 180, 90, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                  }}
                  title="Upgrade to Pro"
                >
                  {/* Brass/corner markers */}
                  <span className="absolute -top-px -left-px w-1.5 h-1.5 border-t border-l border-amber-700/60"></span>
                  <span className="absolute -top-px -right-px w-1.5 h-1.5 border-t border-r border-amber-700/60"></span>
                  <span className="absolute -bottom-px -left-px w-1.5 h-1.5 border-b border-l border-amber-700/60"></span>
                  <span className="absolute -bottom-px -right-px w-1.5 h-1.5 border-b border-r border-amber-700/60"></span>

                  {/* Crown icon */}
                  <motion.div
                    className="relative"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-700" strokeWidth={2} />
                  </motion.div>

                  <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-800 group-hover:text-amber-900 transition-colors">
                    Pro
                  </span>
                </Link>
              </motion.div>
            )}
            {!isUpgradePage && hasUnlimited && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                <div
                  className="group flex items-center gap-1.5 bg-paper-aged border border-amber-600/40 px-2.5 py-1.5"
                  style={{
                    boxShadow: '0 1px 2px rgba(217, 180, 90, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.5)',
                  }}
                  title="Unlimited active"
                >
                  <span className="absolute -top-px -left-px w-1.5 h-1.5 border-t border-l border-amber-700/60"></span>
                  <span className="absolute -top-px -right-px w-1.5 h-1.5 border-t border-r border-amber-700/60"></span>
                  <span className="absolute -bottom-px -left-px w-1.5 h-1.5 border-b border-l border-amber-700/60"></span>
                  <span className="absolute -bottom-px -right-px w-1.5 h-1.5 border-b border-r border-amber-700/60"></span>

                  <InfinityIcon className="w-3.5 h-3.5 text-amber-700" />
                  <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-amber-800">
                    Infinite
                  </span>
                </div>
              </motion.div>
            )}

            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-blueprint-navy/25 bg-paper-aged text-blueprint-navy hover:bg-blueprint-navy/5 transition-colors font-mono text-[10px] uppercase tracking-widest"
              >
                Admin
              </Link>
            )}

            {/* Profile link */}
            {!isProfilePage ? (
              <Link
                to={'/profile'}
                className="flex items-center gap-3 border-l border-pencil-gray/20 pl-4"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-serif font-bold text-ink-black">
                    {userName || userEmail || 'Student'}
                  </p>
                </div>
                <div className="h-10 w-10 bg-paper-aged rounded-full overflow-hidden border border-ink-black grayscale hover:opacity-80 transition-opacity">
                  <img
                    alt="Student profile"
                    className="w-full h-full object-cover"
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                      userName || userEmail || 'Student'
                    )}&background=F5F1E8&color=1A1A2E`}
                  />
                </div>
              </Link>
            ) : (
              <Link
                to={'/dashboard'}
                className="flex items-center gap-3 border-l border-pencil-gray/20 pl-4"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-serif font-bold text-ink-black">
                    {userName || userEmail || 'Student'}
                  </p>
                </div>
                <div className="h-10 w-10 bg-paper-aged rounded-full overflow-hidden border border-ink-black grayscale hover:opacity-80 transition-opacity">
                  <img
                    alt="Student profile"
                    className="w-full h-full object-cover"
                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                      userName || userEmail || 'Student'
                    )}&background=F5F1E8&color=1A1A2E`}
                  />
                </div>
              </Link>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
