import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { poweredBy } from 'hono/powered-by';
import { deleteCookie } from 'hono/cookie';

// Curated topic content
import IBP_CONTENT from './data/ibp-content.json';
import { PATTERN_WORKBENCH_SEED } from './data/patternWorkbenchSeed';

// Type definitions for Cloudflare D1 binding
export type Bindings = {
  DB: D1Database;
  ENVIRONMENT: string;
  JWT_SECRET: string;
  ADMIN_API_KEY?: string; // Set via: wrangler secret put ADMIN_API_KEY (production)
  STRIPE_SECRET_KEY: string; // Set via: wrangler secret put STRIPE_SECRET_KEY
  STRIPE_WEBHOOK_SECRET: string; // Set via: wrangler secret put STRIPE_WEBHOOK_SECRET
  STRIPE_PRICE_ID_STARTER?: string; // Set via: wrangler secret put STRIPE_PRICE_ID_STARTER
  STRIPE_PRICE_ID_UNLIMITED?: string; // Set via: wrangler secret put STRIPE_PRICE_ID_UNLIMITED
  RESEND_API_KEY: string; // Set via: wrangler secret put RESEND_API_KEY
  RESEND_FROM_EMAIL: string; // Set via: wrangler secret put RESEND_FROM_EMAIL (default: noreply@arkived.org)
  ASSETS: Fetcher;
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

const app = new Hono<{ Bindings: Bindings, Variables: { userId: string } }>();

const PLAN_CREDITS = {
  free: 5,
  starter: 25,
  unlimited: 999,
} as const;

const FREE_FEATURE_WINDOW_SECONDS = 30 * 24 * 60 * 60;
const FREE_FEATURE_LIMIT = 3;
type FeatureUsageType = 'technique' | 'pattern';

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// Helper to generate unique IDs
function generateId(): string {
  return crypto.randomUUID();
}

// Helper to generate referral code
function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

async function generateUniqueReferralCode(db: D1Database): Promise<string> {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const code = generateReferralCode();
    const existing = await db.prepare('SELECT id FROM users WHERE referral_code = ? LIMIT 1')
      .bind(code)
      .first<{ id: string }>();
    if (!existing) return code;
  }

  throw new Error('Failed to generate unique referral code');
}

function isReferralCodeUniqueConstraintError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '');
  const normalized = message.toLowerCase();
  return normalized.includes('unique') && normalized.includes('referral_code');
}

// Helper to log credit transactions
async function logCreditTransaction(
  db: D1Database,
  userId: string,
  amount: number,
  type: string,
  description: string
): Promise<void> {
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    generateId(),
    userId,
    amount,
    type,
    description,
    nowTs()
  ).run();
}

async function ensurePatternWorkbenchTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS pattern_workbench_patterns (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      canonical_form_latex TEXT NOT NULL,
      identification_signal TEXT NOT NULL,
      frequency TEXT NOT NULL,
      strategy_json TEXT NOT NULL,
      exam_references_json TEXT NOT NULL,
      related_techniques_json TEXT NOT NULL,
      workbench_json TEXT,
      variant_drills_json TEXT,
      source_meta_json TEXT NOT NULL,
      tutor_json TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
  const addColumn = async (columnSql: string) => {
    try {
      await db.prepare(`ALTER TABLE pattern_workbench_patterns ADD COLUMN ${columnSql}`).run();
    } catch {
      // Column already exists.
    }
  };
  await addColumn('workbench_json TEXT');
  await addColumn('variant_drills_json TEXT');
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id)`).run();
}

async function ensurePasswordResetTokensTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)`).run();
}

async function ensurePasswordChangeCodesTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS password_change_codes (
      user_id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_password_change_codes_created_at ON password_change_codes(created_at)`).run();
}

async function ensureSignupVerificationTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS signup_verification_codes (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_signup_verification_created_at ON signup_verification_codes(created_at)`).run();
}

async function ensureLoginRateLimitTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS login_rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL,
      blocked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)`).run();
}

async function ensureTechniqueMasteryTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_technique_mastery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      technique_id TEXT NOT NULL,
      technique_name TEXT NOT NULL,
      mastery_status INTEGER DEFAULT 0,
      recognition_score INTEGER DEFAULT 0,
      algorithm_score INTEGER DEFAULT 0,
      practice_accuracy INTEGER DEFAULT 0,
      overall_score INTEGER DEFAULT 0,
      time_spent_minutes INTEGER DEFAULT 0,
      completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, technique_id)
    )
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_user_technique_mastery_user
    ON user_technique_mastery(user_id, completed_at DESC)
  `).run();
}

async function ensureUserMidtermsTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS user_midterms (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      name TEXT,
      template_type TEXT,
      config_json TEXT,
      question_ids TEXT NOT NULL DEFAULT '[]',
      current_question_index INTEGER DEFAULT 0,
      time_spent_seconds INTEGER DEFAULT 0,
      status TEXT DEFAULT 'in_progress',
      completed_at INTEGER,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();

  const addColumn = async (column: string) => {
    try {
      await db.prepare(`ALTER TABLE user_midterms ADD COLUMN ${column}`).run();
    } catch {
      // ignore if column already exists
    }
  };

  await addColumn('name TEXT');
  await addColumn('template_type TEXT');
  await addColumn('config_json TEXT');
  await addColumn('question_ids TEXT DEFAULT "[]"');
  await addColumn('current_question_index INTEGER DEFAULT 0');
  await addColumn('time_spent_seconds INTEGER DEFAULT 0');
  await addColumn('status TEXT DEFAULT "in_progress"');
  await addColumn('completed_at INTEGER');
  await addColumn('created_at INTEGER');
  await addColumn('updated_at INTEGER');

  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_midterms_user_course_status ON user_midterms(user_id, course_id, status)`).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_user_midterms_updated_at ON user_midterms(updated_at DESC)`).run();
}

async function ensureFeatureUsageTable(db: D1Database): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS feature_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      feature_type TEXT NOT NULL CHECK(feature_type IN ('technique', 'pattern')),
      feature_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_created
    ON feature_usage(user_id, feature_type, created_at)
  `).run();
  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_feature
    ON feature_usage(user_id, feature_type, feature_id)
  `).run();
}

async function getDistinctFeatureUsageCount(
  db: D1Database,
  userId: string,
  featureType: FeatureUsageType,
  sinceTs: number
): Promise<number> {
  const row = await db.prepare(`
    SELECT COUNT(*) as count
    FROM (
      SELECT feature_id
      FROM feature_usage
      WHERE user_id = ? AND feature_type = ? AND created_at >= ?
      GROUP BY feature_id
    )
  `).bind(userId, featureType, sinceTs).first<{ count: number }>();
  return Number(row?.count ?? 0);
}

async function hasUsedFeatureInWindow(
  db: D1Database,
  userId: string,
  featureType: FeatureUsageType,
  featureId: string,
  sinceTs: number
): Promise<boolean> {
  const row = await db.prepare(`
    SELECT 1 as found
    FROM feature_usage
    WHERE user_id = ? AND feature_type = ? AND feature_id = ? AND created_at >= ?
    LIMIT 1
  `).bind(userId, featureType, featureId, sinceTs).first<{ found: number }>();
  return Boolean(row?.found);
}

const CORS_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5175',
  'http://localhost:5176',
  'http://127.0.0.1:5176',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'http://localhost:4174',
  'http://127.0.0.1:4174',
  'http://localhost:4175',
  'http://127.0.0.1:4175',
  'https://arkived.org',
  'https://www.arkived.org',
  'https://arkived.clawdbotinstaller.workers.dev',
  'https://staging.arkived.org',
] as const;

function toPatternWorkbenchDto(row: PatternWorkbenchRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    canonical_form_latex: row.canonical_form_latex,
    identification_signal: row.identification_signal,
    frequency: row.frequency,
    strategy: safeParseJson<Record<string, string>>(row.strategy_json, {}),
    exam_references: safeParseJson<string[]>(row.exam_references_json, []),
    related_techniques: safeParseJson<string[]>(row.related_techniques_json, []),
    workbench: safeParseJson<Record<string, unknown>>(row.workbench_json, {}),
    variant_drills: safeParseJson<Record<string, unknown>[]>(row.variant_drills_json, []),
    source_meta: safeParseJson<Record<string, unknown>>(row.source_meta_json, {}),
    tutor: safeParseJson<Record<string, unknown> | null>(row.tutor_json, null),
    updated_at: row.updated_at,
  };
}

type PatternWorkbenchSeedRecord = {
  id: string;
  name: string;
  description: string;
  canonical_form_latex: string;
  identification_signal: string;
  frequency: string;
  strategy?: Record<string, unknown>;
  exam_references?: string[];
  related_techniques?: string[];
  workbench?: Record<string, unknown>;
  variant_drills?: Record<string, unknown>[];
  source_meta?: Record<string, unknown>;
  tutor?: Record<string, unknown> | null;
};

