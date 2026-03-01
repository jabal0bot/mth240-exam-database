import { Context } from 'hono';

import { PATTERN_WORKBENCH_SEED } from '../data/patternWorkbenchSeed';
import {
  ensureFeatureUsageTable,
  ensureLoginRateLimitTable,
  ensurePatternWorkbenchTable,
} from '../db/runtimeSchema';

export const PLAN_CREDITS = {
  free: 5,
  starter: 25,
  unlimited: 999,
} as const;

export const FREE_FEATURE_WINDOW_SECONDS = 30 * 24 * 60 * 60;
export const FREE_FEATURE_LIMIT = 3;
export type FeatureUsageType = 'technique' | 'pattern';

export type PatternWorkbenchRow = {
  id: string;
  course_id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: string;
  strategy_json: string;
  exam_references_json: string;
  related_techniques_json: string;
  workbench_json: string | null;
  variant_drills_json: string | null;
  source_meta_json: string;
  tutor_json: string | null;
  updated_at?: string;
};

type PatternWorkbenchSeedRecord = {
  id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: string;
  strategy?: Record<string, unknown>;
  exam_references?: string[];
  related_techniques?: string[];
  workbench?: Record<string, unknown>;
  variant_drills?: Record<string, unknown>[];
  source_meta?: Record<string, unknown>;
  tutor?: Record<string, unknown> | null;
};

type StripeFormValue = string | number | boolean | string[] | undefined;

export type SendEmailInput = {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
};

export type PaidPlan = 'starter' | 'unlimited';
export type EffectivePlan = 'free' | 'starter' | 'unlimited';

export type FeatureKey =
  | 'question_library'
  | 'question_practice'
  | 'question_bundle'
  | 'midterm_archive'
  | 'midterm_extended_presets'
  | 'midterm_custom_weighting'
  | 'midterm_archive';

export type EntitlementAction =
  | 'analysis'
  | 'analysis_detailed'
  | 'question_bundle'
  | 'question_practice'
  | 'midterm_generate';

export type CreditChargeResult =
  | { ok: true; transactionId: string; creditsRemaining: number }
  | { ok: false; reason: 'insufficient' | 'failed' };

const PASSWORD_MIN_LENGTH = 8;
const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;
const LOGIN_RATE_LIMIT_WINDOW_SECONDS = 60;
const LOGIN_RATE_LIMIT_BLOCK_SECONDS = 60;
const BETA_UNLIMITED_PROMO_START_TS = Math.floor(Date.UTC(2026, 1, 27, 0, 0, 0) / 1000);
const BETA_UNLIMITED_PROMO_DURATION_SECONDS = 30 * 24 * 3600;

const PLAN_RANK: Record<EffectivePlan, number> = {
  free: 0,
  starter: 1,
  unlimited: 2,
};

const FEATURE_REQUIREMENTS: Record<FeatureKey, { requiredPlan: EffectivePlan; message: string }> = {
  question_library: {
    requiredPlan: 'starter',
    message: 'Question Library is available on Starter and Unlimited plans.',
  },
  question_practice: {
    requiredPlan: 'starter',
    message: 'Practice Questions are available on Starter and Unlimited plans.',
  },
  question_bundle: {
    requiredPlan: 'starter',
    message: 'Question bundles are available on Starter and Unlimited plans.',
  },
  midterm_archive: {
    requiredPlan: 'starter',
    message: 'Past exam simulations are available on Starter and Unlimited plans.',
  },
  midterm_extended_presets: {
    requiredPlan: 'starter',
    message: 'Extended midterm presets are available on Starter and Unlimited plans.',
  },
  midterm_custom_weighting: {
    requiredPlan: 'unlimited',
    message: 'Custom midterm weighting is available on the Unlimited plan.',
  },
};

