import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';
import { normalizeQuestionRow, normalizeQuestionRows } from '../lib/questionPayload';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface CourseAnalysisRouteDeps {
  [key: string]: any;
  requireAuth: MiddlewareHandler<AppEnv>;
  json: <T>(c: any) => Promise<T>;
}

export function registerCourseAnalysisRoutes(app: Hono<AppEnv>, deps: CourseAnalysisRouteDeps): void {
  const {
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
  } = deps;

  type CreditChargeResult =
    | { ok: true; transactionId: string; creditsRemaining: number }
    | { ok: false; reason: 'insufficient' | 'failed' };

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

// Courses (public endpoint - no auth required for discovery)
app.get('/api/courses', async (c) => {
  const courses = await c.env.DB.prepare('SELECT * FROM courses WHERE is_active = 1').all();
  return c.json({ courses: courses.results ?? [] });
});

// Analysis (costs 2 credits, free for first week) - Uses real DB-derived data
const isFirstWeekUser = (createdAt: number | string | null): boolean => {
  if (!createdAt) return false;
  const createdTs = typeof createdAt === 'string' ? new Date(createdAt).getTime() / 1000 : createdAt;
  const now = nowTs();
  const weekInSeconds = 7 * 24 * 3600;
  return (now - createdTs) < weekInSeconds;
};

app.get('/api/courses/:id/analysis', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = normalizeCourseId(c.req.param('id'));
  const db = c.env.DB;
  const user = await ensureMonthlyCredits(db, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);

  // Check if user is in first week (free analysis)
  const userCreatedAt = user.created_at;
  const isFirstWeek = isFirstWeekUser(userCreatedAt);

  // Skip credit check for first week users
  if (!isFirstWeek) {
    const entitlementGate = assertEntitled(c, user, {
      creditsNeeded: 2,
      action: 'analysis',
    });
    if (entitlementGate) return entitlementGate;
  }

  const shouldCharge = !isUnlimitedPlan(user) && !isFirstWeek;
  let chargeResult: CreditChargeResult | null = null;
  if (shouldCharge) {
    chargeResult = await chargeCredits(db, userId, 2, 'analysis_view', 'Exam analysis');
    if (!chargeResult || !chargeResult.ok) {
      if (chargeResult?.reason === 'insufficient') {
        return insufficientCreditsResponse(c, user, 2, 'analysis');
      }
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
  }

  try {
    // Get topic distribution from actual questions
    const topicDistributionResult = await db.prepare(`
      SELECT t.id as topic_id, t.name,
        COUNT(q.id) as count,
        AVG(q.points) as avg_points,
        AVG(q.difficulty) as avg_difficulty
      FROM topics t
      LEFT JOIN exam_questions q ON t.id = q.topic_id
      WHERE t.course_id = ?
      GROUP BY t.id
      HAVING COUNT(q.id) > 0
      ORDER BY COUNT(q.id) DESC
    `).bind(courseId).all();

    const topicDistribution = (topicDistributionResult.results ?? []) as any[];
    const totalQuestions = topicDistribution.reduce((sum, t) => sum + t.count, 0);

    // Calculate percentages
    const topicDistributionWithPct = topicDistribution.map(t => ({
      topic_id: t.topic_id,
      name: t.name,
      count: t.count,
      percentage: totalQuestions > 0 ? Math.round((t.count / totalQuestions) * 100) : 0,
      avg_points: Math.round(t.avg_points ?? 10),
      avg_difficulty: Math.round(t.avg_difficulty ?? 3),
    }));

    // Get difficulty distribution from actual questions
    const difficultyResult = await db.prepare(`
      SELECT
        SUM(CASE WHEN difficulty <= 2 THEN 1 ELSE 0 END) as easy,
        SUM(CASE WHEN difficulty = 3 THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN difficulty >= 4 THEN 1 ELSE 0 END) as hard,
        COUNT(*) as total
      FROM exam_questions
      WHERE course_id = ?
    `).bind(courseId).first<any>();

    const total = difficultyResult?.total || 1;
    const difficultyDistribution = {
      easy: Math.round(((difficultyResult?.easy || 0) / total) * 100),
      medium: Math.round(((difficultyResult?.medium || 0) / total) * 100),
      hard: Math.round(((difficultyResult?.hard || 0) / total) * 100),
    };

    // Get high-value topics (high points + high frequency)
    const highValueTopics = topicDistributionWithPct
      .filter(t => t.avg_points >= 12 && t.count >= 3)
      .slice(0, 3)
      .map(t => ({
        topic_id: t.topic_id,
        name: t.name,
        avg_points: t.avg_points,
        frequency: t.count >= 5 ? 'Very Often' : t.count >= 3 ? 'Often' : 'Sometimes',
      }));

    // Calculate recommended study order (challenging topics first)
    const recommendedStudyOrder = topicDistributionWithPct
      .sort((a, b) => (b.avg_difficulty * b.count) - (a.avg_difficulty * a.count))
      .map(t => t.topic_id);

    // Generate study strategy based on actual data
    const hardestTopic = topicDistributionWithPct.sort((a, b) => b.avg_difficulty - a.avg_difficulty)[0];
    const mostFrequentTopic = topicDistributionWithPct.sort((a, b) => b.count - a.count)[0];
    const studyStrategy = `Focus on ${mostFrequentTopic?.name || 'key topics'} (${mostFrequentTopic?.count || 0} questions) and master ${hardestTopic?.name || 'challenging concepts'} (difficulty ${hardestTopic?.avg_difficulty || 3}/5).`;

    return c.json({
      credits_deducted: shouldCharge ? 2 : 0,
      credits_remaining: shouldCharge && chargeResult && chargeResult.ok ? chargeResult.creditsRemaining : null,
      first_week_promo: isFirstWeek,
      analysis: {
        topic_distribution: topicDistributionWithPct.slice(0, 6),
        difficulty_distribution: difficultyDistribution,
        high_value_topics: highValueTopics.length > 0 ? highValueTopics : topicDistributionWithPct.slice(0, 2).map(t => ({
          topic_id: t.topic_id,
          name: t.name,
          avg_points: t.avg_points,
          frequency: 'Often',
        })),
        recommended_study_order: recommendedStudyOrder.slice(0, 5),
        study_strategy: studyStrategy,
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    if (shouldCharge && chargeResult && chargeResult.ok) {
      try {
        await refundCredits(db, userId, 2, 'Analysis generation failed', chargeResult.transactionId);
      } catch (refundError) {
        console.error('Analysis refund failed:', refundError);
      }
    }
    return c.json({ error: 'Failed to generate analysis', details: String(error) }, 500);
  }
});

const SECTION_TO_CHAPTER: Record<string, { chapterId: string; chapterNum: string; chapterName: string; sectionName: string }> = {
  '3.1': { chapterId: 'integration', chapterNum: '3', chapterName: 'Integration', sectionName: 'Integration by Parts' },
  '3.2': { chapterId: 'integration', chapterNum: '3', chapterName: 'Integration', sectionName: 'Trigonometric Integrals' },
  '3.3': { chapterId: 'integration', chapterNum: '3', chapterName: 'Integration', sectionName: 'Trigonometric Substitution' },
  '3.4': { chapterId: 'integration', chapterNum: '3', chapterName: 'Integration', sectionName: 'Partial Fractions' },
  '3.7': { chapterId: 'integration', chapterNum: '3', chapterName: 'Integration', sectionName: 'Improper Integrals' },
  '4.1': { chapterId: 'differential_equations', chapterNum: '4', chapterName: 'Differential Equations', sectionName: 'Directly Integrable DEs' },
  '4.2': { chapterId: 'differential_equations', chapterNum: '4', chapterName: 'Differential Equations', sectionName: 'Separable DEs' },
  '4.5': { chapterId: 'differential_equations', chapterNum: '4', chapterName: 'Differential Equations', sectionName: 'First-Order Linear DEs' },
};

const buildDetailedAnalysisChapters = async (db: D1Database, courseId: string) => {
  const examCountResult = await db.prepare('SELECT COUNT(*) as count FROM exams WHERE course_id = ?').bind(courseId).first<{ count: number }>();
  const totalExams = examCountResult?.count ?? 1;

  const questionsResult = await db.prepare(`
    SELECT q.id, q.section, q.techniques, q.difficulty, q.estimated_time, q.topic_id,
           e.year, e.semester, e.exam_type, q.question_text, q.points
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.course_id = ?
  `).bind(courseId).all();

  const questions = (questionsResult.results ?? []) as any[];
  const chaptersMap = new Map<string, any>();
  const sectionsMap = new Map<string, any>();
  const techniquesMap = new Map<string, any>();

  for (const q of questions) {
    const section = q.section;
    if (!section || !SECTION_TO_CHAPTER[section]) continue;

    const sectionMeta = SECTION_TO_CHAPTER[section];
    const chapterId = sectionMeta.chapterId;

    if (!chaptersMap.has(chapterId)) {
      chaptersMap.set(chapterId, {
        id: chapterId,
        name: sectionMeta.chapterName,
        chapterNum: sectionMeta.chapterNum,
        totalQuestions: 0,
        frequencyScore: 0,
        sections: [],
        sectionIds: new Set(),
      });
    }
    const chapter = chaptersMap.get(chapterId);
    chapter.totalQuestions++;
    chapter.sectionIds.add(section);

    const sectionKey = `${chapterId}_${section}`;
    if (!sectionsMap.has(sectionKey)) {
      const newSection = {
        id: sectionMeta.sectionName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z_]/g, ''),
        name: sectionMeta.sectionName,
        sectionNum: section,
        totalQuestions: 0,
        avgDifficulty: 0,
        avgTime: 0,
        frequency: 0,
        techniques: [],
        techniqueIds: new Set(),
        difficultySum: 0,
        timeSum: 0,
        examIds: new Set(),
      };
      sectionsMap.set(sectionKey, newSection);
      chapter.sections.push(newSection);
    }

    const sectionData = sectionsMap.get(sectionKey);
    sectionData.totalQuestions++;
    sectionData.difficultySum += q.difficulty ?? 3;
    sectionData.timeSum += q.estimated_time ?? 8;
    if (q.year) sectionData.examIds.add(`${q.year}_${q.semester}_${q.exam_type}`);

    let techniques: string[] = [];
    try {
      if (q.techniques) {
        techniques = JSON.parse(q.techniques);
      }
    } catch {
      // Skip malformed techniques.
    }

    for (const techId of techniques) {
      const techKey = `${sectionKey}_${techId}`;
      if (!techniquesMap.has(techKey)) {
        const newTech = {
          id: techId,
          count: 0,
          sampleQuestions: [],
        };
        techniquesMap.set(techKey, newTech);
        sectionData.techniques.push(newTech);
        sectionData.techniqueIds.add(techId);
      }
      const techData = techniquesMap.get(techKey);
      techData.count++;
      if (techData.sampleQuestions.length < 3) {
        techData.sampleQuestions.push({
          id: q.id,
          question_text: q.question_text,
          difficulty: q.difficulty,
          points: q.points,
          year: q.year,
          semester: q.semester,
          exam_type: q.exam_type,
        });
      }
    }
  }

  for (const chapter of chaptersMap.values()) {
    for (const section of chapter.sections) {
      section.avgDifficulty = section.totalQuestions > 0
        ? Math.round((section.difficultySum / section.totalQuestions) * 10) / 10
        : 0;
      section.avgTime = section.totalQuestions > 0
        ? Math.round(section.timeSum / section.totalQuestions)
        : 0;
      section.frequency = Math.min(1, section.examIds.size / totalExams);

      delete section.difficultySum;
      delete section.timeSum;
      delete section.examIds;
      delete section.techniqueIds;
    }

    const sectionFreqs = chapter.sections.map((s: any) => s.frequency);
    chapter.frequencyScore = sectionFreqs.length > 0
      ? Math.round((sectionFreqs.reduce((a: number, b: number) => a + b, 0) / sectionFreqs.length) * 100) / 100
      : 0;

    delete chapter.sectionIds;
  }

  const chapters = Array.from(chaptersMap.values()).sort((a, b) =>
    parseInt(a.chapterNum) - parseInt(b.chapterNum)
  );

  for (const chapter of chapters) {
    chapter.sections.sort((a: any, b: any) =>
      parseFloat(a.sectionNum) - parseFloat(b.sectionNum)
    );
  }

  return chapters;
};

// Detailed Analysis (unified topic analysis hub - costs 2 credits)
app.get('/api/courses/:id/analysis-detailed', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = normalizeCourseId(c.req.param('id'));
  const db = c.env.DB;

  const user = await ensureMonthlyCredits(db, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);

  const entitlementGate = assertEntitled(c, user, {
    creditsNeeded: 2,
    action: 'analysis_detailed',
  });
  if (entitlementGate) return entitlementGate;

  const shouldCharge = !isUnlimitedPlan(user);
  let chargeResult: CreditChargeResult | null = null;
  if (shouldCharge) {
    chargeResult = await chargeCredits(db, userId, 2, 'analysis_detailed', 'Detailed topic analysis');
    if (!chargeResult || !chargeResult.ok) {
      if (chargeResult?.reason === 'insufficient') {
        return insufficientCreditsResponse(c, user, 2, 'analysis_detailed');
      }
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
  }

  try {
    const chapters = await buildDetailedAnalysisChapters(db, courseId);
    return c.json({
      credits_deducted: shouldCharge ? 2 : 0,
      credits_remaining: shouldCharge && chargeResult && chargeResult.ok ? chargeResult.creditsRemaining : null,
      chapters,
    });
  } catch (error) {
    console.error('Detailed analysis error:', error);
    if (shouldCharge && chargeResult && chargeResult.ok) {
      try {
        await refundCredits(db, userId, 2, 'Detailed analysis generation failed', chargeResult.transactionId);
      } catch (refundError) {
        console.error('Detailed analysis refund failed:', refundError);
      }
    }
    return c.json({ error: 'Failed to generate analysis', details: String(error) }, 500);
  }
});

// Public detailed analysis payload (no auth, no credit charge)
app.get('/api/courses/:id/analysis-detailed/public', async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));
  try {
    const chapters = await buildDetailedAnalysisChapters(c.env.DB, courseId);
    return c.json({
      credits_deducted: 0,
      credits_remaining: null,
      chapters,
    });
  } catch (error) {
    console.error('Public detailed analysis error:', error);
    return c.json({ error: 'Failed to generate analysis', details: String(error) }, 500);
  }
});

