import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';
import { normalizeQuestionRow, normalizeQuestionRows } from '../lib/questionPayload';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface PublicMiscRouteDeps {
  [key: string]: any;
  requireAuth: MiddlewareHandler<AppEnv>;
}

export function registerPublicMiscRoutes(app: Hono<AppEnv>, deps: PublicMiscRouteDeps): void {
  const {
    requireAuth,
    ensureMonthlyCredits,
    assertFeatureAccess,
  } = deps;

  // Normalize course ID aliases (e.g., mth240 -> calc2)
  function normalizeCourseId(raw: string | undefined): string {
    const value = (raw || 'calc2').toLowerCase();
    const aliases: Record<string, string> = {
      mth240: 'calc2',
      'calculus-2': 'calc2',
      calculus2: 'calc2',
    };
    return aliases[value] || value;
  }

// Public featured question (no auth required)
app.get('/api/featured-question', async (c) => {
  const question = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name, e.year as exam_year, e.semester as exam_semester, e.exam_type
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.difficulty >= 3 AND q.difficulty <= 4
    ORDER BY RANDOM()
    LIMIT 1
  `).first();

  if (!question) return c.json({ error: 'No questions available' }, 404);
  return c.json({ question: normalizeQuestionRow(question as Record<string, unknown>) });
});

// Public contact form submission (no auth required)
app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.json();
    const { name, email, subject, message, errorDetails } = body;

    // Validate required fields
    if (!name || !email || !message) {
      return c.json({ error: 'Name, email, and message are required' }, 400);
    }

    // Generate unique ID
    const id = crypto.randomUUID();
    const pageUrl = c.req.header('Referer') || '';
    const userAgent = c.req.header('User-Agent') || '';

    // Insert into database
    await c.env.DB.prepare(`
      INSERT INTO contact_submissions (id, name, email, subject, message, page_url, user_agent, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'new')
    `).bind(
      id,
      name,
      email,
      subject || 'No subject',
      message + (errorDetails ? `\n\nError Details: ${errorDetails}` : ''),
      pageUrl,
      userAgent
    ).run();

    return c.json({
      success: true,
      message: 'Your message has been sent. We\'ll get back to you soon.'
    });
  } catch (error) {
    console.error('Contact form error:', error);
    return c.json({ error: 'Failed to send message. Please try again.' }, 500);
  }
});

// Get exams for a course (excludes Practice exams and exams with 0 questions)
app.get('/api/courses/:id/exams', requireAuth, async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));
  const exams = await c.env.DB.prepare(`
    SELECT e.*, COUNT(q.id) as question_count,
      CASE WHEN LOWER(COALESCE(e.exam_type, '')) LIKE '%mock%' THEN 1 ELSE 0 END as is_mock
    FROM exams e
    LEFT JOIN exam_questions q ON e.id = q.exam_id
    WHERE e.course_id = ?
      AND (e.exam_type IS NULL OR e.exam_type != 'Practice')
    GROUP BY e.id
    HAVING COUNT(q.id) > 0
    ORDER BY e.year DESC, is_mock DESC, e.exam_type ASC
  `).bind(courseId).all();

  return c.json({ exams: exams.results ?? [] });
});

// Get questions by exam
app.get('/api/exams/:examId/questions', requireAuth, async (c) => {
  const examId = c.req.param('examId');
  const questions = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE q.exam_id = ?
    ORDER BY q.question_number ASC
  `).bind(examId).all();

  return c.json({ questions: normalizeQuestionRows((questions.results ?? []) as Record<string, unknown>[]) });
});

// Get exam stats for course home
app.get('/api/courses/:id/stats', requireAuth, async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));

  const examCount = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM exams WHERE course_id = ?
  `).bind(courseId).first<{ count: number }>();

  const questionCount = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ?
  `).bind(courseId).first<{ count: number }>();

  return c.json({
    exams: examCount?.count ?? 0,
    questions: questionCount?.count ?? 0,
  });
});

// Get questions for a course
app.get('/api/courses/:id/questions', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const featureGate = assertFeatureAccess(c, user, 'question_library');
  if (featureGate) return featureGate;

  const courseId = normalizeCourseId(c.req.param('id'));
  const limit = Number(c.req.query('limit') ?? 50);

  const results = await c.env.DB.prepare(
    'SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?'
  ).bind(courseId, limit).all();

  return c.json({ questions: normalizeQuestionRows((results.results ?? []) as Record<string, unknown>[]) });
});}
