import { Context, Hono, Next } from 'hono';
import { deleteCookie } from 'hono/cookie';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { poweredBy } from 'hono/powered-by';

import {
  ensureFeatureUsageTable,
  ensurePasswordChangeCodesTable,
  ensurePasswordResetTokensTable,
  ensureReferralsTable,
  ensureSignupVerificationTable,
  ensureTechniqueMasteryTable,
  ensureUserMidtermsTable,
  initializeDatabase,
} from './db/runtimeSchema';
import IBP_CONTENT from './data/ibp-content.json';
import {
  assertEntitled,
  assertFeatureAccess,
  chargeCredits,
  checkLoginRateLimit,
  clearLoginRateLimit,
  ensureMonthlyCredits,
  ensurePatternWorkbenchSeeded,
  FREE_FEATURE_LIMIT,
  FREE_FEATURE_WINDOW_SECONDS,
  generateId,
  generateSecureToken,
  generateUniqueReferralCode,
  getAuthToken,
  getCorsAllowedOrigins,
  getDistinctFeatureUsageCount,
  getLoginRateLimitKey,
  getMidtermFeatureRequirement,
  getRequestOrigin,
  getResendFromAddress,
  hasUsedFeatureInWindow,
  hashPassword,
  insufficientCreditsResponse,
  isReferralCodeUniqueConstraintError,
  isTrustedOrigin,
  isUnlimitedPlan,
  json,
  logCreditTransaction,
  nowTs,
  recordLoginFailure,
  refundCredits,
  resolveMidtermCreditCost,
  resolveMidtermQuestionCount,
  seedPatternWorkbenchCatalog,
  sendEmailViaResend,
  setUserFreePlan,
  setUserPaidPlan,
  sha256Hex,
  stripeApiRequest,
  toPatternWorkbenchDto,
  validatePassword,
  verifyPassword,
  verifyStripeWebhookSignature,
} from './lib/platformHelpers';
import {
  detectPatterns,
  generateQuestionTypes,
  getCrossTopicLinks,
  getTopicStaticContent,
} from './lib/topicAnalysis';
import { registerAdminManagementRoutes } from './routes/adminManagement';
import { registerAdminSeedAnalyticsRoutes } from './routes/adminSeedAnalyticsRoutes';
import { registerAuthUserRoutes } from './routes/authUserRoutes';
import { registerCourseAnalysisRoutes } from './routes/courseAnalysisRoutes';
import { registerMidtermRoutes } from './routes/midtermRoutes';
import { registerPublicCatalogRoutes } from './routes/publicCatalogRoutes';
import { registerPublicMiscRoutes } from './routes/publicMiscRoutes';
import { registerStripeRoutes } from './routes/stripeRoutes';

export type Bindings = {
  DB: D1Database;
  ENVIRONMENT: string;
  JWT_SECRET: string;
  ADMIN_API_KEY?: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  STRIPE_PRICE_ID_STARTER?: string;
  STRIPE_PRICE_ID_UNLIMITED?: string;
  RESEND_API_KEY: string;
  RESEND_FROM_EMAIL: string;
  APP_ORIGIN?: string;
  APP_ORIGIN_WWW?: string;
  APP_ORIGIN_STAGING?: string;
  APP_ORIGIN_WORKERS_DEV?: string;
  CORS_ALLOWED_ORIGINS?: string;
  TRUSTED_ORIGIN_HOSTS?: string;
  ASSETS: Fetcher;
};

const app = new Hono<{ Bindings: Bindings, Variables: { userId: string } }>();

app.use('*', async (c, next) => {
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  await next();
});