// Public topics list (no auth) - MUST be before /api/courses/:id/topics
// Only returns topics that have questions
app.get('/api/courses/:id/topics/public', async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));
  const topics = await c.env.DB.prepare(`
    SELECT t.*, COUNT(q.id) as question_count
    FROM topics t
    LEFT JOIN exam_questions q ON t.id = q.topic_id
    WHERE t.course_id = ?
    GROUP BY t.id
    HAVING COUNT(q.id) > 0
    ORDER BY COUNT(q.id) DESC
  `).bind(courseId).all();

  return c.json({ topics: topics.results ?? [] });
});

// Public technique count (no auth) - used for practice UI estimates
const TECHNIQUE_QUERY_ALIASES: Record<string, string[]> = {
  partial_fractions_linear: ['partial_fractions', 'partial_fraction_decomposition'],
  linear_factors: ['partial_fractions', 'partial_fraction_decomposition'],
  irreducible_quadratics: ['partial_fractions', 'partial_fraction_decomposition'],
  repeated_roots: ['partial_fractions', 'partial_fraction_decomposition'],
  polynomial_long_division: ['partial_fractions', 'polynomial_division'],
  initial_value_problem: ['separation_of_variables'],
  implicit_solution: ['separation_of_variables'],
  explicit_solution: ['separation_of_variables'],
  standard_form: ['integrating_factor'],
  variation_of_parameters: ['integrating_factor'],
};

