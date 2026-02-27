import type { StatsResponse } from '../types/profile';

function normalizeApiBase(rawValue: string | undefined): string {
  const raw = (rawValue ?? '').trim().replace(/\/+$/, '');
  if (!raw) return '';

  const isLocalApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(raw);
  if (import.meta.env.PROD && isLocalApi) {
    // In production, always fall back to same-origin APIs instead of local dev URLs.
    return '';
  }

  return raw;
}

// Use relative URLs when served from same domain (Worker), absolute for local dev.
export const API_URL = normalizeApiBase(import.meta.env.VITE_API_URL);
export const CREDITS_UPDATED_EVENT = 'credits-updated';
const ADMIN_ACCESS_KEY_STORAGE = 'arkived-admin-access-key';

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

export function getAdminAccessKey(): string | null {
  if (typeof window === 'undefined') return null;
  const value = sessionStorage.getItem(ADMIN_ACCESS_KEY_STORAGE)?.trim();
  return value ? value : null;
}

export function setAdminAccessKey(value: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = value.trim();
  if (!trimmed) return;
  sessionStorage.setItem(ADMIN_ACCESS_KEY_STORAGE, trimmed);
}

export function clearAdminAccessKey(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(ADMIN_ACCESS_KEY_STORAGE);
}

const requestHeaders = (path: string): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...authHeaders(),
  };

  if (path.startsWith('/api/admin')) {
    const adminAccessKey = getAdminAccessKey();
    if (adminAccessKey) {
      headers['x-admin-key'] = adminAccessKey;
    }
  }

  return headers;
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
    headers: requestHeaders(path) as HeadersInit,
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
    headers: requestHeaders(path) as HeadersInit,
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
    headers: requestHeaders('/api/user/delete-account') as HeadersInit,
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
    headers: requestHeaders('/api/user/change-password') as HeadersInit,
    body: JSON.stringify(body),
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
}

// ============================================================================
// ADMIN API FUNCTIONS
// ============================================================================

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'PUT',
    headers: requestHeaders(path) as HeadersInit,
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

export async function apiDelete<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'DELETE',
    headers: requestHeaders(path) as HeadersInit,
    credentials: 'include',
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const message = (data as { error?: string })?.error || `Request failed: ${res.status}`;
    throw new ApiError(res.status, message, data);
  }
  return res.json() as Promise<T>;
}

// Admin User Management
export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  credits: number;
  plan: 'free' | 'starter' | 'unlimited';
  monthly_credits: number;
  has_unlimited: number;
  unlimited_until: number | null;
  credits_reset_at: number | null;
  is_admin: number | boolean;
  created_at: string | number;
  updated_at: string | number;
}

export interface AdminUserDetail extends AdminUser {
  admin_notes: string | null;
  stripe_customer_id: string | null;
}

export interface AdminUserUpdate {
  credits?: number;
  plan?: 'free' | 'starter' | 'unlimited';
  is_admin?: boolean;
  admin_notes?: string;
  monthly_credits?: number;
  has_unlimited?: number;
}

export interface UserListResponse {
  users: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface UserDetailResponse {
  user: AdminUserDetail;
  transactions: Array<{
    id: string;
    amount: number;
    type: string;
    description: string;
    created_at: string | number;
  }>;
  midterms: Array<{
    id: string;
    name: string;
    question_ids: string;
    completed: number;
    score: number | null;
    time_spent: number;
    created_at: string | number;
  }>;
}

export async function getAdminUsers(params?: { page?: number; limit?: number; search?: string; plan?: string }): Promise<UserListResponse> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.search) query.set('search', params.search);
  if (params?.plan) query.set('plan', params.plan);
  return apiGet(`/api/admin/users?${query.toString()}`);
}

export async function getAdminUser(id: string): Promise<UserDetailResponse> {
  return apiGet(`/api/admin/users/${id}`);
}

export async function updateAdminUser(id: string, updates: AdminUserUpdate): Promise<{ success: boolean; user: AdminUser }> {
  return apiPut(`/api/admin/users/${id}`, updates);
}

export async function deleteAdminUser(id: string): Promise<{ success: boolean; message: string }> {
  return apiDelete(`/api/admin/users/${id}`);
}

export async function adjustUserCredits(id: string, amount: number, reason: string): Promise<{ success: boolean; credits: number; adjustment: number }> {
  return apiPost(`/api/admin/users/${id}/credits`, { amount, reason });
}

// Admin Contact Forms
export interface ContactForm {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  created_at: string | number;
  replied_at: string | number | null;
  replied_by: string | null;
}

export interface ContactFormDetail extends ContactForm {
  message: string;
  reply_message: string | null;
  page_url: string | null;
  user_agent: string | null;
}

export interface ContactFormListResponse {
  submissions: ContactForm[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    pages?: number;
  };
}

export async function getAdminContactForms(params?: { page?: number; limit?: number; status?: string; search?: string }): Promise<ContactFormListResponse> {
  const query = new URLSearchParams();
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));
  if (params?.status) query.set('status', params.status);
  if (params?.search) query.set('search', params.search);
  return apiGet(`/api/admin/contact-forms?${query.toString()}`);
}

export async function getAdminContactForm(id: string): Promise<{ submission: ContactFormDetail }> {
  return apiGet(`/api/admin/contact-forms/${id}`);
}

export async function replyToContactForm(
  id: string,
  reply_message: string
): Promise<{ success: boolean; message: string; email_sent?: boolean; warning?: string | null }> {
  return apiPut(`/api/admin/contact-forms/${id}/reply`, { reply_message });
}

export async function deleteContactForm(id: string): Promise<{ success: boolean; message: string }> {
  return apiDelete(`/api/admin/contact-forms/${id}`);
}

// Admin Analytics
export interface AnalyticsOverview {
  users: {
    total: number;
    newToday: number;
    newThisWeek: number;
    newThisMonth: number;
  };
  content: {
    totalQuestions: number;
  };
  support: {
    unansweredContacts: number;
  };
  revenue: {
    thisMonth: number;
  };
  activity: {
    activeMidterms: number;
  };
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  type: 'user_registration' | 'contact_submission' | 'credit_purchase';
  description: string;
  userEmail?: string;
}

export interface RevenueData {
  monthlyRevenue: Array<{
    month: string;
    total: number;
    transactions: number;
  }>;
  planDistribution: Record<string, number>;
  conversions: {
    totalUsers: number;
    paidUsers: number;
    conversionRate: string;
  };
  credits: {
    totalSold: number;
    totalUsed: number;
    purchaseTransactions: number;
    usageTransactions: number;
  };
}

export async function getAdminAnalyticsOverview(): Promise<AnalyticsOverview> {
  return apiGet('/api/admin/analytics/overview');
}

export async function getAdminActivityFeed(): Promise<{ activities: ActivityItem[] }> {
  return apiGet('/api/admin/analytics/activity');
}

export async function getAdminRevenue(): Promise<RevenueData> {
  return apiGet('/api/admin/analytics/revenue');
}

// Admin System
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  timestamp: number;
  checks: {
    database: { status: 'healthy' | 'unhealthy'; responseTime: number };
    api: { status: 'healthy' };
  };
}

export interface SystemStats {
  environment: string;
  tables: {
    users: number;
    questions: number;
    contactSubmissions: number;
    creditTransactions: number;
    userMidterms: number;
  };
  databaseSize: number;
}

export async function getSystemHealth(): Promise<SystemHealth> {
  return apiGet('/api/admin/system/health');
}

export async function getSystemStats(): Promise<SystemStats> {
  return apiGet('/api/admin/system/stats');
}
