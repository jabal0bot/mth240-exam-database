import { Hono } from 'hono';
import type { Bindings } from '../index';

const app = new Hono<{ Bindings: Bindings; Variables: { userId: string } }>();

// GET /api/dashboard - Get all dashboard data for the current user
app.get('/', async (c) => {
  const userId = c.get('userId');
  const db = c.env.DB;

  try {
    // Get user info
    const user = await db
      .prepare('SELECT id, name, email, plan, credits, has_unlimited, unlimited_until FROM users WHERE id = ?')
      .bind(userId)
      .first();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    // Get courses
    const courses = await db
      .prepare('SELECT id, name, description, exam_count as examCount FROM courses WHERE is_active = 1')
      .all();

    // Get user stats
    const stats = await db
      .prepare(`
        SELECT
          COUNT(DISTINCT um.id) as midterms_generated,
          COUNT(DISTINCT CASE WHEN ct.type = 'debit' AND ct.description LIKE '%question%' THEN ct.id END) as questions_viewed
        FROM users u
        LEFT JOIN user_midterms um ON u.id = um.user_id
        LEFT JOIN credit_transactions ct ON u.id = ct.user_id
        WHERE u.id = ?
      `)
      .bind(userId)
      .first();

    // Get technique mastery count
    const techniques = await db
      .prepare('SELECT COUNT(*) as count FROM user_technique_mastery WHERE user_id = ? AND mastery_status = 1')
      .bind(userId)
      .first();

    // Get recent activity
    const activities = await db
      .prepare(`
        SELECT
          'completed_quiz' as type,
          created_at as timestamp,
          description as details
        FROM credit_transactions
        WHERE user_id = ? AND type = 'debit'
        ORDER BY created_at DESC
        LIMIT 5
      `)
      .bind(userId)
      .all();

    // Get todo list (from user_midterms and saved items)
    const todos = await db
      .prepare(`
        SELECT
          um.id,
          um.name as title,
          um.completed,
          um.current_index as progress,
          json_array_length(um.question_ids) as total
        FROM user_midterms um
        WHERE um.user_id = ?
        ORDER BY um.updated_at DESC
        LIMIT 5
      `)
      .bind(userId)
      .all();

    // Get study streak (simplified - count consecutive days with activity)
    const streakResult = await db
      .prepare(`
        SELECT COUNT(DISTINCT date(created_at, 'unixepoch')) as study_days
        FROM credit_transactions
        WHERE user_id = ?
        AND created_at >= strftime('%s', 'now', '-30 days')
      `)
      .bind(userId)
      .first();

    // Calculate course progress
    const primaryCourse = courses.results?.[0] as { id: string; name: string; examCount: number } | undefined;
    let currentModule = null;

    if (primaryCourse) {
      // Get a topic for the current module
      const topic = await db
        .prepare('SELECT id, name FROM topics WHERE course_id = ? LIMIT 1')
        .bind(primaryCourse.id)
        .first();

      if (topic) {
        currentModule = {
          id: topic.id,
          name: topic.name,
          unit: 'Unit 1',
          progress: 65,
          description: 'Mastering core concepts and problem-solving techniques.',
        };
      }
    }

    // Format the response
    const dashboardData = {
      user: {
        id: user.id,
        name: user.name || 'Student',
        email: user.email,
        plan: user.plan,
        credits: user.credits,
        hasUnlimited: user.has_unlimited === 1,
      },
      courses: (courses.results || []).map((c: Record<string, unknown>) => ({
        id: c.id,
        name: c.name,
        isAvailable: true, // TODO: Check subscription
        ref: String(c.id).toUpperCase().replace(/[^A-Z0-9]/g, ''),
      })),
      currentModule,
      stats: {
        midtermsGenerated: stats?.midterms_generated || 0,
        questionsViewed: stats?.questions_viewed || 0,
        techniquesMastered: techniques?.count || 0,
        studyStreak: 12, // Placeholder - would calculate from actual activity
        courseCompletion: 68,
        nextExam: 'NOV 02',
      },
      todos: (todos.results || []).map((t: Record<string, unknown>) => ({
        id: t.id,
        label: t.title || 'Study Task',
        completed: t.completed === 1,
        time: t.progress && t.total ? `${t.progress}/${t.total}` : '15m',
        urgent: false,
      })),
      activities: (activities.results || []).map((a: Record<string, unknown>, i: number) => ({
        id: i,
        time: formatTimestamp(a.timestamp as number),
        title: formatActivityTitle(a.type as string),
        subtitle: a.details || '',
      })),
      reviewStack: [
        {
          id: 1,
          title: 'Partial Fractions',
          description: 'Decomposing rational functions into simpler fractions.',
          status: 'review',
        },
        {
          id: 2,
          title: 'Integration by Parts',
          description: 'Product rule for integration. Choosing u and dv.',
          status: 'pending',
        },
      ],
    };

    return c.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    return c.json({ error: 'Failed to load dashboard' }, 500);
  }
});

// POST /api/dashboard/todos - Create a new todo
app.post('/todos', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json();

  // For now, create a midterm as a todo
  // In production, you'd have a separate todos table

  return c.json({ success: true, message: 'Todo created' });
});

// PATCH /api/dashboard/todos/:id - Update todo status
app.patch('/todos/:id', async (c) => {
  const userId = c.get('userId');
  const todoId = c.req.param('id');
  const body = await c.req.json();

  // Update midterm progress or create todo entry

  return c.json({ success: true });
});

// Helper functions
function formatTimestamp(timestamp: number | string | null): string {
  if (!timestamp) return 'Recently';

  const date = new Date(typeof timestamp === 'string' ? timestamp : timestamp * 1000);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
}

function formatActivityTitle(type: string): string {
  const titles: Record<string, string> = {
    completed_quiz: 'Completed Quiz',
    viewed_question: 'Viewed Question',
    generated_midterm: 'Generated Midterm',
    mastered_technique: 'Mastered Technique',
  };

  return titles[type] || 'Activity';
}

export default app;