async function seedPatternWorkbenchCatalog(db: D1Database, courseId = 'calc2'): Promise<number> {
  await ensurePatternWorkbenchTable(db);
  const seedPatterns = PATTERN_WORKBENCH_SEED as PatternWorkbenchSeedRecord[];
  for (const pattern of seedPatterns) {
    await db.prepare(`
      INSERT OR REPLACE INTO pattern_workbench_patterns (
        id,
        course_id,
        name,
        description,
        canonical_form_latex,
        identification_signal,
        frequency,
        strategy_json,
        exam_references_json,
        related_techniques_json,
        workbench_json,
        variant_drills_json,
        source_meta_json,
        tutor_json,
        updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).bind(
      pattern.id,
      courseId,
      pattern.name,
      pattern.description,
      pattern.canonical_form_latex,
      pattern.identification_signal,
      pattern.frequency,
      JSON.stringify(pattern.strategy ?? {}),
      JSON.stringify(pattern.exam_references ?? []),
      JSON.stringify(pattern.related_techniques ?? []),
      JSON.stringify(pattern.workbench ?? {}),
      JSON.stringify(pattern.variant_drills ?? []),
      JSON.stringify(pattern.source_meta ?? {}),
      JSON.stringify(pattern.tutor ?? null),
    ).run();
  }
  return seedPatterns.length;
}

async function ensurePatternWorkbenchSeeded(db: D1Database, courseId = 'calc2'): Promise<void> {
  await ensurePatternWorkbenchTable(db);
  const countRow = await db.prepare(
    'SELECT COUNT(*) as count FROM pattern_workbench_patterns WHERE course_id = ?'
  ).bind(courseId).first<{ count: number }>();
  const seededCount = countRow?.count ?? 0;
  const readyRow = await db.prepare(
    `SELECT COUNT(*) as count
     FROM pattern_workbench_patterns
     WHERE course_id = ?
       AND workbench_json IS NOT NULL
       AND TRIM(workbench_json) != ''`
  ).bind(courseId).first<{ count: number }>();
  const readyCount = readyRow?.count ?? 0;
  if (seededCount === 0 || readyCount < PATTERN_WORKBENCH_SEED.length) {
    await seedPatternWorkbenchCatalog(db, courseId);
  }
}

// Security headers middleware
app.use('*', async (c, next) => {
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  await next();
});

// Middleware
app.use('*', logger());
app.use('*', poweredBy());
app.use('*', cors({
  origin: [...CORS_ALLOWED_ORIGINS],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'x-admin-key'],
  credentials: true,
}));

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
  const courseId = c.req.query('course_id') || 'calc2';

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
  const courseId = c.req.query('course_id') || 'calc2';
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

  return c.json({ questions: results.results ?? [] });
});

// Public pattern workbench catalog (no auth required)
app.get('/api/pattern-workbench/patterns', async (c) => {
  const courseId = c.req.query('course_id') || 'calc2';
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
  const courseId = c.req.query('course_id') || 'calc2';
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
    questions: questionsResult.results ?? [],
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
});

const json = async <T>(c: any): Promise<T> => {
  try {
    return await c.req.json();
  } catch {
    return {} as T;
  }
};

const getAuthToken = (c: any): string | null => {
  const header = c.req.header('Authorization');
  if (!header) return null;
  const [type, token] = header.split(' ');
  if (type !== 'Bearer' || !token) return null;
  return token;
};

const nowTs = () => Math.floor(Date.now() / 1000);

const toHex = (bytes: Uint8Array) => Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
const fromHex = (hex: string) => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
};

const hashPassword = async (password: string, salt?: Uint8Array) => {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const saltBytes = salt ?? crypto.getRandomValues(new Uint8Array(16));
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100_000, hash: 'SHA-256' },
    baseKey,
    256
  );
  return { saltHex: toHex(saltBytes), hashHex: toHex(new Uint8Array(bits)) };
};

const verifyPassword = async (password: string, stored: string) => {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;
  const { hashHex: computed } = await hashPassword(password, fromHex(saltHex));
  return computed === hashHex;
};

const PASSWORD_MIN_LENGTH = 8;
const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;
const LOGIN_RATE_LIMIT_WINDOW_SECONDS = 60;
const LOGIN_RATE_LIMIT_BLOCK_SECONDS = 60;

const validatePassword = (password: string): string | null => {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number';
  }
  return null;
};

const generateSecureToken = (size = 32) => {
  return toHex(crypto.getRandomValues(new Uint8Array(size)));
};

const sha256Hex = async (value: string) => {
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return toHex(new Uint8Array(hash));
};

const getRequestOrigin = (c: any) => {
  const originHeader = c.req.header('origin');
  if (originHeader) return originHeader;
  const url = new URL(c.req.url);
  return `${url.protocol}//${url.host}`;
};

const getClientIp = (c: any) => {
  const cfIp = c.req.header('CF-Connecting-IP');
  if (cfIp) return cfIp;
  const forwarded = c.req.header('X-Forwarded-For');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
};

const getLoginRateLimitKey = async (c: any, email: string) => {
  const ip = getClientIp(c);
  return sha256Hex(`${email}|${ip}`);
};

const checkLoginRateLimit = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start, blocked_until
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first<{ attempts: number; window_start: number; blocked_until: number }>();

  if (!row) return { limited: false, retryAfterSeconds: 0 };

  if (row.blocked_until > now) {
    return { limited: true, retryAfterSeconds: row.blocked_until - now };
  }

  if (row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS <= now) {
    await db.prepare(`
      UPDATE login_rate_limits
      SET attempts = 0, window_start = ?, blocked_until = 0, updated_at = ?
      WHERE key = ?
    `).bind(now, now, key).run();
  }

  return { limited: false, retryAfterSeconds: 0 };
};

const recordLoginFailure = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  const now = nowTs();
  const row = await db.prepare(`
    SELECT attempts, window_start
    FROM login_rate_limits
    WHERE key = ?
  `).bind(key).first<{ attempts: number; window_start: number }>();

  let attempts = 0;
  let windowStart = now;
  if (row && row.window_start + LOGIN_RATE_LIMIT_WINDOW_SECONDS > now) {
    attempts = row.attempts;
    windowStart = row.window_start;
  }
  attempts += 1;

  const blockedUntil = attempts >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS
    ? now + LOGIN_RATE_LIMIT_BLOCK_SECONDS
    : 0;

  await db.prepare(`
    INSERT INTO login_rate_limits (key, attempts, window_start, blocked_until, updated_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      attempts = excluded.attempts,
      window_start = excluded.window_start,
      blocked_until = excluded.blocked_until,
      updated_at = excluded.updated_at
  `).bind(key, attempts, windowStart, blockedUntil, now).run();

  return blockedUntil > now ? blockedUntil - now : 0;
};

const clearLoginRateLimit = async (db: D1Database, key: string) => {
  await ensureLoginRateLimitTable(db);
  await db.prepare('DELETE FROM login_rate_limits WHERE key = ?').bind(key).run();
};

const TRUSTED_ORIGIN_HOSTS = new Set([
  'localhost:5173',
  '127.0.0.1:5173',
  'localhost:5174',
  '127.0.0.1:5174',
  'localhost:5175',
  '127.0.0.1:5175',
  'localhost:5176',
  '127.0.0.1:5176',
  'localhost:5180',
  '127.0.0.1:5180',
  'localhost:4173',
  '127.0.0.1:4173',
  'localhost:4174',
  '127.0.0.1:4174',
  'localhost:4175',
  '127.0.0.1:4175',
  'arkived.org',
  'www.arkived.org',
  'arkived.clawdbotinstaller.workers.dev',
  'staging.arkived.org',
]);

const isTrustedOrigin = (c: any) => {
  const origin = c.req.header('origin');
  if (!origin) return true;
  try {
    const requestUrl = new URL(c.req.url);
    const originUrl = new URL(origin);
    if (originUrl.origin === `${requestUrl.protocol}//${requestUrl.host}`) return true;
    return TRUSTED_ORIGIN_HOSTS.has(originUrl.host);
  } catch {
    return false;
  }
};

type SendEmailInput = {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  html: string;
  text: string;
};

const sendEmailViaResend = async (input: SendEmailInput) => {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Resend request failed (${response.status}): ${errorText}`);
  }
};

const getResendFromAddress = (env: Bindings): string => {
  return env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
};

type StripeFormValue = string | number | boolean | string[] | undefined;

const encodeStripeFormBody = (values: Record<string, StripeFormValue>) => {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined) return;
    params.append(key, String(value));
  });
  return params.toString();
};

const stripeApiRequest = async <T>(
  secretKey: string,
  method: 'GET' | 'POST' | 'DELETE',
  path: string,
  formValues?: Record<string, StripeFormValue>
): Promise<T> => {
  const hasBody = Boolean(formValues && Object.keys(formValues).length > 0);
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      ...(hasBody ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: hasBody ? encodeStripeFormBody(formValues as Record<string, StripeFormValue>) : undefined,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Stripe API request failed (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<T>;
};

const verifyStripeWebhookSignature = async (signatureHeader: string, rawBody: string, webhookSecret: string) => {
  const pairs = signatureHeader.split(',').map((segment) => segment.trim().split('='));
  let timestamp: string | null = null;
  let signatureV1: string | null = null;

  for (const [key, value] of pairs) {
    if (key === 't') timestamp = value;
    if (key === 'v1') signatureV1 = value;
  }

  if (!timestamp || !signatureV1) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signedPayload));
  const expectedSignature = toHex(new Uint8Array(digest));

  if (expectedSignature.length !== signatureV1.length) return false;
  let mismatch = 0;
  for (let i = 0; i < expectedSignature.length; i++) {
    mismatch |= expectedSignature.charCodeAt(i) ^ signatureV1.charCodeAt(i);
  }

  const webhookTimestamp = Number(timestamp);
  const fresh = Number.isFinite(webhookTimestamp) && Math.abs(nowTs() - webhookTimestamp) <= 300;
  return mismatch === 0 && fresh;
};

const setUserUnlimitedPlan = async (
  db: D1Database,
  userId: string,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 1,
      plan = 'unlimited',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = ?,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    PLAN_CREDITS.unlimited,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs() + 30 * 24 * 3600,
    nowTs(),
    userId
  ).run();

  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    'subscription_activated',
    opts?.source || 'Unlimited subscription activated',
    nowTs()
  ).run();
};

const setUserStarterPlan = async (
  db: D1Database,
  userId: string,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'starter',
      monthly_credits = ?,
      credits = CASE WHEN credits < ? THEN ? ELSE credits END,
      stripe_customer_id = COALESCE(?, stripe_customer_id),
      stripe_subscription_id = COALESCE(?, stripe_subscription_id),
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    PLAN_CREDITS.starter,
    opts?.customerId ?? null,
    opts?.subscriptionId ?? null,
    nowTs(),
    userId
  ).run();

  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(
    crypto.randomUUID(),
    userId,
    0,
    'subscription_activated',
    opts?.source || 'Starter subscription activated',
    nowTs()
  ).run();
};

type PaidPlan = 'starter' | 'unlimited';

const setUserPaidPlan = async (
  db: D1Database,
  userId: string,
  plan: PaidPlan,
  opts?: { customerId?: string; subscriptionId?: string; source?: string }
) => {
  if (plan === 'starter') {
    await setUserStarterPlan(db, userId, opts);
    return;
  }
  await setUserUnlimitedPlan(db, userId, opts);
};

const setUserFreePlan = async (db: D1Database, userId: string) => {
  await db.prepare(`
    UPDATE users SET
      has_unlimited = 0,
      plan = 'free',
      monthly_credits = ?,
      stripe_subscription_id = NULL,
      unlimited_until = NULL,
      updated_at = ?
    WHERE id = ?
  `).bind(PLAN_CREDITS.free, nowTs(), userId).run();
};

type CreditChargeResult =
  | { ok: true; transactionId: string; creditsRemaining: number }
  | { ok: false; reason: 'insufficient' | 'failed' };

const chargeCredits = async (
  db: D1Database,
  userId: string,
  amount: number,
  type: string,
  description: string
): Promise<CreditChargeResult> => {
  // Skip charging for unlimited users
  const userCheck = await db.prepare('SELECT has_unlimited FROM users WHERE id = ?').bind(userId).first<{ has_unlimited: number }>();
  if (userCheck?.has_unlimited) {
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: 999999 };
  }

  if (amount <= 0) {
    const current = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
    return { ok: true, transactionId: crypto.randomUUID(), creditsRemaining: current?.credits ?? 0 };
  }

  const now = nowTs();
  const updateResult = await db.prepare(`
    UPDATE users
    SET credits = credits - ?, updated_at = ?
    WHERE id = ? AND credits >= ?
  `).bind(amount, now, userId, amount).run();

  const changes = Number((updateResult as any)?.meta?.changes ?? 0);
  if (changes < 1) {
    return { ok: false, reason: 'insufficient' };
  }

  const transactionId = crypto.randomUUID();
  try {
    await db.prepare(`
      INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(transactionId, userId, -amount, type, description, now).run();
  } catch (error) {
    console.error('Failed to record debit transaction; refunding debit automatically:', error);
    await db.prepare('UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?')
      .bind(amount, nowTs(), userId)
      .run();
    return { ok: false, reason: 'failed' };
  }

  const balance = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
  return { ok: true, transactionId, creditsRemaining: balance?.credits ?? 0 };
};

