async function runSql(db: D1Database, sql: string): Promise<void> {
  await db.prepare(sql).run();
}

async function addColumn(db: D1Database, table: string, columnDef: string): Promise<void> {
  try {
    await runSql(db, `ALTER TABLE ${table} ADD COLUMN ${columnDef}`);
  } catch {
    // ignore if column exists
  }
}

export async function ensurePatternWorkbenchTable(db: D1Database): Promise<void> {
  await runSql(db, `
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
  `);

  await addColumn(db, 'pattern_workbench_patterns', 'workbench_json TEXT');
  await addColumn(db, 'pattern_workbench_patterns', 'variant_drills_json TEXT');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id)');
}

export async function ensurePasswordResetTokensTable(db: D1Database): Promise<void> {
  await runSql(db, `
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
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_password_reset_token_hash ON password_reset_tokens(token_hash)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id, created_at)');
}

export async function ensurePasswordChangeCodesTable(db: D1Database): Promise<void> {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS password_change_codes (
      user_id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_password_change_codes_created_at ON password_change_codes(created_at)');
}

export async function ensureSignupVerificationTable(db: D1Database): Promise<void> {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS signup_verification_codes (
      email TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      used INTEGER DEFAULT 0
    )
  `);
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_signup_verification_created_at ON signup_verification_codes(created_at)');
}

export async function ensureLoginRateLimitTable(db: D1Database): Promise<void> {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS login_rate_limits (
      key TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL,
      blocked_until INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL
    )
  `);
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_login_rate_limits_blocked_until ON login_rate_limits(blocked_until)');
}

export async function ensureTechniqueMasteryTable(db: D1Database): Promise<void> {
  await runSql(db, `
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
  `);
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_user_technique_mastery_user ON user_technique_mastery(user_id, completed_at DESC)');
}

export async function ensureUserMidtermsTable(db: D1Database): Promise<void> {
  await runSql(db, `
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
  `);

  await addColumn(db, 'user_midterms', 'name TEXT');
  await addColumn(db, 'user_midterms', 'template_type TEXT');
  await addColumn(db, 'user_midterms', 'config_json TEXT');
  await addColumn(db, 'user_midterms', 'question_ids TEXT DEFAULT "[]"');
  await addColumn(db, 'user_midterms', 'current_question_index INTEGER DEFAULT 0');
  await addColumn(db, 'user_midterms', 'time_spent_seconds INTEGER DEFAULT 0');
  await addColumn(db, 'user_midterms', 'status TEXT DEFAULT "in_progress"');
  await addColumn(db, 'user_midterms', 'completed_at INTEGER');
  await addColumn(db, 'user_midterms', 'created_at INTEGER');
  await addColumn(db, 'user_midterms', 'updated_at INTEGER');

  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_user_midterms_user_course_status ON user_midterms(user_id, course_id, status)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_user_midterms_updated_at ON user_midterms(updated_at DESC)');
}

export async function ensureFeatureUsageTable(db: D1Database): Promise<void> {
  await runSql(db, `
    CREATE TABLE IF NOT EXISTS feature_usage (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      feature_type TEXT NOT NULL CHECK(feature_type IN ('technique', 'pattern')),
      feature_id TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_created ON feature_usage(user_id, feature_type, created_at)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_feature_usage_user_type_feature ON feature_usage(user_id, feature_type, feature_id)');
}

export async function ensureReferralsTable(db: D1Database): Promise<void> {
  await addColumn(db, 'users', 'referral_code TEXT');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)');

  await runSql(db, `
    CREATE TABLE IF NOT EXISTS referrals (
      id TEXT PRIMARY KEY,
      referrer_id TEXT NOT NULL,
      referred_user_id TEXT NOT NULL,
      credits_awarded INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (referred_user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await addColumn(db, 'referrals', 'credits_awarded INTEGER DEFAULT 0');
  await addColumn(db, 'referrals', 'created_at INTEGER');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON referrals(referrer_id)');
}

export async function initializeDatabase(db: D1Database): Promise<void> {
  await runSql(db, `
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

  await addColumn(db, 'users', 'referral_code TEXT');
  await addColumn(db, 'users', 'is_admin INTEGER DEFAULT 0');
  await addColumn(db, 'users', 'admin_notes TEXT');
  await addColumn(db, 'users', 'name TEXT');
  await addColumn(db, 'users', 'credits_reset_at INTEGER');
  await addColumn(db, 'users', 'stripe_customer_id TEXT');
  await addColumn(db, 'users', 'stripe_subscription_id TEXT');
  await addColumn(db, 'users', 'plan TEXT DEFAULT "free"');
  await addColumn(db, 'users', 'monthly_credits INTEGER DEFAULT 5');
  await addColumn(db, 'users', 'has_unlimited INTEGER DEFAULT 0');
  await addColumn(db, 'users', 'unlimited_until INTEGER');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_users_referral_code ON users(referral_code)');

  await runSql(db, `
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  await runSql(db, `
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      exam_count INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await runSql(db, `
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

  await addColumn(db, 'exams', 'difficulty_label TEXT');
  await addColumn(db, 'exams', 'course_code TEXT');

  await runSql(db, `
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

  await addColumn(db, 'topics', 'section TEXT');

  await runSql(db, `
    CREATE TABLE IF NOT EXISTS exam_questions (
      id TEXT PRIMARY KEY,
      exam_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      question_number TEXT NOT NULL,
      question_text TEXT NOT NULL,
      solution_steps TEXT NOT NULL,
      answer TEXT NOT NULL,
      topic_id TEXT NOT NULL,
      section TEXT NOT NULL CHECK(section IN ('3.1', '3.2', '3.3', '3.4', '3.7', '4.1', '4.2', '4.5')),
      source_section_label TEXT,
      source_topic_label TEXT,
      source_difficulty_label TEXT,
      techniques TEXT NOT NULL,
      points INTEGER NOT NULL,
      difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
      is_tricky INTEGER DEFAULT 0,
      estimated_time INTEGER,
      has_subparts INTEGER DEFAULT 0,
      subparts_json TEXT,
      canonical_form TEXT,
      similar_to_exams TEXT,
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
  await addColumn(db, 'exam_questions', 'source_section_label TEXT');
  await addColumn(db, 'exam_questions', 'source_topic_label TEXT');
  await addColumn(db, 'exam_questions', 'source_difficulty_label TEXT');

  await runSql(db, `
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

  await runSql(db, `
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

  await runSql(db, 'DROP VIEW IF EXISTS questions_unified');
  await runSql(db, `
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

  await runSql(db, `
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

  await runSql(db, `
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

  await runSql(db, `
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

  await addColumn(db, 'contact_submissions', 'replied_at INTEGER');
  await addColumn(db, 'contact_submissions', 'replied_by TEXT');
  await addColumn(db, 'contact_submissions', 'reply_message TEXT');

  await ensurePasswordChangeCodesTable(db);
  await ensurePasswordResetTokensTable(db);
  await ensureLoginRateLimitTable(db);
  await ensureSignupVerificationTable(db);

  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_topics_course ON topics(course_id)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type)');
  await runSql(db, 'CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at)');

  await runSql(db, `
    INSERT OR IGNORE INTO courses (id, name, description, exam_count) VALUES
    ('calc2', 'Calculus 2', 'Integration techniques, series, parametric equations, and applications', 5)
  `);
}
