import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Crown, Infinity as InfinityIcon, Zap } from 'lucide-react';
import { Logo } from './Logo';

interface DashboardNavbarProps {
  userName?: string;
  userEmail?: string;
  plan?: 'free' | 'starter' | 'unlimited';
  credits?: number;
  isAdmin?: boolean;
}

export default function DashboardNavbar({
  userName,
  userEmail,
  plan = 'free',
  credits = 0,
  isAdmin = false,
}: DashboardNavbarProps) {
  const location = useLocation();
  const isProfilePage = location.pathname === '/profile';
  const isUpgradePage = location.pathname === '/upgrade';
  const hasUnlimited = plan === 'unlimited';
  const displayCredits = Number.isFinite(credits) ? Math.max(0, Math.floor(credits)) : 0;

  return (
    <header className="w-full bg-paper-cream/95 backdrop-blur-sm border-b border-pencil-gray/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo with v1.0 stamp */}
        <Link to="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Logo size="sm" variant="default" />
          <span className="hidden sm:inline date-stamp text-[10px] font-mono text-pencil-gray/60 ml-2">
            v1.0
          </span>
        </Link>

        {/* Right side actions */}
        <div className="flex items-center gap-4">
          {/* Credits indicator - shows on all pages */}
          <Link
            to="/upgrade"
            className="flex items-center gap-1.5 px-2.5 py-1.5 border border-blueprint-navy/25 bg-blueprint-navy/5 hover:bg-blueprint-navy/10 transition-colors"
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
              to="/arkived-slfg"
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
  );
}