const refundCredits = async (
  db: D1Database,
  userId: string,
  amount: number,
  reason: string,
  sourceTransactionId?: string
): Promise<number | null> => {
  if (amount <= 0) return null;

  const now = nowTs();
  await db.prepare('UPDATE users SET credits = credits + ?, updated_at = ? WHERE id = ?')
    .bind(amount, now, userId)
    .run();

  const description = sourceTransactionId
    ? `Refund: ${reason} (source ${sourceTransactionId})`
    : `Refund: ${reason}`;
  await db.prepare(`
    INSERT INTO credit_transactions (id, user_id, amount, type, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).bind(crypto.randomUUID(), userId, amount, 'credit_refund', description, now).run();

  const balance = await db.prepare('SELECT credits FROM users WHERE id = ?').bind(userId).first<{ credits: number }>();
  return balance?.credits ?? null;
};

const ensureMonthlyCredits = async (db: D1Database, userId: string) => {
  const user = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first<any>();
  if (!user) return null;
  if (user.has_unlimited || user.plan === 'unlimited') return user;

  const resetAt = user.credits_reset_at ?? 0;
  if (resetAt && resetAt > nowTs()) return user;

  const nextReset = nowTs() + 30 * 24 * 3600;
  const monthlyCredits = user.monthly_credits ?? PLAN_CREDITS.free;
  await db
    .prepare('UPDATE users SET credits = ?, credits_reset_at = ? WHERE id = ?')
    .bind(monthlyCredits, nextReset, userId)
    .run();

  return { ...user, credits: monthlyCredits, credits_reset_at: nextReset };
};

const isUnlimitedPlan = (user: any) => {
  if (!user) return false;
  if (user.has_unlimited || user.plan === 'unlimited') return true;
  if (user.unlimited_until && user.unlimited_until > nowTs()) return true;
  return false;
};

type EffectivePlan = 'free' | 'starter' | 'unlimited';
type FeatureKey =
  | 'question_library'
  | 'question_practice'
  | 'question_bundle'
  | 'midterm_archive'
  | 'midterm_extended_presets'
  | 'midterm_custom_weighting'
  | 'midterm_archive';

type EntitlementAction =
  | 'analysis'
  | 'analysis_detailed'
  | 'question_bundle'
  | 'question_practice'
  | 'midterm_generate';

const PLAN_RANK: Record<EffectivePlan, number> = {
  free: 0,
  starter: 1,
  unlimited: 2,
};

const FEATURE_REQUIREMENTS: Record<FeatureKey, { requiredPlan: EffectivePlan; message: string }> = {
  question_library: {
    requiredPlan: 'starter',
    message: 'Question Library is available on Starter and Unlimited plans.',
  },
  question_practice: {
    requiredPlan: 'starter',
    message: 'Practice Questions are available on Starter and Unlimited plans.',
  },
  question_bundle: {
    requiredPlan: 'starter',
    message: 'Question bundles are available on Starter and Unlimited plans.',
  },
  midterm_archive: {
    requiredPlan: 'starter',
    message: 'Past exam simulations are available on Starter and Unlimited plans.',
  },
  midterm_extended_presets: {
    requiredPlan: 'starter',
    message: 'Extended midterm presets are available on Starter and Unlimited plans.',
  },
  midterm_custom_weighting: {
    requiredPlan: 'unlimited',
    message: 'Custom midterm weighting is available on the Unlimited plan.',
  },
};

const MIDTERM_PRESET_DEFAULTS: Record<string, { creditCost: number; questionCount: number }> = {
  past_exam: { creditCost: 0, questionCount: 7 },
  quick: { creditCost: 2, questionCount: 5 },
  easy: { creditCost: 2, questionCount: 6 },
  medium: { creditCost: 3, questionCount: 8 },
  standard: { creditCost: 3, questionCount: 7 },
  hard: { creditCost: 3, questionCount: 10 },
  deep: { creditCost: 4, questionCount: 10 },
  balanced: { creditCost: 3, questionCount: 7 },
  cram: { creditCost: 2, questionCount: 5 },
  weakness: { creditCost: 3, questionCount: 10 },
  technique: { creditCost: 3, questionCount: 8 },
  exam: { creditCost: 3, questionCount: 7 },
  comprehensive: { creditCost: 4, questionCount: 10 },
};

const clampMidtermQuestionCount = (value: number): number => {
  return Math.max(1, Math.min(25, Math.round(value)));
};

const resolveEffectivePlan = (user: any): EffectivePlan => {
  if (isUnlimitedPlan(user)) return 'unlimited';
  if (user?.plan === 'starter') return 'starter';
  return 'free';
};

const planHasAccess = (current: EffectivePlan, required: EffectivePlan) => {
  return PLAN_RANK[current] >= PLAN_RANK[required];
};

const assertFeatureAccess = (
  c: Context<any>,
  user: any,
  feature: FeatureKey
) => {
  const requirement = FEATURE_REQUIREMENTS[feature];
  const currentPlan = resolveEffectivePlan(user);
  const allowed = planHasAccess(currentPlan, requirement.requiredPlan);
  const env = c.env.ENVIRONMENT ?? 'development';

  if (env !== 'production') {
    c.header('x-entitlement-feature', feature);
    c.header('x-entitlement-current-plan', currentPlan);
    c.header('x-entitlement-required-plan', requirement.requiredPlan);
    c.header('x-entitlement-allowed', allowed ? '1' : '0');
  }

  if (allowed) return null;

  return c.json(
    {
      error: 'Upgrade required',
      code: 'FEATURE_LOCKED',
      feature,
      message: requirement.message,
      current_plan: currentPlan,
      required_plan: requirement.requiredPlan,
      upgrade_path: '/upgrade',
    },
    402
  );
};

const insufficientCreditsResponse = (
  c: Context<any>,
  user: any,
  creditsNeeded: number,
  action: EntitlementAction
) => {
  const available = Number(user?.credits ?? 0);
  const currentPlan = resolveEffectivePlan(user);
  const env = c.env.ENVIRONMENT ?? 'development';

  if (env !== 'production') {
    c.header('x-entitlement-action', action);
    c.header('x-entitlement-current-plan', currentPlan);
    c.header('x-entitlement-credits-needed', String(creditsNeeded));
    c.header('x-entitlement-credits-available', String(available));
    c.header('x-entitlement-allowed', '0');
  }

  return c.json(
    {
      error: 'Insufficient credits',
      code: 'INSUFFICIENT_CREDITS',
      message: `You need ${creditsNeeded} credits but only have ${available}.`,
      action,
      credits_needed: creditsNeeded,
      credits_available: available,
      current_plan: currentPlan,
      upgrade_path: '/upgrade',
    },
    402
  );
};

const assertEntitled = (
  c: Context<any>,
  user: any,
  options: {
    feature?: FeatureKey | null;
    creditsNeeded?: number;
    action: EntitlementAction;
  }
) => {
  if (options.feature) {
    const featureGate = assertFeatureAccess(c, user, options.feature);
    if (featureGate) return featureGate;
  }

  const creditsNeeded = Math.max(0, Number(options.creditsNeeded ?? 0));
  if (creditsNeeded > 0 && !isUnlimitedPlan(user) && Number(user?.credits ?? 0) < creditsNeeded) {
    return insufficientCreditsResponse(c, user, creditsNeeded, options.action);
  }

  return null;
};

const getMidtermFeatureRequirement = (config: any, fallbackPresetId?: string): FeatureKey | null => {
  const presetId =
    typeof config?.id === 'string' && config.id.length > 0
      ? config.id
      : (typeof fallbackPresetId === 'string' ? fallbackPresetId : '');

  if (!presetId) return null;

  // Past exams are gated to Starter
  if (presetId === 'past_exam' || (config && config.examId)) {
    return 'midterm_archive';
  }

  if (
    presetId === 'quick' ||
    presetId === 'easy' ||
    presetId === 'medium' ||
    presetId === 'hard'
  ) {
    return null;
  }

  if (presetId === 'past_exam') {
    return 'midterm_archive';
  }

  if (
    presetId === 'standard' ||
    presetId === 'deep' ||
    presetId === 'balanced' ||
    presetId === 'cram' ||
    presetId === 'weakness' ||
    presetId === 'technique' ||
    presetId === 'exam' ||
    presetId === 'comprehensive'
  ) {
    return 'midterm_extended_presets';
  }

  return 'midterm_custom_weighting';
};

const resolveMidtermCreditCost = (presetId: string): number => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.creditCost;
  if (typeof mapped === 'number') return mapped;
  return 3;
};

const resolveMidtermQuestionCount = (presetId: string, requestedCount: unknown): number => {
  const mapped = MIDTERM_PRESET_DEFAULTS[presetId]?.questionCount;
  const parsed = Number(requestedCount);
  if (Number.isFinite(parsed) && parsed > 0) {
    return clampMidtermQuestionCount(parsed);
  }
  if (typeof mapped === 'number') return clampMidtermQuestionCount(mapped);
  return 8;
};

import { Context, Next } from 'hono';

const requireAuth = async (c: Context<{ Bindings: Bindings, Variables: { userId: string } }>, next: Next) => {
  const token = getAuthToken(c);
  if (!token) return c.json({ error: 'Unauthorized' }, 401);

  const session = await c.env.DB.prepare('SELECT * FROM sessions WHERE id = ?').bind(token).first<{ user_id: string, expires_at: number }>();
  if (!session) return c.json({ error: 'Unauthorized' }, 401);
  if (session.expires_at && session.expires_at < nowTs()) {
    return c.json({ error: 'Session expired' }, 401);
  }

  c.set('userId', session.user_id);
  await next();
};

const requireTrustedOrigin = async (c: Context<{ Bindings: Bindings }>, next: Next) => {
  if (!isTrustedOrigin(c)) {
    return c.json({ error: 'Untrusted origin' }, 403);
  }
  await next();
};

// Helper to check if user is admin via session
async function isUserAdmin(db: D1Database, userId: string): Promise<boolean> {
  const user = await db.prepare('SELECT is_admin FROM users WHERE id = ?').bind(userId).first<{ is_admin: number }>();
  return user?.is_admin === 1;
}

const requireAdmin = async (c: Context<{ Bindings: Bindings, Variables: { userId: string } }>, next: Next) => {
  const env = c.env.ENVIRONMENT ?? 'development';
  const key = c.req.header('x-admin-key');
  const adminSecret = c.env.ADMIN_API_KEY?.trim();

  // First, try session-based admin auth (for dashboard users)
  const token = getAuthToken(c);
  if (token) {
    const session = await c.env.DB.prepare('SELECT user_id, expires_at FROM sessions WHERE id = ?').bind(token).first<{ user_id: string; expires_at: number }>();
    if (session && session.expires_at >= nowTs()) {
      const isAdmin = await isUserAdmin(c.env.DB, session.user_id);
      if (isAdmin) {
        // Require same-origin requests for session-authenticated admin actions.
        if (!isTrustedOrigin(c)) {
          return c.json({ error: 'Untrusted origin' }, 403);
        }
        // Optional second factor for admin routes (recommended in production):
        // when ADMIN_API_KEY is configured, admin session requests must include x-admin-key.
        if (adminSecret && key !== adminSecret) {
          return c.json({ error: 'Admin access code required' }, 401);
        }
        c.set('userId', session.user_id);
        await next();
        return;
      }
    }
  }

  // Fall back to API key auth (for scripts/external tools)
  if (adminSecret && key === adminSecret) {
    c.set('userId', 'api-key-admin');
    await next();
    return;
  }

  if (env === 'production' && !adminSecret) {
    return c.json({ error: 'Unauthorized - Admin key is not configured' }, 401);
  }

  if (env !== 'production' && !adminSecret) {
    return c.json({ error: 'Unauthorized - Admin key is not configured' }, 401);
  }

  return c.json({ error: 'Unauthorized - Admin access required' }, 401);
};

// Initialize database endpoint (run once to create tables) - protected in production
app.post('/init', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const runSql = async (sql: string) => {
      await db.prepare(sql).run();
    };

    const addColumn = async (table: string, columnDef: string) => {
      try {
        await runSql(`ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
      } catch {
        // ignore if column exists
      }
    };

    // Create users table
    await runSql(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        credits INTEGER DEFAULT 5,
        plan TEXT DEFAULT 'free',
        monthly_credits INTEGER DEFAULT 5,
        has_unlimited INTEGER DEFAULT 0,
        unlimited_until INTEGER,
        credits_reset_at INTEGER,
        stripe_customer_id TEXT,
        stripe_subscription_id TEXT,
        referral_code TEXT UNIQUE,
        is_admin INTEGER DEFAULT 0,
        admin_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    // Add referral_code column if it doesn't exist (migration for existing databases)
    try {
      await runSql(`ALTER TABLE users ADD COLUMN referral_code TEXT UNIQUE`);
    } catch {
      // Column likely already exists
    }
    // Add admin columns if they don't exist (migration for existing databases)
    try {
      await runSql(`ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0`);
    } catch {
      // Column likely already exists
    }
    try {
      await runSql(`ALTER TABLE users ADD COLUMN admin_notes TEXT`);
    } catch {
      // Column likely already exists
    }
    // Create index on referral_code for faster lookups
    try {
      await runSql(`CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)`);
    } catch {
      // Index likely already exists
    }

    // Create sessions table
    await runSql(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Create courses table
    await runSql(`
      CREATE TABLE IF NOT EXISTS courses (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        exam_count INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await runSql(`
      CREATE TABLE IF NOT EXISTS exams (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        year INTEGER NOT NULL,
        semester TEXT,
        exam_type TEXT NOT NULL,
        total_points INTEGER,
        exam_date INTEGER,
        upload_date INTEGER,
        processed BOOLEAN DEFAULT FALSE,
        FOREIGN KEY (course_id) REFERENCES courses(id)
      )
    `);

    // Create topics table
    await runSql(`
      CREATE TABLE IF NOT EXISTS topics (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        name TEXT NOT NULL,
        slug TEXT NOT NULL,
        category TEXT NOT NULL,
        section TEXT,
        difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
        frequency_score DECIMAL(3,2),
        avg_points DECIMAL(4,1),
        total_appearances INTEGER DEFAULT 0,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
      )
    `);

    // Create exam_questions table (matches API queries)
    await runSql(`
      CREATE TABLE IF NOT EXISTS exam_questions (
        id TEXT PRIMARY KEY,
        exam_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        question_number TEXT NOT NULL,

        -- Content
        question_text TEXT NOT NULL,
        solution_steps TEXT NOT NULL,
        answer TEXT NOT NULL,

        -- Categorization
        topic_id TEXT NOT NULL,
        section TEXT NOT NULL CHECK(section IN ('3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5')),

        -- Metadata
        techniques TEXT NOT NULL,
        points INTEGER NOT NULL,
        difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
        is_tricky INTEGER DEFAULT 0,
        estimated_time INTEGER,

        -- Subparts (if question has a, b, c parts)
        has_subparts INTEGER DEFAULT 0,
        subparts_json TEXT,

        -- Pattern matching
        canonical_form TEXT,
        similar_to_exams TEXT,

        -- Source
        source_exam_year INTEGER NOT NULL,
        source_exam_type TEXT NOT NULL,
        source_points INTEGER NOT NULL,
        source_type TEXT DEFAULT 'exam_archive',
        is_generated INTEGER DEFAULT 0,

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
        FOREIGN KEY (course_id) REFERENCES courses(id),
        FOREIGN KEY (topic_id) REFERENCES topics(id)
      )
    `);

    await runSql(`
      CREATE TABLE IF NOT EXISTS practice_questions (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        topic_id TEXT NOT NULL,
        question_text TEXT NOT NULL,
        solution_steps TEXT NOT NULL,
        answer TEXT NOT NULL,
        section TEXT NOT NULL,
        techniques TEXT NOT NULL,
        difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
        is_tricky INTEGER DEFAULT 0,
        estimated_time INTEGER,
        has_subparts INTEGER DEFAULT 0,
        subparts_json TEXT,
        canonical_form TEXT,
        practice_type TEXT,
        is_generated INTEGER DEFAULT 0,
        based_on_exam_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id),
        FOREIGN KEY (topic_id) REFERENCES topics(id)
      )
    `);

    await runSql(`
      CREATE TABLE IF NOT EXISTS conceptual_questions (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        topic_id TEXT NOT NULL,
        question_text TEXT NOT NULL,
        solution_steps TEXT NOT NULL,
        answer TEXT NOT NULL,
        section TEXT NOT NULL,
        techniques TEXT NOT NULL,
        difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
        estimated_time INTEGER,
        question_type TEXT NOT NULL,
        options_json TEXT,
        correct_option TEXT,
        is_generated INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id),
        FOREIGN KEY (topic_id) REFERENCES topics(id)
      )
    `);

    await runSql('DROP VIEW IF EXISTS questions_unified');
    await runSql(`
      CREATE VIEW IF NOT EXISTS questions_unified AS
      SELECT
        'exam' AS source_table,
        eq.id,
        eq.exam_id,
        eq.course_id,
        eq.question_number,
        eq.question_text,
        eq.solution_steps,
        eq.answer,
        eq.topic_id,
        eq.section,
        eq.techniques,
        eq.points,
        eq.difficulty,
        eq.is_tricky,
        eq.estimated_time,
        eq.has_subparts,
        eq.subparts_json,
        eq.canonical_form,
        eq.similar_to_exams,
        eq.source_type,
        eq.created_at,
        eq.updated_at,
        NULL AS practice_type,
        NULL AS question_type,
        NULL AS options_json,
        NULL AS correct_option,
        eq.is_generated,
        NULL AS based_on_exam_id
      FROM exam_questions eq

      UNION ALL

      SELECT
        'practice' AS source_table,
        pq.id,
        NULL AS exam_id,
        pq.course_id,
        NULL AS question_number,
        pq.question_text,
        pq.solution_steps,
        pq.answer,
        pq.topic_id,
        pq.section,
        pq.techniques,
        NULL AS points,
        pq.difficulty,
        pq.is_tricky,
        pq.estimated_time,
        pq.has_subparts,
        pq.subparts_json,
        pq.canonical_form,
        '[]' AS similar_to_exams,
        'practice' AS source_type,
        pq.created_at,
        pq.updated_at,
        pq.practice_type,
        NULL AS question_type,
        NULL AS options_json,
        NULL AS correct_option,
        pq.is_generated,
        pq.based_on_exam_id
      FROM practice_questions pq

      UNION ALL

      SELECT
        'conceptual' AS source_table,
        cq.id,
        NULL AS exam_id,
        cq.course_id,
        NULL AS question_number,
        cq.question_text,
        cq.solution_steps,
        cq.answer,
        cq.topic_id,
        cq.section,
        cq.techniques,
        NULL AS points,
        cq.difficulty,
        0 AS is_tricky,
        cq.estimated_time,
        0 AS has_subparts,
        NULL AS subparts_json,
        NULL AS canonical_form,
        '[]' AS similar_to_exams,
        'conceptual' AS source_type,
        cq.created_at,
        cq.updated_at,
        NULL AS practice_type,
        cq.question_type,
        cq.options_json,
        cq.correct_option,
        0 AS is_generated,
        NULL AS based_on_exam_id
      FROM conceptual_questions cq
    `);

    // Backfill columns for existing tables (safe on fresh DB)
    await addColumn('users', 'name TEXT');
    await addColumn('users', 'credits_reset_at INTEGER');
    await addColumn('users', 'stripe_customer_id TEXT');
    await addColumn('users', 'stripe_subscription_id TEXT');
    await addColumn('users', 'plan TEXT DEFAULT "free"');
    await addColumn('users', 'monthly_credits INTEGER DEFAULT 5');
    await addColumn('users', 'has_unlimited INTEGER DEFAULT 0');
    await addColumn('users', 'unlimited_until INTEGER');

    await addColumn('topics', 'section TEXT');
    await addColumn('questions', 'exam_id TEXT');
    await addColumn('questions', 'pattern_id TEXT');
    await addColumn('questions', 'techniques TEXT');
    await addColumn('questions', 'difficulty_reason TEXT');
    await addColumn('questions', 'frequency_score DECIMAL(3,2)');

    // Additional columns from data schema (MTH240 questions)
    await addColumn('exams', 'difficulty_label TEXT');
    await addColumn('exams', 'course_code TEXT');
    await addColumn('questions', 'question_number TEXT');
    await addColumn('questions', 'section TEXT');
    await addColumn('questions', 'is_tricky INTEGER DEFAULT 0');
    await addColumn('questions', 'subparts_json TEXT');
    await addColumn('questions', 'canonical_form TEXT');
    await addColumn('questions', 'similar_to_exams TEXT');
    await addColumn('questions', 'source_type TEXT DEFAULT "exam_archive"');

    await runSql(`
      CREATE TABLE IF NOT EXISTS question_patterns (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        topic_id TEXT NOT NULL,
        name TEXT NOT NULL,
        techniques TEXT,
        canonical_form TEXT,
        appearance_count INTEGER DEFAULT 0,
        appearance_rate DECIMAL(3,2),
        first_seen_year INTEGER,
        last_seen_year INTEGER,
        example_question_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
      )
    `);

    await ensurePatternWorkbenchTable(db);
    await ensureTechniqueMasteryTable(db);
    await ensureUserMidtermsTable(db);
    await ensureFeatureUsageTable(db);

    // Create credit_transactions table
    await runSql(`
      CREATE TABLE IF NOT EXISTS credit_transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        amount INTEGER NOT NULL,
        type TEXT NOT NULL,
        description TEXT,
        stripe_payment_intent_id TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Create contact_submissions table
    await runSql(`
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        page_url TEXT,
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'new',
        replied_at INTEGER,
        replied_by TEXT,
        reply_message TEXT
      )
    `);
    // Add reply tracking columns if they don't exist (migration for existing databases)
    try {
      await runSql(`ALTER TABLE contact_submissions ADD COLUMN replied_at INTEGER`);
    } catch {
      // Column likely already exists
    }
    try {
      await runSql(`ALTER TABLE contact_submissions ADD COLUMN replied_by TEXT`);
    } catch {
      // Column likely already exists
    }
    try {
      await runSql(`ALTER TABLE contact_submissions ADD COLUMN reply_message TEXT`);
    } catch {
      // Column likely already exists
    }

    // Create password_change_codes table
    await runSql(`
      CREATE TABLE IF NOT EXISTS password_change_codes (
        user_id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        used INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await runSql(`
      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token_hash TEXT UNIQUE NOT NULL,
        expires_at INTEGER NOT NULL,
        used INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    await runSql(`
      CREATE TABLE IF NOT EXISTS login_rate_limits (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        window_start INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL
      )
    `);

    // Create indexes
    await runSql(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_topics_course ON topics(course_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)`);
    await runSql(`CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)`);

    // Seed initial course data
    await runSql(`
      INSERT OR IGNORE INTO courses (id, name, description, exam_count) VALUES
      ('calc2', 'Calculus 2', 'Integration techniques, series, parametric equations, and applications', 5)
    `);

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
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfDay).first<{ count: number }>();

    // New users this week
    const newUsersWeek = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
    `).bind(startOfWeek).first<{ count: number }>();

    // New users this month
    const newUsersMonth = await db.prepare(`
      SELECT COUNT(*) as count FROM users
      WHERE CAST(strftime('%s', created_at) AS INTEGER) >= ?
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
      WHERE amount > 0 AND CAST(strftime('%s', created_at) AS INTEGER) >= ?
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
        strftime('%Y-%m', created_at) as month,
        SUM(amount) as total,
        COUNT(*) as transactions
      FROM credit_transactions
      WHERE amount > 0 AND CAST(strftime('%s', created_at) AS INTEGER) >= ?
      GROUP BY strftime('%Y-%m', created_at)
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
});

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
          0,
          null,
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

  // Handle referral: create record and award credits
  if (referrerId) {
    try {
      // Ensure referrals table exists
      await c.env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS referrals (
          id TEXT PRIMARY KEY,
          referrer_id TEXT NOT NULL,
          referred_user_id TEXT NOT NULL,
          credits_awarded INTEGER DEFAULT 0,
          created_at INTEGER NOT NULL,
          FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `).run();
      await c.env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)`).run();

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
        `,
        text: 'Welcome to Arkived. Your account is ready with 10 monthly credits.',
      });
    } catch (error) {
      console.error('Welcome email failed:', error);
    }
  }

  const sessionId = crypto.randomUUID();
  await c.env.DB.prepare('INSERT INTO sessions (id, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(sessionId, userId, nowTs() + 7 * 24 * 3600, nowTs())
    .run();

  return c.json({
    success: true,
    token: sessionId,
    user: { id: userId, email, credits: 5, plan: 'free', has_unlimited: 0, created_at: createdAt },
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
    user: { id: user.id, email: user.email, credits: user.credits, plan: user.plan, has_unlimited: user.has_unlimited, created_at: user.created_at },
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
  return c.json({
    credits: user.credits,
    has_unlimited: unlimited ? 1 : 0,
    unlimited_until: user.unlimited_until,
    credits_reset_at: user.credits_reset_at,
    plan: user.plan,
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

  // Ensure referrals table exists
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL,
      referred_user_id TEXT NOT NULL,
      credits_awarded INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `).run();
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)`).run();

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

// ==========================================
// FREE-TIER USAGE TRACKING
// ==========================================

const FREE_TIER_TECHNIQUE_LIMIT = 3;
const FREE_TIER_PATTERN_LIMIT = 3;
const USAGE_WINDOW_DAYS = 30;

// Track a technique or pattern session start
app.post('/api/usage/track', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    const body = await json<{ featureType?: string; featureId?: string }>(c);
    const featureType = body.featureType;
    const featureId = body.featureId;

    if (!featureType || !featureId) {
      return c.json({ error: 'featureType and featureId are required' }, 400);
    }
    if (featureType !== 'technique' && featureType !== 'pattern') {
      return c.json({ error: 'featureType must be "technique" or "pattern"' }, 400);
    }

    await ensureFeatureUsageTable(db);

    // Check if user is on a paid plan — skip limit enforcement
    const user = await db.prepare('SELECT plan, has_unlimited, unlimited_until FROM users WHERE id = ?')
      .bind(userId)
      .first<{ plan?: string; has_unlimited?: number; unlimited_until?: number }>();

    const isPaid = user?.plan === 'starter' || user?.plan === 'unlimited' || isUnlimitedPlan(user as any);

    if (!isPaid) {
      // Check rolling 30-day usage for free users
      const windowStart = Date.now() - USAGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;
      const usageCount = await db.prepare(`
        SELECT COUNT(DISTINCT feature_id) as count
        FROM feature_usage
        WHERE user_id = ? AND feature_type = ? AND created_at > ?
      `).bind(userId, featureType, windowStart).first<{ count: number }>();

      const limit = featureType === 'technique' ? FREE_TIER_TECHNIQUE_LIMIT : FREE_TIER_PATTERN_LIMIT;
      const currentCount = usageCount?.count ?? 0;

      // Check if this specific feature is already tracked (doesn't count against limit)
      const alreadyTracked = await db.prepare(`
        SELECT 1 FROM feature_usage
        WHERE user_id = ? AND feature_type = ? AND feature_id = ? AND created_at > ?
      `).bind(userId, featureType, featureId, windowStart).first();

      if (!alreadyTracked && currentCount >= limit) {
        return c.json({
          code: 'FEATURE_LOCKED',
          message: `You've reached the free limit of ${limit} ${featureType}s this month. Upgrade to continue.`,
          feature: featureType,
          action: 'usage_limit',
          current_plan: 'free',
          required_plan: 'starter',
          upgrade_path: '/upgrade',
          used: currentCount,
          limit,
        }, 403);
      }
    }

    // Upsert the usage record
    await db.prepare(`
      INSERT INTO feature_usage (user_id, feature_type, feature_id, created_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, feature_type, feature_id) DO UPDATE SET created_at = excluded.created_at
    `).bind(userId, featureType, featureId, Date.now()).run();

    return c.json({ success: true });
  } catch (error: any) {
    console.error('Usage tracking error:', error);
    return c.json({ error: 'Failed to track usage' }, 500);
  }
});

// Get usage limits for free-tier gating
app.get('/api/usage/limits', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    await ensureFeatureUsageTable(db);

    // Check plan
    const user = await db.prepare('SELECT plan, has_unlimited, unlimited_until FROM users WHERE id = ?')
      .bind(userId)
      .first<{ plan?: string; has_unlimited?: number; unlimited_until?: number }>();

    const isPaid = user?.plan === 'starter' || user?.plan === 'unlimited' || isUnlimitedPlan(user as any);

    if (isPaid) {
      return c.json({
        isPaid: true,
        techniques: { used: 0, limit: Infinity, remaining: Infinity, featureIds: [] },
        patterns: { used: 0, limit: Infinity, remaining: Infinity, featureIds: [] },
      });
    }

    const windowStart = Date.now() - USAGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

    const techniqueUsage = await db.prepare(`
      SELECT DISTINCT feature_id FROM feature_usage
      WHERE user_id = ? AND feature_type = 'technique' AND created_at > ?
      ORDER BY created_at DESC
    `).bind(userId, windowStart).all<{ feature_id: string }>();

    const patternUsage = await db.prepare(`
      SELECT DISTINCT feature_id FROM feature_usage
      WHERE user_id = ? AND feature_type = 'pattern' AND created_at > ?
      ORDER BY created_at DESC
    `).bind(userId, windowStart).all<{ feature_id: string }>();

    const techniqueIds = (techniqueUsage.results ?? []).map(r => r.feature_id);
    const patternIds = (patternUsage.results ?? []).map(r => r.feature_id);

    return c.json({
      isPaid: false,
      techniques: {
        used: techniqueIds.length,
        limit: FREE_TIER_TECHNIQUE_LIMIT,
        remaining: Math.max(0, FREE_TIER_TECHNIQUE_LIMIT - techniqueIds.length),
        featureIds: techniqueIds,
      },
      patterns: {
        used: patternIds.length,
        limit: FREE_TIER_PATTERN_LIMIT,
        remaining: Math.max(0, FREE_TIER_PATTERN_LIMIT - patternIds.length),
        featureIds: patternIds,
      },
    });
  } catch (error: any) {
    console.error('Usage limits error:', error);
    return c.json({ error: 'Failed to get usage limits' }, 500);
  }
});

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

