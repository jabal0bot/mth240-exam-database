import { ApiError } from './api';

export type EntitlementCode = 'FEATURE_LOCKED' | 'INSUFFICIENT_CREDITS';

export interface EntitlementErrorPayload {
  readonly code?: string;
  readonly message?: string;
  readonly feature?: string;
  readonly action?: string;
  readonly current_plan?: string;
  readonly required_plan?: string;
  readonly credits_needed?: number;
  readonly credits_available?: number;
  readonly upgrade_path?: string;
}

export const parseEntitlementPayload = (value: unknown): EntitlementErrorPayload | null => {
  if (!value || typeof value !== 'object') return null;
  const payload = value as EntitlementErrorPayload;
  if (typeof payload.code !== 'string') return null;
  return payload;
};

export const getEntitlementError = (error: unknown): EntitlementErrorPayload | null => {
  if (!(error instanceof ApiError)) return null;
  return parseEntitlementPayload(error.data);
};

export const isFeatureLocked = (payload: EntitlementErrorPayload | null | undefined): boolean => {
  return payload?.code === 'FEATURE_LOCKED';
};

export const isInsufficientCredits = (payload: EntitlementErrorPayload | null | undefined): boolean => {
  return payload?.code === 'INSUFFICIENT_CREDITS';
};

export const buildInsufficientCreditsMessage = (
  payload: EntitlementErrorPayload | null | undefined,
  fallback = 'You do not have enough credits for this action.'
): string => {
  if (!payload) return fallback;
  if (typeof payload.message === 'string' && payload.message.length > 0) {
    return payload.message;
  }
  if (
    typeof payload.credits_needed === 'number' &&
    typeof payload.credits_available === 'number'
  ) {
    return `You need ${payload.credits_needed} credits but only have ${payload.credits_available}.`;
  }
  return fallback;
};