const MIDTERM_PRESET_DEFAULTS: Record<string, { creditCost: number; questionCount: number }> = {
  past_exam: { creditCost: 0, questionCount: 7 },
  quick: { creditCost: 2, questionCount: 5 },
  easy: { creditCost: 2, questionCount: 6 },
  medium: { creditCost: 3, questionCount: 8 },
  standard: { creditCost: 3, questionCount: 7 },
  hard: { creditCost: 3, questionCount: 10 },
  deep: { creditCost: 4, questionCount: 10 },
  balanced: { creditCost: 3, questionCount: 7 },
  cram: { creditCost: 2, questionCount: 5 },
  weakness: { creditCost: 3, questionCount: 10 },
  technique: { creditCost: 3, questionCount: 8 },
  exam: { creditCost: 3, questionCount: 7 },
  comprehensive: { creditCost: 4, questionCount: 10 },
};

const LOCAL_CORS_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://localhost:5176',
  'http://127.0.0.1:5176',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:4174',
  'http://127.0.0.1:4174',
  'http://localhost:4175',
  'http://127.0.0.1:4175',
] as const;

const DEFAULT_PUBLIC_ORIGINS = [
  'https://arkived.org',
  'https://www.arkived.org',
  'https://arkived.clawdbotinstaller.workers.dev',
  'https://staging.arkived.org',
] as const;

const LOCAL_TRUSTED_ORIGIN_HOSTS = [
  'localhost:5173',
  '127.0.0.1:5173',
  'localhost:5174',
  '127.0.0.1:5174',
  'localhost:5175',
  '127.0.0.1:5175',
  'localhost:5176',
  '127.0.0.1:5176',
  'localhost:5180',
  '127.0.0.1:5180',
  'localhost:4173',
  '127.0.0.1:4173',
  'localhost:4174',
  '127.0.0.1:4174',
  'localhost:4175',
  '127.0.0.1:4175',
] as const;

const DEFAULT_PUBLIC_TRUSTED_HOSTS = [
  'arkived.org',
  'www.arkived.org',
  'arkived.clawdbotinstaller.workers.dev',
  'staging.arkived.org',
] as const;

type OriginBindings = {
  APP_ORIGIN?: string;
  APP_ORIGIN_WWW?: string;
  APP_ORIGIN_STAGING?: string;
  APP_ORIGIN_WORKERS_DEV?: string;
  CORS_ALLOWED_ORIGINS?: string;
  TRUSTED_ORIGIN_HOSTS?: string;
};

function splitCsv(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function unique(values: string[]): string[] {
  return Array.from(new Set(values));
}

function normalizeHost(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    return trimmed.includes('://') ? new URL(trimmed).host : trimmed;
  } catch {
    return null;
  }
}

function getBoundOrigins(env?: OriginBindings): string[] {
  const configured = [
    env?.APP_ORIGIN,
    env?.APP_ORIGIN_WWW,
    env?.APP_ORIGIN_STAGING,
    env?.APP_ORIGIN_WORKERS_DEV,
  ].filter((value): value is string => Boolean(value && value.trim()));

  return unique([...configured, ...splitCsv(env?.CORS_ALLOWED_ORIGINS)]);
}

export function getCorsAllowedOrigins(env?: OriginBindings): string[] {
  return unique([
    ...LOCAL_CORS_ALLOWED_ORIGINS,
    ...DEFAULT_PUBLIC_ORIGINS,
    ...getBoundOrigins(env),
  ]);
}

function getTrustedOriginHosts(env?: OriginBindings): Set<string> {
  const boundHosts = getBoundOrigins(env)
    .map((origin) => normalizeHost(origin))
    .filter((host): host is string => Boolean(host));

  const configuredHosts = splitCsv(env?.TRUSTED_ORIGIN_HOSTS)
    .map((host) => normalizeHost(host))
    .filter((host): host is string => Boolean(host));

  return new Set([
    ...LOCAL_TRUSTED_ORIGIN_HOSTS,
    ...DEFAULT_PUBLIC_TRUSTED_HOSTS,
    ...boundHosts,
    ...configuredHosts,
  ]);
}

export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function generateId(): string {
  return crypto.randomUUID();
}

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function generateUniqueReferralCode(db: D1Database): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateReferralCode();
    const existing = await db.prepare('SELECT id FROM users WHERE referral_code = ? LIMIT 1')
      .bind(code)
      .first<{ id: string }>();
    if (!existing) return code;
  }

  throw new Error('Failed to generate unique referral code');
}

