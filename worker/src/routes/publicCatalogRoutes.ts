import type { Hono } from 'hono';
import type { Bindings } from '../index';
import { normalizeQuestionRows } from '../lib/questionPayload';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

type PatternWorkbenchRow = {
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

interface PublicCatalogRouteDeps {
  [key: string]: any;
  ensurePatternWorkbenchSeeded: (db: D1Database, courseId?: string) => Promise<void>;
  toPatternWorkbenchDto: (row: PatternWorkbenchRow) => any;
}

export function registerPublicCatalogRoutes(app: Hono<AppEnv>, deps: PublicCatalogRouteDeps): void {
  const {
    ensurePatternWorkbenchSeeded,
    toPatternWorkbenchDto,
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

// Health check (API only)
app.get('/api/health', (c) => {
  return c.json({
    name: 'Arkived API',
    version: '1.0.0',
    environment: c.env.ENVIRONMENT,
    status: 'healthy',
  });
});

// Public topics list for landing page (no auth required) - only topics with questions
app.get('/api/topics', async (c) => {
  const topics = await c.env.DB.prepare(`
    SELECT t.*, COUNT(q.id) as question_count
    FROM topics t
    LEFT JOIN exam_questions q ON t.id = q.topic_id
    WHERE t.course_id = 'calc2'
    GROUP BY t.id
    HAVING COUNT(q.id) > 0
    ORDER BY COUNT(q.id) DESC
  `).all();

  return c.json({ topics: topics.results ?? [] });
});

// Public stats for landing page (no auth required)
app.get('/api/stats', async (c) => {
  const db = c.env.DB;
  const courseId = normalizeCourseId(c.req.query('course_id'));

  try {
    // Get total questions count
    const questionsCount = await db.prepare(
      'SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ?'
    ).bind(courseId).first<{ count: number }>();

    // Get exam count and year range
    const examStats = await db.prepare(`
      SELECT 
        COUNT(*) as exam_count,
        MIN(year) as min_year,
        MAX(year) as max_year
      FROM exams WHERE course_id = ?
    `).bind(courseId).first<{ exam_count: number; min_year: number; max_year: number }>();

    // Get topic count (only topics with questions)
    const topicCount = await db.prepare(`
      SELECT COUNT(DISTINCT topic_id) as count 
      FROM exam_questions WHERE course_id = ? AND topic_id IS NOT NULL
    `).bind(courseId).first<{ count: number }>();

    // Get difficulty distribution
    const difficultyDist = await db.prepare(`
      SELECT 
        SUM(CASE WHEN difficulty <= 2 THEN 1 ELSE 0 END) as easy,
        SUM(CASE WHEN difficulty = 3 THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN difficulty >= 4 THEN 1 ELSE 0 END) as hard
      FROM exam_questions WHERE course_id = ?
    `).bind(courseId).first<{ easy: number; medium: number; hard: number }>();

    // Get most frequent topic
    const topTopic = await db.prepare(`
      SELECT t.name, COUNT(*) as count
      FROM exam_questions q
      JOIN topics t ON q.topic_id = t.id
      WHERE q.course_id = ?
      GROUP BY q.topic_id
      ORDER BY count DESC
      LIMIT 1
    `).bind(courseId).first<{ name: string; count: number }>();

    return c.json({
      total_questions: questionsCount?.count ?? 0,
      exam_count: examStats?.exam_count ?? 0,
      year_range: {
        min: examStats?.min_year ?? 2015,
        max: examStats?.max_year ?? 2025,
      },
      topic_count: topicCount?.count ?? 0,
      difficulty_distribution: {
        easy: difficultyDist?.easy ?? 0,
        medium: difficultyDist?.medium ?? 0,
        hard: difficultyDist?.hard ?? 0,
      },
      top_topic: topTopic ? { name: topTopic.name, count: topTopic.count } : null,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return c.json({ error: 'Failed to fetch stats' }, 500);
  }
});

// Public questions for landing page (no auth required)
app.get('/api/questions/public', async (c) => {
  const limit = Number(c.req.query('limit') ?? 20);
  const courseId = normalizeCourseId(c.req.query('course_id'));
  const topicId = c.req.query('topic_id');
  const examId = c.req.query('exam_id');
  const whereClauses = ['q.course_id = ?'];
  const bindValues: Array<string | number> = [courseId];

  if (topicId) {
    whereClauses.push('q.topic_id = ?');
    bindValues.push(topicId);
  }
  if (examId) {
    whereClauses.push('q.exam_id = ?');
    bindValues.push(examId);
  }

  const results = await c.env.DB.prepare(`
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY q.source_exam_year DESC, q.question_number ASC, q.id ASC
    LIMIT ?
  `).bind(...bindValues, limit).all();

  return c.json({ questions: normalizeQuestionRows((results.results ?? []) as Record<string, unknown>[]) });
});

// Public pattern workbench catalog (no auth required)
app.get('/api/pattern-workbench/patterns', async (c) => {
  const courseId = normalizeCourseId(c.req.query('course_id'));
  await ensurePatternWorkbenchSeeded(c.env.DB, courseId);

  const results = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ?
    ORDER BY id ASC
  `).bind(courseId).all<PatternWorkbenchRow>();

  const patterns = (results.results ?? []).map((row) => toPatternWorkbenchDto(row));
  return c.json({ patterns });
});

// Public single pattern for workbench route (no auth required)
app.get('/api/pattern-workbench/patterns/:patternId', async (c) => {
  const courseId = normalizeCourseId(c.req.query('course_id'));
  const patternId = c.req.param('patternId');
  await ensurePatternWorkbenchSeeded(c.env.DB, courseId);

  const row = await c.env.DB.prepare(`
    SELECT *
    FROM pattern_workbench_patterns
    WHERE course_id = ? AND id = ?
    LIMIT 1
  `).bind(courseId, patternId).first<PatternWorkbenchRow>();

  if (!row) {
    return c.json({ error: 'Pattern not found' }, 404);
  }

  return c.json({ pattern: toPatternWorkbenchDto(row) });
});

// Public topic detail for landing page (no auth required)
app.get('/api/topics/:topicId/public', async (c) => {
  const topicId = c.req.param('topicId');
  const db = c.env.DB;

  // Get topic info
  const topic = await db.prepare('SELECT * FROM topics WHERE id = ?').bind(topicId).first<any>();
  if (!topic) return c.json({ error: 'Topic not found' }, 404);

  // Get sample questions for this topic
  const questionsResult = await db.prepare(`
    SELECT q.*, e.year, e.semester, e.exam_type
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.topic_id = ?
    ORDER BY q.difficulty ASC
    LIMIT 5
  `).bind(topicId).all();

  // Get frequency stats
  const topicAppearances = await db.prepare('SELECT COUNT(*) as count FROM exam_questions WHERE topic_id = ?').bind(topicId).first<{ count: number }>();

  // Get total unique exams count
  const totalExamsResult = await db.prepare('SELECT COUNT(DISTINCT exam_id) as count FROM exam_questions WHERE course_id = ?').bind(topic.course_id).first<{ count: number }>();

  // Calculate average difficulty and points
  const stats = await db.prepare(`
    SELECT AVG(difficulty) as avg_difficulty, AVG(points) as avg_points
    FROM exam_questions WHERE topic_id = ?
  `).bind(topicId).first<any>();

  return c.json({
    topic: {
      ...topic,
      appearances: topicAppearances?.count ?? 0,
      totalExams: totalExamsResult?.count ?? 5,
      avgDifficulty: Math.round(stats?.avg_difficulty ?? 3),
      avgPoints: Math.round(stats?.avg_points ?? 10),
    },
    questions: normalizeQuestionRows((questionsResult.results ?? []) as Record<string, unknown>[]),
    analysis: {
      frequency: topicAppearances?.count ?? 0,
      avgDifficulty: Math.round(stats?.avg_difficulty ?? 3),
      avgPoints: Math.round(stats?.avg_points ?? 10),
      studyTips: [
        `Focus on ${topic.name} patterns that appear across multiple exams.`,
        `Practice ${topicAppearances?.count ?? 0} available questions to master this topic.`,
      ],
    },
  });
});}
