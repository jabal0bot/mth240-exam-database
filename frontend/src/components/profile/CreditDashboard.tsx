interface CreditDashboardProps {
  credits: number;
  plan: 'free' | 'unlimited';
  resetAt: string | null;
}

function getDaysUntilReset(resetAt: string | null): number {
  if (!resetAt) return 0;
  const reset = new Date(resetAt);
  const now = new Date();
  const diff = reset.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getProgressPercentage(resetAt: string | null): number {
  if (!resetAt) return 100;
  const reset = new Date(resetAt).getTime();
  const now = Date.now();
  const total = 30 * 24 * 60 * 60 * 1000; // 30 days in ms
  const remaining = reset - now;
  return Math.max(0, Math.min(100, (remaining / total) * 100));
}

export function CreditDashboard({ credits, plan, resetAt }: CreditDashboardProps) {
  const days = getDaysUntilReset(resetAt);
  const progress = getProgressPercentage(resetAt);

  return (
    <div className="index-card p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Balance */}
        <div className="text-center">
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Available Credits
          </p>
          <p className="font-mono text-4xl font-medium text-ink-black mt-2">
            {plan === 'unlimited' ? '∞' : credits}
          </p>
        </div>

        {/* Plan Badge */}
        <div className="text-center">
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Current Plan
          </p>
          <span
            className={`technical-stamp inline-block mt-2 ${
              plan === 'unlimited'
                ? 'border-blueprint-navy text-blueprint-navy bg-blueprint-navy/5'
                : 'border-pencil-gray text-pencil-gray'
            }`}
          >
            {plan === 'unlimited' ? 'Unlimited' : 'Free'}
          </span>
        </div>

        {/* Reset Countdown */}
        <div className="text-center">
          <p className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
            Next Reset
          </p>
          {plan === 'unlimited' ? (
            <p className="text-ink-black mt-2">Never</p>
          ) : (
            <>
              <div className="h-2 bg-pencil-gray/20 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-blueprint-navy transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-sm text-pencil-gray mt-1">
                Next reset in {days} days
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
