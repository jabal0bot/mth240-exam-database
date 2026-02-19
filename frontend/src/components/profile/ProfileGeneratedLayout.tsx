import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface ProfileGeneratedLayoutProps {
  children: ReactNode;
  user?: {
    name?: string;
    email: string;
    plan: string;
  };
}

export function ProfileGeneratedLayout({ children, user }: ProfileGeneratedLayoutProps) {
  return (
    <div
      className="min-h-screen pb-20 relative"
      style={{
        color: '#1A1A2E',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        backgroundColor: '#F5F1E8',
      }}
    >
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
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#1E3A5F]/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="w-10 h-10 border-2 border-[#1E3A5F] flex items-center justify-center bg-[#F5F1E8] group-hover:bg-[#1E3A5F] group-hover:text-white transition-colors">
              <span className="font-serif font-bold text-xl">A</span>
            </div>
            <span className="font-mono text-lg font-bold tracking-tight text-[#1E3A5F]">
              ARKIVED
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full border border-[#1E3A5F]/30 flex items-center justify-center text-xs font-bold bg-white text-[#1E3A5F]">
              {user?.name?.[0] || 'U'}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E3A5F]/10 bg-white/50 py-8 mt-12">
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

export default ProfileGeneratedLayout;
