import { useEffect, useState } from 'react';
import { BarChart3, Users, DollarSign, TrendingUp } from 'lucide-react';
import { getAdminAnalyticsOverview, getAdminRevenue, ApiError } from '../../lib/api';
import type { AnalyticsOverview, RevenueData } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  subtitle?: string;
}

function StatCard({ title, value, icon: Icon, subtitle }: StatCardProps) {
  return (
    <div className="bg-paper-surface border border-ink-black/10 p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold text-ink-muted uppercase tracking-wider mb-1">{title}</p>
          <p className="font-serif text-3xl font-semibold text-ink-black">{value}</p>
          {subtitle && <p className="font-sans text-sm text-ink-muted mt-1">{subtitle}</p>}
        </div>
        <div className="p-3 bg-blueprint-navy/5">
          <Icon className="w-5 h-5 text-blueprint-navy" />
        </div>
      </div>
    </div>
  );
}

export default function PlatformAnalytics() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [revenue, setRevenue] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [overviewData, revenueData] = await Promise.all([
          getAdminAnalyticsOverview(),
          getAdminRevenue(),
        ]);
        setOverview(overviewData);
        setRevenue(revenueData);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load analytics');
        }
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  if (loading) {
    return <LoadingState message="Loading analytics..." />;
  }

  if (error) {
    return <ErrorApology title="Failed to load analytics" message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-gold" />
          <span className="font-mono text-[10px] font-bold text-gold uppercase tracking-[0.2em]">Analytics</span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">Platform Analytics</h1>
      </div>

      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard title="Total Users" value={overview.users.total.toLocaleString()} icon={Users} />
          <StatCard title="This Month" value={`+${overview.users.newThisMonth}`} icon={TrendingUp} subtitle="New signups" />
          <StatCard title="Revenue" value={`$${overview.revenue.thisMonth.toLocaleString()}`} icon={DollarSign} subtitle="This month" />
          <StatCard title="Questions" value={overview.content.totalQuestions.toLocaleString()} icon={BarChart3} />
        </div>
      )}

      {revenue && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-paper-surface border border-ink-black/10 p-6">
            <h2 className="font-serif text-xl font-semibold text-ink-black mb-4">Plan Distribution</h2>
            <div className="space-y-3">
              {Object.entries(revenue.planDistribution).map(([plan, count]) => (
                <div key={plan} className="flex items-center justify-between">
                  <span className="font-sans text-sm capitalize">{plan}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-paper-cream overflow-hidden">
                      <div
                        className="h-full bg-blueprint-navy"
                        style={{ width: `${(count / revenue.conversions.totalUsers) * 100}%` }}
                      />
                    </div>
                    <span className="font-mono text-sm w-12 text-right">{count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-paper-surface border border-ink-black/10 p-6">
            <h2 className="font-serif text-xl font-semibold text-ink-black mb-4">Credit Statistics</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-ink-muted">Total Sold</span>
                <span className="font-mono text-lg font-semibold text-forest-green">{revenue.credits.totalSold.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-ink-muted">Total Used</span>
                <span className="font-mono text-lg font-semibold text-stamp-red">{revenue.credits.totalUsed.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-ink-muted">Purchase Transactions</span>
                <span className="font-mono text-sm">{revenue.credits.purchaseTransactions.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-ink-muted">Usage Transactions</span>
                <span className="font-mono text-sm">{revenue.credits.usageTransactions.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-paper-surface border border-ink-black/10 p-6 lg:col-span-2">
            <h2 className="font-serif text-xl font-semibold text-ink-black mb-4">Conversion Metrics</h2>
            <div className="grid grid-cols-3 gap-6 text-center">
              <div>
                <p className="font-mono text-4xl font-semibold text-ink-black">{revenue.conversions.totalUsers}</p>
                <p className="font-sans text-sm text-ink-muted mt-1">Total Users</p>
              </div>
              <div>
                <p className="font-mono text-4xl font-semibold text-blueprint-navy">{revenue.conversions.paidUsers}</p>
                <p className="font-sans text-sm text-ink-muted mt-1">Paid Users</p>
              </div>
              <div>
                <p className="font-mono text-4xl font-semibold text-forest-green">{revenue.conversions.conversionRate}%</p>
                <p className="font-sans text-sm text-ink-muted mt-1">Conversion Rate</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
