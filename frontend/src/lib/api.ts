import type { TransactionsResponse, StatsResponse } from '../types/profile';

// Use relative URLs when served from same domain (Worker), absolute for local dev
export const API_URL = import.meta.env.VITE_API_URL || '';
export const CREDITS_UPDATED_EVENT = 'credits-updated';

interface CreditsUpdatedDetail {
  credits: number;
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

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders() } as HeadersInit,
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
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
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
  return res.json() as Promise<T>;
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

export async function getCreditTransactions(limit = 20, offset = 0): Promise<TransactionsResponse> {
  return apiGet(`/api/credits/transactions?limit=${limit}&offset=${offset}`);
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
    throw new Error(data.message || `Request failed: ${res.status}`);
  }
}
