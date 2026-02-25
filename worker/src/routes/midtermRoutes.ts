import type { Hono, MiddlewareHandler } from 'hono';
import type { Bindings } from '../index';
import { normalizeQuestionRows } from '../lib/questionPayload';

type AppEnv = {
  Bindings: Bindings;
  Variables: { userId: string };
};

interface MidtermRouteDeps {
  [key: string]: any;
  requireAuth: MiddlewareHandler<AppEnv>;
  json: <T>(c: any) => Promise<T>;
}

const MAX_IN_PROGRESS_MIDTERMS = 3;

export function registerMidtermRoutes(app: Hono<AppEnv>, deps: MidtermRouteDeps): void {
  const {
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
  } = deps;

function normalizeCourseId(raw: string | undefined): string {
  const value = (raw || 'calc2').toLowerCase();
  const aliases: Record<string, string> = {
    mth240: 'calc2',
    'calculus-2': 'calc2',
    calculus2: 'calc2',
  };
  return aliases[value] || value;
}

// Midterm presets configuration
app.get('/api/midterm/presets', async (c) => {
  return c.json({
    presets: [
      {
        id: 'balanced',
        name: 'Balanced Practice',
        description: 'Well-rounded mix covering all areas equally. Great for regular practice sessions.',
        creditCost: 3,
        questionCount: 7,
        estimatedTime: 75,
        difficultyDistribution: { easy: 25, medium: 50, hard: 25 },
        color: 'blueprint-navy'
      },
      {
        id: 'cram',
        name: 'Cram Mode',
        description: 'Quick review focusing on recent material. Shorter, more manageable session.',
        creditCost: 2,
        questionCount: 5,
        estimatedTime: 45,
        difficultyDistribution: { easy: 40, medium: 40, hard: 20 },
        color: 'yellow-500'
      },
      {
        id: 'weakness',
        name: 'Weakness Drill',
        description: 'Focus on sections where you need the most practice. More questions, deeper dive.',
        creditCost: 3,
        questionCount: 10,
        estimatedTime: 90,
        difficultyDistribution: { easy: 20, medium: 50, hard: 30 },
        color: 'stamp-red'
      },
      {
        id: 'technique',
        name: 'Technique Mastery',
        description: 'Drill specific techniques until mastered. Choose the techniques you want to focus on.',
        creditCost: 3,
        questionCount: 8,
        estimatedTime: 60,
        difficultyDistribution: { easy: 30, medium: 50, hard: 20 },
        color: 'purple-500'
      },
      {
        id: 'exam',
        name: 'Exam Simulation',
        description: 'Matches real exam structure across the midterm topics.',
        creditCost: 3,
        questionCount: 7,
        estimatedTime: 90,
        difficultyDistribution: { easy: 20, medium: 50, hard: 30 },
        color: 'green-600'
      },
      {
        id: 'comprehensive',
        name: 'Comprehensive Review',
        description: 'Cover all topics thoroughly. Longer session for deep learning.',
        creditCost: 4,
        questionCount: 10,
        estimatedTime: 120,
        difficultyDistribution: { easy: 25, medium: 50, hard: 25 },
        color: 'indigo-600'
      }
    ]
  });
});

// Practice midterm with configurable weights
app.post('/api/midterm/generate', requireAuth, async (c) => {
  const body = await json<any>(c);
  const courseId = normalizeCourseId(body.course_id);

  // Support both old difficulty param and new config param
  const config = body.config;
  const templateId =
    (typeof config?.id === 'string' && config.id.length > 0 ? config.id : null) ||
    (typeof body.difficulty === 'string' && body.difficulty.length > 0 ? body.difficulty : 'custom');
  const creditCost = resolveMidtermCreditCost(templateId);
  let questionCount = resolveMidtermQuestionCount(templateId, config?.questionCount);

  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  await ensureUserMidtermsTable(c.env.DB);

  const inProgressCountRow = await c.env.DB.prepare(
    `SELECT COUNT(*) as count
     FROM user_midterms
     WHERE user_id = ? AND course_id = ? AND status = 'in_progress'`
  ).bind(userId, courseId).first<{ count: number | string | null }>();

  const inProgressCount = Number(inProgressCountRow?.count ?? 0);
  if (Number.isFinite(inProgressCount) && inProgressCount >= MAX_IN_PROGRESS_MIDTERMS) {
    return c.json(
      {
        error: `You already have ${MAX_IN_PROGRESS_MIDTERMS} midterms in progress. Resume or delete one before creating a new session.`,
        code: 'MIDTERM_IN_PROGRESS_LIMIT',
        max_allowed: MAX_IN_PROGRESS_MIDTERMS,
        current_in_progress: inProgressCount,
      },
      409
    );
  }

  const featureRequirement = getMidtermFeatureRequirement(config, templateId);
  const entitlementGate = assertEntitled(c, user, {
    feature: featureRequirement,
    creditsNeeded: creditCost,
    action: 'midterm_generate',
  });
  if (entitlementGate) return entitlementGate;

  const selectedQuestionIds = Array.from(
    new Set(
      (Array.isArray(body.selected_question_ids) ? body.selected_question_ids : config?.selected_question_ids || [])
        .filter((id: unknown) => typeof id === 'string' && id.length > 0)
    )
  ) as string[];
  const selectedQuestionIdSet = new Set(selectedQuestionIds);

  // Determine difficulty distribution
  const fallbackDist = body.difficulty === 'easy'
    ? { easy: 70, medium: 30, hard: 0 }
    : body.difficulty === 'hard'
      ? { easy: 0, medium: 30, hard: 70 }
      : { easy: 25, medium: 50, hard: 25 };
  const difficultyDistribution = config?.difficultyDistribution || fallbackDist;

  const normalizeDist = (dist: any) => {
    const easy = Math.max(0, dist.easy ?? 0);
    const medium = Math.max(0, dist.medium ?? 0);
    const hard = Math.max(0, dist.hard ?? 0);
    const total = easy + medium + hard || 100;
    return { easy, medium, hard, total };
  };

  const allocateCounts = (total: number, dist: any) => {
    const { easy, medium, hard, total: sum } = normalizeDist(dist);
    const raw = {
      easy: (total * easy) / sum,
      medium: (total * medium) / sum,
      hard: (total * hard) / sum,
    };
    const counts = {
      easy: Math.floor(raw.easy),
      medium: Math.floor(raw.medium),
      hard: Math.floor(raw.hard),
    };
    let remaining = total - (counts.easy + counts.medium + counts.hard);
    const remainders = [
      { key: 'easy', value: raw.easy - counts.easy },
      { key: 'medium', value: raw.medium - counts.medium },
      { key: 'hard', value: raw.hard - counts.hard },
    ].sort((a, b) => b.value - a.value);
    for (let i = 0; i < remaining; i++) {
      const key = remainders[i % remainders.length].key as 'easy' | 'medium' | 'hard';
      counts[key] += 1;
    }
    return counts;
  };

  const parseTechniques = (raw: any): string[] => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  // Fetch candidates with filters (no difficulty filter yet)
  const filters = config?.filters || {};
  const includeSections = config?.sections || filters.includeSections || [];
  const focusTechniques = filters.focusTechniques || [];
  const excludeTechniques = filters.excludeTechniques || [];
  const minExamFrequency = filters.minExamFrequency ?? 0;
  const examId = typeof config?.examId === 'string' && config.examId.length > 0
    ? config.examId
    : null;
  const examIds = Array.from(
    new Set(
      (Array.isArray(config?.examIds) ? config.examIds : [])
        .filter((id: unknown) => typeof id === 'string' && id.length > 0)
    )
  ) as string[];

  const persistMidtermSession = async (
    midtermId: string,
    questionIds: string[],
    templateType: string,
    configPayload: any
  ) => {
    const now = nowTs();
    await c.env.DB.prepare(
      `INSERT INTO user_midterms (
        id, user_id, course_id, name, template_type, config_json, question_ids,
        current_question_index, time_spent_seconds, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      midtermId,
      userId,
      courseId,
      configPayload?.name || templateType,
      templateType,
      JSON.stringify(configPayload || {}),
      JSON.stringify(questionIds),
      0,
      0,
      'in_progress',
      now,
      now
    ).run();
  };

  // If examId(s) are provided, fetch questions from those specific exams.
  const requestedExamIds = examId ? Array.from(new Set([...examIds, examId])) : examIds;
  if (requestedExamIds.length > 0) {
    const examPlaceholders = requestedExamIds.map(() => '?').join(',');
    const examQuestions = await c.env.DB.prepare(
      `SELECT q.*, t.name as topic_name
       FROM exam_questions q
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE q.course_id = ? AND q.exam_id IN (${examPlaceholders})
       ORDER BY q.source_exam_year DESC, q.source_exam_type ASC, q.question_number ASC`
    ).bind(courseId, ...requestedExamIds).all();

    let candidates = (examQuestions.results || []) as any[];
    if (candidates.length === 0) {
      return c.json({ error: 'No questions found for this exam' }, 404);
    }

    if (selectedQuestionIdSet.size > 0) {
      const byId = new Map(candidates.map((candidate: any) => [candidate.id, candidate]));
      candidates = selectedQuestionIds.map((id) => byId.get(id)).filter(Boolean);
      if (candidates.length === 0) {
        return c.json({ error: 'Selected questions were not found for this exam' }, 400);
      }
    }

    const questions = normalizeQuestionRows(candidates.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      solution_steps: q.solution_steps,
      answer: q.answer,
      section: q.section,
      topic_id: q.topic_id,
      topic_name: q.topic_name,
      difficulty: q.difficulty,
      points: q.points,
      source_exam_year: q.source_exam_year,
      source_exam_type: q.source_exam_type,
    })) as Record<string, unknown>[]);

    const midtermId = generateId();
    const templateType = config?.id || body.difficulty || 'exam';
    const resolvedConfig = {
      ...(config || {}),
      examId,
      examIds: requestedExamIds,
      selected_question_ids: selectedQuestionIds,
      questionCount: questions.length,
    };

    try {
      await persistMidtermSession(midtermId, questions.map((q) => String(q.id ?? '')), templateType, resolvedConfig);
    } catch (error) {
      console.error('Failed to persist full-exam midterm session', error);
      return c.json({ error: 'Unable to save this midterm session' }, 500);
    }

    let creditsRemaining: number | null = null;
    if (!isUnlimitedPlan(user)) {
      const chargeResult = await chargeCredits(
        c.env.DB,
        userId,
        creditCost,
        'midterm',
        config?.name || `Full exam: ${requestedExamIds.join(', ')}`
      );

      if (!chargeResult.ok) {
        await c.env.DB.prepare('DELETE FROM user_midterms WHERE id = ? AND user_id = ?')
          .bind(midtermId, userId)
          .run();
      }

      if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
        return insufficientCreditsResponse(c, user, creditCost, 'midterm_generate');
      }
      if (!chargeResult.ok) {
        return c.json({ error: 'Unable to charge credits right now' }, 500);
      }
      creditsRemaining = chargeResult.creditsRemaining;
    }

    return c.json({
      questions,
      midterm_id: midtermId,
      credits_remaining: creditsRemaining,
    });
  }

  let query = `
    SELECT q.*, t.name as topic_name
    FROM exam_questions q
    LEFT JOIN topics t ON q.topic_id = t.id
    LEFT JOIN exams e ON q.exam_id = e.id
    WHERE q.course_id = ?
      AND (
        LOWER(COALESCE(q.source_exam_type, '')) LIKE '%midterm%'
        OR LOWER(COALESCE(e.exam_type, '')) LIKE '%midterm%'
      )
  `;
  const queryParams: any[] = [courseId];

  if (includeSections && includeSections.length > 0) {
    const sectionPlaceholders = includeSections.map(() => '?').join(',');
    query += ` AND q.section IN (${sectionPlaceholders})`;
    queryParams.push(...includeSections);
  }

  const allQuestions = await c.env.DB.prepare(query).bind(...queryParams).all();
  let candidates = (allQuestions.results || []) as any[];

  if (candidates.length === 0) {
    return c.json({ error: 'No midterm exam-bank questions available for this course' }, 404);
  }

  if (focusTechniques.length > 0) {
    candidates = candidates.filter(q => {
      const techs = parseTechniques(q.techniques);
      return techs.some((t) => focusTechniques.includes(t));
    });
  }

  if (excludeTechniques.length > 0) {
    candidates = candidates.filter(q => {
      const techs = parseTechniques(q.techniques);
      return !techs.some((t) => excludeTechniques.includes(t));
    });
  }

  // Exam-bank rows do not persist frequency_score; approximate "frequency" from
  // repeated canonical forms (fallback to topic+section when canonical form is missing).
  if (minExamFrequency > 0 && candidates.length > 0) {
    const signatureFor = (q: any): string =>
      (q.canonical_form && String(q.canonical_form).trim()) ||
      `${q.topic_id || 'unknown'}|${q.section || 'unknown'}`;

    const counts = new Map<string, number>();
    for (const q of candidates) {
      const sig = signatureFor(q);
      counts.set(sig, (counts.get(sig) ?? 0) + 1);
    }

    const total = candidates.length;
    candidates = candidates.filter((q) => {
      const sig = signatureFor(q);
      const ratio = (counts.get(sig) ?? 0) / total;
      return ratio >= minExamFrequency;
    });
  }

  let selectedQuestions: any[] = [];
  if (selectedQuestionIdSet.size > 0) {
    const byId = new Map(candidates.map((candidate: any) => [candidate.id, candidate]));
    selectedQuestions = selectedQuestionIds.map((id) => byId.get(id)).filter(Boolean);
    if (selectedQuestions.length === 0) {
      return c.json({ error: 'Selected questions were not found for this course' }, 400);
    }
    questionCount = selectedQuestions.length;
  } else {
    const computeScore = (q: any) => {
      if (!config?.weights) return Math.random() * 0.01;
      let score = 0;
      const year = q.source_exam_year || 2015;
      if (year >= 2024) score += config.weights.recency * 1.0;
      else if (year >= 2020) score += config.weights.recency * 0.5;
      else score += config.weights.recency * 0.25;
      if (q.canonical_form && q.canonical_form.length > 10) score += config.weights.repetition * 0.7;
      score += config.weights.coverage * 0.5;
      score += config.weights.difficulty * (1 - Math.abs(q.difficulty - 3) / 5);
      return score + Math.random() * 0.01;
    };

    const scored = candidates.map((q) => ({ ...q, _score: computeScore(q) }));
    const counts = allocateCounts(questionCount, difficultyDistribution);

    const byBucket = {
      easy: scored.filter((q) => (q.difficulty ?? 3) <= 2),
      medium: scored.filter((q) => (q.difficulty ?? 3) === 3),
      hard: scored.filter((q) => (q.difficulty ?? 3) >= 4),
    };

    const selectedIds = new Set<string>();
    const pickFrom = (list: any[], n: number) => {
      const available = list.filter((q) => !selectedIds.has(q.id)).sort((a, b) => b._score - a._score);
      const chosen = available.slice(0, n);
      chosen.forEach((q) => selectedIds.add(q.id));
      return chosen;
    };

    selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.easy, counts.easy));
    selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.medium, counts.medium));
    selectedQuestions = selectedQuestions.concat(pickFrom(byBucket.hard, counts.hard));

    if (selectedQuestions.length < questionCount) {
      const remaining = scored.filter((q) => !selectedIds.has(q.id)).sort((a, b) => b._score - a._score);
      selectedQuestions = selectedQuestions.concat(remaining.slice(0, questionCount - selectedQuestions.length));
    }
  }

  // Generate midterm ID
  const midtermId = crypto.randomUUID();

  // Save for resume/progress tracking
  try {
    await persistMidtermSession(
      midtermId,
      selectedQuestions.map((q) => q.id),
      config?.id || body.difficulty || 'custom',
      {
        ...(config || { id: body.difficulty || 'custom' }),
        selected_question_ids: selectedQuestionIds,
        questionCount,
      }
    );
  } catch (error) {
    console.error('Failed to persist midterm session', error);
    return c.json({ error: 'Unable to save this midterm session' }, 500);
  }

  let creditsRemaining: number | null = null;
  if (!isUnlimitedPlan(user)) {
    const chargeResult = await chargeCredits(
      c.env.DB,
      userId,
      creditCost,
      'midterm',
      config?.name || `Midterm ${body.difficulty || 'custom'}`
    );
    if (!chargeResult.ok) {
      await c.env.DB.prepare('DELETE FROM user_midterms WHERE id = ? AND user_id = ?')
        .bind(midtermId, userId)
        .run();
    }
    if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
      return insufficientCreditsResponse(c, user, creditCost, 'midterm_generate');
    }
    if (!chargeResult.ok) {
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
    creditsRemaining = chargeResult.creditsRemaining;
  }

  return c.json({
    midterm_id: midtermId,
    questions: normalizeQuestionRows(selectedQuestions as Record<string, unknown>[]),
    config: config || { id: body.difficulty || 'custom', name: body.difficulty || 'Custom' },
    credits_remaining: isUnlimitedPlan(user) ? null : creditsRemaining,
  });
});

app.get('/api/midterm/saved', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = normalizeCourseId(c.req.query('course_id') || 'calc2');
  const status = c.req.query('status') || 'in_progress';
  const limit = Math.min(50, Math.max(1, Number(c.req.query('limit') || 20)));

  try {
    await ensureUserMidtermsTable(c.env.DB);
    const result = await c.env.DB.prepare(
      `SELECT id, template_type, question_ids, current_question_index, time_spent_seconds, status, created_at, updated_at
       FROM user_midterms
       WHERE user_id = ? AND course_id = ? AND status = ?
       ORDER BY updated_at DESC
       LIMIT ?`
    ).bind(userId, courseId, status, limit).all();

    const sessions = (result.results ?? []).map((row: any) => {
      let questionIds: string[] = [];
      try {
        questionIds = JSON.parse(row.question_ids || '[]');
      } catch {
        questionIds = [];
      }
      return {
        id: row.id,
        template_type: row.template_type,
        question_count: questionIds.length,
        current_question_index: row.current_question_index ?? 0,
        time_spent_seconds: row.time_spent_seconds ?? 0,
        status: row.status ?? 'in_progress',
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    });

    return c.json({ sessions });
  } catch (error) {
    console.error('Failed to load saved midterm sessions', error);
    return c.json({ sessions: [] });
  }
});

app.get('/api/midterm/:id', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const midtermId = c.req.param('id');

  try {
    await ensureUserMidtermsTable(c.env.DB);
    const session = await c.env.DB.prepare(
      `SELECT id, template_type, config_json, question_ids, current_question_index, time_spent_seconds, status
       FROM user_midterms
       WHERE id = ? AND user_id = ?`
    ).bind(midtermId, userId).first<any>();

    if (!session) return c.json({ error: 'Midterm not found' }, 404);

    let questionIds: string[] = [];
    try {
      questionIds = JSON.parse(session.question_ids || '[]');
    } catch {
      questionIds = [];
    }

    if (questionIds.length === 0) {
      return c.json({
        session: {
          id: session.id,
          template_type: session.template_type,
          current_question_index: session.current_question_index ?? 0,
          time_spent_seconds: session.time_spent_seconds ?? 0,
          status: session.status ?? 'in_progress',
        },
        questions: [],
      });
    }

    const placeholders = questionIds.map(() => '?').join(',');
    const result = await c.env.DB.prepare(
      `SELECT q.*, t.name as topic_name
       FROM exam_questions q
       LEFT JOIN topics t ON q.topic_id = t.id
       WHERE q.id IN (${placeholders})`
    ).bind(...questionIds).all();

    const byId = new Map<string, any>();
    (result.results ?? []).forEach((q: any) => byId.set(q.id, q));
    const orderedQuestions = questionIds.map((id) => byId.get(id)).filter(Boolean);

    return c.json({
      session: {
        id: session.id,
        template_type: session.template_type,
        config: session.config_json ? JSON.parse(session.config_json) : null,
        current_question_index: session.current_question_index ?? 0,
        time_spent_seconds: session.time_spent_seconds ?? 0,
        status: session.status ?? 'in_progress',
      },
      questions: orderedQuestions,
    });
  } catch (error) {
    console.error('Failed to load saved midterm detail', error);
    return c.json({ error: 'Unable to load saved midterm' }, 500);
  }
});

app.post('/api/midterm/:id/progress', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const midtermId = c.req.param('id');
  const body = await json<any>(c);

  try {
    await ensureUserMidtermsTable(c.env.DB);
    const updates: string[] = [];
    const params: any[] = [];

    if (typeof body.current_question_index === 'number') {
      updates.push('current_question_index = ?');
      params.push(Math.max(0, body.current_question_index));
    }
    if (typeof body.time_spent_seconds === 'number') {
      updates.push('time_spent_seconds = ?');
      params.push(Math.max(0, body.time_spent_seconds));
    }
    if (body.status && ['in_progress', 'completed', 'abandoned'].includes(body.status)) {
      updates.push('status = ?');
      params.push(body.status);
      if (body.status === 'completed') {
        updates.push('completed_at = ?');
        params.push(nowTs());
      }
    }

    updates.push('updated_at = ?');
    params.push(nowTs());

    if (updates.length === 1) {
      return c.json({ success: true });
    }

    params.push(midtermId, userId);
    const res = await c.env.DB.prepare(
      `UPDATE user_midterms
       SET ${updates.join(', ')}
       WHERE id = ? AND user_id = ?`
    ).bind(...params).run();

    return c.json({ success: true, updated: res.success });
  } catch (error) {
    console.error('Failed to save midterm progress', error);
    return c.json({ error: 'Unable to save progress' }, 500);
  }
});

app.post('/api/midterm/:id/delete', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const midtermId = c.req.param('id');

  try {
    await ensureUserMidtermsTable(c.env.DB);
    await c.env.DB.prepare(
      `DELETE FROM user_midterms WHERE id = ? AND user_id = ?`
    ).bind(midtermId, userId).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Failed to delete midterm', error);
    return c.json({ error: 'Unable to delete midterm' }, 500);
  }
});}
