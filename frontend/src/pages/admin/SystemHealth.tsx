import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Database, Server, Activity, RefreshCw } from 'lucide-react';
import { getSystemHealth, getSystemStats, ApiError } from '../../lib/api';
import type { SystemHealth, SystemStats } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';
import { Button } from '../../components/ui/button';

export default function SystemHealthPage() {
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [healthData, statsData] = await Promise.all([
        getSystemHealth(),
        getSystemStats(),
      ]);
      setHealth(healthData);
      setStats(statsData);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to load system health');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  if (loading) {
    return <LoadingState message="Checking system health..." />;
  }

  if (error) {
    return <ErrorApology title="Failed to load system health" message={error} onRetry={loadData} />;
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-stamp-red" />
          <span className="font-mono text-[10px] font-bold text-stamp-red uppercase tracking-[0.2em]">System</span>
        </div>
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">System Health</h1>
          <Button variant="outline" onClick={loadData} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {health && (
        <div className="mb-8">
          <div
            className={`p-6 border ${
              health.status === 'healthy'
                ? 'bg-forest-green/5 border-forest-green/20'
                : 'bg-stamp-red/5 border-stamp-red/20'
            }`}
          >
            <div className="flex items-center gap-4">
              {health.status === 'healthy' ? (
                <CheckCircle className="w-10 h-10 text-forest-green" />
              ) : (
                <XCircle className="w-10 h-10 text-stamp-red" />
              )}
              <div>
                <h2
                  className={`font-serif text-2xl font-semibold ${
                    health.status === 'healthy' ? 'text-forest-green' : 'text-stamp-red'
                  }`}
                >
                  System {health.status === 'healthy' ? 'Healthy' : 'Degraded'}
                </h2>
                <p className="font-sans text-sm text-ink-muted">
                  Last checked: {new Date(health.timestamp * 1000).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {health && (
          <>
            <div className="bg-paper-surface border border-ink-black/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Database className="w-6 h-6 text-blueprint-navy" />
                <h3 className="font-serif text-xl font-semibold">Database</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-sans text-sm text-ink-muted">Status</span>
                  <span
                    className={`font-mono text-sm ${
                      health.checks.database.status === 'healthy' ? 'text-forest-green' : 'text-stamp-red'
                    }`}
                  >
                    {health.checks.database.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-sans text-sm text-ink-muted">Response Time</span>
                  <span className="font-mono text-sm">{health.checks.database.responseTime}ms</span>
                </div>
              </div>
            </div>

            <div className="bg-paper-surface border border-ink-black/10 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Server className="w-6 h-6 text-blueprint-navy" />
                <h3 className="font-serif text-xl font-semibold">API</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="font-sans text-sm text-ink-muted">Status</span>
                  <span className="font-mono text-sm text-forest-green">{health.checks.api.status}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {stats && (
        <div className="bg-paper-surface border border-ink-black/10 p-6">
          <div className="flex items-center gap-3 mb-6">
            <Activity className="w-6 h-6 text-blueprint-navy" />
            <h3 className="font-serif text-xl font-semibold">Database Statistics</h3>
            <span className="ml-auto font-mono text-[10px] uppercase text-ink-muted">{stats.environment}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="text-center p-4 bg-paper-cream">
              <p className="font-mono text-2xl font-semibold text-ink-black">{stats.tables.users.toLocaleString()}</p>
              <p className="font-sans text-xs text-ink-muted mt-1">Users</p>
            </div>
            <div className="text-center p-4 bg-paper-cream">
              <p className="font-mono text-2xl font-semibold text-ink-black">{stats.tables.questions.toLocaleString()}</p>
              <p className="font-sans text-xs text-ink-muted mt-1">Questions</p>
            </div>
            <div className="text-center p-4 bg-paper-cream">
              <p className="font-mono text-2xl font-semibold text-ink-black">{stats.tables.contactSubmissions.toLocaleString()}</p>
              <p className="font-sans text-xs text-ink-muted mt-1">Contacts</p>
            </div>
            <div className="text-center p-4 bg-paper-cream">
              <p className="font-mono text-2xl font-semibold text-ink-black">{stats.tables.creditTransactions.toLocaleString()}</p>
              <p className="font-sans text-xs text-ink-muted mt-1">Transactions</p>
            </div>
            <div className="text-center p-4 bg-paper-cream">
              <p className="font-mono text-2xl font-semibold text-ink-black">{stats.tables.userMidterms.toLocaleString()}</p>
              <p className="font-sans text-xs text-ink-muted mt-1">Midterms</p>
            </div>
          </div>
          {stats.databaseSize > 0 && (
            <div className="mt-6 pt-6 border-t border-ink-black/10">
              <div className="flex justify-between items-center">
                <span className="font-sans text-sm text-ink-muted">Database Size</span>
                <span className="font-mono text-sm">{(stats.databaseSize / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