// Embedded checkout: Create SetupIntent for collecting payment method
app.post('/api/stripe/setup-intent', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: 'Stripe is not configured on server' }, 500);
    }

    // Get or create customer
    const user = await db.prepare('SELECT email, stripe_customer_id FROM users WHERE id = ?')
      .bind(userId)
      .first<{ email: string; stripe_customer_id?: string }>();

    if (!user) {
      return c.json({ error: 'User not found' }, 404);
    }

    let customerId = user.stripe_customer_id;
    if (!customerId) {
      const customer = await stripeApiRequest<StripeCustomerResponse>(
        c.env.STRIPE_SECRET_KEY,
        'POST',
        '/customers',
        {
          email: user.email,
          'metadata[userId]': userId,
        }
      );
      customerId = customer.id;
      await db.prepare('UPDATE users SET stripe_customer_id = ?, updated_at = ? WHERE id = ?')
        .bind(customerId, nowTs(), userId)
        .run();
    }

    // Create SetupIntent
    const setupIntent = await stripeApiRequest<{ id: string; client_secret: string }>(
      c.env.STRIPE_SECRET_KEY,
      'POST',
      '/setup_intents',
      {
        customer: customerId,
        'metadata[userId]': userId,
        usage: 'off_session',
      }
    );

    return c.json({
      client_secret: setupIntent.client_secret,
      customer_id: customerId,
    });
  } catch (error: any) {
    console.error('Setup intent error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to create setup intent', details: error?.message }, 500);
  }
});

