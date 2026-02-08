import { Eye, BarChart3, FileText, Coins } from 'lucide-react';

interface UsageStatisticsProps {
  stats: {
    questions_viewed: number;
    analyses_run: number;
    midterms_generated: number;
    total_credits_used: number;
  };
  plan: 'free' | 'unlimited';
}

export function UsageStatistics({ stats, plan }: UsageStatisticsProps) {
  const metrics = [
    {
      icon: Eye,
      label: 'Questions Viewed',
      value: stats.questions_viewed,
      show: true,
    },
    {
      icon: BarChart3,
      label: 'Analyses Run',
      value: stats.analyses_run,
      show: true,
    },
    {
      icon: FileText,
      label: 'Midterms Generated',
      value: stats.midterms_generated,
      show: true,
    },
    {
      icon: Coins,
      label: 'Credits Saved',
      value: stats.total_credits_used,
      show: plan === 'unlimited',
    },
  ];

  const visibleMetrics = metrics.filter((metric) => metric.show);

  return (
    <div>
      <h3 className="font-serif text-lg mb-4">Usage Statistics</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div key={metric.label} className="index-card p-6 text-center">
              <Icon className="w-8 h-8 text-blueprint-navy mx-auto mb-3" />
              <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                {metric.label}
              </p>
              <p className="font-mono text-3xl font-medium text-ink-black mt-1">
                {metric.value}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
