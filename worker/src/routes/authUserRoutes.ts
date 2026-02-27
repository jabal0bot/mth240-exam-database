import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface AuthUserRouteDeps {
  [key: string]: any;
  requireTrustedOrigin: MiddlewareHandler<AppEnv>;
  requireAuth: MiddlewareHandler<AppEnv>;
  json: <T>(c: any) => Promise<T>;
}

export function registerAuthUserRoutes(app: Hono<AppEnv>, deps: AuthUserRouteDeps): void {
  const {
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
  } = deps;

// Auth routes
app.post('/api/auth/register/request-code', requireTrustedOrigin, async (c) => {
  const body = await json<{ name?: string; email?: string; password?: string }>(c);
  if (!body.email || !body.password) return c.json({ error: 'Missing fields' }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email) return c.json({ error: 'Missing fields' }, 400);
  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError) return c.json({ error: passwordValidationError }, 400);

  await ensureSignupVerificationTable(c.env.DB);

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (existing) return c.json({ error: 'Email already registered' }, 409);

  if (!c.env.RESEND_API_KEY) {
    return c.json({ error: 'Email verification is temporarily unavailable. Please try again later.' }, 503);
  }

  const { saltHex, hashHex } = await hashPassword(body.password);
  const passwordHash = `${saltHex}:${hashHex}`;
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const now = nowTs();
  const expiresAt = now + 10 * 60;

  await c.env.DB.prepare(`
    INSERT INTO signup_verification_codes (email, code, password_hash, name, expires_at, created_at, used)
    VALUES (?, ?, ?, ?, ?, ?, 0)
    ON CONFLICT(email) DO UPDATE SET
      code = excluded.code,
      password_hash = excluded.password_hash,
      name = excluded.name,
      expires_at = excluded.expires_at,
      created_at = excluded.created_at,
      used = 0
  `).bind(email, verificationCode, passwordHash, (body.name || '').trim() || null, expiresAt, now).run();

  try {
    await sendEmailViaResend({
      apiKey: c.env.RESEND_API_KEY,
      from: getResendFromAddress(c.env),
      to: email,
      subject: 'Your Arkived signup verification code',
      html: `
        <p>Use this code to complete your Arkived signup:</p>
        <p><strong style="font-size:20px;letter-spacing:2px;">${verificationCode}</strong></p>
        <p>This code expires in 10 minutes.</p>
      `,
      text: `Your Arkived signup code is ${verificationCode}. It expires in 10 minutes.`,
    });
  } catch (error) {
    console.error('Signup verification email failed:', error);
    return c.json({ error: 'Failed to send verification code. Please try again.' }, 500);
  }

  return c.json({
    success: true,
    message: 'Verification code sent to your email.',
  });
});