app.use('*', logger());
app.use('*', poweredBy());
app.use('*', cors({
  origin: (origin, c) => {
    if (!origin) return null;
    return getCorsAllowedOrigins(c.env).includes(origin) ? origin : null;
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  credentials: true,
}));

const requireAuth = async (
  c: Context<{ Bindings: Bindings, Variables: { userId: string } }>,
  next: Next,
) => {
  const token = getAuthToken(c);
  if (!token) return c.json({ error: 'Unauthorized' }, 401);

  const session = await c.env.DB.prepare('SELECT * FROM sessions WHERE id = ?')
    .bind(token)
    .first<{ user_id: string; expires_at: number }>();

  if (!session) return c.json({ error: 'Unauthorized' }, 401);
  if (session.expires_at && session.expires_at < nowTs()) {
    return c.json({ error: 'Session expired' }, 401);
  }

  c.set('userId', session.user_id);
  await next();
};

const requireTrustedOrigin = async (
  c: Context<{ Bindings: Bindings, Variables: { userId: string } }>,
  next: Next,
) => {
  if (!isTrustedOrigin(c)) {
    return c.json({ error: 'Untrusted origin' }, 403);
  }
  await next();
};

async function isUserAdmin(db: D1Database, userId: string): Promise<boolean> {
  const user = await db.prepare('SELECT is_admin FROM users WHERE id = ?')
    .bind(userId)
    .first<{ is_admin: number }>();
  return user?.is_admin === 1;
}

const requireAdmin = async (
  c: Context<{ Bindings: Bindings, Variables: { userId: string } }>,
  next: Next,
) => {
  const env = c.env.ENVIRONMENT ?? 'development';
  const key = c.req.header('x-admin-key');
  const adminSecret = c.env.ADMIN_API_KEY?.trim();

  const token = getAuthToken(c);
  if (token) {
    const session = await c.env.DB.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?')
      .bind(token)
      .first<{ user_id: string; expires_at: number }>();

    if (session && session.expires_at >= nowTs()) {
      const isAdmin = await isUserAdmin(c.env.DB, session.user_id);
      if (isAdmin) {
        if (!isTrustedOrigin(c)) {
          return c.json({ error: 'Untrusted origin' }, 403);
        }
        if (adminSecret && key !== adminSecret) {
          return c.json({ error: 'Admin access code required' }, 401);
        }
        c.set('userId', session.user_id);
        await next();
        return;
      }
    }
  }

  if (adminSecret && key === adminSecret) {
    c.set('userId', 'api-key-admin');
    await next();
    return;
  }

  if (!adminSecret) {
    return c.json({ error: 'Unauthorized - Admin key is not configured' }, 401);
  }

  if (env === 'production') {
    return c.json({ error: 'Unauthorized - Admin access required' }, 401);
  }

  return c.json({ error: 'Unauthorized - Admin access required' }, 401);
};

registerPublicCatalogRoutes(app, {
  ensurePatternWorkbenchSeeded,
  toPatternWorkbenchDto,
});

registerAdminSeedAnalyticsRoutes(app, {
  requireAdmin,
  initializeDatabase,
  hashPassword,
  nowTs,
  seedPatternWorkbenchCatalog,
});

registerAuthUserRoutes(app, {
  requireTrustedOrigin,
  requireAuth,
  json,
  validatePassword,
  ensureSignupVerificationTable,
  hashPassword,
  nowTs,
  sendEmailViaResend,
  getResendFromAddress,
  verifyPassword,
  generateUniqueReferralCode,
  isReferralCodeUniqueConstraintError,
  logCreditTransaction,
  ensureReferralsTable,
  generateId,
  getLoginRateLimitKey,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginRateLimit,
  ensurePasswordResetTokensTable,
  generateSecureToken,
  sha256Hex,
  getRequestOrigin,
  getAuthToken,
  ensureMonthlyCredits,
  isUnlimitedPlan,
  ensureFeatureUsageTable,
  FREE_FEATURE_WINDOW_SECONDS,
  FREE_FEATURE_LIMIT,
  getDistinctFeatureUsageCount,
  hasUsedFeatureInWindow,
  ensurePasswordChangeCodesTable,
  ensureTechniqueMasteryTable,
  deleteCookie,
});

registerStripeRoutes(app, {
  requireTrustedOrigin,
  requireAuth,
  json,
  nowTs,
  stripeApiRequest,
  getRequestOrigin,
  setUserPaidPlan,
  setUserFreePlan,
  verifyStripeWebhookSignature,
});

registerCourseAnalysisRoutes(app, {
  requireAuth,
  json,
  nowTs,
  ensureMonthlyCredits,
  assertEntitled,
  isUnlimitedPlan,
  chargeCredits,
  insufficientCreditsResponse,
  refundCredits,
  assertFeatureAccess,
  detectPatterns,
  generateQuestionTypes,
  getTopicStaticContent,
  getCrossTopicLinks,
  IBP_CONTENT,
});

registerMidtermRoutes(app, {
  requireAuth,
  json,
  ensureMonthlyCredits,
  ensureUserMidtermsTable,
  assertEntitled,
  getMidtermFeatureRequirement,
  resolveMidtermCreditCost,
  resolveMidtermQuestionCount,
  nowTs,
  generateId,
  isUnlimitedPlan,
  chargeCredits,
  insufficientCreditsResponse,
});

registerPublicMiscRoutes(app, {
  requireAuth,
  ensureMonthlyCredits,
  assertFeatureAccess,
});

registerAdminManagementRoutes(app, {
  requireAdmin,
  nowTs,
  sendEmailViaResend,
  getResendFromAddress,
  logCreditTransaction,
});

app.get('*', async (c) => {
  const path = c.req.path;

  if (path.startsWith('/api/')) {
    return c.json({ error: 'Not Found' }, 404);
  }

  try {
    const assetResponse = await c.env.ASSETS.fetch(c.req.raw);

    if (assetResponse.status === 200) {
      return assetResponse;
    }

    if (assetResponse.status === 404) {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);

      if (indexResponse.status === 200) {
        return indexResponse;
      }
    }

    return assetResponse;
  } catch (error) {
    console.error('Static file serving error:', error);

    try {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);
      if (indexResponse.status === 200) {
        return indexResponse;
      }
    } catch {
      // Fall through to not found response.
    }

    return c.json({ error: 'Not Found' }, 404);
  }
});

app.onError((err, c) => {
  console.error('Application error:', err);
  return c.json({ error: 'Internal Server Error' }, 500);
});

export default app;
