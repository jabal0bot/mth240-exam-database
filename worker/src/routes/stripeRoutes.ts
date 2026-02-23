import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

type PaidPlan = 'starter' | 'unlimited';

interface StripeRouteDeps {
  [key: string]: any;
  requireTrustedOrigin: MiddlewareHandler<AppEnv>;
  requireAuth: MiddlewareHandler<AppEnv>;
  json: <T>(c: any) => Promise<T>;
  stripeApiRequest: <T>(
    secretKey: string,
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    formValues?: Record<string, string | number | boolean | string[] | undefined>
  ) => Promise<T>;
}

export function registerStripeRoutes(app: Hono<AppEnv>, deps: StripeRouteDeps): void {
  const {
    requireTrustedOrigin,
    requireAuth,
    json,
    nowTs,
    stripeApiRequest,
    getRequestOrigin,
    setUserPaidPlan,
    setUserFreePlan,
    verifyStripeWebhookSignature,
  } = deps;

// ==========================================
// STRIPE PAYMENT INTEGRATION
// ==========================================

type StripeCustomerResponse = { id: string };
type StripeCheckoutSessionResponse = {
  id: string;
  url: string;
  status?: string;
  payment_status?: string;
  customer?: string;
  subscription?: string;
  metadata?: Record<string, string>;
  client_reference_id?: string;
};
type StripeSubscriptionResponse = {
  id: string;
  status?: string;
  customer?: string;
  metadata?: Record<string, string>;
  items?: { data?: Array<{ price?: { id?: string } }> };
};
type StripeSubscriptionListResponse = {
  data?: Array<{ id: string; status?: string }>;
};
type StripeWebhookEvent = { type: string; data: { object: any } };

const parsePaidPlan = (raw: string | null | undefined): PaidPlan | null => {
  if (raw === 'starter' || raw === 'unlimited') return raw;
  return null;
};

const getPlanFromPriceId = (env: Bindings, priceId: string | null | undefined): PaidPlan | null => {
  if (!priceId) return null;
  if (env.STRIPE_PRICE_ID_STARTER && priceId === env.STRIPE_PRICE_ID_STARTER) return 'starter';
  if (env.STRIPE_PRICE_ID_UNLIMITED && priceId === env.STRIPE_PRICE_ID_UNLIMITED) return 'unlimited';
  return null;
};

const resolvePlanFromSubscription = async (
  env: Bindings,
  subscriptionId: string | null | undefined
): Promise<PaidPlan | null> => {
  if (!subscriptionId || !env.STRIPE_SECRET_KEY) return null;

  const subscription = await stripeApiRequest<StripeSubscriptionResponse>(
    env.STRIPE_SECRET_KEY,
    'GET',
    `/subscriptions/${subscriptionId}`
  );

  const priceId = subscription.items?.data?.[0]?.price?.id;
  const planFromPrice = getPlanFromPriceId(env, priceId);
  if (planFromPrice) return planFromPrice;

  return parsePaidPlan(subscription.metadata?.plan);
};

const resolveSubscriptionIdForUser = async (
  env: Bindings,
  db: D1Database,
  userId: string,
  stripeSubscriptionId: string | null | undefined,
  stripeCustomerId: string | null | undefined
): Promise<string | null> => {
  if (!env.STRIPE_SECRET_KEY) return null;
  if (stripeSubscriptionId) return stripeSubscriptionId;
  if (!stripeCustomerId) return null;

  const subscriptions = await stripeApiRequest<StripeSubscriptionListResponse>(
    env.STRIPE_SECRET_KEY,
    'GET',
    `/subscriptions?customer=${encodeURIComponent(stripeCustomerId)}&status=all&limit=10`
  );

  const candidates = subscriptions.data ?? [];
  const active = candidates.find((sub) =>
    sub.status === 'active' || sub.status === 'trialing' || sub.status === 'past_due' || sub.status === 'unpaid'
  );
  const resolved = active?.id ?? candidates[0]?.id ?? null;

  if (resolved) {
    await db.prepare('UPDATE users SET stripe_subscription_id = ?, updated_at = ? WHERE id = ?')
      .bind(resolved, nowTs(), userId)
      .run();
  }

  return resolved;
};

// Create Stripe checkout session for paid plans
app.post('/api/stripe/create-checkout', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: 'Stripe is not configured on server' }, 500);
    }

    const body = await json<{ plan?: string }>(c);
    const plan = parsePaidPlan(body.plan || 'unlimited');
    if (!plan) {
      return c.json({ error: 'Invalid plan selected' }, 400);
    }

    const priceId = plan === 'starter' ? c.env.STRIPE_PRICE_ID_STARTER : c.env.STRIPE_PRICE_ID_UNLIMITED;
    if (!priceId) {
      return c.json({ error: `${plan} plan checkout is not configured on server` }, 500);
    }

    // Get user info
    const user = await db.prepare('SELECT email, stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ email: string; stripe_customer_id?: string }>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    let customerId = user.stripe_customer_id;
    if (!customerId) {
      let customer;
      try {
        customer = await stripeApiRequest<StripeCustomerResponse>(
          c.env.STRIPE_SECRET_KEY,
          'POST',
          '/customers',
          {
            email: user.email,
            'metadata[userId]': userId,
          }
        );
      } catch (stripeError: any) {
        throw new Error(`Failed to create Stripe customer: ${stripeError.message}`);
      }
      customerId = customer.id;
      await db.prepare('UPDATE users SET stripe_customer_id = ?, updated_at = ? WHERE id = ?')
        .bind(customerId, nowTs(), userId)
        .run();
    }

    const origin = getRequestOrigin(c);
    let session;
    try {
      session = await stripeApiRequest<StripeCheckoutSessionResponse>(
        c.env.STRIPE_SECRET_KEY,
        'POST',
        '/checkout/sessions',
        {
          customer: customerId,
          mode: 'subscription',
          success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${origin}/upgrade?payment=cancelled`,
          'line_items[0][price]': priceId,
          'line_items[0][quantity]': 1,
          client_reference_id: userId,
          'metadata[userId]': userId,
          'metadata[plan]': plan,
        }
      );
    } catch (stripeError: any) {
      throw new Error(`Failed to create checkout session: ${stripeError.message}`);
    }

    return c.json({
      checkout_url: session.url,
      session_id: session.id,
    });
  } catch (error: any) {
    console.error('Stripe checkout error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to create checkout session', details: error?.message }, 500);
  }
});


app.get('/api/stripe/session/:sessionId', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const sessionId = c.req.param('sessionId');
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const session = await stripeApiRequest<StripeCheckoutSessionResponse>(
      c.env.STRIPE_SECRET_KEY,
      'GET',
      `/checkout/sessions/${sessionId}`
    );

    const sessionUserId = session.metadata?.userId || session.client_reference_id;
    if (!sessionUserId || sessionUserId !== userId) {
      return c.json({ error: 'Forbidden' }, 403);
    }

    if (session.payment_status === 'paid' || session.status === 'complete') {
      const sessionPlan = parsePaidPlan(session.metadata?.plan);
      const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
      await setUserPaidPlan(db, userId, resolvedPlan || 'unlimited', {
        customerId: session.customer,
        subscriptionId: session.subscription,
        source: `Checkout session completed (${resolvedPlan || 'unlimited'})`,
      });
    }

    return c.json({
      id: session.id,
      status: session.status,
      payment_status: session.payment_status,
      applied_plan: parsePaidPlan(session.metadata?.plan),
    });
  } catch (error: any) {
    console.error('Stripe session lookup error:', error);
    return c.json({ error: 'Failed to verify session', details: error.message }, 500);
  }
});

// Public Stripe session verification for post-checkout redirects when auth is unavailable.
app.get('/api/stripe/session/public/:sessionId', requireTrustedOrigin, async (c) => {
  const sessionId = c.req.param('sessionId');
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const session = await stripeApiRequest<StripeCheckoutSessionResponse>(
      c.env.STRIPE_SECRET_KEY,
      'GET',
      `/checkout/sessions/${sessionId}`
    );

    const sessionUserId = session.metadata?.userId || session.client_reference_id;
    if (!sessionUserId) {
      return c.json({ error: 'Invalid checkout session' }, 400);
    }

    if (session.payment_status === 'paid' || session.status === 'complete') {
      const sessionPlan = parsePaidPlan(session.metadata?.plan);
      const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
      await setUserPaidPlan(db, sessionUserId, resolvedPlan || 'unlimited', {
        customerId: session.customer,
        subscriptionId: session.subscription,
        source: `Public checkout session completed (${resolvedPlan || 'unlimited'})`,
      });
    }

    return c.json({
      id: session.id,
      status: session.status,
      payment_status: session.payment_status,
      applied_plan: parsePaidPlan(session.metadata?.plan),
    });
  } catch (error: any) {
    console.error('Public Stripe session lookup error:', error);
    return c.json({ error: 'Failed to verify session', details: error.message }, 500);
  }
});

app.post('/api/stripe/cancel-subscription', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const user = await db.prepare('SELECT stripe_subscription_id, stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ stripe_subscription_id?: string; stripe_customer_id?: string }>();

    const subscriptionId = await resolveSubscriptionIdForUser(
      c.env,
      db,
      userId,
      user?.stripe_subscription_id,
      user?.stripe_customer_id
    );

    if (!subscriptionId) {
      return c.json({
        error: 'No active subscription found',
        error_code: 'no_active_subscription',
      }, 404);
    }

    await stripeApiRequest<StripeSubscriptionResponse>(
      c.env.STRIPE_SECRET_KEY,
      'DELETE',
      `/subscriptions/${subscriptionId}`
    );

    await setUserFreePlan(db, userId);

    return c.json({ success: true, message: 'Subscription cancelled' });
  } catch (error: any) {
    console.error('Stripe cancel subscription error:', error);
    return c.json({ error: 'Failed to cancel subscription', details: error.message }, 500);
  }
});

app.post('/api/stripe/customer-portal', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const user = await db.prepare('SELECT stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ stripe_customer_id?: string }>();

    if (!user?.stripe_customer_id) {
      return c.json({
        error: 'No customer record found',
        error_code: 'no_stripe_customer',
      }, 404);
    }

    const origin = getRequestOrigin(c);
    const session = await stripeApiRequest<{ url: string }>(
      c.env.STRIPE_SECRET_KEY,
      'POST',
      '/billing_portal/sessions',
      {
        customer: user.stripe_customer_id,
        return_url: `${origin}/profile`,
      },
    );

    return c.json({ url: session.url });
  } catch (error: any) {
    console.error('Stripe customer portal error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to create customer portal session', details: error?.message }, 500);
  }
});

// Get subscription details for customer portal
app.get('/api/stripe/subscription', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const user = await db.prepare('SELECT stripe_customer_id, stripe_subscription_id, plan, unlimited_until FROM users WHERE id = ?')
      .bind(userId)
      .first<{ stripe_customer_id?: string; stripe_subscription_id?: string; plan?: string; unlimited_until?: number }>();

    const subscriptionId = await resolveSubscriptionIdForUser(
      c.env,
      db,
      userId,
      user?.stripe_subscription_id,
      user?.stripe_customer_id
    );

    if (!subscriptionId) {
      return c.json({
        error: 'No active subscription found',
        error_code: 'no_active_subscription',
      }, 404);
    }

    const subscription = await stripeApiRequest<{
      id: string;
      status: string;
      current_period_end: number;
      current_period_start: number;
      cancel_at_period_end: boolean;
      canceled_at?: number;
      items: { data: [{ price: { id: string; unit_amount: number; nickname?: string } }] };
    }>(
      c.env.STRIPE_SECRET_KEY,
      'GET',
      `/subscriptions/${subscriptionId}`
    );

    return c.json({
      id: subscription.id,
      status: subscription.status,
      current_period_end: subscription.current_period_end,
      current_period_start: subscription.current_period_start,
      cancel_at_period_end: subscription.cancel_at_period_end,
      canceled_at: subscription.canceled_at,
      plan_name: user?.plan ?? 'starter',
      price: subscription.items.data[0]?.price.unit_amount ? subscription.items.data[0].price.unit_amount / 100 : 0,
    });
  } catch (error: any) {
    console.error('Get subscription error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to fetch subscription', details: error?.message }, 500);
  }
});

// Get invoice history
app.get('/api/stripe/invoices', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  if (!c.env.STRIPE_SECRET_KEY) {
    return c.json({ error: 'Stripe is not configured on server' }, 500);
  }

  try {
    const user = await db.prepare('SELECT stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ stripe_customer_id?: string }>();

    if (!user?.stripe_customer_id) {
      return c.json({ invoices: [] });
    }

    const invoices = await stripeApiRequest<{
      data: Array<{
        id: string;
        number?: string;
        status: string;
        amount_due: number;
        amount_paid: number;
        currency: string;
        created: number;
        period_end: number;
        invoice_pdf?: string;
        hosted_invoice_url?: string;
      }>;
    }>(
      c.env.STRIPE_SECRET_KEY,
      'GET',
      `/invoices?customer=${user.stripe_customer_id}&limit=10`
    );

    return c.json({
      invoices: invoices.data.map(inv => ({
        id: inv.id,
        number: inv.number,
        status: inv.status,
        amount: inv.amount_due / 100,
        amount_paid: inv.amount_paid / 100,
        currency: inv.currency,
        date: inv.created,
        period_end: inv.period_end,
        pdf_url: inv.invoice_pdf,
        hosted_url: inv.hosted_invoice_url,
      })),
    });
  } catch (error: any) {
    console.error('Get invoices error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to fetch invoices', details: error?.message }, 500);
  }
});

// Stripe webhook handler
app.post('/api/stripe/webhook', async (c) => {
  const db = c.env.DB;
  if (!c.env.STRIPE_WEBHOOK_SECRET) {
    return c.json({ error: 'Stripe webhook secret not configured' }, 500);
  }

  const signature = c.req.header('stripe-signature');
  if (!signature) return c.json({ error: 'Missing stripe-signature header' }, 400);

  const rawBody = await c.req.text();
  const verified = await verifyStripeWebhookSignature(signature, rawBody, c.env.STRIPE_WEBHOOK_SECRET);
  if (!verified) return c.json({ error: 'Webhook signature verification failed' }, 400);

  try {
    const event = JSON.parse(rawBody) as StripeWebhookEvent;

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as StripeCheckoutSessionResponse;
        const sessionUserId = session.metadata?.userId || session.client_reference_id;
        if (sessionUserId) {
          const sessionPlan = parsePaidPlan(session.metadata?.plan);
          const resolvedPlan = sessionPlan || await resolvePlanFromSubscription(c.env, session.subscription);
          await setUserPaidPlan(db, sessionUserId, resolvedPlan || 'unlimited', {
            customerId: session.customer,
            subscriptionId: session.subscription,
            source: `Stripe checkout completed (${resolvedPlan || 'unlimited'})`,
          });
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as { customer?: string; subscription?: string };
        const user = await db.prepare(`
          SELECT id, plan
          FROM users
          WHERE stripe_customer_id = ? OR stripe_subscription_id = ?
          LIMIT 1
        `).bind(invoice.customer ?? null, invoice.subscription ?? null).first<{ id: string; plan?: string }>();
        if (user) {
          const resolvedPlan = await resolvePlanFromSubscription(c.env, invoice.subscription);
          const fallbackPlan = parsePaidPlan(user.plan) || 'unlimited';
          await setUserPaidPlan(db, user.id, resolvedPlan || fallbackPlan, {
            customerId: invoice.customer,
            subscriptionId: invoice.subscription,
            source: `Stripe invoice payment succeeded (${resolvedPlan || fallbackPlan})`,
          });
        }
        break;
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as StripeSubscriptionResponse;
        const user = await db.prepare(`
          SELECT id, plan
          FROM users
          WHERE stripe_subscription_id = ? OR stripe_customer_id = ?
          LIMIT 1
        `).bind(subscription.id, subscription.customer ?? null).first<{ id: string; plan?: string }>();
        if (user) {
          const status = subscription.status || '';
          const shouldDowngrade = event.type === 'customer.subscription.deleted'
            || ['canceled', 'unpaid', 'incomplete_expired'].includes(status);
          if (shouldDowngrade) {
            await setUserFreePlan(db, user.id);
          } else {
            const subscriptionPriceId = subscription.items?.data?.[0]?.price?.id;
            const planFromEvent = getPlanFromPriceId(c.env, subscriptionPriceId) || parsePaidPlan(subscription.metadata?.plan);
            const resolvedPlan = planFromEvent || await resolvePlanFromSubscription(c.env, subscription.id);
            const fallbackPlan = parsePaidPlan(user.plan) || 'unlimited';
            await setUserPaidPlan(db, user.id, resolvedPlan || fallbackPlan, {
              customerId: subscription.customer,
              subscriptionId: subscription.id,
              source: `Stripe subscription ${status || 'updated'} (${resolvedPlan || fallbackPlan})`,
            });
          }
        }
        break;
      }

      default:
        break;
    }

    return c.json({ received: true });
  } catch (error: any) {
    console.error('Stripe webhook error:', error);
    return c.json({ error: 'Failed to process Stripe webhook', details: error.message }, 500);
  }
});

// Legacy credits purchase endpoint (placeholder)
app.post('/api/credits/purchase', requireAuth, async (c) => {
  const body = await c.req.json<{ plan?: 'starter' | 'unlimited' }>();
  if (!body.plan) return c.json({ error: 'Missing plan' }, 400);
  return c.json({
    message: 'Use /api/stripe/create-checkout for payments',
    checkout_url: '/api/stripe/create-checkout'
  });
});}
