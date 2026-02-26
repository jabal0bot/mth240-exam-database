import { motion } from 'framer-motion';

interface PhaseStat {
  name: string;
  score: number;
  color: string;
}

interface StatsSummaryProps {
  stats: PhaseStat[];
  overallScore: number;
  timeSpentMinutes?: number;
}

export default function StatsSummary({
  stats,
  overallScore,
  timeSpentMinutes,
}: StatsSummaryProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-forest-green';
    if (score >= 60) return 'text-amber-600';
    return 'text-stamp-red';
  };

  const getBarColor = (score: number) => {
    if (score >= 80) return 'bg-forest-green';
    if (score >= 60) return 'bg-amber-500';
    return 'bg-stamp-red';
  };

  return (
    <div className="tm-surface tm-frame w-full p-6">
      <h3 className="font-condensed text-xs uppercase tracking-wider text-pencil-gray mb-4 text-center">
        Your Performance
      </h3>

      {/* Individual Phase Stats */}
      <div className="space-y-4 mb-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + index * 0.1, duration: 0.3 }}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-ink-black">{stat.name}</span>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 + index * 0.1, duration: 0.3 }}
                className={`text-sm font-bold ${getScoreColor(stat.score)}`}
              >
                {stat.score}%
              </motion.span>
            </div>
            <div className="h-2 bg-pencil-gray/20 rounded-full overflow-hidden">
              <motion.div
                className={`h-full ${getBarColor(stat.score)}`}
                initial={{ width: 0 }}
                animate={{ width: `${stat.score}%` }}
                transition={{
                  delay: 0.3 + index * 0.1,
                  duration: 0.8,
                  ease: [0.4, 0, 0.2, 1],
                }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-blueprint-navy/18" />

      {/* Overall Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.3 }}
        className="text-center"
      >
        <div className="flex justify-between items-center mb-2">
          <span className="font-serif text-lg font-semibold text-ink-black">
            Overall Mastery
          </span>
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
            className={`text-2xl font-bold ${getScoreColor(overallScore)}`}
          >
            {overallScore}%
          </motion.span>
        </div>
        <div className="h-3 bg-pencil-gray/20 rounded-full overflow-hidden">
          <motion.div
            className={`h-full ${getBarColor(overallScore)}`}
            initial={{ width: 0 }}
            animate={{ width: `${overallScore}%` }}
            transition={{
              delay: 0.7,
              duration: 1,
              ease: [0.4, 0, 0.2, 1],
            }}
          />
        </div>

        {overallScore >= 75 ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-forest-green text-sm mt-2 font-medium"
          >
            Congratulations! You've achieved mastery!
          </motion.p>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-amber-600 text-sm mt-2 font-medium"
          >
            Keep practicing to reach 75% mastery!
          </motion.p>
        )}
      </motion.div>

      {/* Time Spent */}
      {typeof timeSpentMinutes === 'number' && timeSpentMinutes > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.3 }}
          className="mt-4 border-t border-blueprint-navy/18 pt-4 text-center"
        >
          <span className="text-xs text-pencil-gray">
            Time spent: {Math.floor(timeSpentMinutes / 60)}h {timeSpentMinutes % 60}m
          </span>
        </motion.div>
      )}
    </div>
  );
}
