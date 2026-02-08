import { Crown } from 'lucide-react';

interface ProfileHeaderProps {
  user: {
    id: string;
    email: string;
    name?: string;
    created_at: string;
  };
  plan: 'free' | 'unlimited';
  onUpgradeClick?: () => void;
}

export function ProfileHeader({ user, plan, onUpgradeClick }: ProfileHeaderProps) {
  // Get initial from name or email
  const initial = user.name?.[0]?.toUpperCase() || user.email[0]?.toUpperCase() || '?';

  // Get display name from name or email prefix
  const displayName = user.name || user.email.split('@')[0];

  // Format join date
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="index-card p-6">
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Avatar */}
        <div className="w-20 h-20 rounded-full bg-blueprint-navy flex items-center justify-center text-white font-serif text-2xl flex-shrink-0">
          {initial}
        </div>

        {/* User Info */}
        <div className="flex-1 text-center md:text-left">
          <h2 className="font-serif text-xl text-ink-black">{displayName}</h2>
          <p className="text-pencil-gray text-sm">{user.email}</p>
          <span className="date-stamp mt-2 inline-block">Member since {joinDate}</span>
        </div>

        {/* Upgrade CTA */}
        <div className="flex-shrink-0">
          {plan === 'unlimited' ? (
            <div className="technical-stamp border-2 border-blueprint-navy rounded px-3 py-2 flex items-center gap-2 text-blueprint-navy">
              <Crown className="w-4 h-4" />
              <span className="font-mono text-xs font-bold uppercase tracking-wider">Unlimited</span>
            </div>
          ) : (
            <button
              onClick={onUpgradeClick}
              className="btn-blueprint inline-flex items-center gap-2"
            >
              <Crown className="w-4 h-4" />
              <span>Upgrade</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