app.post('/api/auth/register', requireTrustedOrigin, async (c) => {
  const body = await json<{ name?: string; email?: string; password?: string; code?: string; referral_code?: string }>(c);
  if (!body.email || !body.password || !body.code) return c.json({ error: 'Missing fields' }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email) return c.json({ error: 'Missing fields' }, 400);
  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError) return c.json({ error: passwordValidationError }, 400);

  await ensureSignupVerificationTable(c.env.DB);

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (existing) return c.json({ error: 'Email already registered' }, 409);

  const pending = await c.env.DB.prepare(`
    SELECT code, password_hash, name, expires_at, used
    FROM signup_verification_codes
    WHERE email = ?
    LIMIT 1
  `).bind(email).first<{ code: string; password_hash: string; name?: string; expires_at: number; used: number }>();

  if (!pending) return c.json({ error: 'No verification code found. Request a new code.' }, 400);
  if (pending.used) return c.json({ error: 'Verification code already used. Request a new code.' }, 400);
  if (nowTs() > Number(pending.expires_at || 0)) return c.json({ error: 'Verification code expired. Request a new code.' }, 400);
  if (String(body.code).trim() !== String(pending.code)) return c.json({ error: 'Invalid verification code.' }, 400);

  const passwordMatchesRequest = await verifyPassword(body.password, pending.password_hash);
  if (!passwordMatchesRequest) {
    return c.json({ error: 'Password does not match the verified signup request.' }, 400);
  }

  const userId = crypto.randomUUID();
  const createdAt = nowTs();
  const creditsResetAt = nowTs() + 30 * 24 * 3600;
  // Temporary promo: all signups receive 30 days unlimited from signup time.
  const grantBetaUnlimited = true;
  const betaUnlimitedUntil = createdAt + 30 * 24 * 3600;
  let userReferralCode: string | null = null;
  const referralCode = body.referral_code?.trim().toUpperCase();

  // Check if referred by someone
  let referrerId: string | null = null;
  if (referralCode) {
    const referrer = await c.env.DB.prepare('SELECT id FROM users WHERE referral_code = ?').bind(referralCode).first<{ id: string }>();
    if (referrer) {
      referrerId = referrer.id;
    }
  }

  // Welcome credits on account creation
  const SIGNUP_CREDITS = 10;
  const REFERRAL_BONUS_CREDITS = 10;

  let userInserted = false;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidateReferralCode = await generateUniqueReferralCode(c.env.DB);
    try {
      await c.env.DB.prepare(
        'INSERT INTO users (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, unlimited_until, credits_reset_at, created_at, updated_at, referral_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      )
        .bind(
          userId,
          email,
          pending.password_hash,
          SIGNUP_CREDITS,
          'free',
          SIGNUP_CREDITS,
          grantBetaUnlimited ? 1 : 0,
          betaUnlimitedUntil,
          creditsResetAt,
          createdAt,
          createdAt,
          candidateReferralCode
        )
        .run();
      userReferralCode = candidateReferralCode;
      userInserted = true;
      break;
    } catch (error) {
      if (isReferralCodeUniqueConstraintError(error)) continue;
      throw error;
    }
  }

  if (!userInserted || !userReferralCode) {
    return c.json({ error: 'Unable to allocate referral code. Please retry.' }, 500);
  }

  // Log the signup credit grant
  await logCreditTransaction(c.env.DB, userId, SIGNUP_CREDITS, 'initial_signup', `Welcome bonus - ${SIGNUP_CREDITS} free credits`);
  if (grantBetaUnlimited) {
    await logCreditTransaction(
      c.env.DB,
      userId,
      0,
      'beta_unlimited_signup',
      'Beta launch bonus - unlimited access for 30 days'
    );
  }

  // Handle referral: create record and award credits
  if (referrerId) {
    try {
      await ensureReferralsTable(c.env.DB);

      // Create referral record
      await c.env.DB.prepare(
        'INSERT INTO referrals (id, referrer_id, referred_user_id, credits_awarded, created_at) VALUES (?, ?, ?, ?, ?)'
      ).bind(generateId(), referrerId, userId, REFERRAL_BONUS_CREDITS, createdAt).run();

      // Award referral bonus to the referrer
      await c.env.DB.prepare('UPDATE users SET credits = credits + ? WHERE id = ?')
        .bind(REFERRAL_BONUS_CREDITS, referrerId)
        .run();
      await logCreditTransaction(
        c.env.DB,
        referrerId,
        REFERRAL_BONUS_CREDITS,
        'referral_bonus',
        `Referral bonus for ${email}`
      );

      // Award referral bonus to the new user as well
      await c.env.DB.prepare('UPDATE users SET credits = credits + ? WHERE id = ?')
        .bind(REFERRAL_BONUS_CREDITS, userId)
        .run();
      await logCreditTransaction(
        c.env.DB,
        userId,
        REFERRAL_BONUS_CREDITS,
        'referral_signup_bonus',
        `Referral signup bonus for using code ${referralCode}`
      );
    } catch (err) {
      console.error('Referral processing error:', err);
      // Don't fail registration if referral processing fails
    }
  }

  await c.env.DB.prepare('UPDATE signup_verification_codes SET used = 1 WHERE email = ?')
    .bind(email)
    .run();

  if (c.env.RESEND_API_KEY) {
    try {
      await sendEmailViaResend({
        apiKey: c.env.RESEND_API_KEY,
        from: getResendFromAddress(c.env),
        to: email,
        subject: 'Welcome to Arkived',
        html: `
          <p>Welcome to Arkived.</p>
          <p>Your account is ready with 10 monthly credits. Start from your dashboard.</p>
          ${grantBetaUnlimited ? '<p><strong>Thank you for being a beta user. You have been gifted free unlimited access for 30 days.</strong></p>' : ''}
        `,
        text: grantBetaUnlimited
          ? 'Welcome to Arkived. Thank you for being a beta user. You have been gifted free unlimited access for 30 days.'
          : 'Welcome to Arkived. Your account is ready with 10 monthly credits.',
      });
    } catch (error) {
      console.error('Welcome email failed:', error);
    }
  }

  const sessionId = crypto.randomUUID();
  await c.env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(sessionId, userId, nowTs() + 7 * 24 * 3600, nowTs())
    .run();

  const registeredUser = await c.env.DB.prepare(
    'SELECT id, email, credits, plan, has_unlimited, unlimited_until, created_at FROM users WHERE id = ? LIMIT 1'
  ).bind(userId).first<{
    id: string;
    email: string;
    credits: number;
    plan: string;
    has_unlimited: number;
    unlimited_until?: number | null;
    created_at: number;
  }>();

  const responseUser = registeredUser ?? {
    id: userId,
    email,
    credits: SIGNUP_CREDITS,
    plan: 'free',
    has_unlimited: grantBetaUnlimited ? 1 : 0,
    unlimited_until: grantBetaUnlimited ? betaUnlimitedUntil : null,
    created_at: createdAt,
  };

  return c.json({
    success: true,
    token: sessionId,
    message: grantBetaUnlimited
      ? "Thank you for being a beta user, you've been gifted free unlimited for a month."
      : 'Account created successfully.',
    beta_unlimited_granted: grantBetaUnlimited ? 1 : 0,
    user: {
      id: responseUser.id,
      email: responseUser.email,
      credits: responseUser.credits,
      plan: isUnlimitedPlan(responseUser) ? 'unlimited' : responseUser.plan,
      has_unlimited: responseUser.has_unlimited,
      unlimited_until: responseUser.unlimited_until ?? null,
      created_at: responseUser.created_at,
    },
  });
});

