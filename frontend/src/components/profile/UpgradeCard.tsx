import { Check } from 'lucide-react';

interface UpgradeCardProps {
  onUpgrade?: () => void;
}

const benefits = [
  'Unlimited access to all features',
  'No credit anxiety - study freely',
  'Support ongoing development',
];

export function UpgradeCard({ onUpgrade }: UpgradeCardProps) {
  return (
    <div className="index-card p-6 bg-blueprint-navy/5 border-blueprint-navy/20">
      <h3 className="font-serif text-2xl text-ink-black mb-4">Upgrade to Unlimited</h3>
      <ul className="space-y-2 mb-6">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-center gap-2">
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-pencil-gray">{benefit}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between">
        <span className="technical-stamp border-stamp-red text-stamp-red">$12 one-time</span>
        <button onClick={onUpgrade} className="btn-blueprint">
          Upgrade Now
        </button>
      </div>
    </div>
  );
}
