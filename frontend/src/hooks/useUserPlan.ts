import { useEffect, useState } from 'react';
import { apiGet } from '../lib/api';
import { normalizeUserPlan, type UserPlan } from '../lib/planAccess';

interface UserResponse {
  readonly plan?: UserPlan;
  readonly user?: {
    readonly plan?: UserPlan;
  };
}

export function useUserPlan() {
  const [plan, setPlan] = useState<UserPlan>('free');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadPlan = async () => {
      try {
        const response = await apiGet<UserResponse>('/api/auth/me');
        if (!isMounted) return;
        const plan = response.user?.plan ?? response.plan ?? 'free';
        setPlan(normalizeUserPlan(plan));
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
