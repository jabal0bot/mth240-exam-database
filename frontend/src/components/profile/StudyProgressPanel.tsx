import { motion } from 'framer-motion';
import { BookOpen, Target, Trophy, Clock, Zap, BarChart3 } from 'lucide-react';
import type { StudyProgressSnapshot } from '../../lib/studyProgress';

interface StudyProgressPanelProps {
    stats?: {
        questions_viewed: number;
        midterms_generated: number;
        total_study_minutes: number;
    };
    progress?: StudyProgressSnapshot;
}

function formatStudyTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
}

export function StudyProgressPanel({ stats, progress }: StudyProgressPanelProps) {
    // Calculate total progress percentage
    const totalProgress = progress?.completionPercent ?? 0;

    // Six metrics for the grid
    const metrics = [
        {
            label: 'Questions Viewed',
            value: stats?.questions_viewed ?? 0,
            icon: BookOpen,
        },
        {
            label: 'Topics Engaged',
            value: progress?.topicBriefingsRead ?? 0,
            icon: Target,
        },
        {
            label: 'Patterns Mastered',
            value: progress?.patternsMastered ?? 0,
            icon: Zap,
        },
        {
            label: 'Midterms Generated',
            value: stats?.midterms_generated ?? 0,
            icon: Trophy,
        },
        {
            label: 'Study Time',
            value: formatStudyTime(stats?.total_study_minutes ?? 0),
            icon: Clock,
        },
        {
            label: 'Avg Accuracy',
            value: `${progress?.midtermReview.accuracyPercent ?? 0}%`,
            icon: BarChart3,
        },
    ];

    return (
        <div className="bg-white border border-blueprint-navy/15 shadow-sm p-6">
            {/* Header Row */}
            <div className="flex items-center justify-between mb-8">
                <span className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
                    Laboratory Statistics
                </span>
                <div className="flex items-center gap-3">
                    <span className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
                        Total Progress
                    </span>
                    <motion.span
                        className="font-serif text-3xl font-bold text-blueprint-navy"
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.2 }}
                    >
                        {totalProgress}%
                    </motion.span>
                </div>
            </div>

            {/* Metrics Grid - 3x2 desktop, 2 tablet, 1 mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {metrics.map((metric, index) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="border border-blueprint-navy/10 bg-paper-cream/30 p-4 text-center cursor-default group"
                        whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(30, 58, 95, 0.12)', borderColor: 'rgba(30, 58, 95, 0.25)' }}
                    >
                        <motion.div
                            className="flex justify-center mb-3"
                            whileHover={{ scale: 1.1, rotate: 5 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                        >
                            <metric.icon className="w-5 h-5 text-blueprint-navy/60 group-hover:text-blueprint-navy transition-colors" />
                        </motion.div>
                        <div className="font-serif text-2xl font-bold text-ink-black mb-1 group-hover:text-blueprint-navy transition-colors">
                            {metric.value}
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-pencil-gray">
                            {metric.label}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