// Embedded checkout: Create subscription after payment method confirmed
app.post('/api/stripe/subscribe', requireTrustedOrigin, requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const db = c.env.DB;

  try {
    if (!c.env.STRIPE_SECRET_KEY) {
      return c.json({ error: 'Stripe is not configured on server' }, 500);
    }

    const body = await json<{ plan?: string; payment_method_id?: string; customer_id?: string }>(c);
    const plan = parsePaidPlan(body.plan || 'unlimited');
    if (!plan) {
      return c.json({ error: 'Invalid plan selected' }, 400);
    }

    const priceId = plan === 'starter' ? c.env.STRIPE_PRICE_ID_STARTER : c.env.STRIPE_PRICE_ID_UNLIMITED;
    if (!priceId) {
      return c.json({ error: `${plan} plan checkout is not configured on server` }, 500);
    }

    if (!body.payment_method_id || !body.customer_id) {
      return c.json({ error: 'Payment method and customer ID required' }, 400);
    }

    // Attach payment method to customer
    await stripeApiRequest<{ id: string }>(
      c.env.STRIPE_SECRET_KEY,
      'POST',
      `/payment_methods/${body.payment_method_id}/attach`,
      {
        customer: body.customer_id,
      }
    );

    // Create subscription
    const subscription = await stripeApiRequest<{
      id: string;
      status: string;
      latest_invoice?: { payment_intent?: { client_secret?: string; status?: string } };
    }>(
      c.env.STRIPE_SECRET_KEY,
      'POST',
      '/subscriptions',
      {
        customer: body.customer_id,
        'items[0][price]': priceId,
        default_payment_method: body.payment_method_id,
        'metadata[userId]': userId,
        'metadata[plan]': plan,
        expand: ['latest_invoice.payment_intent'],
      }
    );

    await setUserPaidPlan(db, userId, plan, {
      customerId: body.customer_id,
      subscriptionId: subscription.id,
      source: `Embedded subscribe (${plan})`,
    });

    return c.json({
      subscription_id: subscription.id,
      status: subscription.status,
      plan: plan,
    });
  } catch (error: any) {
    console.error('Subscribe error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to create subscription', details: error?.message }, 500);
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
      return c.json({ error: 'No active subscription found' }, 400);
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
      return c.json({ error: 'No active subscription found' }, 404);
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

// Create setup intent for updating payment method
app.post('/api/stripe/update-payment-method', requireTrustedOrigin, requireAuth, async (c) => {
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
      return c.json({ error: 'No customer record found' }, 404);
    }

    const setupIntent = await stripeApiRequest<{ id: string; client_secret: string }>(
      c.env.STRIPE_SECRET_KEY,
      'POST',
      '/setup_intents',
      {
        customer: user.stripe_customer_id,
        'metadata[userId]': userId,
        usage: 'off_session',
      }
    );

    return c.json({
      client_secret: setupIntent.client_secret,
    });
  } catch (error: any) {
    console.error('Update payment method error:', error?.message || 'Unknown error');
    return c.json({ error: 'Failed to create setup intent', details: error?.message }, 500);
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
});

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
  const courseId = c.req.param('id');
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
    if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
      return insufficientCreditsResponse(c, user, 2, 'analysis');
    }
    if (!chargeResult.ok) {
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
      credits_remaining: shouldCharge ? chargeResult?.creditsRemaining ?? null : null,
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
  const courseId = c.req.param('id');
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
    if (!chargeResult.ok && chargeResult.reason === 'insufficient') {
      return insufficientCreditsResponse(c, user, 2, 'analysis_detailed');
    }
    if (!chargeResult.ok) {
      return c.json({ error: 'Unable to charge credits right now' }, 500);
    }
  }

  try {
    const chapters = await buildDetailedAnalysisChapters(db, courseId);
    return c.json({
      credits_deducted: shouldCharge ? 2 : 0,
      credits_remaining: shouldCharge ? chargeResult?.creditsRemaining ?? null : null,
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
  const courseId = c.req.param('id');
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
  const courseId = c.req.param('id');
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
  const courseId = c.req.param('id');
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
  const courseId = c.req.param('id');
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

  return c.json({ questions: result.results ?? [] });
});

// Authenticated technique preview feed used for locked overlays.
// Returns question stems only and intentionally omits full solutions.
app.get('/api/courses/:id/techniques/:techniqueId/practice-preview', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const courseId = c.req.param('id');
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

  return c.json({ questions: result.results ?? [] });
});

