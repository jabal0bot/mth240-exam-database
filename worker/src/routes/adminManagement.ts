import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';

type AdminEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface AdminManagementDeps {
  requireAdmin: MiddlewareHandler<AdminEnv>;
  nowTs: () => number;
  sendEmailViaResend: (input: {
    apiKey: string;
    from: string;
    to: string;
    subject: string;
    html: string;
    text: string;
  }) => Promise<void>;
  getResendFromAddress: (env: { RESEND_FROM_EMAIL?: string }) => string;
  logCreditTransaction: (
    db: D1Database,
    userId: string,
    amount: number,
    type: string,
    description: string
  ) => Promise<void>;
}

export function registerAdminManagementRoutes(app: Hono<AdminEnv>, deps: AdminManagementDeps): void {
  const { requireAdmin, nowTs, sendEmailViaResend, getResendFromAddress, logCreditTransaction } = deps;

  app.get('/api/admin/contact-forms', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const query = c.req.query();

      const page = Math.max(1, parseInt(query.page || '1', 10));
      const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
      const offset = (page - 1) * limit;
      const status = query.status;
      const search = query.search;

      const conditions: string[] = [];
      const params: (string | number)[] = [];

      if (status && ['new', 'read', 'replied'].includes(status)) {
        conditions.push('status = ?');
        params.push(status);
      }

      if (search) {
        conditions.push('(name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?)');
        const searchPattern = `%${search}%`;
        params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const countQuery = `SELECT COUNT(*) as total FROM contact_submissions ${whereClause}`;
      const countResult = await db.prepare(countQuery).bind(...params).first<{ total: number }>();
      const total = countResult?.total || 0;

      const selectParams = [...params, limit, offset];
      const submissions = await db.prepare(`
      SELECT
        id,
        name,
        email,
        subject,
        message,
        page_url,
        status,
        created_at,
        replied_at,
        replied_by,
        reply_message
      FROM contact_submissions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `).bind(...selectParams).all<{
        id: string;
        name: string;
        email: string;
        subject: string;
        message: string;
        page_url: string | null;
        status: string;
        created_at: string;
        replied_at: string | null;
        replied_by: string | null;
        reply_message: string | null;
      }>();

      return c.json({
        submissions: submissions.results || [],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          pages: Math.ceil(total / limit),
        }
      });
    } catch (error) {
      console.error('List contact forms error:', error);
      return c.json({ error: 'Failed to fetch contact form submissions' }, 500);
    }
  });

  app.get('/api/admin/contact-forms/:id', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param('id');

      const submission = await db.prepare(`
      SELECT
        id,
        name,
        email,
        subject,
        message,
        page_url,
        user_agent,
        status,
        created_at,
        replied_at,
        replied_by,
        reply_message
      FROM contact_submissions
      WHERE id = ?
    `).bind(id).first<{
        id: string;
        name: string;
        email: string;
        subject: string;
        message: string;
        page_url: string | null;
        user_agent: string | null;
        status: string;
        created_at: string;
        replied_at: string | null;
        replied_by: string | null;
        reply_message: string | null;
      }>();

      if (!submission) {
        return c.json({ error: 'Contact form submission not found' }, 404);
      }

      if (submission.status === 'new') {
        await db.prepare(`
        UPDATE contact_submissions
        SET status = 'read'
        WHERE id = ?
      `).bind(id).run();
        submission.status = 'read';
      }

      return c.json({ submission });
    } catch (error) {
      console.error('Get contact form error:', error);
      return c.json({ error: 'Failed to fetch contact form submission' }, 500);
    }
  });

  app.put('/api/admin/contact-forms/:id/reply', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param('id');
      const body = await c.req.json<{ reply_message?: string }>();

      if (!body.reply_message || body.reply_message.trim().length === 0) {
        return c.json({ error: 'Reply message is required' }, 400);
      }

      const replyMessage = body.reply_message.trim();
      const submission = await db.prepare(`
      SELECT id, email, subject, name FROM contact_submissions WHERE id = ?
    `).bind(id).first<{ id: string; email: string; subject: string; name: string }>();

      if (!submission) {
        return c.json({ error: 'Contact form submission not found' }, 404);
      }

      const escapeHtml = (value: string): string =>
        value
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('"', '&quot;')
          .replaceAll("'", '&#39;');

      let emailSent = false;
      let warning: string | null = null;
      const hasResendKey = typeof c.env.RESEND_API_KEY === 'string' && c.env.RESEND_API_KEY.trim().length > 0;

      if (hasResendKey) {
        const safeName = escapeHtml(submission.name || 'there');
        const safeReply = escapeHtml(replyMessage).replaceAll('\n', '<br/>');
        const subjectPrefix = submission.subject?.trim() ? `Re: ${submission.subject.trim()}` : 'Re: Your Arkived contact submission';

        try {
          await sendEmailViaResend({
            apiKey: c.env.RESEND_API_KEY,
            from: getResendFromAddress(c.env),
            to: submission.email,
            subject: subjectPrefix,
            html: `
              <p>Hi ${safeName},</p>
              <p>Thanks for contacting Arkived. Here is our reply:</p>
              <div style="padding:12px;border-left:3px solid #1E3A5F;background:#F5F1E8;">
                ${safeReply}
              </div>
              <p style="margin-top:16px;">Best,<br/>Arkived Support</p>
            `,
            text: `Hi ${submission.name || 'there'},\n\nThanks for contacting Arkived. Here is our reply:\n\n${replyMessage}\n\nBest,\nArkived Support`,
          });
          emailSent = true;
        } catch (emailError) {
          console.error('Contact form reply email delivery failed:', emailError);
          warning = 'Reply was saved, but email delivery failed. Please retry delivery or contact the user directly.';
        }
      } else {
        warning = 'Reply saved, but RESEND_API_KEY is not configured so no email was sent.';
      }

      const repliedAt = new Date().toISOString();
      const repliedBy = (c.get('userId') as string | undefined) || 'admin';

      await db.prepare(`
      UPDATE contact_submissions
      SET
        status = 'replied',
        replied_at = ?,
        replied_by = ?,
        reply_message = ?
      WHERE id = ?
    `).bind(repliedAt, repliedBy, replyMessage, id).run();

      return c.json({
        success: true,
        message: emailSent ? 'Reply sent successfully' : (warning ?? 'Reply recorded successfully'),
        email_sent: emailSent,
        warning,
        submission: {
          id: submission.id,
          email: submission.email,
          subject: submission.subject,
          status: 'replied',
          replied_at: repliedAt,
          replied_by: repliedBy,
          reply_message: replyMessage
        }
      });
    } catch (error) {
      console.error('Reply to contact form error:', error);
      return c.json({ error: 'Failed to record reply' }, 500);
    }
  });

  app.delete('/api/admin/contact-forms/:id', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const id = c.req.param('id');

      const submission = await db.prepare(`
      SELECT id FROM contact_submissions WHERE id = ?
    `).bind(id).first<{ id: string }>();

      if (!submission) {
        return c.json({ error: 'Contact form submission not found' }, 404);
      }

      await db.prepare('DELETE FROM contact_submissions WHERE id = ?').bind(id).run();

      return c.json({
        success: true,
        message: 'Contact form submission deleted successfully'
      });
    } catch (error) {
      console.error('Delete contact form error:', error);
      return c.json({ error: 'Failed to delete contact form submission' }, 500);
    }
  });

  app.get('/api/admin/users', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const currentTs = nowTs();
      const effectivePlanExpr = `CASE WHEN has_unlimited = 1 AND COALESCE(unlimited_until, 0) > ${currentTs} THEN 'unlimited' ELSE plan END`;
      const page = Math.max(1, Number(c.req.query('page') ?? 1));
      const limit = Math.min(100, Math.max(1, Number(c.req.query('limit') ?? 25)));
      const offset = (page - 1) * limit;
      const search = c.req.query('search')?.trim();
      const plan = c.req.query('plan')?.trim();

      let whereClause = 'WHERE 1=1';
      const params: (string | number)[] = [];

      if (search) {
        whereClause += ' AND (email LIKE ? OR name LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
      }
      if (plan && ['free', 'starter', 'unlimited'].includes(plan)) {
        whereClause += ` AND (${effectivePlanExpr}) = ?`;
        params.push(plan);
      }

      const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
      const countResult = await db.prepare(countQuery).bind(...params).first<{ total: number }>();
      const total = countResult?.total ?? 0;

      const usersQuery = `
      SELECT id, email, name, credits, (${effectivePlanExpr}) AS plan, monthly_credits, has_unlimited, unlimited_until,
             credits_reset_at, is_admin, created_at, updated_at
      FROM users ${whereClause}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?
    `;
      params.push(limit, offset);

      const users = await db.prepare(usersQuery).bind(...params).all();

      return c.json({
        users: users.results ?? [],
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
      });
    } catch (error) {
      console.error('List users error:', error);
      return c.json({ error: 'Failed to fetch users' }, 500);
    }
  });

  app.get('/api/admin/users/:id', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param('id');
      const currentTs = nowTs();
      const effectivePlanExpr = `CASE WHEN has_unlimited = 1 AND COALESCE(unlimited_until, 0) > ${currentTs} THEN 'unlimited' ELSE plan END`;

      const user = await db.prepare(`
      SELECT id, email, name, credits, (${effectivePlanExpr}) AS plan, monthly_credits, has_unlimited, unlimited_until,
             credits_reset_at, is_admin, admin_notes, stripe_customer_id, created_at, updated_at
      FROM users WHERE id = ?
    `).bind(userId).first();

      if (!user) return c.json({ error: 'User not found' }, 404);

      const transactions = await db.prepare(`
      SELECT id, amount, type, description, created_at
      FROM credit_transactions WHERE user_id = ?
      ORDER BY created_at DESC LIMIT 50
    `).bind(userId).all();

      const midterms = await db.prepare(`
      SELECT id, name, question_ids, completed, score, time_spent, created_at
      FROM user_midterms WHERE user_id = ?
      ORDER BY created_at DESC LIMIT 20
    `).bind(userId).all();

      return c.json({ user, transactions: transactions.results ?? [], midterms: midterms.results ?? [] });
    } catch (error) {
      console.error('Get user error:', error);
      return c.json({ error: 'Failed to fetch user' }, 500);
    }
  });

  app.put('/api/admin/users/:id', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param('id');
      const body = await c.req.json<{
      credits?: number;
      plan?: 'free' | 'starter' | 'unlimited';
      is_admin?: boolean;
      admin_notes?: string;
      monthly_credits?: number;
      has_unlimited?: number;
    }>();

      const existing = await db.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
      if (!existing) return c.json({ error: 'User not found' }, 404);

      const updates: string[] = [];
      const params: (string | number)[] = [];

      if (typeof body.credits === 'number') {
        updates.push('credits = ?');
        params.push(body.credits);
      }
      if (body.plan) {
        updates.push('plan = ?');
        params.push(body.plan);
      }
      if (typeof body.is_admin === 'boolean') {
        updates.push('is_admin = ?');
        params.push(body.is_admin ? 1 : 0);
      }
      if (typeof body.admin_notes === 'string') {
        updates.push('admin_notes = ?');
        params.push(body.admin_notes);
      }
      if (typeof body.monthly_credits === 'number') {
        updates.push('monthly_credits = ?');
        params.push(body.monthly_credits);
      }
      if (typeof body.has_unlimited === 'number') {
        updates.push('has_unlimited = ?');
        params.push(body.has_unlimited);
        if (body.has_unlimited === 1) {
          updates.push('unlimited_until = ?');
          params.push(nowTs() + 365 * 24 * 3600);
        }
      }

      if (updates.length === 0) return c.json({ error: 'No fields to update' }, 400);

      updates.push('updated_at = ?');
      params.push(nowTs());
      params.push(userId);

      await db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

      const currentTs = nowTs();
      const effectivePlanExpr = `CASE WHEN has_unlimited = 1 AND COALESCE(unlimited_until, 0) > ${currentTs} THEN 'unlimited' ELSE plan END`;
      const updated = await db.prepare(`
        SELECT id, email, name, credits, (${effectivePlanExpr}) AS plan, monthly_credits, has_unlimited, unlimited_until,
               credits_reset_at, is_admin, admin_notes, stripe_customer_id, created_at, updated_at
        FROM users
        WHERE id = ?
      `).bind(userId).first();
      return c.json({ success: true, user: updated });
    } catch (error) {
      console.error('Update user error:', error);
      return c.json({ error: 'Failed to update user' }, 500);
    }
  });

  app.delete('/api/admin/users/:id', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param('id');

      const existing = await db.prepare('SELECT id FROM users WHERE id = ?').bind(userId).first();
      if (!existing) return c.json({ error: 'User not found' }, 404);

      await db.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();
      return c.json({ success: true, message: 'User deleted' });
    } catch (error) {
      console.error('Delete user error:', error);
      return c.json({ error: 'Failed to delete user' }, 500);
    }
  });

  app.post('/api/admin/users/:id/credits', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const userId = c.req.param('id');
      const body = await c.req.json<{ amount: number; reason: string }>();

      if (typeof body.amount !== 'number' || !body.reason) {
        return c.json({ error: 'Amount and reason required' }, 400);
      }

      const user = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
      if (!user) return c.json({ error: 'User not found' }, 404);

      const newCredits = Math.max(0, user.credits + body.amount);
      await db.prepare('UPDATE users SET credits = ?, updated_at = ? WHERE id = ?')
        .bind(newCredits, nowTs(), userId).run();

      await logCreditTransaction(db, userId, body.amount, 'admin_adjustment', body.reason);

      return c.json({ success: true, credits: newCredits, adjustment: body.amount });
    } catch (error) {
      console.error('Adjust credits error:', error);
      return c.json({ error: 'Failed to adjust credits' }, 500);
    }
  });

  app.get('/api/admin/system/health', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;
      const startTime = Date.now();

      let dbStatus = 'healthy';
      try {
        await db.prepare('SELECT 1').first();
      } catch {
        dbStatus = 'unhealthy';
      }

      const responseTime = Date.now() - startTime;

      return c.json({
        status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
        timestamp: nowTs(),
        checks: {
          database: { status: dbStatus, responseTime },
          api: { status: 'healthy' }
        }
      });
    } catch (error) {
      console.error('System health error:', error);
      return c.json({ error: 'Failed to check system health' }, 500);
    }
  });

  app.get('/api/admin/system/stats', requireAdmin, async (c) => {
    try {
      const db = c.env.DB;

      const [tableCounts, dbSize] = await Promise.all([
        Promise.all([
          db.prepare('SELECT COUNT(*) as count FROM users').first<{ count: number }>(),
          db.prepare('SELECT COUNT(*) as count FROM exam_questions').first<{ count: number }>(),
          db.prepare('SELECT COUNT(*) as count FROM contact_submissions').first<{ count: number }>(),
          db.prepare('SELECT COUNT(*) as count FROM credit_transactions').first<{ count: number }>(),
          db.prepare('SELECT COUNT(*) as count FROM user_midterms').first<{ count: number }>()
        ]),
        db.prepare("SELECT SUM(pgsize) as size FROM dbstat").first<{ size: number }>().catch(() => ({ size: 0 }))
      ]);

      return c.json({
        environment: c.env.ENVIRONMENT ?? 'development',
        tables: {
          users: tableCounts[0]?.count ?? 0,
          questions: tableCounts[1]?.count ?? 0,
          contactSubmissions: tableCounts[2]?.count ?? 0,
          creditTransactions: tableCounts[3]?.count ?? 0,
          userMidterms: tableCounts[4]?.count ?? 0
        },
        databaseSize: dbSize?.size ?? 0
      });
    } catch (error) {
      console.error('System stats error:', error);
      return c.json({ error: 'Failed to fetch system stats' }, 500);
    }
  });
}