export function isReferralCodeUniqueConstraintError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const normalized = message.toLowerCase();
  return normalized.includes('unique') && normalized.includes('referral_code');
}

export const nowTs = () => Math.floor(Date.now() / 1000);

export const json = async <T>(c: any): Promise<T> => {
  try {
    return await c.req.json();
  } catch {
    return {} as T;
  }
};

export const getAuthToken = (c: any): string | null => {
  const header = c.req.header('Authorization');
  if (!header) return null;
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return null;
  return token;
};

export const toHex = (bytes: Uint8Array) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');

export const fromHex = (hex: string) => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
};

export const hashPassword = async (password: string, salt?: Uint8Array) => {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const saltBytes = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100_000, hash: 'SHA-256' },
    baseKey,
    256
  );
  return { saltHex: toHex(saltBytes), hashHex: toHex(new Uint8Array(bits)) };
};

export const verifyPassword = async (password: string, stored: string) => {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const { hashHex: computed } = await hashPassword(password, fromHex(saltHex));
  return computed === hashHex;
};

export const validatePassword = (password: string): string | null => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number';
  }
  return null;
};

export const generateSecureToken = (size = 32) => {
  return toHex(crypto.getRandomValues(new Uint8Array(size)));
};

export const sha256Hex = async (value: string) => {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return toHex(new Uint8Array(hash));
};

export const getRequestOrigin = (c: any) => {
  const originHeader = c.req.header('origin');
  if (originHeader) return originHeader;
  const url = new URL(c.req.url);
  return `${url.protocol}//${url.host}`;
};

export const getClientIp = (c: any) => {
  const cfIp = c.req.header('CF-Connecting-IP');
  if (cfIp) return cfIp;
  const forwarded = c.req.header('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
};

export const getLoginRateLimitKey = async (c: any, email: string) => {
  const ip = getClientIp(c);
  return sha256Hex(`${email}|${ip}`);
};

export const checkLoginRateLimit = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start, blocked_until
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first<{ attempts: number; window_start: number; blocked_until: number }>();

  if (!row) return { limited: false, retryAfterSeconds: 0 };

  if (row.blocked_until > now) {
    return { limited: true, retryAfterSeconds: row.blocked_until - now };
  }

  if (row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS <= now) {
    await db.prepare(`
      UPDATE login_rate_limits
      SET attempts = 0, window_start = ?, blocked_until = 0, updated_at = ?
      WHERE key = ?
    `).bind(now, now, key).run();
  }

  return { limited: false, retryAfterSeconds: 0 };
};

export const recordLoginFailure = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first<{ attempts: number; window_start: number }>();

  let attempts = 0;
  let windowStart = now;
  if (row && row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS > now) {
    attempts = row.attempts;
    windowStart = row.window_start;
  }
  attempts += 1;

  const blockedUntil = attempts >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS
    ? now + LOGIN_RATE_LIMIT_BLOCK_SECONDS
    : 0;

  await db.prepare(`
    INSERT INTO login_rate_limits (key, attempts, window_start, blocked_until, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = excluded.attempts,
      window_start = excluded.window_start,
      blocked_until = excluded.blocked_until,
      updated_at = excluded.updated_at
  `).bind(key, attempts, windowStart, blockedUntil, now).run();

  return blockedUntil > now ? blockedUntil - now : 0;
};

export const clearLoginRateLimit = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  await db.prepare('DELETE FROM login_rate_limits WHERE key = ?').bind(key).run();
};

export const isTrustedOrigin = (c: any) => {
  const origin = c.req.header('origin');
  if (!origin) return true;
  try {
    const requestUrl = new URL(c.req.url);
    const originUrl = new URL(origin);
    if (originUrl.origin === `${requestUrl.protocol}//${requestUrl.host}`) return true;
    return getTrustedOriginHosts(c.env).has(originUrl.host);
  } catch {
    return false;
  }
};

