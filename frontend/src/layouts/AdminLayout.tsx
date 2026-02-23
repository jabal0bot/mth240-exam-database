import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Mail,
  BarChart3,
  FileText,
  Settings,
  LogOut,
  Shield,
  Menu,
  X,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
}

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navItems: NavItem[] = [
    { path: '/admin', label: 'Overview', icon: LayoutDashboard },
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/contact-forms', label: 'Contact Forms', icon: Mail },
    { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { path: '/admin/content', label: 'Content', icon: FileText },
    { path: '/admin/system', label: 'System', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex bg-paper-cream graph-paper-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden h-screen w-72 shrink-0 sticky top-0 bg-paper-aged/95 backdrop-blur border-r border-blueprint-navy/15 lg:flex lg:flex-col shadow-[4px_0_24px_rgba(30,58,95,0.08)]">
        <div className="p-6 border-b border-blueprint-navy/10">
          <div className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 border border-stamp-red/25 bg-stamp-red/5">
            <Shield className="w-4 h-4 text-stamp-red" />
            <span className="font-mono text-[10px] font-bold text-stamp-red uppercase tracking-[0.16em]">
              Admin
            </span>
          </div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-ink-muted hover:text-blueprint-navy transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="font-sans text-sm">Back to Dashboard</span>
          </Link>
          <h2 className="font-serif font-semibold text-ink-black text-2xl mt-4">
            Arkived Admin
          </h2>
          <p className="font-mono text-[10px] text-ink-muted uppercase tracking-[0.16em] mt-1">
            Platform Management
          </p>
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
                    className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-all ${
                      active
                        ? 'bg-blueprint-navy text-paper-cream shadow-[0_6px_18px_rgba(30,58,95,0.25)]'
                        : 'text-ink-muted hover:bg-blueprint-navy/5 hover:text-ink-black'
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

        <div className="p-4 border-t border-blueprint-navy/10">
          <div className="flex items-center gap-3 mb-4 rounded-sm border border-blueprint-navy/15 px-3 py-2 bg-paper-cream/80">
            <div className="w-8 h-8 rounded-full bg-blueprint-navy/10 border border-blueprint-navy/20 flex items-center justify-center">
              <span className="font-mono text-xs font-bold text-blueprint-navy">
                {user?.email?.charAt(0).toUpperCase() || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-sans text-sm text-ink-black truncate">
                {user?.email || 'Admin User'}
              </p>
              <p className="font-mono text-[10px] text-ink-muted uppercase">
                Administrator
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-ink-muted hover:text-stamp-red hover:bg-stamp-red/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-40 border-b border-blueprint-navy/10 bg-paper-aged/95 backdrop-blur">
          <div className="flex items-center justify-between gap-2 px-4 py-3">
            <button
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="shrink-0 rounded-sm border border-blueprint-navy/25 bg-paper-cream p-2 text-ink-muted"
              aria-label={mobileNavOpen ? 'Close navigation' : 'Open navigation'}
            >
              {mobileNavOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-stamp-red" />
              <h1 className="font-serif text-lg font-semibold text-ink-black">
                Admin
              </h1>
            </div>

            <Link
              to="/dashboard"
              className="shrink-0 rounded-sm border border-blueprint-navy/25 bg-paper-cream px-3 py-1.5 font-mono text-xs text-ink-muted"
            >
              Exit
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-screen bg-transparent">
          <div className="mx-auto max-w-[1400px] px-4 py-4 md:px-6 md:py-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            onClick={() => setMobileNavOpen(false)}
            className="absolute inset-0 bg-ink-black/35"
            aria-label="Close navigation overlay"
          />
          <aside className="relative h-full w-[78vw] max-w-[320px] bg-paper-aged border-r border-blueprint-navy/10 flex flex-col shadow-[8px_0_28px_rgba(30,58,95,0.2)]">
            <div className="p-5 border-b border-blueprint-navy/10">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-stamp-red" />
                  <span className="font-mono text-xs font-bold text-stamp-red uppercase">
                    Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="shrink-0 rounded-sm border border-blueprint-navy/25 bg-paper-cream p-2 text-ink-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <h2 className="font-serif font-semibold text-ink-black text-xl">
                Arkived Admin
              </h2>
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
                        onClick={() => setMobileNavOpen(false)}
                        className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-all ${
                          active
                            ? 'bg-blueprint-navy text-paper-cream'
                            : 'text-ink-muted hover:bg-blueprint-navy/5 hover:text-ink-black'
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

            <div className="p-4 border-t border-ink-black/10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-ink-muted hover:text-stamp-red transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
