import { useState } from 'react';
import { BarChart3, Eye, FileText, CreditCard, Activity } from 'lucide-react';
import { EmptyState } from './EmptyState';

interface Transaction {
  id: string;
  amount: number;
  type: string;
  description: string;
  created_at: string;
}

interface ActivityHistoryProps {
  transactions: Transaction[];
}

type FilterTab = 'all' | 'credits_used' | 'purchases';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function getTransactionIcon(type: string) {
  switch (type) {
    case 'analysis_view':
    case 'analysis_detailed':
      return BarChart3;
    case 'question_view':
      return Eye;
    case 'midterm':
      return FileText;
    case 'purchase':
      return CreditCard;
    default:
      return Activity;
  }
}

export function ActivityHistory({ transactions }: ActivityHistoryProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  const filteredTransactions = transactions.filter((tx) => {
    switch (activeFilter) {
      case 'credits_used':
        return tx.amount < 0;
      case 'purchases':
        return tx.amount > 0;
      default:
        return true;
    }
  });

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: 'All Activity' },
    { key: 'credits_used', label: 'Credits Used' },
    { key: 'purchases', label: 'Purchases' }
  ];

  if (transactions.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="index-card p-6">
      {/* Tabs */}
      <div className="flex gap-6 border-b border-pencil-gray/20 mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-4 py-2 font-condensed text-xs uppercase tracking-wider transition-colors ${
              activeFilter === tab.key
                ? 'border-b-2 border-blueprint-navy text-blueprint-navy'
                : 'text-pencil-gray hover:text-ink-black'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      {filteredTransactions.length === 0 ? (
        <EmptyState
          title="No Transactions Found"
          message={`No ${activeFilter === 'credits_used' ? 'credit usage' : activeFilter === 'purchases' ? 'purchases' : 'activity'} to display.`}
        />
      ) : (
        <div>
          {filteredTransactions.map((tx) => {
            const Icon = getTransactionIcon(tx.type);
            return (
              <div
                key={tx.id}
                className="flex items-center justify-between py-3 border-b border-pencil-gray/10 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-pencil-gray" />
                  <div>
                    <p className="text-ink-black">{tx.description}</p>
                    <span className="date-stamp">{formatDate(tx.created_at)}</span>
                  </div>
                </div>
                <span
                  className={`font-mono font-medium ${
                    tx.amount < 0 ? 'text-stamp-red' : 'text-green-600'
                  }`}
                >
                  {tx.amount > 0 ? '+' : ''}
                  {tx.amount}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