export const sendEmailViaResend = async (input: SendEmailInput) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend request failed (${response.status}): ${errorText}`);
  }
};

export const getResendFromAddress = (env: { RESEND_FROM_EMAIL?: string }): string => {
  return env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
};

const encodeStripeFormBody = (values: Record<string, StripeFormValue>) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined) return;
    params.append(key, String(value));
  });
  return params.toString();
};

export const stripeApiRequest = async <T>(
  secretKey: string,
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  formValues?: Record<string, StripeFormValue>
): Promise<T> => {
  const hasBody = Boolean(formValues && Object.keys(formValues).length > 0);
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      ...(hasBody ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: hasBody ? encodeStripeFormBody(formValues as Record<string, StripeFormValue>) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Stripe API request failed (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<T>;
};

export const verifyStripeWebhookSignature = async (signatureHeader: string, rawBody: string, webhookSecret: string) => {
  const pairs = signatureHeader.split(',').map((segment) => segment.trim().split('='));
  let timestamp: string | null = null;
  let signatureV1: string | null = null;

  for (const [key, value] of pairs) {
    if (key === 't') timestamp = value;
    if (key === 'v1') signatureV1 = value;
  }

  if (!timestamp || !signatureV1) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedPayload));
  const expectedSignature = toHex(new Uint8Array(digest));

  if (expectedSignature.length !== signatureV1.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expectedSignature.length; i++) {
    mismatch |= expectedSignature.charCodeAt(i) ^ signatureV1.charCodeAt(i);
  }

  const webhookTimestamp = Number(timestamp);
  const fresh = Number.isFinite(webhookTimestamp) && Math.abs(nowTs() - webhookTimestamp) <= 300;
  return mismatch === 0 && fresh;
};

export async function logCreditTransaction(
  db: D1Database,
  userId: string,
  amount: number,
  type: string,
  description: string
): Promise<void> {
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(generateId(), userId, amount, type, description, nowTs()).run();
}

export async function getDistinctFeatureUsageCount(
  db: D1Database,
  userId: string,
  featureType: FeatureUsageType,
  sinceTs: number
): Promise<number> {
  const row = await db.prepare(`
    SELECT COUNT(*) as count
    FROM (
      SELECT feature_id
      FROM feature_usage
      WHERE user_id = ? AND feature_type = ? AND created_at >= ?
      GROUP BY feature_id
    )
  `).bind(userId, featureType, sinceTs).first<{ count: number }>();
  return Number(row?.count ?? 0);
}

export async function hasUsedFeatureInWindow(
  db: D1Database,
  userId: string,
  featureType: FeatureUsageType,
  featureId: string,
  sinceTs: number
): Promise<boolean> {
  const row = await db.prepare(`
    SELECT 1 as found
    FROM feature_usage
    WHERE user_id = ? AND feature_type = ? AND feature_id = ? AND created_at >= ?
    LIMIT 1
  `).bind(userId, featureType, featureId, sinceTs).first<{ found: number }>();
  return Boolean(row?.found);
}

export function toPatternWorkbenchDto(row: PatternWorkbenchRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    canonical_form_latex: row.canonical_form_latex,
    identification_signal: row.identification_signal,
    frequency: row.frequency,
    strategy: safeParseJson<Record<string, string>>(row.strategy_json, {}),
    exam_references: safeParseJson<string[]>(row.exam_references_json, []),
    related_techniques: safeParseJson<string[]>(row.related_techniques_json, []),
    workbench: safeParseJson<Record<string, unknown>>(row.workbench_json, {}),
    variant_drills: safeParseJson<Record<string, unknown>[]>(row.variant_drills_json, []),
    source_meta: safeParseJson<Record<string, unknown>>(row.source_meta_json, {}),
    tutor: safeParseJson<Record<string, unknown> | null>(row.tutor_json, null),
    updated_at: row.updated_at,
  };
}

export async function seedPatternWorkbenchCatalog(db: D1Database, courseId = 'calc2'): Promise<number> {
  await ensurePatternWorkbenchTable(db);
  const seedPatterns = PATTERN_WORKBENCH_SEED as PatternWorkbenchSeedRecord[];
  for (const pattern of seedPatterns) {
    await db.prepare(`
      INSERT OR REPLACE INTO pattern_workbench_patterns (
        id,
        course_id,
        name,
        description,
        canonical_form_latex,
        identification_signal,
        frequency,
        strategy_json,
        exam_references_json,
        related_techniques_json,
        workbench_json,
        variant_drills_json,
        source_meta_json,
        tutor_json,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(
      pattern.id,
      courseId,
      pattern.name,
      pattern.description,
      pattern.canonical_form_latex,
      pattern.identification_signal,
      pattern.frequency,
      JSON.stringify(pattern.strategy ?? {}),
      JSON.stringify(pattern.exam_references ?? []),
      JSON.stringify(pattern.related_techniques ?? []),
      JSON.stringify(pattern.workbench ?? {}),
      JSON.stringify(pattern.variant_drills ?? []),
      JSON.stringify(pattern.source_meta ?? {}),
      JSON.stringify(pattern.tutor ?? null),
    ).run();
  }
  return seedPatterns.length;
}