const TECHNIQUE_SECTION_FALLBACK: Record<string, string> = {
  integration_by_parts: '3.1',
  cyclic_integration: '3.1',
  tabular_integration: '3.1',
  trig_identity: '3.2',
  power_reduction: '3.2',
  half_angle: '3.2',
  product_to_sum: '3.2',
  trigonometric_substitution: '3.3',
  inverse_trig: '3.3',
  partial_fractions_linear: '3.4',
  linear_factors: '3.4',
  irreducible_quadratics: '3.4',
  repeated_roots: '3.4',
  polynomial_long_division: '3.4',
  improper_integral_limit: '3.7',
  comparison_test: '3.7',
  limit_comparison: '3.7',
  p_integrals: '3.7',
  direct_integration: '4.1',
  initial_value_problem: '4.1',
  separation_of_variables: '4.2',
  implicit_solution: '4.2',
  explicit_solution: '4.2',
  integrating_factor: '4.5',
  standard_form: '4.5',
  variation_of_parameters: '4.5',
};

const resolveTechniqueTokens = (techniqueId: string): string[] => (
  Array.from(new Set([techniqueId, ...(TECHNIQUE_QUERY_ALIASES[techniqueId] ?? [])]))
);

app.get('/api/courses/:id/techniques/:techniqueId/count', async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));
  const techniqueId = c.req.param('techniqueId');
  const tokens = resolveTechniqueTokens(techniqueId);
  const tokenPredicate = tokens.map(() => 'techniques LIKE ?').join(' OR ');
  const tokenResult = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ? AND (${tokenPredicate})`
  ).bind(courseId, ...tokens.map((token) => `%"${token}"%`)).first<{ count: number }>();

  const tokenCount = tokenResult?.count ?? 0;
  if (tokenCount > 0) {
    return c.json({ count: tokenCount });
  }

  const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
  if (!sectionFallback) {
    return c.json({ count: 0 });
  }

  const sectionResult = await c.env.DB.prepare(
    'SELECT COUNT(*) as count FROM exam_questions WHERE course_id = ? AND section = ?'
  ).bind(courseId, sectionFallback).first<{ count: number }>();

  return c.json({ count: sectionResult?.count ?? 0 });
});

// Authenticated technique-specific practice feed (no credit charge).
// Used by Technique Mastery Phase 3 to avoid template-only local drill solutions.
app.get('/api/courses/:id/techniques/:techniqueId/practice', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = normalizeCourseId(c.req.param('id'));
  const techniqueId = c.req.param('techniqueId');
  const limit = Math.min(8, Math.max(1, Number(c.req.query('limit') ?? 4)));

  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);

  const featureGate = assertFeatureAccess(c, user, 'question_practice');
  if (featureGate) return featureGate;

  const tokens = resolveTechniqueTokens(techniqueId);
  const tokenPredicate = tokens.map(() => 'q.techniques LIKE ?').join(' OR ');

  let result = await c.env.DB.prepare(`
    SELECT
      q.id,
      q.question_text,
      q.solution_steps,
      q.answer,
      q.difficulty,
      q.points,
      q.source_exam_year,
      q.source_exam_type,
      q.topic_id,
      t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE q.course_id = ? AND (${tokenPredicate})
    ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
    LIMIT ?
  `).bind(courseId, ...tokens.map((token) => `%"${token}"%`), limit).all();

  if ((result.results ?? []).length === 0) {
    const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
    if (sectionFallback) {
      result = await c.env.DB.prepare(`
        SELECT
          q.id,
          q.question_text,
          q.solution_steps,
          q.answer,
          q.difficulty,
          q.points,
          q.source_exam_year,
          q.source_exam_type,
          q.topic_id,
          t.name as topic_name
        FROM exam_questions q
        LEFT JOIN topics t ON q.topic_id = t.id
        WHERE q.course_id = ? AND q.section = ?
        ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
        LIMIT ?
      `).bind(courseId, sectionFallback, limit).all();
    }
  }

  return c.json({ questions: normalizeQuestionRows((result.results ?? []) as Record<string, unknown>[]) });
});

// Authenticated technique preview feed used for locked overlays.
// Returns question stems only and intentionally omits full solutions.
app.get('/api/courses/:id/techniques/:techniqueId/practice-preview', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = normalizeCourseId(c.req.param('id'));
  const techniqueId = c.req.param('techniqueId');
  const limit = Math.min(8, Math.max(1, Number(c.req.query('limit') ?? 4)));

  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);

  const tokens = resolveTechniqueTokens(techniqueId);
  const tokenPredicate = tokens.map(() => 'q.techniques LIKE ?').join(' OR ');

  let result = await c.env.DB.prepare(`
    SELECT
      q.id,
      q.question_text,
      q.difficulty,
      q.points,
      q.source_exam_year,
      q.source_exam_type
    FROM exam_questions q
    WHERE q.course_id = ? AND (${tokenPredicate})
    ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
    LIMIT ?
  `).bind(courseId, ...tokens.map((token) => `%"${token}"%`), limit).all();

  if ((result.results ?? []).length === 0) {
    const sectionFallback = TECHNIQUE_SECTION_FALLBACK[techniqueId];
    if (sectionFallback) {
      result = await c.env.DB.prepare(`
        SELECT
          q.id,
          q.question_text,
          q.difficulty,
          q.points,
          q.source_exam_year,
          q.source_exam_type
        FROM exam_questions q
        WHERE q.course_id = ? AND q.section = ?
        ORDER BY q.difficulty ASC, q.source_exam_year DESC, q.id ASC
        LIMIT ?
      `).bind(courseId, sectionFallback, limit).all();
    }
  }

  return c.json({ questions: normalizeQuestionRows((result.results ?? []) as Record<string, unknown>[]) });
});

// Topics (auth required)
app.get('/api/courses/:id/topics', requireAuth, async (c) => {
  const courseId = normalizeCourseId(c.req.param('id'));
  const topics = await c.env.DB.prepare('SELECT * FROM topics WHERE course_id = ?').bind(courseId).all();
  return c.json({ topics: topics.results ?? [] });
});

// Topic detail with full CODEX-compliant analysis (study briefing)
app.get('/api/courses/:courseId/topics/:topicId', requireAuth, async (c) => {
  const courseId = normalizeCourseId(c.req.param('courseId'));
  const topicId = c.req.param('topicId');
  const db = c.env.DB;

  // Get topic info
  const topic = await db.prepare('SELECT * FROM topics WHERE id = ? AND course_id = ?').bind(topicId, courseId).first<any>();
  if (!topic) return c.json({ error: 'Topic not found' }, 404);

  // Get all questions for this topic with exam metadata
  const questionsResult = await db.prepare(`
    SELECT q.*, e.year, e.semester, e.exam_type, e.id as exam_id
    FROM exam_questions q
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.topic_id = ?
    ORDER BY q.difficulty DESC, e.year DESC
  `).bind(topicId).all();

  const questions = (questionsResult.results ?? []) as any[];

  // Get total exam count for frequency calculation
  const examCountResult = await db.prepare('SELECT COUNT(*) as count FROM exams WHERE course_id = ?').bind(courseId).first<{ count: number }>();
  const totalExams = examCountResult?.count ?? 1;

  // Compute stats
  const appearanceCount = questions.length;
  const appearanceRate = appearanceCount / totalExams;
  const lastSeenYear = questions.length > 0 ? Math.max(...questions.map(q => q.year || 2020)) : 2020;
  const currentYear = new Date().getFullYear();
  const recencyScore = lastSeenYear >= currentYear - 1 ? 1.0 : lastSeenYear >= currentYear - 3 ? 0.7 : 0.4;

  // Difficulty distribution
  const difficultyDistribution: Record<string, number> = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  questions.forEach(q => {
    const diff = Math.round(q.difficulty || 3);
    difficultyDistribution[diff.toString()] = (difficultyDistribution[diff.toString()] || 0) + 1;
  });

  // Average stats
  const avgDifficulty = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.difficulty || 3), 0) / questions.length : 3;
  const avgPoints = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.points || 10), 0) / questions.length : 10;
  const avgTime = questions.length > 0 ? questions.reduce((sum, q) => sum + (q.estimated_time || 8), 0) / questions.length : 8;

  // Parse techniques and count frequency
  const techniqueCounts: Record<string, number> = {};
  questions.forEach(q => {
    try {
      const techniques = JSON.parse(q.techniques || '[]');
      techniques.forEach((tech: string) => {
        techniqueCounts[tech] = (techniqueCounts[tech] || 0) + 1;
      });
    } catch {
      // Skip malformed techniques
    }
  });

  const techniques = Object.entries(techniqueCounts)
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count);

  // Detect patterns using regex on question text
  const patterns = detectPatterns(questions, totalExams);

  // Generate question types based on patterns
  const questionTypes = generateQuestionTypes(topicId, patterns);

  // Get 2-3 representative examples
  const examples = questions.slice(0, 3).map(q => ({
    id: q.id,
    question_text: q.question_text,
    difficulty: q.difficulty,
    points: q.points,
    exam: {
      year: q.year,
      semester: q.semester,
      type: q.exam_type,
    },
  }));

  // Get static content for topic
  const staticContent = getTopicStaticContent(topicId);

  // Cross-topic links (topics that co-appear on same exams)
  const crossTopicLinks = await getCrossTopicLinks(db, topicId, questions);

  // Practice recommendation
  const practiceRecommendation = {
    target_questions: Math.min(appearanceCount, 6) || 6,
    focus: patterns.slice(0, 2).map((p: any) => p.name),
    estimated_time_total: Math.round((avgTime || 8) * Math.min(appearanceCount, 6)),
  };

  return c.json({
    topic: {
      id: topicId,
      name: topic.name,
      section: topic.section || '',
      course_id: courseId,
      category: topic.category || 'Topic',
      description: staticContent.description || topic.description || `${topic.name} techniques and applications.`,
    },
    stats: {
      appearance_count: appearanceCount,
      appearance_rate: Math.round(appearanceRate * 100) / 100,
      last_seen_year: lastSeenYear,
      recency_score: recencyScore,
      avg_difficulty: Math.round(avgDifficulty * 10) / 10,
      difficulty_distribution: difficultyDistribution,
      avg_points: Math.round(avgPoints * 10) / 10,
      avg_time_minutes: Math.round(avgTime),
    },
    patterns,
    question_types: questionTypes,
    techniques,
    pitfalls: staticContent.pitfalls || ['Common errors in this topic'],
    examples,
    cross_topic_links: crossTopicLinks,
    study_strategy: staticContent.study_strategy || ['Practice regularly', 'Review solutions', 'Time yourself'],
    practice_recommendation: practiceRecommendation,
    confidence_checklist: staticContent.confidence_checklist || ['Can solve basic problems', 'Can handle variations'],
  });
});

// GET /api/courses/:courseId/topics/:topicId/ibp-types - Get 3-Type IBP content
app.get('/api/courses/:courseId/topics/:topicId/ibp-types', async (c) => {
  const courseId = normalizeCourseId(c.req.param('courseId'));
  const topicId = c.req.param('topicId');

  if (topicId !== 'integration_by_parts') {
    return c.json({ error: '3-Type content only available for IBP' }, 400);
  }

  // Return the curated IBP 3-Type content
  return c.json(IBP_CONTENT);
});

// Question bundle (3 questions for 1 credit)
app.post('/api/questions/bundle', requireAuth, async (c) => {
  const body = await json<{ course_id?: string; topic_id?: string; count?: number }>(c);
  const count = body.count ?? 3;
  const courseId = normalizeCourseId(body.course_id);
  if (!courseId) return c.json({ error: 'Missing course_id' }, 400);

  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const entitlementGate = assertEntitled(c, user, {
    feature: 'question_bundle',
    creditsNeeded: 1,
    action: 'question_bundle',
  });
  if (entitlementGate) return entitlementGate;

  const query = body.topic_id
    ? 'SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id = ? LIMIT ?'
    : 'SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?';
  const stmt = body.topic_id
    ? c.env.DB.prepare(query).bind(courseId, body.topic_id, count)
    : c.env.DB.prepare(query).bind(courseId, count);
  const results = await stmt.all();

  let creditsRemaining: number | null = null;
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(c.env.DB, userId, 1, 'question_view', 'Topic bundle');
    if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
      return insufficientCreditsResponse(c, user, 1, 'question_bundle');
    }
    if (!chargeResult.ok) {
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
    creditsRemaining = chargeResult.creditsRemaining;
  }

  return c.json({
    questions: normalizeQuestionRows((results.results ?? []) as Record<string, unknown>[]),
    credits_remaining: creditsRemaining,
  });
});

// Practice questions (1 credit per question)
app.post('/api/questions/practice', requireAuth, async (c) => {
  const body = await json<{ course_id?: string; topic_ids?: string[]; technique?: string; count?: number }>(c);
  const count = body.count ?? 3;
  const courseId = normalizeCourseId(body.course_id);
  if (!courseId) return c.json({ error: 'Missing course_id' }, 400);

  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const entitlementGate = assertEntitled(c, user, {
    feature: 'question_practice',
    creditsNeeded: count,
    action: 'question_practice',
  });
  if (entitlementGate) return entitlementGate;

  let results;

  // Technique filtering - filter questions where techniques JSON array contains the technique
  if (body.technique) {
    const stmt = c.env.DB.prepare(`
      SELECT q.*, t.name as topic_name
      FROM exam_questions q
      LEFT JOIN topics t ON q.topic_id = t.id
      WHERE q.course_id = ? AND q.techniques LIKE ?
      ORDER BY RANDOM()
      LIMIT ?
    `).bind(courseId, `%"${body.technique}"%`, count);
    results = await stmt.all();
  }
  else if (body.topic_ids && body.topic_ids.length > 0) {
    const placeholders = body.topic_ids.map(() => '?').join(',');
    const stmt = c.env.DB.prepare(
      `SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id IN (${placeholders}) ORDER BY RANDOM() LIMIT ?`
    ).bind(courseId, ...body.topic_ids, count);
    results = await stmt.all();
  } else {
    results = await c.env.DB.prepare('SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? ORDER BY RANDOM() LIMIT ?')
      .bind(courseId, count)
      .all();
  }

  let creditsRemaining: number | null = null;
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(c.env.DB, userId, count, 'question_view', 'Practice questions');
    if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
      return insufficientCreditsResponse(c, user, count, 'question_practice');
    }
    if (!chargeResult.ok) {
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
    creditsRemaining = chargeResult.creditsRemaining;
  }

  return c.json({
    questions: normalizeQuestionRows((results.results ?? []) as Record<string, unknown>[]),
    credits_remaining: creditsRemaining,
  });
});

// Questions list (browse)
app.get('/api/questions', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const featureGate = assertFeatureAccess(c, user, 'question_library');
  if (featureGate) return featureGate;

  const courseId = normalizeCourseId(c.req.query('course_id'));
  if (!courseId) return c.json({ error: 'Missing course_id' }, 400);
  const topicId = c.req.query('topic_id');
  const examId = c.req.query('exam_id');
  const limit = Number(c.req.query('limit') ?? 20);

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

  const query = `
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    WHERE ${whereClauses.join(' AND ')}
    ORDER BY q.source_exam_year DESC, q.question_number ASC, q.id ASC
    LIMIT ?
  `;
  const results = await c.env.DB.prepare(query).bind(...bindValues, limit).all();
  return c.json({ questions: normalizeQuestionRows((results.results ?? []) as Record<string, unknown>[]) });
});

// Single question
app.get('/api/questions/:id', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const featureGate = assertFeatureAccess(c, user, 'question_library');
  if (featureGate) return featureGate;

  const q = await c.env.DB.prepare('SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.id = ?')
    .bind(c.req.param('id'))
    .first();
  if (!q) return c.json({ error: 'Not found' }, 404);
  return c.json({ question: normalizeQuestionRow(q as Record<string, unknown>) });
});}
