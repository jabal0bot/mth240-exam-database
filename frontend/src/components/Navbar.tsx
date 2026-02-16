import { Link, useLocation } from 'react-router-dom';
import { Zap, BookOpen, ArrowUpRight, BarChart3 } from 'lucide-react';

interface NavbarProps {
  credits?: number;
  plan?: 'free' | 'starter' | 'unlimited';
  userName?: string;
  showCredits?: boolean;
}

export default function Navbar({ credits = 0, plan = 'free', userName, showCredits = true }: NavbarProps) {
  const location = useLocation();
  const isCoursePage = location.pathname.startsWith('/course/');
  const isProfilePage = location.pathname === '/profile';
  const isUpgradePage = location.pathname === '/upgrade';
  const hasUnlimited = plan === 'unlimited';
  const displayCredits = Number.isFinite(credits) ? Math.max(0, Math.floor(credits)) : 0;

  return (
    <header className="bg-paper-cream border-b border-pencil-gray/10 sticky top-0 z-50">
      <div className="px-4 sm:px-8 lg:px-[8vw] py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-3">
          <span className="w-8 h-8 border border-blueprint-navy/30 bg-paper-aged flex items-center justify-center">
            <BookOpen className="w-4 h-4 text-blueprint-navy" strokeWidth={1.5} />
          </span>
          <span className="font-serif font-semibold text-ink-black text-xl tracking-tight">
            Arkived
          </span>
          <span className="hidden md:inline date-stamp">v1.0</span>
        </Link>

        {/* Center - Back to course link if on course page */}
        {isCoursePage && (
          <Link
            to="/dashboard"
            className="hidden md:flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors"
          >
            <span className="font-sans text-sm">← Back to Dashboard</span>
          </Link>
        )}

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">
          {showCredits && (
            <Link
              to="/upgrade"
              className="flex items-center gap-2 px-2.5 sm:px-3 py-2 border border-blueprint-navy/25 bg-blueprint-navy/10 hover:bg-blueprint-navy/20 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 text-blueprint-navy" />
              <span className="font-mono text-[11px] sm:text-xs text-blueprint-navy uppercase tracking-widest">
                {hasUnlimited ? 'Unlimited' : `${displayCredits} credits`}
              </span>
            </Link>
          )}

          {!isProfilePage && (
            <Link
              to="/profile"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 border border-pencil-gray/20 bg-paper-aged hover:border-blueprint-navy/40 hover:text-blueprint-navy transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span className="font-condensed text-[10px] uppercase tracking-widest">View Progress</span>
            </Link>
          )}

          {!isUpgradePage && !hasUnlimited && (
            <Link
              to="/upgrade"
              className="hidden md:flex items-center gap-1.5 px-3 py-2 border border-stamp-red/30 bg-stamp-red/10 text-stamp-red hover:bg-stamp-red hover:text-paper-cream transition-colors"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span className="font-condensed text-[10px] uppercase tracking-widest">Upgrade Plan</span>
            </Link>
          )}

          <Link
            to="/profile"
            className="w-9 h-9 border border-blueprint-navy/30 bg-blueprint-navy flex items-center justify-center hover:bg-ink-black transition-colors"
            aria-label="Open profile"
          >
            <span className="font-serif text-paper-cream text-sm">
              {userName?.charAt(0) || 'U'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
