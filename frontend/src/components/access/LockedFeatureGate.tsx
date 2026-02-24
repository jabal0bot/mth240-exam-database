import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ArrowUpRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface LockedFeatureGateProps {
  readonly locked: boolean;
  readonly upgradePath: string;
  readonly description: string;
  readonly title?: string;
  readonly ctaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export function LockedFeatureGate({
  locked,
  upgradePath,
  description,
  title = 'Upgrade to access',
  ctaLabel = 'View plans',
  className,
  children,
}: LockedFeatureGateProps) {
  if (!locked) return <>{children}</>;

  return (
    <div className={cn('relative', className)}>
      <div className="pointer-events-none select-none blur-[2px] opacity-45">{children}</div>
      <div className="absolute inset-0 flex items-start justify-center p-4 sm:p-6 pointer-events-none">
        <div
          className="w-full max-w-sm border border-stamp-red/35 bg-paper-cream/95 p-4 text-center shadow-sm pointer-events-auto"
          role="status"
          aria-live="polite"
        >
          <p className="inline-flex items-center gap-2 font-condensed text-[10px] uppercase tracking-[0.16em] text-stamp-red">
            <Lock className="h-3 w-3" />
            {title}
          </p>
          <p className="mt-2 font-sans text-sm text-ink-black">{description}</p>
          <Link
            to={upgradePath}
            className="mt-3 inline-flex items-center gap-1.5 border border-stamp-red/35 px-3 py-2 font-condensed text-[10px] uppercase tracking-[0.14em] text-stamp-red hover:bg-stamp-red hover:text-paper-cream transition-colors"
          >
            {ctaLabel}
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LockedFeatureGate;