// Topics (auth required)
app.get('/api/courses/:id/topics', requireAuth, async (c) => {
  const courseId = c.req.param('id');
  const topics = await c.env.DB.prepare('SELECT * FROM topics WHERE course_id = ?').bind(courseId).all();
  return c.json({ topics: topics.results ?? [] });
});

// Topic detail with full CODEX-compliant analysis (study briefing)
app.get('/api/courses/:courseId/topics/:topicId', requireAuth, async (c) => {
  const courseId = c.req.param('courseId');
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
  const crossTopicLinks = await getCrossTopicLinks(db, courseId, topicId, questions);

  // Practice recommendation
  const practiceRecommendation = {
    target_questions: Math.min(appearanceCount, 6) || 6,
    focus: patterns.slice(0, 2).map(p => p.name),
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
  const courseId = c.req.param('courseId');
  const topicId = c.req.param('topicId');

  if (topicId !== 'integration_by_parts') {
    return c.json({ error: '3-Type content only available for IBP' }, 400);
  }

  // Return the curated IBP 3-Type content
  return c.json(IBP_CONTENT);
});

// Helper function to detect patterns in questions
function detectPatterns(questions: any[], totalExams: number): Array<{
  pattern_id: string;
  name: string;
  canonical_form: string;
  appearance_count: number;
  appearance_rate: number;
  example_question_ids: string[];
}> {
  const patterns: Array<{
    pattern_id: string;
    name: string;
    canonical_form: string;
    regex: RegExp;
    count: number;
    examples: string[];
  }> = [
      {
        pattern_id: 'cyclic_ibp_exp_trig',
        name: 'Cyclic IBP with exp/trig',
        canonical_form: '∫ e^{ax} sin(bx) dx or ∫ e^{ax} cos(bx) dx',
        regex: /e\^\{?[^}]*\}?.*\\sin|e\^\{?[^}]*\}?.*\\cos|\\sin.*e\^|\\cos.*e\^/i,
        count: 0,
        examples: [],
      },
      {
        pattern_id: 'ibp_log_polynomial',
        name: 'IBP with logarithmic',
        canonical_form: '∫ x^n ln(x) dx',
        regex: /\\ln|log.*x\^|x\^.*\\ln/i,
        count: 0,
        examples: [],
      },
      {
        pattern_id: 'inverse_trig',
        name: 'Inverse trigonometric',
        canonical_form: '∫ involving arctan, arcsin, arccos',
        regex: /\\arctan|\\arcsin|\\arccos|\\tan\^\{-1\}|\\sin\^\{-1\}|\\cos\^\{-1\}/i,
        count: 0,
        examples: [],
      },
      {
        pattern_id: 'trig_identity',
        name: 'Trigonometric identity',
        canonical_form: 'sin²(x), cos²(x), tan²(x) using identities',
        regex: /sin\^2|cos\^2|tan\^2|sin²|cos²|tan²/i,
        count: 0,
        examples: [],
      },
      {
        pattern_id: 'partial_fractions',
        name: 'Partial fraction decomposition',
        canonical_form: '∫ P(x)/Q(x) dx with factoring',
        regex: /frac\{[^}]+\}\{[^}]+\}|partial fraction|decompose/i,
        count: 0,
        examples: [],
      },
    ];

  questions.forEach(q => {
    const text = q.question_text || '';
    patterns.forEach(p => {
      if (p.regex.test(text) && p.examples.length < 2) {
        p.count++;
        p.examples.push(q.id);
      }
    });
  });

  return patterns
    .filter(p => p.count > 0)
    .map(p => ({
      pattern_id: p.pattern_id,
      name: p.name,
      canonical_form: p.canonical_form,
      appearance_count: p.count,
      appearance_rate: Math.round((p.count / totalExams) * 100) / 100,
      example_question_ids: p.examples,
    }))
    .sort((a, b) => b.appearance_count - a.appearance_count)
    .slice(0, 5);
}