export async function ensurePatternWorkbenchSeeded(db: D1Database, courseId = 'calc2'): Promise<void> {
  await ensurePatternWorkbenchTable(db);
  const countRow = await db.prepare(
    'SELECT COUNT(*) as count FROM pattern_workbench_patterns WHERE course_id = ?'
  ).bind(courseId).first<{ count: number }>();
  const seededCount = countRow?.count ?? 0;
  const readyRow = await db.prepare(
    `SELECT COUNT(*) as count
     FROM pattern_workbench_patterns
     WHERE course_id = ?
       AND workbench_json IS NOT NULL
       AND TRIM(workbench_json) != ''`
  ).bind(courseId).first<{ count: number }>();
  const readyCount = readyRow?.count ?? 0;
  if (seededCount === 0 || readyCount < PATTERN_WORKBENCH_SEED.length) {
    await seedPatternWorkbenchCatalog(db, courseId);
  }
}

export const setUserUnlimitedPlan = async (
  db: D1Database,
  userId: string,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 1,
      plan = 'unlimited',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = ?,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs() + 30 * 24 * 3600,
    nowTs(),
    userId
  ).run();

  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    'subscription_activated',
    opts?.source || 'Unlimited subscription activated',
    nowTs()
  ).run();
};

const setUserStarterPlan = async (
  db: D1Database,
  userId: string,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'starter',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs(),
    userId
  ).run();

  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    'subscription_activated',
    opts?.source || 'Starter subscription activated',
    nowTs()
  ).run();
};

export const setUserPaidPlan = async (
  db: D1Database,
  userId: string,
  plan: PaidPlan,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  if (plan === 'starter') {
    await setUserStarterPlan(db, userId, opts);
    return;
  }
  await setUserUnlimitedPlan(db, userId, opts);
};

export const setUserFreePlan = async (db: D1Database, userId: string) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'free',
      monthly_credits = ?,
      stripe_subscription_id = NULL,
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(PLAN_CREDITS.free, nowTs(), userId).run();
};

