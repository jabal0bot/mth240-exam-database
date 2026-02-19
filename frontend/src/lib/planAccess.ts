export type UserPlan = 'free' | 'starter' | 'unlimited';

const PLAN_ORDER: Record<UserPlan, number> = {
  free: 0,
  starter: 1,
  unlimited: 2,
};

export const normalizeUserPlan = (value: string | null | undefined): UserPlan => {
  if (value === 'unlimited') return 'unlimited';
  if (value === 'starter' || value === 'basic') return 'starter';
  return 'free';
};

export const hasPlanAccess = (plan: UserPlan, requiredPlan: UserPlan = 'free'): boolean => {
  return PLAN_ORDER[plan] >= PLAN_ORDER[requiredPlan];
};

export const planDisplayName = (plan: UserPlan): string => {
  if (plan === 'starter') return 'Starter';
  if (plan === 'unlimited') return 'Unlimited';
  return 'Free';
};