// Helper function to generate question types based on patterns
function generateQuestionTypes(topicId: string, patterns: any[]): string[] {
  const typeMap: Record<string, string[]> = {
    'integration_by_parts': [
      'Evaluate ∫ x^n e^{ax} dx using IBP',
      'Evaluate ∫ e^{ax} sin(bx) dx (cyclic IBP)',
      'Evaluate ∫ x^n ln(x) dx with u = ln(x)',
    ],
    'trig_integrals': [
      'Evaluate ∫ sin^n(x) cos^m(x) dx',
      'Evaluate ∫ tan^n(x) sec^m(x) dx',
      'Use trig identities to simplify and integrate',
    ],
    'trig_substitution': [
      'Evaluate ∫ involving √(a² - x²) using x = a sin(θ)',
      'Evaluate ∫ involving √(a² + x²) using x = a tan(θ)',
      'Evaluate ∫ involving √(x² - a²) using x = a sec(θ)',
    ],
    'partial_fractions': [
      'Decompose and integrate rational function P(x)/Q(x)',
      'Evaluate ∫ with repeated linear factors',
      'Evaluate ∫ with irreducible quadratic factors',
    ],
    'improper_integrals': [
      'Evaluate integral with infinite bound',
      'Evaluate integral with discontinuity',
      'Determine convergence using comparison test',
    ],
    'sequences': [
      'Find limit of sequence a_n',
      'Determine if sequence is monotonic',
      'Find recursive formula',
    ],
    'series_convergence': [
      'Determine convergence using ratio test',
      'Determine convergence using root test',
      'Apply comparison test for convergence',
    ],
    'power_series': [
      'Find radius of convergence',
      'Find interval of convergence',
      'Represent function as power series',
    ],
    'taylor_series': [
      'Find Taylor series expansion',
      'Estimate using Taylor polynomial',
      'Find Maclaurin series',
    ],
  };

  const defaults = [
    'Evaluate the integral using appropriate technique',
    'Simplify and solve step by step',
    'Apply the fundamental approach for this topic',
  ];

  return typeMap[topicId] || patterns.map(p => p.name) || defaults;
}

// Helper function to get static content for a topic
function getTopicStaticContent(topicId: string): {
  description: string;
  pitfalls: string[];
  study_strategy: string[];
  confidence_checklist: string[];
} {
  const contentMap: Record<string, {
    description: string;
    pitfalls: string[];
    study_strategy: string[];
    confidence_checklist: string[];
  }> = {
    'integration_by_parts': {
      description: 'Integration by Parts (IBP) is used when integrating products of functions. Master choosing u and dv using the LIATE rule, and recognize cyclic patterns that require solving for the original integral.',
      pitfalls: [
        'Incorrect u/dv choice leads to harder algebra instead of simplification',
        'Missing the cyclic pattern and not solving for the original integral',
        'Sign errors when applying the IBP formula repeatedly',
        'Forgetting to include the constant of integration',
      ],
      study_strategy: [
        'Master LIATE rule for choosing u: Logs, Inverse trig, Algebraic, Trig, Exponentials',
        'Practice cyclic IBP until you can solve in 2-3 passes without algebra errors',
        'Start with standard forms: x^n e^x, x^n ln(x), e^x sin(x) before variations',
        'Time yourself: aim for 8-12 minutes per problem',
      ],
      confidence_checklist: [
        'Can identify IBP applicability in ≤10 seconds',
        'Can apply LIATE rule correctly without hesitation',
        'Can solve cyclic IBP (exp/trig) without algebra errors',
        'Average time per problem ≤ 10 minutes',
        'Can handle variations with substitution first',
      ],
    },
    'trig_integrals': {
      description: 'Trigonometric integrals involve integrating powers of sine, cosine, tangent, and secant. Key techniques include using identities, u-substitution, and reduction formulas.',
      pitfalls: [
        'Choosing wrong identity for the power combination',
        'Missing u-substitution opportunity with sin/cos pairs',
        'Incorrect handling of odd/even powers',
        'Forgetting to convert tan/sec to sin/cos when stuck',
      ],
      study_strategy: [
        'Memorize key identities: sin² + cos² = 1, 1 + tan² = sec²',
        'Learn the pattern: odd power → save one factor, even power → use identity',
        'Practice converting between tan/sec and sin/cos forms',
        'Master the standard integrals: ∫ tan(x), ∫ sec(x), ∫ sec³(x)',
      ],
      confidence_checklist: [
        'Can identify which identity to use in ≤5 seconds',
        'Can handle both odd and even power combinations',
        'Know when to convert tan/sec to sin/cos',
        'Have memorized standard trig integrals',
        'Can complete problem in 8-12 minutes',
      ],
    },
    'trig_substitution': {
      description: 'Trigonometric substitution handles integrals containing √(a²-x²), √(a²+x²), or √(x²-a²). The key is recognizing the form and applying the correct substitution.',
      pitfalls: [
        'Using wrong substitution for the radical form',
        'Algebra errors when simplifying after substitution',
        'Forgetting to convert back to original variable',
        'Not completing the square when necessary',
      ],
      study_strategy: [
        'Memorize the three forms: √(a²-x²)→x=a sin θ, √(a²+x²)→x=a tan θ, √(x²-a²)→x=a sec θ',
        'Practice drawing the reference triangle for each substitution',
        'Master simplifying √(expression)² = |expression| handling',
        'Learn when completing the square is needed first',
      ],
      confidence_checklist: [
        'Can identify which substitution to use immediately',
        'Can draw reference triangle quickly',
        'Can handle dx conversion without errors',
        'Remember to convert back to original variable',
        'Can handle completing the square when needed',
      ],
    },
    'partial_fractions': {
      description: 'Partial fraction decomposition breaks complex rational functions into simpler fractions that can be integrated directly. Essential for rational functions where denominator degree > numerator degree.',
      pitfalls: [
        'Not ensuring proper rational function (degree check) first',
        'Algebra errors in solving for coefficients',
        'Missing repeated factor cases',
        'Incorrect handling of irreducible quadratics',
      ],
      study_strategy: [
        'Always check: if deg(num) ≥ deg(den), do long division first',
        'Master factoring denominator completely',
        'Learn the pattern for repeated linear factors: A/(x-a) + B/(x-a)² + ...',
        'Practice cover-up method for simple linear factors',
      ],
      confidence_checklist: [
        'Remember to check degree and do long division if needed',
        'Can factor denominators completely',
        'Can set up partial fraction form correctly',
        'Can solve for coefficients efficiently',
        'Can handle repeated and irreducible cases',
      ],
    },
    'improper_integrals': {
      description: 'Improper integrals involve infinite limits of integration or integrands with infinite discontinuities. Understanding convergence tests is crucial for determining if the integral exists.',
      pitfalls: [
        'Treating infinite limit like finite - not using limits',
        'Missing discontinuity within integration interval',
        'Wrong comparison function for convergence tests',
        'Forgetting p-test: ∫₁^∞ 1/x^p converges iff p > 1',
      ],
      study_strategy: [
        'Always rewrite as limit first: ∞ becomes lim(t→∞)',
        'Split integral at discontinuities before evaluating',
        'Master p-test for comparison: know when 1/x^p converges',
        'Practice direct comparison vs limit comparison test',
      ],
      confidence_checklist: [
        'Always rewrite improper integrals using limits',
        'Can identify and split at discontinuities',
        'Have p-test memorized forward and backward',
        'Can choose appropriate comparison functions',
        'Know when integral diverges vs converges',
      ],
    },
    'directly_integrable_de': {
      description: 'Directly integrable differential equations are the simplest type where dy/dx = f(x). Solve by direct integration: y = ∫f(x)dx. Often a quick point-gainer if you recognize the form.',
      pitfalls: [
        "Forgetting the +C constant of integration",
        "Not recognizing the equation is directly integrable",
        "Misreading dy/dx as a product instead of derivative notation",
        "Algebra errors when simplifying the integrated result",
      ],
      study_strategy: [
        "Recognize form: if RHS depends only on x, integrate directly",
        "Always include +C and apply initial conditions if given",
        "Practice converting from different notations (y', dy/dx, Dy)",
        "Verify solution by differentiating back",
      ],
      confidence_checklist: [
        "Can recognize directly integrable form immediately",
        "Apply integration techniques from Ch 3 correctly",
        "Always include constant of integration",
        "Can apply initial conditions to find C",
        "Can verify by substitution back into original equation",
      ],
    },
    'separable_de': {
      description: 'Separable DEs can be written as dy/dx = g(x)h(y), allowing separation of variables. Move all y terms to one side, all x terms to the other, then integrate both sides.',
      pitfalls: [
        "Missing solutions where h(y) = 0 (equilibrium solutions)",
        "Algebra errors during separation",
        "Forgetting absolute values in logarithms",
        "Not checking if the equation is actually separable",
      ],
      study_strategy: [
        "Always check: can I write as (1/h(y))dy = g(x)dx?",
        "Factor carefully to identify separable form",
        "Check for equilibrium solutions before separating",
        "Practice verifying by substitution back into original DE",
      ],
      confidence_checklist: [
        "Can identify separable form quickly",
        "Remember to check for equilibrium solutions",
        "Can handle absolute values in ln correctly",
        "Can solve for y explicitly when possible",
        "Can apply initial conditions to find C",
      ],
    },
    'first_order_linear_de': {
      description: 'First-order linear DEs have form dy/dx + P(x)y = Q(x). Solve using integrating factor μ(x) = e^∫P(x)dx. Multiplying through makes the left side a product rule derivative.',
      pitfalls: [
        "Forgetting to put equation in standard form first",
        "Sign error in identifying P(x)",
        "Not including the integrating factor on both sides",
        "Forgetting +C when integrating the RHS",
      ],
      study_strategy: [
        "Always rewrite in standard form: y' + P(x)y = Q(x)",
        "Compute μ(x) = e^∫P(x)dx carefully (can drop +C here)",
        "Recognize that (μy)' = μQ after multiplying through",
        "Practice the full method until it's automatic",
      ],
      confidence_checklist: [
        "Can identify first-order linear form",
        "Can put equation in standard form correctly",
        "Can compute integrating factor without errors",
        "Can apply the product rule in reverse",
        "Can solve for y and apply initial conditions",
      ],
    },
  };

  return contentMap[topicId] || {
    description: `Study guide for ${topicId}.`,
    pitfalls: ['Practice common error patterns', 'Check your algebra carefully'],
    study_strategy: ['Review fundamental concepts', 'Practice with past exam questions'],
    confidence_checklist: ['Can solve basic problems', 'Can handle exam-level difficulty'],
  };
}