app.post('/api/auth/login', requireTrustedOrigin, async (c) => {
  const body = await json<{ email?: string; password?: string }>(c);
  if (!body.email || !body.password) return c.json({ error: 'Missing fields' }, 400);
  const email = body.email.trim().toLowerCase();
  if (!email) return c.json({ error: 'Missing fields' }, 400);
  const loginRateLimitKey = await getLoginRateLimitKey(c, email);
  const rateLimitStatus = await checkLoginRateLimit(c.env.DB, loginRateLimitKey);
  if (rateLimitStatus.limited) {
    return c.json({
      error: 'Too many login attempts. Please try again shortly.',
      retry_after_seconds: rateLimitStatus.retryAfterSeconds,
    }, 429);
  }

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first<any>();
  if (!user) {
    const retryAfter = await recordLoginFailure(c.env.DB, loginRateLimitKey);
    if (retryAfter > 0) {
      return c.json({
        error: 'Too many login attempts. Please try again shortly.',
        retry_after_seconds: retryAfter,
      }, 429);
    }
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  const valid = await verifyPassword(body.password, user.password_hash);
  if (!valid) {
    const retryAfter = await recordLoginFailure(c.env.DB, loginRateLimitKey);
    if (retryAfter > 0) {
      return c.json({
        error: 'Too many login attempts. Please try again shortly.',
        retry_after_seconds: retryAfter,
      }, 429);
    }
    return c.json({ error: 'Invalid credentials' }, 401);
  }

  await clearLoginRateLimit(c.env.DB, loginRateLimitKey);

  const sessionId = crypto.randomUUID();
  await c.env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(sessionId, user.id, nowTs() + 7 * 24 * 3600, nowTs())
    .run();

  return c.json({
    success: true,
    token: sessionId,
    user: {
      id: user.id,
      email: user.email,
      credits: user.credits,
      plan: isUnlimitedPlan(user) ? 'unlimited' : user.plan,
      has_unlimited: user.has_unlimited,
      unlimited_until: user.unlimited_until,
      created_at: user.created_at,
    },
  });
});

app.post('/api/auth/forgot-password', requireTrustedOrigin, async (c) => {
  const body = await json<{ email?: string }>(c);
  const email = body.email?.trim().toLowerCase();
  if (!email) return c.json({ error: 'Email is required' }, 400);

  await ensurePasswordResetTokensTable(c.env.DB);

  const user = await c.env.DB
    .prepare('SELECT id, email, name FROM users WHERE email = ?')
    .bind(email)
    .first<{ id: string; email: string; name?: string }>();

  if (user) {
    const rawToken = generateSecureToken();
    const tokenHash = await sha256Hex(rawToken);
    const expiresAt = nowTs() + 60 * 60;
    const createdAt = nowTs();

    await c.env.DB.prepare(`
      INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used, created_at)
      VALUES (?, ?, ?, ?, 0, ?)
    `).bind(crypto.randomUUID(), user.id, tokenHash, expiresAt, createdAt).run();

    const resetUrl = `${getRequestOrigin(c)}/reset-password?token=${encodeURIComponent(rawToken)}`;

    if (c.env.RESEND_API_KEY) {
      const fromEmail = getResendFromAddress(c.env);
      try {
        await sendEmailViaResend({
          apiKey: c.env.RESEND_API_KEY,
          from: fromEmail,
          to: user.email,
          subject: 'Reset your Arkived password',
          html: `
            <p>Hello${user.name ? ` ${user.name}` : ''},</p>
            <p>Use this secure link to reset your password. It expires in 60 minutes.</p>
            <p><a href="${resetUrl}">Reset your password</a></p>
            <p>If you did not request this, you can ignore this email.</p>
          `,
          text: `Reset your Arkived password: ${resetUrl}\nThis link expires in 60 minutes.`,
        });
      } catch (error) {
        console.error('Password reset email failed:', error);
      }
    } else {
      console.warn('RESEND_API_KEY not configured; password reset email not sent.');
    }

    if ((c.env.ENVIRONMENT ?? 'development') !== 'production') {
      console.log(`[DEV] Password reset URL for ${user.email}: ${resetUrl}`);
    }
  }

  return c.json({
    success: true,
    message: 'If an account exists for that email, we sent a password reset link.',
  });
});

app.post('/api/auth/reset-password/verify', requireTrustedOrigin, async (c) => {
  const body = await json<{ token?: string }>(c);
  if (!body.token) return c.json({ error: 'Missing token' }, 400);

  await ensurePasswordResetTokensTable(c.env.DB);
  const tokenHash = await sha256Hex(body.token);

  const tokenRecord = await c.env.DB.prepare(`
    SELECT id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    LIMIT 1
  `).bind(tokenHash, nowTs()).first<{ id: string }>();

  if (!tokenRecord) return c.json({ error: 'Invalid or expired token' }, 400);
  return c.json({ valid: true });
});

app.post('/api/auth/reset-password', requireTrustedOrigin, async (c) => {
  const body = await json<{ token?: string; password?: string }>(c);
  if (!body.token || !body.password) return c.json({ error: 'Missing token or password' }, 400);

  const passwordValidationError = validatePassword(body.password);
  if (passwordValidationError) return c.json({ error: passwordValidationError }, 400);

  await ensurePasswordResetTokensTable(c.env.DB);
  const tokenHash = await sha256Hex(body.token);
  const tokenRecord = await c.env.DB.prepare(`
    SELECT id, user_id
    FROM password_reset_tokens
    WHERE token_hash = ? AND used = 0 AND expires_at > ?
    ORDER BY created_at DESC
    LIMIT 1
  `).bind(tokenHash, nowTs()).first<{ id: string; user_id: string }>();

  if (!tokenRecord) return c.json({ error: 'Invalid or expired token' }, 400);

  const { saltHex, hashHex } = await hashPassword(body.password);
  const passwordHash = `${saltHex}:${hashHex}`;

  await c.env.DB.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
    .bind(passwordHash, nowTs(), tokenRecord.user_id)
    .run();
  await c.env.DB.prepare('UPDATE password_reset_tokens SET used = 1 WHERE id = ?')
    .bind(tokenRecord.id)
    .run();
  await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?')
    .bind(tokenRecord.user_id)
    .run();

  return c.json({ success: true, message: 'Password reset successful. Please sign in again.' });
});

app.post('/api/auth/logout', requireTrustedOrigin, requireAuth, async (c) => {
  const token = getAuthToken(c);
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(token).run();
  }
  return c.json({ success: true });
});

