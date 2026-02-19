import type { StatsResponse } from '../types/profile';

// Use relative URLs when served from same domain (Worker), absolute for local dev
export const API_URL = import.meta.env.VITE_API_URL || '';
export const CREDITS_UPDATED_EVENT = 'credits-updated';

interface CreditsUpdatedDetail {
  credits: number;
}

export function publishCreditBalance(credits: number | null | undefined): void {
  if (typeof window === 'undefined') return;
  if (typeof credits !== 'number' || !Number.isFinite(credits)) return;

  window.dispatchEvent(
    new CustomEvent<CreditsUpdatedDetail>(CREDITS_UPDATED_EVENT, {
      detail: { credits },
    })
  );
}

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(status: number, message: string, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const authHeaders = (): Record<string, string> => {
  const token = localStorage.getItem('session');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const maybeLogEntitlementDiagnostics = (status: number, path: string, payload: unknown): void => {
  if (!import.meta.env.DEV || status !== 402 || !payload || typeof payload !== 'object') return;
  const data = payload as { code?: string; feature?: string; action?: string; current_plan?: string; required_plan?: string; credits_needed?: number; credits_available?: number };
  if (!data.code) return;

  console.info('[entitlement:diagnostic]', {
    path,
    code: data.code,
    feature: data.feature ?? null,
    action: data.action ?? null,
    currentPlan: data.current_plan ?? null,
    requiredPlan: data.required_plan ?? null,
    creditsNeeded: typeof data.credits_needed === 'number' ? data.credits_needed : null,
    creditsAvailable: typeof data.credits_available === 'number' ? data.credits_available : null,
  });
};

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() } as HeadersInit,
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    maybeLogEntitlementDiagnostics(res.status, path, data);
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() } as HeadersInit,
    body: JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    maybeLogEntitlementDiagnostics(res.status, path, data);
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
  return res.json() as Promise<T>;
}

export async function getUserStats(): Promise<StatsResponse> {
  return apiGet('/api/user/stats');
}

export async function deleteAccount(): Promise<void> {
  const res = await fetch(`${API_URL}/api/user/delete-account`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() } as HeadersInit,
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
}

export interface PasswordChangeRequest {
  code: string;  // 6-digit verification code from email
  newPassword: string;
}

export async function changePassword(body: PasswordChangeRequest): Promise<void> {
  const res = await fetch(`${API_URL}/api/user/change-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() } as HeadersInit,
    body: JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
}
