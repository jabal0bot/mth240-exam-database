import { motion } from 'framer-motion';
import { Settings } from 'lucide-react';
import type { StudyProgressSnapshot } from '../../lib/studyProgress';

interface TopicMasteryBlueprintProps {
    progress?: StudyProgressSnapshot;
}

export function TopicMasteryBlueprint({ progress }: TopicMasteryBlueprintProps) {
    const topics = [
        { name: 'Integration by Parts', percent: progress?.topicBriefingsCompleted ? 1 : 0.5 },
        { name: 'Trig Substitution', percent: progress?.techniquesCompleted ? 1 : 0.75 },
        { name: 'Partial Fractions', percent: progress?.patternsCompleted ? 1 : 0.28 },
    ];

    return (
        <section className="mb-16">
            <div className="flex items-center justify-between mb-6">
                <h2 className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-cyan-400 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Structural Integrity (Topic Mastery)
                </h2>
            </div>

            <div className="border border-white/20 bg-[#002244]/50 backdrop-blur-sm relative">
                {/* Decorative corner markers */}
                <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white" />
                <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-white" />
                <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white" />
                <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white" />

                <table className="w-full text-left border-collapse">
                    <tbody className="divide-y divide-white/10">
                        {topics.map((topic, idx) => (
                            <tr key={topic.name} className="group hover:bg-white/5 transition-colors">
                                <td className="p-4 w-[30%]">
                                    <div className="flex items-center gap-4">
                                        <div className="w-6 h-6 flex items-center justify-center border border-white/30 text-xs font-mono text-cyan-400">
                                            {String(idx + 1).padStart(2, '0')}
                                        </div>
                                        <span className="font-mono text-sm font-bold text-white">{topic.name}</span>
                                    </div>
                                </td>
                                <td className="p-4 w-[55%]">
                                    <div className="h-4 bg-[#001122] border border-white/20 relative overflow-hidden">
                                        {/* Measurement lines */}
                                        <div className="absolute top-0 bottom-0 left-[25%] border-l border-white/10 border-dashed" />
                                        <div className="absolute top-0 bottom-0 left-[50%] border-l border-white/10 border-dashed" />
                                        <div className="absolute top-0 bottom-0 left-[75%] border-l border-white/10 border-dashed" />

                                        <motion.div
                                            className="h-full bg-cyan-600/80 border-r-2 border-cyan-400 relative"
                                            initial={{ width: 0 }}
                                            whileInView={{ width: `${topic.percent * 100}%` }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 1, delay: idx * 0.1 }}
                                        >
                                            {/* Hazard stripes */}
                                            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(45deg,rgba(0,0,0,.2) 25%,transparent 25%,transparent 50%,rgba(0,0,0,.2) 50%,rgba(0,0,0,.2) 75%,transparent 75%,transparent)', backgroundSize: '8px 8px' }} />
                                        </motion.div>
                                    </div>
                                </td>
                                <td className="p-4 w-[15%] text-right font-mono">
                                    <span className="text-lg font-bold text-white">{Math.round(topic.percent * 100)}%</span>
                                    <span className="text-[10px] text-white/40 block">INTEGRITY</span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