app.get('/api/auth/me', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  // Determine effective plan based on has_unlimited flag
  const effectivePlan = isUnlimitedPlan(user) ? 'unlimited' : user.plan;
  return c.json({
    user: {
      id: user.id,
      email: user.email,
      credits: user.credits,
      has_unlimited: user.has_unlimited,
      unlimited_until: user.unlimited_until,
      credits_reset_at: user.credits_reset_at,
      plan: effectivePlan,
      monthly_credits: user.monthly_credits,
      created_at: user.created_at,
      is_admin: user.is_admin === 1,
      has_stripe_customer: Boolean(user.stripe_customer_id),
      has_stripe_subscription: Boolean(user.stripe_subscription_id),
    },
  });
});

app.get('/api/usage/limits', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;
  await ensureFeatureUsageTable(db);

  const user = await ensureMonthlyCredits(db, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);

  const effectivePlan = isUnlimitedPlan(user) ? 'unlimited' : user.plan;
  const sinceTs = nowTs() - FREE_FEATURE_WINDOW_SECONDS;

  const [techniquesUsed, patternsUsed] = await Promise.all([
    getDistinctFeatureUsageCount(db, userId, 'technique', sinceTs),
    getDistinctFeatureUsageCount(db, userId, 'pattern', sinceTs),
  ]);

  if (effectivePlan !== 'free') {
    return c.json({
      plan: effectivePlan,
      window_days: 30,
      limits: {
        technique: null,
        pattern: null,
      },
      usage: {
        technique: techniquesUsed,
        pattern: patternsUsed,
      },
      remaining: {
        technique: null,
        pattern: null,
      },
    });
  }

  return c.json({
    plan: effectivePlan,
    window_days: 30,
    limits: {
      technique: FREE_FEATURE_LIMIT,
      pattern: FREE_FEATURE_LIMIT,
    },
    usage: {
      technique: techniquesUsed,
      pattern: patternsUsed,
    },
    remaining: {
      technique: Math.max(0, FREE_FEATURE_LIMIT - techniquesUsed),
      pattern: Math.max(0, FREE_FEATURE_LIMIT - patternsUsed),
    },
  });
});

