import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api';
import type { CreditBalance } from '../types/profile';

export type UserPlan = 'free' | 'starter' | 'unlimited';

const normalizePlan = (plan: string): UserPlan => {
  if (plan === 'unlimited') return 'unlimited';
  if (plan === 'starter' || plan === 'basic') return 'starter';
  return 'free';
};

export function useUserPlan() {
  const [plan, setPlan] = useState<UserPlan>('free');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadPlan = async () => {
      try {
        const balance = await apiGet<CreditBalance>('/api/credits/balance');
        if (!isMounted) return;
        setPlan(normalizePlan(balance.plan || 'free'));
      } catch (err) {
        console.error('Failed to load plan status:', err);
        if (isMounted) setPlan('free');
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadPlan();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    plan,
    isUnlimited: plan === 'unlimited',
    isLoading,
  };
}
