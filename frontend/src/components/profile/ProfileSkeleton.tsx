export function ProfileSkeleton() {
  return (
    <div className="animate-pulse max-w-3xl mx-auto">
      {/* ProfileHeader skeleton */}
      <div className="flex items-center gap-6 mb-12">
        {/* Avatar placeholder (80px circle) */}
        <div className="h-20 w-20 rounded-full bg-pencil-gray/10" />
        <div className="flex-1">
          {/* Name placeholder (2 lines) */}
          <div className="h-6 w-32 bg-pencil-gray/10 rounded mb-2" />
          {/* Email placeholder */}
          <div className="h-4 w-48 bg-pencil-gray/10 rounded mb-1" />
          {/* Joined date placeholder */}
          <div className="h-3 w-28 bg-pencil-gray/10 rounded mt-2" />
        </div>
      </div>

      {/* CreditDashboard skeleton */}
      <div className="index-card p-6 mb-8">
        {/* Section title */}
        <div className="h-5 w-16 bg-pencil-gray/10 rounded mb-4" />
        {/* Balance row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="h-4 w-28 bg-pencil-gray/10 rounded" />
          <div className="h-4 w-8 bg-pencil-gray/10 rounded" />
        </div>
        {/* Plan badge placeholder */}
        <div className="h-4 w-40 bg-pencil-gray/10 rounded mb-2" />
        {/* Credits reset placeholder */}
        <div className="h-3 w-48 bg-pencil-gray/10 rounded mt-2" />
      </div>

      {/* UsageStatistics skeleton - 4 metric cards in grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="index-card p-4">
            {/* Metric label */}
            <div className="h-3 w-16 bg-pencil-gray/10 rounded mb-2" />
            {/* Metric value */}
            <div className="h-6 w-12 bg-pencil-gray/10 rounded" />
          </div>
        ))}
      </div>

      {/* ActivityHistory skeleton - 5 transaction rows */}
      <div className="index-card p-6 mb-8">
        {/* Section title */}
        <div className="h-5 w-32 bg-pencil-gray/10 rounded mb-4" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div>
                {/* Description */}
                <div className="h-4 w-40 bg-pencil-gray/10 rounded mb-1" />
                {/* Date */}
                <div className="h-3 w-24 bg-pencil-gray/10 rounded" />
              </div>
              <div className="text-right">
                {/* Amount */}
                <div className="h-4 w-16 bg-pencil-gray/10 rounded mb-1" />
                {/* Credits */}
                <div className="h-3 w-12 bg-pencil-gray/10 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* UpgradeCard skeleton - full-width card for free users */}
      <div className="index-card p-6 mb-8 border-2 border-blueprint-navy/20">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            {/* Card title */}
            <div className="h-5 w-48 bg-pencil-gray/10 rounded mb-2" />
            {/* Card description */}
            <div className="h-4 w-full max-w-md bg-pencil-gray/10 rounded mb-1" />
            <div className="h-4 w-32 bg-pencil-gray/10 rounded" />
          </div>
          {/* CTA button placeholder */}
          <div className="h-10 w-24 bg-pencil-gray/10 rounded ml-4" />
        </div>
      </div>

      {/* AccountSettings skeleton - list items */}
      <div className="index-card p-6">
        {/* Section title */}
        <div className="h-5 w-32 bg-pencil-gray/10 rounded mb-4" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                {/* Icon placeholder */}
                <div className="h-5 w-5 bg-pencil-gray/10 rounded" />
                {/* Setting label */}
                <div className="h-4 w-24 bg-pencil-gray/10 rounded" />
              </div>
              {/* Action placeholder */}
              <div className="h-4 w-16 bg-pencil-gray/10 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