app.post('/api/usage/track', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;
  await ensureFeatureUsageTable(db);

  const body = await json<{ feature_type?: string; feature_id?: string }>(c);
  const featureType = body.feature_type === 'technique' || body.feature_type === 'pattern'
    ? body.feature_type
    : null;
  const featureId = (body.feature_id || '').trim();

  if (!featureType || !featureId) {
    return c.json({ error: 'feature_type and feature_id are required' }, 400);
  }
  if (!/^[a-zA-Z0-9_-]{2,120}$/.test(featureId)) {
    return c.json({ error: 'Invalid feature_id format' }, 400);
  }

  const user = await ensureMonthlyCredits(db, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const effectivePlan = isUnlimitedPlan(user) ? 'unlimited' : user.plan;

  const now = nowTs();
  const sinceTs = now - FREE_FEATURE_WINDOW_SECONDS;

  const usedInWindow = await hasUsedFeatureInWindow(db, userId, featureType, featureId, sinceTs);
  const distinctCount = await getDistinctFeatureUsageCount(db, userId, featureType, sinceTs);

  if (effectivePlan === 'free' && !usedInWindow && distinctCount >= FREE_FEATURE_LIMIT) {
    c.header('x-entitlement-feature', `${featureType}_usage_limit`);
    c.header('x-entitlement-current-plan', 'free');
    c.header('x-entitlement-required-plan', 'starter');
    c.header('x-entitlement-allowed', '0');
    return c.json({
      error: `Free plan limit reached for ${featureType}s in the last 30 days.`,
      code: 'FEATURE_LOCKED',
      feature: `${featureType}_usage_limit`,
      current_plan: 'free',
      required_plan: 'starter',
      message: `You have reached the free limit for ${featureType}s this month. Upgrade to continue.`,
      upgrade_path: '/upgrade?reason=usage-limit',
    }, 403);
  }

  await db.prepare(`
    INSERT INTO feature_usage (id, user_id, feature_type, feature_id, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).bind(generateId(), userId, featureType, featureId, now).run();

  const updatedDistinctCount = await getDistinctFeatureUsageCount(db, userId, featureType, sinceTs);
  return c.json({
    tracked: true,
    feature_type: featureType,
    feature_id: featureId,
    plan: effectivePlan,
    usage_in_window: updatedDistinctCount,
    limit: effectivePlan === 'free' ? FREE_FEATURE_LIMIT : null,
    remaining: effectivePlan === 'free'
      ? Math.max(0, FREE_FEATURE_LIMIT - updatedDistinctCount)
      : null,
    window_days: 30,
  });
});

// Credits
// Credits
app.get('/api/credits/balance', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const unlimited = isUnlimitedPlan(user);
  const effectivePlan = unlimited ? 'unlimited' : user.plan;
  return c.json({
    credits: user.credits,
    has_unlimited: unlimited ? 1 : 0,
    unlimited_until: user.unlimited_until,
    credits_reset_at: user.credits_reset_at,
    plan: effectivePlan,
    monthly_credits: user.monthly_credits,
  });
});

app.get('/api/credits/transactions', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  const url = new URL(c.req.url);
  const limitParam = url.searchParams.get('limit');
  const offsetParam = url.searchParams.get('offset');

  const limit = Math.min(parseInt(limitParam || '20', 10), 50);
  const offset = parseInt(offsetParam || '0', 10);

  const transactions = await db
    .prepare('SELECT id, amount, type, description, created_at FROM credit_transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .bind(userId, limit, offset)
    .all();

  return c.json({ transactions: transactions.results ?? [] });
});

// User stats endpoint - aggregated statistics from credit_transactions
app.get('/api/user/stats', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  // Questions viewed: count of transactions where type = 'question_view'
  const questionsResult = await db
    .prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type = 'question_view'")
    .bind(userId)
    .first<{ count: number }>();

  // Analyses run: count of transactions where type = 'analysis_view' OR 'analysis_detailed'
  const analysesResult = await db
    .prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type IN ('analysis_view', 'analysis_detailed')")
    .bind(userId)
    .first<{ count: number }>();

  // Midterms generated: count of transactions where type = 'midterm'
  const midtermsResult = await db
    .prepare("SELECT COUNT(*) as count FROM credit_transactions WHERE user_id = ? AND type = 'midterm'")
    .bind(userId)
    .first<{ count: number }>();

  // Total credits used: sum of ABS(amount) where amount < 0 (only deductions)
  const creditsResult = await db
    .prepare("SELECT SUM(ABS(amount)) as total FROM credit_transactions WHERE user_id = ? AND amount < 0")
    .bind(userId)
    .first<{ total: number }>();

  return c.json({
    questions_viewed: questionsResult?.count ?? 0,
    analyses_run: analysesResult?.count ?? 0,
    midterms_generated: midtermsResult?.count ?? 0,
    total_credits_used: creditsResult?.total ?? 0,
    // Keep both fields during transition while frontend moves to study-time naming.
    total_study_minutes: creditsResult?.total ?? 0,
  });
});

// Get user referral code and stats
app.get('/api/user/referral-code', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  await ensureReferralsTable(db);

  let user = await db.prepare('SELECT referral_code FROM users WHERE id = ?').bind(userId).first<{ referral_code?: string }>();

  if (!user) return c.json({ error: 'User not found' }, 404);

  // Generate referral code if doesn't exist
  if (!user.referral_code) {
    let assignedReferralCode: string | null = null;

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidateReferralCode = await generateUniqueReferralCode(db);
      try {
        await db.prepare('UPDATE users SET referral_code = ? WHERE id = ?')
          .bind(candidateReferralCode, userId)
          .run();
        assignedReferralCode = candidateReferralCode;
        break;
      } catch (error) {
        if (isReferralCodeUniqueConstraintError(error)) continue;
        throw error;
      }
    }

    if (!assignedReferralCode) {
      return c.json({ error: 'Failed to allocate referral code. Please retry.' }, 500);
    }

    user = { referral_code: assignedReferralCode };
  }

  // Get referral stats
  const referrals = await db.prepare(`
    SELECT COUNT(*) as count, SUM(credits_awarded) as totalCredits
    FROM referrals WHERE referrer_id = ?
  `).bind(userId).first<{ count: number; totalCredits: number }>();
  const origin = getRequestOrigin(c);

  return c.json({
    referral_code: user.referral_code,
    referral_link: `${origin}/signup?ref=${encodeURIComponent(user.referral_code ?? '')}`,
    referrals_count: referrals?.count ?? 0,
    total_credits_earned: referrals?.totalCredits ?? 0,
  });
});

// Delete account endpoint - permanently deletes user and all associated data
app.post('/api/user/delete-account', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    // Get user info for Stripe cleanup
    const user = await db.prepare('SELECT email, stripe_subscription_id, stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ email: string; stripe_subscription_id?: string; stripe_customer_id?: string }>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // TODO: Cancel Stripe subscription if active
    // if (user.stripe_subscription_id && c.env.STRIPE_SECRET_KEY) {
    //   await cancelStripeSubscription(c.env.STRIPE_SECRET_KEY, user.stripe_subscription_id);
    // }

    // TODO: Delete Stripe customer if exists
    // if (user.stripe_customer_id && c.env.STRIPE_SECRET_KEY) {
    //   await deleteStripeCustomer(c.env.STRIPE_SECRET_KEY, user.stripe_customer_id);
    // }

    // Delete user data (cascade will handle related records)
    await db.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();

    // Clear session cookie
    deleteCookie(c, 'session');

    return c.json({
      success: true,
      message: 'Account deleted successfully'
    });
  } catch (error: any) {
    console.error('Delete account error:', error);
    return c.json({ error: 'Failed to delete account', message: error.message }, 500);
  }
});

// ==========================================
// PASSWORD CHANGE WITH EMAIL VERIFICATION
// ==========================================

// Step 1: Request password change - sends verification code via Resend
app.post('/api/user/request-password-change', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    await ensurePasswordChangeCodesTable(db);

    // Get user email
    const user = await db.prepare('SELECT email, name FROM users WHERE id = ?')
      .bind(userId)
      .first<{ email: string; name?: string }>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

    // Store verification code in database
    await db.prepare(`
      INSERT INTO password_change_codes (user_id, code, expires_at, created_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        code = excluded.code,
        expires_at = excluded.expires_at,
        created_at = excluded.created_at,
        used = 0
    `).bind(userId, verificationCode, expiresAt, Date.now()).run();

    if (!c.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not configured; verification email not sent.');
      return c.json({
        error: 'Email service not configured',
        message: 'Password change is temporarily unavailable. Please contact support.'
      }, 503);
    }

    await sendEmailViaResend({
      apiKey: c.env.RESEND_API_KEY,
      from: getResendFromAddress(c.env),
      to: user.email,
      subject: 'Your Arkived verification code',
      html: `
        <p>Hello${user.name ? ` ${user.name}` : ''},</p>
        <p>Your password change verification code is:</p>
        <p><strong style="font-size:20px;letter-spacing:2px;">${verificationCode}</strong></p>
        <p>This code expires in 10 minutes.</p>
      `,
      text: `Your Arkived verification code is ${verificationCode}. It expires in 10 minutes.`,
    });

    return c.json({
      success: true,
      message: 'Verification code sent to your email'
    });
  } catch (error: any) {
    console.error('Request password change error:', error);
    return c.json({ error: 'Failed to send verification code' }, 500);
  }
});

// Step 2: Verify code and change password
app.post('/api/user/change-password', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    await ensurePasswordChangeCodesTable(db);

    const body = await c.req.json<{ code: string; newPassword: string }>();

    if (!body.code || !body.newPassword) {
      return c.json({ error: 'Missing verification code or new password' }, 400);
    }

    const passwordValidationError = validatePassword(body.newPassword);
    if (passwordValidationError) return c.json({ error: passwordValidationError }, 400);

    // Verify the code
    const codeRecord = await db.prepare(`
      SELECT code, expires_at, used FROM password_change_codes
      WHERE user_id = ? ORDER BY created_at DESC LIMIT 1
    `).bind(userId).first<{ code: string; expires_at: number; used: number }>();

    if (!codeRecord) {
      return c.json({ error: 'No verification code found. Please request a new one.' }, 400);
    }

    if (codeRecord.used) {
      return c.json({ error: 'Code already used. Please request a new one.' }, 400);
    }

    if (Date.now() > codeRecord.expires_at) {
      return c.json({ error: 'Code expired. Please request a new one.' }, 400);
    }

    if (codeRecord.code !== body.code) {
      return c.json({ error: 'Invalid verification code' }, 400);
    }

    // Hash the new password
    const { saltHex, hashHex } = await hashPassword(body.newPassword);
    const passwordHash = `${saltHex}:${hashHex}`;

    // Update password
    await db.prepare('UPDATE users SET password_hash = ? WHERE id = ?')
      .bind(passwordHash, userId).run();

    // Mark code as used
    await db.prepare('UPDATE password_change_codes SET used = 1 WHERE user_id = ? AND code = ?')
      .bind(userId, body.code).run();

    return c.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error: any) {
    console.error('Change password error:', error);
    return c.json({ error: 'Failed to change password' }, 500);
  }
});

// ==========================================
// TECHNIQUE MASTERY ENDPOINTS
// ==========================================

// Save technique mastery status
app.post('/api/user/technique-mastered', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    const body = await c.req.json<{
      techniqueId: string;
      techniqueName: string;
      masteryStatus: boolean;
      stats: {
        recognitionScore: number;
        algorithmScore: number;
        practiceAccuracy: number;
        overallScore: number;
        timeSpentMinutes: number;
      };
    }>();

    const {
      techniqueId,
      techniqueName,
      masteryStatus,
      stats,
    } = body;

    await ensureTechniqueMasteryTable(db);

    // Insert or update mastery record
    await db.prepare(`
      INSERT INTO user_technique_mastery (
        user_id, technique_id, technique_name, mastery_status,
        recognition_score, algorithm_score, practice_accuracy,
        overall_score, time_spent_minutes, completed_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(user_id, technique_id) DO UPDATE SET
        mastery_status = excluded.mastery_status,
        recognition_score = excluded.recognition_score,
        algorithm_score = excluded.algorithm_score,
        practice_accuracy = excluded.practice_accuracy,
        overall_score = excluded.overall_score,
        time_spent_minutes = time_spent_minutes + excluded.time_spent_minutes,
        updated_at = datetime('now')
    `).bind(
      userId,
      techniqueId,
      techniqueName,
      masteryStatus ? 1 : 0,
      stats.recognitionScore,
      stats.algorithmScore,
      stats.practiceAccuracy,
      stats.overallScore,
      stats.timeSpentMinutes || 0
    ).run();

    return c.json({
      success: true,
      message: masteryStatus ? 'Technique mastered!' : 'Progress saved',
    });
  } catch (error) {
    console.error('Failed to save technique mastery:', error);
    return c.json({ error: 'Failed to save mastery status' }, 500);
  }
});

// Get user's technique mastery status
app.get('/api/user/technique-mastery', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    await ensureTechniqueMasteryTable(db);

    const masteryRecords = await db.prepare(`
      SELECT
        technique_id,
        technique_name,
        mastery_status,
        recognition_score,
        algorithm_score,
        practice_accuracy,
        overall_score,
        time_spent_minutes,
        completed_at
      FROM user_technique_mastery
      WHERE user_id = ?
      ORDER BY completed_at DESC
    `).bind(userId).all();

    return c.json({
      techniques: masteryRecords.results || [],
    });
  } catch (error) {
    console.error('Failed to get technique mastery:', error);
    return c.json({ error: 'Failed to get mastery status' }, 500);
  }
});
}