// Helper function to get cross-topic links
async function getCrossTopicLinks(db: any, courseId: string, topicId: string, questions: any[]): Promise<Array<{ topic_id: string; coappear_rate: number }>> {
  if (questions.length === 0) return [];

  // Get exam IDs where this topic appears
  const examIds = [...new Set(questions.map(q => q.exam_id).filter(Boolean))];
  if (examIds.length === 0) return [];

  // Find other topics that appear on the same exams
  const placeholders = examIds.map(() => '?').join(',');
  const coappearing = await db.prepare(`
    SELECT q.topic_id, COUNT(DISTINCT q.exam_id) as coappear_count
    FROM exam_questions q
    WHERE q.exam_id IN (${placeholders})
    AND q.topic_id != ?
    AND q.topic_id IS NOT NULL
    GROUP BY q.topic_id
  `).bind(...examIds, topicId).all();

  const results = (coappearing.results ?? []) as any[];
  return results
    .map(r => ({
      topic_id: r.topic_id,
      coappear_rate: Math.round((r.coappear_count / examIds.length) * 100) / 100,
    }))
    .sort((a, b) => b.coappear_rate - a.coappear_rate)
    .slice(0, 5);
}

// Question bundle (3 questions for 1 credit)
app.post('/api/questions/bundle', requireAuth, async (c) => {
  const body = await json<{ course_id?: string; topic_id?: string; count?: number }>(c);
  const count = body.count ?? 3;
  if (!body.course_id) return c.json({ error: 'Missing course_id' }, 400);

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
    ? c.env.DB.prepare(query).bind(body.course_id, body.topic_id, count)
    : c.env.DB.prepare(query).bind(body.course_id, count);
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

  return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
});

// Practice questions (1 credit per question)
app.post('/api/questions/practice', requireAuth, async (c) => {
  const body = await json<{ course_id?: string; topic_ids?: string[]; technique?: string; count?: number }>(c);
  const count = body.count ?? 3;
  if (!body.course_id) return c.json({ error: 'Missing course_id' }, 400);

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
    `).bind(body.course_id, `%"${body.technique}"%`, count);
    results = await stmt.all();
  }
  else if (body.topic_ids && body.topic_ids.length > 0) {
    const placeholders = body.topic_ids.map(() => '?').join(',');
    const stmt = c.env.DB.prepare(
      `SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? AND q.topic_id IN (${placeholders}) ORDER BY RANDOM() LIMIT ?`
    ).bind(body.course_id, ...body.topic_ids, count);
    results = await stmt.all();
  } else {
    results = await c.env.DB.prepare('SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? ORDER BY RANDOM() LIMIT ?')
      .bind(body.course_id, count)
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

  return c.json({ questions: results.results ?? [], credits_remaining: creditsRemaining });
});

// Questions list (browse)
app.get('/api/questions', requireAuth, async (c) => {
  const userId = c.get('userId') as string;
  const user = await ensureMonthlyCredits(c.env.DB, userId);
  if (!user) return c.json({ error: 'Not found' }, 404);
  const featureGate = assertFeatureAccess(c, user, 'question_library');
  if (featureGate) return featureGate;

  const courseId = c.req.query('course_id');
  const topicId = c.req.query('topic_id');
  const examId = c.req.query('exam_id');
  const limit = Number(c.req.query('limit') ?? 20);
  if (!courseId) return c.json({ error: 'Missing course_id' }, 400);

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
  return c.json({ questions: results.results ?? [] });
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
  return c.json({ question: q });
});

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

    const questions = candidates.map((q) => ({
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
    }));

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
      await persistMidtermSession(midtermId, questions.map((q) => q.id), templateType, resolvedConfig);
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
    questions: selectedQuestions,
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
});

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
  return c.json({ question });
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
  const courseId = c.req.param('id');
  const exams = await c.env.DB.prepare(`
    SELECT e.*, COUNT(q.id) as question_count
    FROM exams e
    LEFT JOIN exam_questions q ON e.id = q.exam_id
    WHERE e.course_id = ?
      AND (e.exam_type IS NULL OR e.exam_type != 'Practice')
    GROUP BY e.id
    HAVING COUNT(q.id) > 0
    ORDER BY e.year DESC, e.exam_type ASC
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

  return c.json({ questions: questions.results ?? [] });
});

// Get exam stats for course home
app.get('/api/courses/:id/stats', requireAuth, async (c) => {
  const courseId = c.req.param('id');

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

  const courseId = c.req.param('id');
  const limit = Number(c.req.query('limit') ?? 50);

  const results = await c.env.DB.prepare(
    'SELECT q.*, t.name as topic_name FROM exam_questions q LEFT JOIN topics t ON q.topic_id = t.id WHERE q.course_id = ? LIMIT ?'
  ).bind(courseId, limit).all();

  return c.json({ questions: results.results ?? [] });
});

// Admin Contact Form Endpoints

// List contact form submissions with filters
app.get('/api/admin/contact-forms', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const query = c.req.query();

    const page = Math.max(1, parseInt(query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(query.limit || '20', 10)));
    const offset = (page - 1) * limit;
    const status = query.status;
    const search = query.search;

    // Build WHERE clause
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

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM contact_submissions ${whereClause}`;
    const countResult = await db.prepare(countQuery).bind(...params).first<{ total: number }>();
    const total = countResult?.total || 0;

    // Get submissions with pagination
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

// Get single contact form submission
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

    // Mark as read if status is 'new'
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

// Reply to contact form submission
app.put('/api/admin/contact-forms/:id/reply', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param('id');
    const body = await c.req.json<{ reply_message?: string }>();

    if (!body.reply_message || body.reply_message.trim().length === 0) {
      return c.json({ error: 'Reply message is required' }, 400);
    }

    const replyMessage = body.reply_message.trim();

    // Check if submission exists
    const submission = await db.prepare(`
      SELECT id, email, subject, name FROM contact_submissions WHERE id = ?
    `).bind(id).first<{ id: string; email: string; subject: string; name: string }>();

    if (!submission) {
      return c.json({ error: 'Contact form submission not found' }, 404);
    }

    // Store a stable actor label without persisting secret material.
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
      message: 'Reply recorded successfully',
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

// Delete contact form submission
app.delete('/api/admin/contact-forms/:id', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const id = c.req.param('id');

    // Check if submission exists
    const submission = await db.prepare(`
      SELECT id FROM contact_submissions WHERE id = ?
    `).bind(id).first<{ id: string }>();

    if (!submission) {
      return c.json({ error: 'Contact form submission not found' }, 404);
    }

    // Hard delete (following existing pattern in the codebase)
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

// ============================================================================
// ADMIN USER MANAGEMENT ENDPOINTS
// ============================================================================

// List users with pagination, search, and filters
app.get('/api/admin/users', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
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
      whereClause += ' AND plan = ?';
      params.push(plan);
    }

    const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
    const countResult = await db.prepare(countQuery).bind(...params).first<{ total: number }>();
    const total = countResult?.total ?? 0;

    const usersQuery = `
      SELECT id, email, name, credits, plan, monthly_credits, has_unlimited, unlimited_until,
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

// Get single user with details
app.get('/api/admin/users/:id', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');

    const user = await db.prepare(`
      SELECT id, email, name, credits, plan, monthly_credits, has_unlimited, unlimited_until,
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

// Update user
app.put('/api/admin/users/:id', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');
    const body = await json<{
      credits?: number;
      plan?: 'free' | 'starter' | 'unlimited';
      is_admin?: boolean;
      admin_notes?: string;
      monthly_credits?: number;
      has_unlimited?: number;
    }>(c);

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

    const updated = await db.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
    return c.json({ success: true, user: updated });
  } catch (error) {
    console.error('Update user error:', error);
    return c.json({ error: 'Failed to update user' }, 500);
  }
});

// Delete user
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

// Adjust user credits
app.post('/api/admin/users/:id/credits', requireAdmin, async (c) => {
  try {
    const db = c.env.DB;
    const userId = c.req.param('id');
    const body = await json<{ amount: number; reason: string }>(c);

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

// ============================================================================
// ADMIN SYSTEM HEALTH ENDPOINTS
// ============================================================================

// System health check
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

// System stats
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

// Static file serving - serve frontend for all non-API routes
app.get('*', async (c) => {
  const path = c.req.path;

  // Don't serve static files for API routes
  if (path.startsWith('/api/')) {
    return c.json({ error: 'Not Found' }, 404);
  }

  try {
    // Try to serve the requested file from ASSETS
    const assetResponse = await c.env.ASSETS.fetch(c.req.raw);

    // If the file exists (200 OK), return it
    if (assetResponse.status === 200) {
      return assetResponse;
    }

    // If file not found (404), serve index.html for SPA routing
    // This allows React Router to handle the route client-side
    if (assetResponse.status === 404) {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);

      // Return index.html with original status 200 so browser loads the SPA
      if (indexResponse.status === 200) {
        return indexResponse;
      }
    }

    // For any other status, pass through the original response
    return assetResponse;
  } catch (error) {
    console.error('Static file serving error:', error);

    // Even on error, try to serve index.html for SPA fallback
    try {
      const indexRequest = new Request(`${new URL(c.req.url).origin}/index.html`);
      const indexResponse = await c.env.ASSETS.fetch(indexRequest);
      if (indexResponse.status === 200) {
        return indexResponse;
      }
    } catch {
      // If even index.html fails, return the error
    }

    return c.json({ error: 'Not Found' }, 404);
  }
});

// Error handler
app.onError((err, c) => {
  console.error('Application error:', err);
  return c.json({ error: 'Internal Server Error' }, 500);
});

export default app;
