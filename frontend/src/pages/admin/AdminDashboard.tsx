import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Mail,
  BookOpen,
  Activity,
  DollarSign,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { getAdminAnalyticsOverview, getAdminActivityFeed, ApiError } from '../../lib/api';
import type { AnalyticsOverview, ActivityItem } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  href?: string;
}

function StatCard({ title, value, icon: Icon, trend, trendValue, href }: StatCardProps) {
  const content = (
    <div className="bg-paper-surface border border-blueprint-navy/15 p-6 shadow-[0_6px_18px_rgba(30,58,95,0.06)] hover:shadow-[0_10px_24px_rgba(30,58,95,0.12)] transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold text-ink-muted uppercase tracking-wider mb-1">
            {title}
          </p>
          <p className="font-serif text-3xl font-semibold text-ink-black">{value}</p>
          {trend && trendValue && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              trend === 'up' ? 'text-forest-green' : trend === 'down' ? 'text-stamp-red' : 'text-ink-muted'
            }`}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : trend === 'down' ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-blueprint-navy/5 border border-blueprint-navy/20">
          <Icon className="w-5 h-5 text-blueprint-navy" />
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link to={href} className="block">
        {content}
      </Link>
    );
  }
  return content;
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [overviewData, activityData] = await Promise.all([
          getAdminAnalyticsOverview(),
          getAdminActivityFeed(),
        ]);
        setOverview(overviewData);
        setActivities(activityData.activities);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  if (loading) {
    return <LoadingState message="Loading dashboard..." />;
  }

  if (error) {
    return <ErrorApology title="Failed to load dashboard" message={error} onRetry={() => window.location.reload()} />;
  }

  if (!overview) {
    return <ErrorApology title="No data available" message="Could not load dashboard data" />;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 rounded-sm border border-blueprint-navy/15 bg-paper-surface p-6 shadow-[0_8px_24px_rgba(30,58,95,0.08)]">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 border border-stamp-red/25 bg-stamp-red/5">
          <div className="w-2 h-2 bg-stamp-red rounded-full" />
          <span className="font-mono text-[10px] font-bold text-stamp-red uppercase tracking-[0.2em]">
            Admin Dashboard
          </span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">
          Platform Overview
        </h1>
        <p className="font-sans text-ink-muted mt-2 max-w-2xl">
          Monitor platform health, user activity, and key metrics
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard
          title="Total Users"
          value={overview.users.total.toLocaleString()}
          icon={Users}
          trend="up"
          trendValue={`+${overview.users.newThisMonth} this month`}
          href="/admin/users"
        />
        <StatCard
          title="New Today"
          value={overview.users.newToday}
          icon={TrendingUp}
          trend={overview.users.newToday > 0 ? 'up' : 'neutral'}
          trendValue={overview.users.newToday > 0 ? 'Active growth' : 'No new users'}
        />
        <StatCard
          title="Total Questions"
          value={overview.content.totalQuestions.toLocaleString()}
          icon={BookOpen}
          href="/admin/content"
        />
        <StatCard
          title="Unanswered Contacts"
          value={overview.support.unansweredContacts}
          icon={Mail}
          trend={overview.support.unansweredContacts > 5 ? 'down' : 'neutral'}
          trendValue={overview.support.unansweredContacts > 5 ? 'Needs attention' : 'All caught up'}
          href="/admin/contact-forms"
        />
        <StatCard
          title="Revenue This Month"
          value={`$${overview.revenue.thisMonth.toLocaleString()}`}
          icon={DollarSign}
          href="/admin/analytics"
        />
        <StatCard
          title="Active Midterms"
          value={overview.activity.activeMidterms}
          icon={Activity}
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-paper-surface border border-blueprint-navy/15 shadow-[0_8px_24px_rgba(30,58,95,0.08)]">
        <div className="p-6 border-b border-blueprint-navy/10">
          <h2 className="font-serif text-xl font-semibold text-ink-black">Recent Activity</h2>
          <p className="font-sans text-sm text-ink-muted mt-1">Latest platform events and user actions</p>
        </div>
        <div className="divide-y divide-ink-black/5">
          {activities.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-sans text-ink-muted">No recent activity</p>
            </div>
          ) : (
            activities.slice(0, 10).map((activity) => (
              <div key={activity.id} className="p-4 flex items-start gap-4 hover:bg-blueprint-navy/5 transition-colors">
                <div className={`w-2 h-2 mt-2 rounded-full ${
                  activity.type === 'user_registration' ? 'bg-forest-green' :
                  activity.type === 'contact_submission' ? 'bg-blueprint-navy' :
                  'bg-gold'
                }`} />
                <div className="flex-1">
                  <p className="font-sans text-sm text-ink-black">{activity.description}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="font-mono text-[10px] text-ink-muted uppercase">
                      {new Date(activity.timestamp).toLocaleString()}
                    </span>
                    {activity.userEmail && (
                      <span className="font-mono text-[10px] text-blueprint-navy">
                        {activity.userEmail}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold text-ink-muted uppercase px-2 py-1 bg-paper-cream">
                  {activity.type.replace(/_/g, ' ')}
                </span>
              </div>
            ))
          )}
        </div>
        <div className="p-4 border-t border-blueprint-navy/10">
          <Link
            to="/admin/analytics"
            className="inline-flex items-center gap-2 font-mono text-xs text-blueprint-navy hover:text-blueprint-navy/80 uppercase tracking-wider"
          >
            View All Activity <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/admin/users"
          className="group p-5 bg-paper-surface border border-blueprint-navy/20 hover:bg-blueprint-navy/5 hover:border-blueprint-navy/35 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-serif text-lg font-semibold text-ink-black">Manage Users</h3>
            <ArrowUpRight className="w-4 h-4 text-blueprint-navy transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <p className="font-sans text-sm text-ink-muted mt-1">View, edit, and manage user accounts</p>
        </Link>
        <Link
          to="/admin/contact-forms"
          className="group p-5 bg-paper-surface border border-blueprint-navy/20 hover:bg-blueprint-navy/5 hover:border-blueprint-navy/35 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-serif text-lg font-semibold text-ink-black">Contact Forms</h3>
            <ArrowUpRight className="w-4 h-4 text-blueprint-navy transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <p className="font-sans text-sm text-ink-muted mt-1">Reply to user submissions</p>
        </Link>
        <Link
          to="/admin/system"
          className="group p-5 bg-paper-surface border border-blueprint-navy/20 hover:bg-blueprint-navy/5 hover:border-blueprint-navy/35 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-serif text-lg font-semibold text-ink-black">System Health</h3>
            <ArrowUpRight className="w-4 h-4 text-blueprint-navy transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </div>
          <p className="font-sans text-sm text-ink-muted mt-1">Monitor platform status</p>
        </Link>
      </div>
    </div>
  );
}
