import type { ReactNode } from 'react';
import { BarChart3, BookOpen, Clock, Flame, Target } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProfileBlueprintLayoutProps {
    children: ReactNode;
    user?: {
        name?: string;
        email: string;
        plan: string;
    };
    stats?: {
        questions_viewed: number;
        midterms_generated: number;
        total_study_minutes: number;
    };
    progress?: {
        patternsMastered: number;
        patternsTotal: number;
        midtermReview: { accuracyPercent: number };
    };
}

export function ProfileBlueprintLayout({ children, user, stats, progress }: ProfileBlueprintLayoutProps) {
    const formatDuration = (minutes: number) => {
        const h = Math.floor(minutes / 60);
        const m = minutes % 60;
        return `${h}h ${m}m`;
    };

    return (
        <div className="min-h-screen bg-[#003366] text-white font-mono selection:bg-cyan-500 selection:text-black overflow-x-hidden">
            {/* Blueprint Grid Background */}
            <div
                className="fixed inset-0 pointer-events-none opacity-20"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
                    backgroundSize: '40px 40px'
                }}
            />
            <div
                className="fixed inset-0 pointer-events-none opacity-10"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
                    backgroundSize: '10px 10px'
                }}
            />

            {/* Navigation / Header */}
            <nav className="sticky top-0 z-40 bg-[#002244]/90 backdrop-blur-md border-b border-white/20">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <Link to="/dashboard" className="flex items-center gap-3 group">
                            <div className="w-10 h-10 border-2 border-white flex items-center justify-center bg-[#003366] group-hover:bg-white group-hover:text-[#003366] transition-colors">
                                <span className="font-serif font-bold text-xl">A</span>
                            </div>
                            <span className="font-mono text-lg font-bold tracking-tight">ARKIVED<span className="text-cyan-400">.CAD</span></span>
                        </Link>
                        <div className="hidden sm:flex items-center gap-2 text-xs text-white/50 font-mono">
                            <span>PROJECT: STUDENT</span>
                            <span>/</span>
                            <span className="text-cyan-400">PROFILE_VIEW_v2.0</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="px-3 py-1 border border-white/20 text-xs font-mono text-cyan-400">
                            STATUS: ACTIVE
                        </div>
                        <div className="w-8 h-8 rounded-none border border-white flex items-center justify-center text-xs font-bold bg-[#003366]">
                            {user?.name?.[0] || 'U'}
                        </div>
                    </div>
                </div>

                {/* Technical Stats Ticker */}
                <div className="border-b border-white/20 bg-[#001a33] overflow-x-auto no-scrollbar">
                    <div className="max-w-7xl mx-auto flex divide-x divide-white/20 min-w-max">
                        {[
                            { label: "Total Q's", value: stats?.questions_viewed ?? 0, icon: BookOpen },
                            { label: "Patterns", value: `${progress?.patternsMastered ?? 0}/${progress?.patternsTotal ?? 10}`, icon: Target },
                            { label: "Accuracy", value: `${progress?.midtermReview?.accuracyPercent ?? 0}%`, icon: BarChart3, color: "text-green-400" },
                            { label: "Study Time", value: formatDuration(stats?.total_study_minutes ?? 0), icon: Clock },
                            { label: "Streak", value: "12 Days", icon: Flame, color: "text-amber-400" }, // Mock data for streak
                        ].map((item, idx) => (
                            <div key={idx} className="px-6 py-2 flex items-center gap-4 min-w-[140px] hover:bg-white/5 transition-colors">
                                <item.icon className={`w-4 h-4 ${item.color || 'text-cyan-400'}`} />
                                <div className="flex flex-col">
                                    <span className="text-[9px] uppercase tracking-widest text-white/50">{item.label}</span>
                                    <span className="font-mono text-sm font-bold">{item.value}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-white mb-12">
                    <div>
                        <h1 className="font-mono text-4xl font-bold text-white tracking-tighter mb-2">
                            BLUEPRINT: <span className="text-cyan-400">{user?.name?.toUpperCase() ?? 'STUDENT'}</span>
                        </h1>
                        <p className="font-mono text-sm text-white/60 max-w-lg leading-relaxed border-l-2 border-cyan-400 pl-4">
                            Architectural review of academic performance. Structural integrity of knowledge base is currently being assessed.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-[10px] text-white/40 uppercase tracking-widest">Last Update</p>
                            <p className="text-xs font-mono text-cyan-400">{new Date().toLocaleDateString()}</p>
                        </div>
                    </div>
                </header>

                {children}

            </main>

            {/* Footer */}
            <footer className="border-t border-white/20 bg-[#001a33] py-8 mt-12">
                <div className="max-w-7xl mx-auto px-6 flex justify-between items-center text-xs font-mono text-white/40">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-cyan-400 animate-pulse" />
                        <span>SYSTEM ONLINE</span>
                    </div>
                    <p>ARKIVED ENG. CORP © {new Date().getFullYear()}</p>
                </div>
            </footer>
        </div>
    );
}
