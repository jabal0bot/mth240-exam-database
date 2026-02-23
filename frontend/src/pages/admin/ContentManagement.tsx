import { useEffect, useState } from 'react';
import { BookOpen, Users, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { getAdminAnalyticsOverview, ApiError } from '../../lib/api';
import type { AnalyticsOverview } from '../../lib/api';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';

export default function ContentManagement() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await getAdminAnalyticsOverview();
        setOverview(data);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Failed to load content data');
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <LoadingState message="Loading content data..." />;
  if (error) return <ErrorApology title="Failed to load content" message={error} />;
  if (!overview) return null;

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 mb-3 px-3 py-1.5 border border-forest-green/25 bg-forest-green/5">
          <div className="w-2 h-2 bg-forest-green rounded-full" />
          <span className="font-mono text-[10px] font-bold text-forest-green uppercase tracking-[0.2em]">Content</span>
        </div>
        <h1 className="font-serif text-3xl lg:text-4xl font-semibold text-ink-black">Content Management</h1>
        <p className="font-sans text-ink-muted mt-2">Manage courses, questions, and platform content</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-paper-surface border border-blueprint-navy/15 p-6 shadow-[0_6px_18px_rgba(30,58,95,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blueprint-navy/5 border border-blueprint-navy/20">
                <BookOpen className="w-5 h-5 text-blueprint-navy" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-semibold text-ink-black">Questions</h2>
                <p className="font-mono text-2xl font-bold text-blueprint-navy">{overview.content.totalQuestions.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Browse and manage exam questions</p>
          <Button variant="outline" disabled>Browse Questions</Button>
        </div>

        <div className="bg-paper-surface border border-blueprint-navy/15 p-6 shadow-[0_6px_18px_rgba(30,58,95,0.06)]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blueprint-navy/5 border border-blueprint-navy/20">
                <Users className="w-5 h-5 text-blueprint-navy" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-semibold text-ink-black">Users</h2>
                <p className="font-mono text-2xl font-bold text-blueprint-navy">{overview.users.total.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <p className="font-sans text-sm text-ink-muted mb-4">Total registered users</p>
          <Button variant="outline" disabled>Manage Users</Button>
        </div>
      </div>

      <div className="mt-8 p-6 bg-gold/5 border border-gold/20">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-gold mt-0.5" />
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">Not Implemented</h3>
            <p className="font-sans text-sm text-ink-muted">
              Content management features (course editing, question management, bulk imports) are not yet implemented.
              This page currently shows read-only statistics from the API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
