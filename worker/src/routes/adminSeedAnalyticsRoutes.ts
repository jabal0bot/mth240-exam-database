import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface AdminSeedAnalyticsRouteDeps {
  [key: string]: any;
  requireAdmin: MiddlewareHandler<AppEnv>;
}

export function registerAdminSeedAnalyticsRoutes(app: Hono<AppEnv>, deps: AdminSeedAnalyticsRouteDeps): void {
  const {
    requireAdmin,
    initializeDatabase,
    hashPassword,
    nowTs,
    seedPatternWorkbenchCatalog,
  } = deps;
  const tsExpr = "(CASE WHEN typeof(created_at) IN ('integer','real') THEN CAST(created_at AS INTEGER) ELSE CAST(strftime('%s', created_at) AS INTEGER) END)";

// Initialize database endpoint (run once to create tables) - protected in production
app.post('/init', requireAdmin, async (c) => {
  try {
    await initializeDatabase(c.env.DB);
    return c.json({ success: true, message: 'Database initialized successfully' });
  } catch (error) {
    console.error('Database initialization error:', error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Seed MTH240 exam data (33 questions from 5 exams)
app.post('/api/admin/seed-mth240', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;

    // Insert exams
    await db.prepare(`
      INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label) VALUES
      ('2015_winter', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm', 50, 1422576000, 'medium'),
      ('2019_winter', 'calc2', 'MTH240', 2019, 'Winter', 'Midterm', 50, 1553817600, 'hard'),
      ('2024_spring_midterm', 'calc2', 'MTH240', 2024, 'Spring', 'Midterm', 40, 1716768000, 'medium'),
      ('2025_winter_midterm', 'calc2', 'MTH240', 2025, 'Winter', 'Midterm', 60, 1739491200, 'medium'),
      ('2025_summer_midterm', 'calc2', 'MTH240', 2025, 'Summer', 'Midterm', 40, 1751088000, 'medium')
    `).run();

    // Insert topics for MTH240
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('integration_by_parts', 'calc2', 'Integration by Parts', 'integration-by-parts', 'integration', 3, '3.1', 8).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('trig_integrals', 'calc2', 'Trigonometric Integrals', 'trigonometric-integrals', 'integration', 3, '3.2', 6).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('trig_substitution', 'calc2', 'Trigonometric Substitution', 'trigonometric-substitution', 'integration', 4, '3.3', 5).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('partial_fractions', 'calc2', 'Partial Fractions', 'partial-fractions', 'integration', 3, '3.4', 4).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('improper_integrals', 'calc2', 'Improper Integrals', 'improper-integrals', 'integration', 4, '3.7', 5).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('separable_de', 'calc2', 'Separable Differential Equations', 'separable-des', 'differential_equations', 3, '4.2', 5).run();
    await db.prepare(`
      INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, section, total_appearances)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind('first_order_linear_de', 'calc2', 'First-Order Linear DEs', 'first-order-linear-des', 'differential_equations', 4, '4.5', 4).run();

    // Insert sample questions (key ones - full set can be imported via SQL file)
    const questions = [
      {
        id: 'q_2015w_1', exam_id: '2015_winter', q_num: '1',
        text: 'Evaluate $\\int \\tan^{5}(x) \\sec^{6}(x) dx$',
        solution: 'Step 1: Strategy (Odd Tangent).\nPull out $\\sec x \\tan x$ to serve as $du$.\n$\\int \\tan^4 x \\sec^5 x (\\sec x \\tan x) dx$.\nConvert $\\tan^4 x = (\\sec^2 x - 1)^2$.\n\nStep 2: Substitute.\nLet $u = \\sec x, du = \\sec x \\tan x dx$.\n$\\int (u^2-1)^2 u^5 du = \\int (u^4 - 2u^2 + 1)u^5 du = \\int (u^9 - 2u^7 + u^5) du$.\n\nStep 3: Integrate.\n$\\frac{1}{10}u^{10} - \\frac{1}{4}u^8 + \\frac{1}{6}u^6 + C$.\n        Back Substitute: $\\frac{1}{10}\\sec^{10}x - \\frac{1}{4}\\sec^8 x + \\frac{1}{6}\\sec^6 x + C$.',
        answer: '\\frac{\\sec^{10}x}{10} - \\frac{\\sec^8 x}{4} + \\frac{\\sec^6 x}{6} + C',
        topic: 'trig_integrals', section: '3.2', tech: '["trig_identity","u_substitution","power_expansion"]',
        points: 7, diff: 3, tricky: 0, time: 7,
        canon: '\\int \\tan^{c1}(v1) \\sec^{c2}(v1) dv1', similar: '[]'
      },
      {
        id: 'q_2015w_3', exam_id: '2015_winter', q_num: '3',
        text: 'Evaluate $\\int \\frac{e^{-\\sqrt{x}} \\sin(\\sqrt{x})}{\\sqrt{x}} dx$',
        solution: 'Step 1: Substitute.\nLet $w = \\sqrt{x}, dw = \\frac{1}{2\\sqrt{x}} dx \\implies \\frac{dx}{\\sqrt{x}} = 2dw$.\nIntegral becomes $2 \\int e^{-w} \\sin w dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $I = \\int e^{-w} \\sin w dw$. $u=\\sin w, dv=e^{-w}dw$.\n$I = -e^{-w}\\sin w - \\int -e^{-w}\\cos w dw = -e^{-w}\\sin w + \\int e^{-w}\\cos w dw$.\nIBP again: $u=\\cos w, dv=e^{-w}dw$.\n$\\int e^{-w}\\cos w dw = -e^{-w}\\cos w - \\int -e^{-w}(-\\sin w) dw = -e^{-w}\\cos w - I$.\nSo $I = -e^{-w}\\sin w - e^{-w}\\cos w - I \\implies 2I = -e^{-w}(\\sin w + \\cos w)$.\n\nStep 3: Final Answer.\nThe original integral was $2I$, so the answer is $-e^{-w}(\\sin w + \\cos w) + C$.\n$-e^{-\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C$.',
        answer: '-e^{-\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C',
        topic: 'integration_by_parts', section: '3.1', tech: '["u_substitution","integration_by_parts","cyclic_integration"]',
        points: 10, diff: 4, tricky: 0, time: 8,
        canon: '\\int \\frac{e^{-v1^{1/2}} \\sin(v1^{1/2})}{v1^{1/2}} dv1', similar: '["2025_winter_midterm"]'
      },
      {
        id: 'q_2015w_4', exam_id: '2015_winter', q_num: '4',
        text: 'Evaluate $\\int_{0}^{1/4} \\frac{x^{2}}{\\sqrt{1-4x^{2}}} dx$',
        solution: 'Step 1: Trig Substitution.\n$\\sqrt{1-(2x)^2}$. Let $2x = \\sin\\theta \\implies x = \\frac{1}{2}\\sin\\theta, dx = \\frac{1}{2}\\cos\\theta d\\theta$.\nBounds: $x=0 \\to \\theta=0$. $x=1/4 \\to \\sin\\theta=1/2 \\to \\theta=\\pi/6$.\nDenominator: $\\sqrt{1-\\sin^2\\theta} = \\cos\\theta$.\n\nStep 2: Substitute.\n$\\int_0^{\\pi/6} \\frac{\\frac{1}{4}\\sin^2\\theta}{\\cos\\theta} \\cdot \\frac{1}{2}\\cos\\theta d\\theta = \\frac{1}{8} \\int_0^{\\pi/6} \\sin^2\\theta d\\theta$.\n\nStep 3: Integrate.\n$\\frac{1}{8} \\int \\frac{1-\\cos(2\\theta)}{2} d\\theta = \\frac{1}{16} [\\theta - \\frac{1}{2}\\sin(2\\theta)]_0^{\\pi/6}$.\n$= \\frac{1}{16} (\\frac{\\pi}{6} - \\frac{1}{2}\\sin(\\frac{\\pi}{3})) = \\frac{1}{16} (\\frac{\\pi}{6} - \\frac{\\sqrt{3}}{4})$.\n$= \\frac{\\pi}{96} - \\frac{\\sqrt{3}}{64}$.',
        answer: '\\frac{\\pi}{96} - \\frac{\\sqrt{3}}{64}',
        topic: 'trig_substitution', section: '3.3', tech: '["trig_substitution","power_reduction","definite_integral_evaluation"]',
        points: 10, diff: 4, tricky: 0, time: 10,
        canon: '\\int_{c1}^{c2} \\frac{v1^{c3}}{\\sqrt{c4 - c5 v1^{c3}}} dv1', similar: '["2025_winter_midterm"]'
      },
      {
        id: 'q_2015w_6', exam_id: '2015_winter', q_num: '6',
        text: 'Determine whether convergent or divergent: $\\int_{0}^{1} z^{2}\\ln(z) dz$. Find value if convergent.',
        solution: 'Step 1: Setup Limit.\nImproper at $z=0$. Limit $t \\to 0^+$ of $\\int_t^1 z^2 \\ln z dz$.\n\nStep 2: IBP.\n$u=\\ln z, dv=z^2 dz \\implies du=1/z, v=z^3/3$.\n$\\int z^2 \\ln z dz = \\frac{z^3}{3}\\ln z - \\int \\frac{z^2}{3} dz = \\frac{z^3}{3}\\ln z - \\frac{z^3}{9}$.\n\nStep 3: Evaluate.\nAt 1: $0 - 1/9 = -1/9$.\nAt t: $\\frac{t^3}{3}\\ln t - \\frac{t^3}{9}$.\nLimit $t \\to 0^+$: $\\lim \\frac{\\ln t}{3t^{-3}} = \\lim \\frac{1/t}{-9t^{-4}} = \\lim \\frac{t^3}{-9} = 0$. (L\'Hopital)\nResult: $-1/9 - 0 = -1/9$. Convergent.',
        answer: '-\\frac{1}{9}',
        topic: 'improper_integrals', section: '3.7', tech: '["improper_integral_limit","integration_by_parts","limit_evaluation"]',
        points: 10, diff: 4, tricky: 1, time: 10,
        canon: '\\int_{c1}^{c2} v1^{c3} \\ln(v1) dv1', similar: '["2025_winter_midterm"]'
      },
      {
        id: 'q_2025w_1', exam_id: '2025_winter_midterm', q_num: '1',
        text: 'Evaluate integrals involving $e^{\\sqrt{x}}\\cos(\\sqrt{x})$',
        solution: 'Step 1: U-Substitution.\nLet $w = \\sqrt{x} \\implies dw = \\frac{1}{2\\sqrt{x}}dx \\implies \\frac{dx}{\\sqrt{x}} = 2dw$.\n$I = \\int e^w \\cos(w) \\cdot 2dw = 2 \\int e^w \\cos(w) dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $J = \\int e^w \\cos w dw$. Use IBP: $u=e^w, dv=\\cos w dw$.\n$J = e^w \\sin w - \\int e^w \\sin w dw$.\nIBP again: $u=e^w, dv=\\sin w dw$.\n$J = e^w \\sin w - (e^w(-\\cos w) - \\int e^w(-\\cos w) dw)$.\n$J = e^w \\sin w + e^w \\cos w - J \\implies 2J = e^w(\\sin w + \\cos w)$.\nSo $2 \\int e^w \\cos w dw = e^w(\\sin w + \\cos w) + C$.\nBack substitute: $e^{\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C$.\n\nStep 3: Definite Integral.\nEvaluate at $\\pi^2$: $e^\\pi(\\sin\\pi + \\cos\\pi) = e^\\pi(0 - 1) = -e^\\pi$.\nEvaluate at $0$: $e^0(\\sin 0 + \\cos 0) = 1(0 + 1) = 1$.\nResult: $-e^\\pi - 1 = -(1+e^\\pi)$.\n\nStep 4: Geometric Interpretation.\nThe definite integral represents the net signed area between the curve $y = \\frac{e^{\\sqrt{x}}\\cos(\\sqrt{x})}{\\sqrt{x}}$ and the x-axis from $x=0$ to $x=\\pi^2$.',
        answer: '-(1+e^{\\pi})',
        topic: 'integration_by_parts', section: '3.1', tech: '["u_substitution","integration_by_parts","cyclic_integration"]',
        points: 10, diff: 4, tricky: 0, time: 12,
        canon: '\\int \\frac{e^{v1^{1/2}}\\cos(v1^{1/2})}{v1^{1/2}} dv1', similar: '["2015_winter"]'
      }
    ];

    for (const q of questions) {
      // Get exam info for source columns
      const examInfoResult = await db.prepare('SELECT year, exam_type FROM exams WHERE id = ?').bind(q.exam_id).first();
      const examInfo = examInfoResult as { year: number, exam_type: string } | null;

      await db.prepare(`
        INSERT OR IGNORE INTO exam_questions
        (id, exam_id, course_id, question_number, question_text, solution_steps, answer,
         topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
         canonical_form, similar_to_exams, source_type, source_exam_year, source_exam_type, source_points)
        VALUES (?, ?, 'calc2', ?, ?, ?, ?,
                ?, ?, ?, ?, ?, ?, ?, ?, ?, 'exam_archive', ?, ?, ?)
      `).bind(
        q.id, q.exam_id, q.q_num, q.text, q.solution, (q as { answer?: string }).answer ?? q.solution,
        q.topic, q.section, q.tech, q.points, q.diff, q.tricky, q.time,
        q.canon, q.similar, examInfo?.year ?? 0, examInfo?.exam_type ?? 'Unknown', q.points
      ).run();
    }

    return c.json({ success: true, message: 'MTH240 data seeded', count: questions.length });
  } catch (error) {
    console.error('Seed error:', error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Seed unified pattern workbench catalog into D1
app.post('/api/admin/seed-pattern-workbench', requireAdmin, async (c) => {
  try {
    const courseId = c.req.query('course_id') || 'calc2';
    const count = await seedPatternWorkbenchCatalog(c.env.DB, courseId);

    return c.json({
      success: true,
      message: 'Pattern workbench catalog seeded',
      course_id: courseId,
      count,
    });
  } catch (error) {
    console.error('Seed pattern workbench error:', error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Create test users for beta testing
app.post('/api/admin/create-test-users', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;

    const { saltHex, hashHex } = await hashPassword('test123');
    const passwordHash = `${saltHex}:${hashHex}`;

    // Test user with free plan (5 credits)
    await db.prepare(`
      INSERT OR IGNORE INTO users
      (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, credits_reset_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      'test-user-free',
      'test@example.com',
      passwordHash,
      5,
      'free',
      5,
      0,
      nowTs() + 30 * 24 * 3600
    ).run();

    // Test user with unlimited plan
    await db.prepare(`
      INSERT OR IGNORE INTO users
      (id, email, password_hash, credits, plan, monthly_credits, has_unlimited, unlimited_until, credits_reset_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).bind(
      'test-user-unlimited',
      'unlimited@example.com',
      passwordHash,
      999,
      'unlimited',
      999,
      1,
      nowTs() + 365 * 24 * 3600,
      nowTs() + 30 * 24 * 3600
    ).run();

    return c.json({
      success: true,
      message: 'Test users created',
      users: [
        { email: 'test@example.com', password: 'test123', plan: 'free', credits: 5 },
        { email: 'unlimited@example.com', password: 'test123', plan: 'unlimited', credits: 999 }
      ]
    });
  } catch (error) {
    console.error('Create test users error:', error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

// Admin Analytics - Platform Overview
app.get('/api/admin/analytics/overview', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const now = nowTs();
    const startOfDay = now - (now % 86400);
    const startOfWeek = now - 7 * 24 * 3600;
    const startOfMonth = now - 30 * 24 * 3600;

    // Total users count
    const totalUsers = await db.prepare(
      'SELECT COUNT(*) as count FROM users'
    ).first<{ count: number }>();

    // New users today
    const newUsersToday = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE ${tsExpr} >= ?
    `).bind(startOfDay).first<{ count: number }>();

    // New users this week
    const newUsersWeek = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE ${tsExpr} >= ?
    `).bind(startOfWeek).first<{ count: number }>();

    // New users this month
    const newUsersMonth = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE ${tsExpr} >= ?
    `).bind(startOfMonth).first<{ count: number }>();

    // Total questions
    const totalQuestions = await db.prepare(
      'SELECT COUNT(*) as count FROM exam_questions'
    ).first<{ count: number }>();

    // Unanswered contact forms
    const unansweredContacts = await db.prepare(`
      SELECT COUNT(*) as count FROM contact_submissions
      WHERE status = 'new'
    `).first<{ count: number }>();

    // Revenue this month (positive amounts from credit_transactions)
    const revenueThisMonth = await db.prepare(`
      SELECT COALESCE(SUM(amount), 0) as total FROM credit_transactions
      WHERE amount > 0 AND (CASE WHEN typeof(created_at) IN ('integer','real') THEN CAST(created_at AS INTEGER) ELSE CAST(strftime('%s', created_at) AS INTEGER) END) >= ?
    `).bind(startOfMonth).first<{ total: number }>();

    // Active midterms in progress
    const activeMidterms = await db.prepare(`
      SELECT COUNT(*) as count FROM user_midterms
      WHERE status = 'in_progress'
    `).first<{ count: number }>();

    return c.json({
      users: {
        total: totalUsers?.count ?? 0,
        newToday: newUsersToday?.count ?? 0,
        newThisWeek: newUsersWeek?.count ?? 0,
        newThisMonth: newUsersMonth?.count ?? 0,
      },
      content: {
        totalQuestions: totalQuestions?.count ?? 0,
      },
      support: {
        unansweredContacts: unansweredContacts?.count ?? 0,
      },
      revenue: {
        thisMonth: revenueThisMonth?.total ?? 0,
      },
      activity: {
        activeMidterms: activeMidterms?.count ?? 0,
      },
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    return c.json({ error: 'Failed to fetch analytics overview' }, 500);
  }
});

// Admin Analytics - Recent Activity Feed
app.get('/api/admin/analytics/activity', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;

    // New user registrations (last 10)
    const newUsers = await db.prepare(`
      SELECT id, name, email, created_at as timestamp, 'user_registration' as type
      FROM users
      ORDER BY created_at DESC
      LIMIT 10
    `).all<{ id: string; name: string | null; email: string; timestamp: string; type: string }>();

    // Recent contact submissions (last 10)
    const contactSubmissions = await db.prepare(`
      SELECT id, name, email, subject, created_at as timestamp, 'contact_submission' as type
      FROM contact_submissions
      ORDER BY created_at DESC
      LIMIT 10
    `).all<{ id: string; name: string; email: string; subject: string | null; timestamp: string; type: string }>();

    // Credit purchases (last 10) - positive amounts indicate credits added
    const creditPurchases = await db.prepare(`
      SELECT
        ct.id,
        ct.user_id,
        u.email,
        ct.amount,
        ct.description,
        ct.created_at as timestamp,
        'credit_purchase' as type
      FROM credit_transactions ct
      JOIN users u ON ct.user_id = u.id
      WHERE ct.amount > 0
      ORDER BY ct.created_at DESC
      LIMIT 10
    `).all<{ id: string; user_id: string; email: string; amount: number; description: string | null; timestamp: string; type: string }>();

    // Combine and format activities
    const activities: Array<{
      id: string;
      timestamp: string;
      type: string;
      description: string;
      userEmail?: string;
    }> = [];

    // Add user registrations
    for (const user of (newUsers.results ?? [])) {
      activities.push({
        id: user.id,
        timestamp: user.timestamp,
        type: 'user_registration',
        description: `New user registered: ${user.name || user.email}`,
        userEmail: user.email,
      });
    }

    // Add contact submissions
    for (const contact of (contactSubmissions.results ?? [])) {
      activities.push({
        id: contact.id,
        timestamp: contact.timestamp,
        type: 'contact_submission',
        description: `Contact form: ${contact.subject || 'No subject'} from ${contact.name}`,
        userEmail: contact.email,
      });
    }

    // Add credit purchases
    for (const purchase of (creditPurchases.results ?? [])) {
      activities.push({
        id: purchase.id,
        timestamp: purchase.timestamp,
        type: 'credit_purchase',
        description: `${purchase.amount} credits purchased${purchase.description ? ` (${purchase.description})` : ''}`,
        userEmail: purchase.email,
      });
    }

    // Sort by timestamp descending and take top 20
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    const recentActivity = activities.slice(0, 20);

    return c.json({
      activities: recentActivity,
    });
  } catch (error) {
    console.error('Analytics activity error:', error);
    return c.json({ error: 'Failed to fetch activity feed' }, 500);
  }
});

// Admin Analytics - Revenue Breakdown
app.get('/api/admin/analytics/revenue', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const now = nowTs();

    // Revenue by month (last 6 months)
    const sixMonthsAgo = now - 180 * 24 * 3600;
    const monthlyRevenue = await db.prepare(`
      SELECT
        strftime('%Y-%m', datetime((CASE WHEN typeof(created_at) IN ('integer','real') THEN CAST(created_at AS INTEGER) ELSE CAST(strftime('%s', created_at) AS INTEGER) END), 'unixepoch')) as month,
        SUM(amount) as total,
        COUNT(*) as transactions
      FROM credit_transactions
      WHERE amount > 0 AND (CASE WHEN typeof(created_at) IN ('integer','real') THEN CAST(created_at AS INTEGER) ELSE CAST(strftime('%s', created_at) AS INTEGER) END) >= ?
      GROUP BY strftime('%Y-%m', datetime((CASE WHEN typeof(created_at) IN ('integer','real') THEN CAST(created_at AS INTEGER) ELSE CAST(strftime('%s', created_at) AS INTEGER) END), 'unixepoch'))
      ORDER BY month DESC
    `).bind(sixMonthsAgo).all<{ month: string; total: number; transactions: number }>();

    // Plan distribution (current users by plan)
    const planDistribution = await db.prepare(`
      SELECT
        plan,
        COUNT(*) as count
      FROM users
      GROUP BY plan
    `).all<{ plan: string; count: number }>();

    // Free to paid conversions (users who have made a credit purchase)
    const paidUsers = await db.prepare(`
      SELECT COUNT(DISTINCT user_id) as count
      FROM credit_transactions
      WHERE amount > 0
    `).first<{ count: number }>();

    const totalUsers = await db.prepare(
      'SELECT COUNT(*) as count FROM users'
    ).first<{ count: number }>();

    // Total credits sold/purchased (all time)
    const creditsStats = await db.prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END), 0) as total_sold,
        COALESCE(SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END), 0) as total_used,
        COUNT(CASE WHEN amount > 0 THEN 1 END) as purchase_transactions,
        COUNT(CASE WHEN amount < 0 THEN 1 END) as usage_transactions
      FROM credit_transactions
    `).first<{ total_sold: number; total_used: number; purchase_transactions: number; usage_transactions: number }>();

    // Format monthly data
    const months: Array<{ month: string; total: number; transactions: number }> = [];
    for (const row of (monthlyRevenue.results ?? [])) {
      months.push({
        month: row.month,
        total: row.total,
        transactions: row.transactions,
      });
    }

    // Format plan distribution
    const plans: Record<string, number> = {};
    for (const row of (planDistribution.results ?? [])) {
      plans[row.plan] = row.count;
    }

    return c.json({
      monthlyRevenue: months,
      planDistribution: plans,
      conversions: {
        totalUsers: totalUsers?.count ?? 0,
        paidUsers: paidUsers?.count ?? 0,
        conversionRate: totalUsers?.count ? ((paidUsers?.count ?? 0) / totalUsers.count * 100).toFixed(2) : '0.00',
      },
      credits: {
        totalSold: creditsStats?.total_sold ?? 0,
        totalUsed: creditsStats?.total_used ?? 0,
        purchaseTransactions: creditsStats?.purchase_transactions ?? 0,
        usageTransactions: creditsStats?.usage_transactions ?? 0,
      },
    });
  } catch (error) {
    console.error('Analytics revenue error:', error);
    return c.json({ error: 'Failed to fetch revenue data' }, 500);
  }
});}
