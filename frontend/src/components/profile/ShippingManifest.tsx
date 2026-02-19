import { motion } from 'framer-motion';
import { EASING } from '../../lib/animations';
import { BookOpen, Target, Trophy, Clock } from 'lucide-react';
import type { StudyProgressSnapshot } from '../../lib/studyProgress';

interface ShippingManifestProps {
    stats?: {
        questions_viewed: number;
        midterms_generated: number;
        total_study_minutes: number;
    };
    progress?: StudyProgressSnapshot;
}

export function ShippingManifest({ stats, progress }: ShippingManifestProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: EASING.entrance }}
            className="flex-1 bg-white border border-zinc-300 shadow-sm relative overflow-hidden"
        >
            {/* Background Grid */}
            <div className="absolute inset-0 pointer-events-none opacity-10"
                style={{ backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`, backgroundSize: '20px 20px' }}
            />

            {/* "Official" Header */}
            <header className="border-b-4 border-ink-black p-8 relative">
                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="font-serif text-4xl font-black text-ink-black tracking-tight mb-2">ACADEMIC RECORD</h1>
                        <p className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-500">Manifest: Courses, Progress, & Achievements</p>
                    </div>
                    <div className="text-right hidden sm:block">
                        <p className="font-mono text-xs font-bold text-ink-black">FORM 104-B</p>
                        <p className="font-serif text-sm italic text-zinc-400">Confidential</p>
                    </div>
                </div>
            </header>

            {/* Data Grid */}
            <div className="p-8">

                {/* Top Level Metrics (The "Cargo") */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Q. Viewed', value: stats?.questions_viewed ?? 0, icon: BookOpen },
                        { label: 'Topics', value: progress?.topicBriefingsRead ?? 0, icon: Target },
                        { label: 'Midterms', value: stats?.midterms_generated ?? 0, icon: Trophy },
                        { label: 'Minutes', value: Math.floor((stats?.total_study_minutes ?? 0) / 10), icon: Clock, suffix: '0' },
                    ].map((stat, i) => (
                        <div key={i} className="border border-zinc-200 p-4 bg-zinc-50/50">
                            <div className="flex items-center gap-2 mb-2 text-zinc-400">
                                <stat.icon className="w-4 h-4" />
                                <span className="font-mono text-[10px] uppercase tracking-widest">{stat.label}</span>
                            </div>
                            <p className="font-serif text-3xl font-bold text-ink-black">
                                {stat.value}{stat.suffix && <span className="text-zinc-300 text-lg ml-1">{stat.suffix}</span>}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Current Course "Shipment" */}
                <div className="mb-10">
                    <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-blueprint-navy border-b border-blueprint-navy/20 pb-2 mb-6">
                        Active Module
                    </h3>

                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-blueprint-navy text-white flex items-center justify-center font-serif text-2xl font-bold rounded-sm">
                            C2
                        </div>
                        <div className="flex-1">
                            <h4 className="font-serif text-xl font-bold text-ink-black">Calculus 2 (MATH 117)</h4>
                            <div className="flex items-center gap-4 mt-2">
                                <div className="h-3 flex-1 bg-zinc-100 border border-zinc-200 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress?.completionPercent ?? 0}%` }}
                                        transition={{ duration: 1, delay: 0.5 }}
                                        className="h-full bg-blueprint-navy relative"
                                    >
                                        {/* Striped barber pole effect */}
                                        <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent)', backgroundSize: '1rem 1rem' }} />
                                    </motion.div>
                                </div>
                                <span className="font-mono text-sm font-bold text-blueprint-navy">{progress?.completionPercent ?? 0}%</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Detailed Line Items */}
                <div>
                    <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-zinc-400 border-b border-zinc-200 pb-2 mb-6">
                        Line Items
                    </h3>
                    <div className="space-y-3">
                        {[
                            { name: 'Integration by Parts', status: 'Mastered', date: 'OCT 12' },
                            { name: 'Trig Substitution', status: 'In Progress', date: '---' },
                            { name: 'Partial Fractions', status: 'Pending', date: '---' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-100 border-dashed hover:bg-zinc-50 transition-colors px-2">
                                <span className="font-serif text-ink-black">{item.name}</span>
                                <div className="flex items-center gap-8">
                                    <span className={`font-mono text-[10px] uppercase tracking-widest px-2 py-0.5 rounded ${item.status === 'Mastered' ? 'bg-zinc-900 text-white' :
                                            item.status === 'In Progress' ? 'bg-blueprint-navy/10 text-blueprint-navy' :
                                                'text-zinc-300'
                                        }`}>
                                        {item.status}
                                    </span>
                                    <span className="font-mono text-xs text-zinc-400 w-16 text-right">{item.date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Footer Stamp */}
            <div className="border-t-4 border-ink-black bg-zinc-50 p-6 flex justify-between items-center">
                <p className="font-serif text-xs italic text-zinc-500">Verified by Arkived System Automation</p>
                <div className="border-2 border-stamp-red text-stamp-red px-3 py-1 transform -rotate-2 opacity-80 font-bold text-sm tracking-widest uppercase stencil-font">
                    CONFIDENTIAL
                </div>
            </div>
        </motion.div>
    );
}