export const chargeCredits = async (
  db: D1Database,
  userId: string,
  amount: number,
  type: string,
  description: string
): Promise<CreditChargeResult> => {
  const userCheck = await db
    .prepare('SELECT has_unlimited, plan, unlimited_until FROM users WHERE id = ?')
    .bind(userId)
    .first<{ has_unlimited: number; plan?: string; unlimited_until?: number }>();
  const unlimitedUntil = Number(userCheck?.unlimited_until ?? 0);
  const hasUnlimitedAccess =
    userCheck?.plan === 'unlimited' ||
    (userCheck?.has_unlimited === 1 && Number.isFinite(unlimitedUntil) && unlimitedUntil > nowTs());

  if (hasUnlimitedAccess) {
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: 999999 };
  }

  if (amount <= 0) {
    const current = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: current?.credits ?? 0 };
  }

  const now = nowTs();
  const updateResult = await db.prepare(`
    UPDATE users
    SET credits = credits - ?, updated_at = ?
    WHERE id = ? AND credits >= ?
  `).bind(amount, now, userId, amount).run();

  const changes = Number((updateResult as any)?.meta?.changes ?? 0);
  if (changes < 1) {
    return { ok: false, reason: 'insufficient' };
  }

  const transactionId = crypto.randomUUID();
  try {
    await db.prepare(`
      INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(transactionId, userId, -amount, type, description, now).run();
  } catch (error) {
    console.error('Failed to record debit transaction; refunding debit automatically:', error);
    await db.prepare('UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?')
      .bind(amount, nowTs(), userId)
      .run();
    return { ok: false, reason: 'failed' };
  }

  const balance = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
  return { ok: true, transactionId, creditsRemaining: balance?.credits ?? 0 };
};

export const refundCredits = async (
  db: D1Database,
  userId: string,
  amount: number,
  reason: string,
  sourceTransactionId?: string
): Promise<number | null> => {
  if (amount <= 0) return null;

  const now = nowTs();
  await db.prepare('UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?')
    .bind(amount, now, userId)
    .run();

  const description = sourceTransactionId
    ? `Refund: ${reason} (source ${sourceTransactionId})`
    : `Refund: ${reason}`;
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(crypto.randomUUID(), userId, amount, 'credit_refund', description, now).run();

  const balance = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
  return balance?.credits ?? null;
};

export const ensureMonthlyCredits = async (db: D1Database, userId: string) => {
  let user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<any>();
  if (!user) return null;

  const now = nowTs();
  const createdAtRaw = Number(user.created_at ?? 0);
  const createdAtTs = Number.isFinite(createdAtRaw) && createdAtRaw > 0
    ? (createdAtRaw >= 1_000_000_000_000 ? Math.floor(createdAtRaw / 1000) : createdAtRaw)
    : BETA_UNLIMITED_PROMO_START_TS;
  const promoAnchorTs = Math.max(createdAtTs, BETA_UNLIMITED_PROMO_START_TS);
  const trialUntil = promoAnchorTs + BETA_UNLIMITED_PROMO_DURATION_SECONDS;

  // Beta promo: grant 30-day unlimited to all non-Stripe users (existing + new).
  if (
    !user.stripe_subscription_id &&
    trialUntil > now &&
    (user.has_unlimited !== 1 || Number(user.unlimited_until ?? 0) < trialUntil)
  ) {
    await db.prepare('UPDATE users SET has_unlimited = 1, unlimited_until = ?, updated_at = ? WHERE id = ?')
      .bind(trialUntil, now, userId)
      .run();
    user = { ...user, has_unlimited: 1, unlimited_until: trialUntil };
  }

  // Expired trial auto-reverts to free.
  if (
    user.plan !== 'unlimited' &&
    user.has_unlimited === 1 &&
    Number(user.unlimited_until ?? 0) > 0 &&
    Number(user.unlimited_until) <= now
  ) {
    await db.prepare('UPDATE users SET has_unlimited = 0, unlimited_until = NULL, updated_at = ? WHERE id = ?')
      .bind(now, userId)
      .run();
    user = { ...user, has_unlimited: 0, unlimited_until: null };
  }

  if (isUnlimitedPlan(user)) return user;

  const resetAt = user.credits_reset_at ?? 0;
  if (resetAt && resetAt > nowTs()) return user;

  const nextReset = nowTs() + 30 * 24 * 3600;
  const monthlyCredits = user.monthly_credits ?? PLAN_CREDITS.free;
  await db
    .prepare('UPDATE users SET credits = ?, credits_reset_at = ? WHERE id = ?')
    .bind(monthlyCredits, nextReset, userId)
    .run();

  return { ...user, credits: monthlyCredits, credits_reset_at: nextReset };
};

export const isUnlimitedPlan = (user: any) => {
  if (!user) return false;
  if (user.plan === 'unlimited') return true;
  if (user.has_unlimited !== 1 && user.has_unlimited !== true) return false;
  const until = Number(user.unlimited_until ?? 0);
  return Number.isFinite(until) && until > nowTs();
};

const clampMidtermQuestionCount = (value: number): number => {
  return Math.max(1, Math.min(25, Math.round(value)));
};

const resolveEffectivePlan = (user: any): EffectivePlan => {
  if (isUnlimitedPlan(user)) return 'unlimited';
  if (user?.plan === 'starter') return 'starter';
  return 'free';
};

const planHasAccess = (current: EffectivePlan, required: EffectivePlan) => {
  return PLAN_RANK[current] >= PLAN_RANK[required];
};

export const assertFeatureAccess = (
  c: Context<any>,
  user: any,
  feature: FeatureKey
) => {
  const requirement = FEATURE_REQUIREMENTS[feature];
  const currentPlan = resolveEffectivePlan(user);
  const allowed = planHasAccess(currentPlan, requirement.requiredPlan);
  const env = c.env.ENVIRONMENT ?? 'development';

  if (env !== 'production') {
    c.header('x-entitlement-feature', feature);
    c.header('x-entitlement-current-plan', currentPlan);
    c.header('x-entitlement-required-plan', requirement.requiredPlan);
    c.header('x-entitlement-allowed', allowed ? '1' : '0');
  }

  if (allowed) return null;

  return c.json(
    {
      error: 'Upgrade required',
      code: 'FEATURE_LOCKED',
      feature,
      message: requirement.message,
      current_plan: currentPlan,
      required_plan: requirement.requiredPlan,
      upgrade_path: '/upgrade',
    },
    402
  );
};

export const insufficientCreditsResponse = (
  c: Context<any>,
  user: any,
  creditsNeeded: number,
  action: EntitlementAction
) => {
  const available = Number(user?.credits ?? 0);
  const currentPlan = resolveEffectivePlan(user);
  const env = c.env.ENVIRONMENT ?? 'development';

  if (env !== 'production') {
    c.header('x-entitlement-action', action);
    c.header('x-entitlement-current-plan', currentPlan);
    c.header('x-entitlement-credits-needed', String(creditsNeeded));
    c.header('x-entitlement-credits-available', String(available));
    c.header('x-entitlement-allowed', '0');
  }

  return c.json(
    {
      error: 'Insufficient credits',
      code: 'INSUFFICIENT_CREDITS',
      message: `You need ${creditsNeeded} credits but only have ${available}.`,
      action,
      credits_needed: creditsNeeded,
      credits_available: available,
      current_plan: currentPlan,
      upgrade_path: '/upgrade',
    },
    402
  );
};

export const assertEntitled = (
  c: Context<any>,
  user: any,
  options: {
    feature?: FeatureKey | null;
    creditsNeeded?: number;
    action: EntitlementAction;
  }
) => {
  if (options.feature) {
    const featureGate = assertFeatureAccess(c, user, options.feature);
    if (featureGate) return featureGate;
  }

  const creditsNeeded = Math.max(0, Number(options.creditsNeeded ?? 0));
  if (creditsNeeded > 0 && !isUnlimitedPlan(user) && Number(user?.credits ?? 0) < creditsNeeded) {
    return insufficientCreditsResponse(c, user, creditsNeeded, options.action);
  }

  return null;
};

export const getMidtermFeatureRequirement = (config: any, fallbackPresetId?: string): FeatureKey | null => {
  const presetId =
    typeof config?.id === 'string' && config.id.length > 0
      ? config.id
      : (typeof fallbackPresetId === 'string' ? fallbackPresetId : '');

  if (!presetId) return null;

  if (presetId === 'past_exam' || (config && config.examId)) {
    return 'midterm_archive';
  }

  if (
    presetId === 'quick' ||
    presetId === 'easy' ||
    presetId === 'medium' ||
    presetId === 'hard'
  ) {
    return null;
  }

  if (presetId === 'past_exam') {
    return 'midterm_archive';
  }

  if (
    presetId === 'standard' ||
    presetId === 'deep' ||
    presetId === 'balanced' ||
    presetId === 'cram' ||
    presetId === 'weakness' ||
    presetId === 'technique' ||
    presetId === 'exam' ||
    presetId === 'comprehensive'
  ) {
    return 'midterm_extended_presets';
  }

  return 'midterm_custom_weighting';
};

export const resolveMidtermCreditCost = (presetId: string): number => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.creditCost;
  if (typeof mapped === 'number') return mapped;
  return 3;
};

export const resolveMidtermQuestionCount = (presetId: string, requestedCount: unknown): number => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.questionCount;
  const parsed = Number(requestedCount);
  if (Number.isFinite(parsed) && parsed > 0) {
    return clampMidtermQuestionCount(parsed);
  }
  if (typeof mapped === 'number') return clampMidtermQuestionCount(mapped);
  return 8;
};
