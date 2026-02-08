import { Activity } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: ReactNode;
}

export function EmptyState({
  title = "No Activity Yet",
  message = "Welcome! Start exploring to see your activity here.",
  icon
}: EmptyStateProps) {
  return (
    <div className="index-card p-8 text-center">
      {icon || (
        <Activity className="w-12 h-12 text-pencil-gray/40 mx-auto mb-4" />
      )}
      <h3 className="font-serif text-lg text-ink-black mb-2">{title}</h3>
      <p className="text-pencil-gray text-sm">{message}</p>
    </div>
  );
}
