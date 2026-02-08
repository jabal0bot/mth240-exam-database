-- ==========================================
-- ARKIVED DATABASE SCHEMA OVERHAUL
-- Separates exam questions from practice/generated questions
-- ==========================================

-- ==========================================
-- 1. CORE TABLES (EXISTING - KEEP)
-- ==========================================

-- Users table (existing, no changes needed)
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
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table (existing)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER DEFAULT (strftime('%s', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Courses table (existing)
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  slug TEXT UNIQUE NOT NULL,
  exam_count INTEGER DEFAULT 0,
  is_active INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exams table (existing, enhanced)
CREATE TABLE IF NOT EXISTS exams (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  year INTEGER NOT NULL,
  semester TEXT NOT NULL,
  exam_type TEXT NOT NULL, -- 'Midterm 1', 'Midterm 2', 'Final', etc.
  total_points INTEGER NOT NULL,
  exam_date INTEGER,
  difficulty_label TEXT CHECK(difficulty_label IN ('easy', 'medium', 'hard')),
  processed INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- Topics table (existing)
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT, -- 'Integration Techniques', 'Differential Equations', etc.
  section TEXT, -- '3.1', '3.2', etc.
  difficulty INTEGER DEFAULT 3,
  frequency_score INTEGER DEFAULT 0,
  avg_points REAL DEFAULT 0,
  total_appearances INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- ==========================================
-- 2. QUESTION SOURCE TABLES (NEW)
-- ==========================================

-- Exam questions - REAL questions from actual exams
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
  techniques TEXT NOT NULL, -- JSON array: ["u_substitution", "integration_by_parts"]
  points INTEGER NOT NULL,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER, -- minutes

  -- Subparts (if question has a, b, c parts)
  has_subparts INTEGER DEFAULT 0,
  subparts_json TEXT, -- JSON array of subparts

  -- Pattern matching
  canonical_form TEXT, -- Abstract template: "\int v1^{c1} \cos(v1) dv1"
  similar_to_exams TEXT, -- JSON array: ["exam_id_1", "exam_id_2"]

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
);

-- Practice questions - Synthetic/created questions for practice
CREATE TABLE IF NOT EXISTS practice_questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,

  -- Content
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,

  -- Metadata
  techniques TEXT NOT NULL, -- JSON array
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER,

  -- Subparts
  has_subparts INTEGER DEFAULT 0,
  subparts_json TEXT,

  -- Pattern matching
  canonical_form TEXT,
  based_on_exam_id TEXT, -- If derived from an exam question pattern

  -- Practice-specific
  practice_type TEXT DEFAULT 'drill', -- 'drill', 'conceptual', 'technique_id', 'find_mistake'
  learning_objectives TEXT, -- JSON array of learning objectives
  hints TEXT, -- JSON array of progressive hints

  -- Authorship
  created_by TEXT DEFAULT 'system', -- 'system', 'admin', or user_id
  is_generated INTEGER DEFAULT 1,
  generation_method TEXT, -- 'ai', 'template', 'manual'

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

-- Conceptual questions - Theory, technique identification, etc.
CREATE TABLE IF NOT EXISTS conceptual_questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,

  -- Content
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,

  -- Metadata
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  estimated_time INTEGER,

  -- Conceptual-specific
  question_type TEXT NOT NULL, -- 'technique_id', 'compare_contrast', 'find_mistake', 'why_why_not', 'classify'
  options_json TEXT, -- For multiple choice: JSON array of options
  correct_option TEXT, -- For multiple choice

  -- Related techniques/topics
  techniques TEXT, -- JSON array of techniques being tested
  common_misconceptions TEXT, -- JSON array of misconceptions addressed

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

-- ==========================================
-- 3. UNIFIED QUESTIONS VIEW (FOR API)
-- ==========================================

-- View that combines all question types for the API
CREATE VIEW IF NOT EXISTS questions_unified AS
SELECT
  'exam' as source_table,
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
  NULL as practice_type,
  NULL as question_type,
  NULL as options_json,
  NULL as correct_option,
  eq.is_generated,
  NULL as based_on_exam_id
FROM exam_questions eq

UNION ALL

SELECT
  'practice' as source_table,
  pq.id,
  NULL as exam_id,
  pq.course_id,
  NULL as question_number,
  pq.question_text,
  pq.solution_steps,
  pq.answer,
  pq.topic_id,
  pq.section,
  pq.techniques,
  NULL as points,
  pq.difficulty,
  pq.is_tricky,
  pq.estimated_time,
  pq.has_subparts,
  pq.subparts_json,
  pq.canonical_form,
  '[]' as similar_to_exams,
  'practice' as source_type,
  pq.created_at,
  pq.updated_at,
  pq.practice_type,
  NULL as question_type,
  NULL as options_json,
  NULL as correct_option,
  pq.is_generated,
  pq.based_on_exam_id
FROM practice_questions pq

UNION ALL

SELECT
  'conceptual' as source_table,
  cq.id,
  NULL as exam_id,
  cq.course_id,
  NULL as question_number,
  cq.question_text,
  cq.solution_steps,
  cq.answer,
  cq.topic_id,
  cq.section,
  cq.techniques,
  NULL as points,
  cq.difficulty,
  cq.is_tricky,
  cq.estimated_time,
  0 as has_subparts,
  NULL as subparts_json,
  NULL as canonical_form,
  '[]' as similar_to_exams,
  'conceptual' as source_type,
  cq.created_at,
  cq.updated_at,
  NULL as practice_type,
  cq.question_type,
  cq.options_json,
  cq.correct_option,
  1 as is_generated,
  NULL as based_on_exam_id
FROM conceptual_questions cq;

-- ==========================================
-- 4. MIGRATION: MIGRATE EXISTING QUESTIONS
-- ==========================================

-- Migrate existing exam questions to exam_questions table
INSERT OR IGNORE INTO exam_questions (
  id, exam_id, course_id, question_number, question_text, solution_steps, answer,
  topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated, created_at
)
SELECT
  id, exam_id, course_id, question_number, question_text, solution_steps, answer,
  topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
  COALESCE(has_subparts, 0), subparts_json, canonical_form,
  COALESCE(similar_to_exams, '[]'),
  source_exam_year, source_exam_type, source_points, source_type,
  COALESCE(is_generated, 0), created_at
FROM questions
WHERE source_type = 'exam_archive';

-- Note: The old 'questions' table can be renamed to 'questions_backup' after migration
-- ALTER TABLE questions RENAME TO questions_backup;

-- ==========================================
-- 5. INDEXES FOR PERFORMANCE
-- ==========================================

-- Exam questions indexes
CREATE INDEX IF NOT EXISTS idx_exam_questions_exam ON exam_questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section);
CREATE INDEX IF NOT EXISTS idx_exam_questions_difficulty ON exam_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id);

-- Practice questions indexes
CREATE INDEX IF NOT EXISTS idx_practice_questions_topic ON practice_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_practice_questions_section ON practice_questions(section);
CREATE INDEX IF NOT EXISTS idx_practice_questions_type ON practice_questions(practice_type);
CREATE INDEX IF NOT EXISTS idx_practice_questions_difficulty ON practice_questions(difficulty);

-- Conceptual questions indexes
CREATE INDEX IF NOT EXISTS idx_conceptual_questions_topic ON conceptual_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_conceptual_questions_type ON conceptual_questions(question_type);

-- ==========================================
-- 6. QUESTION RELATIONSHIPS (NEW)
-- ==========================================

-- Table to track question relationships and patterns
CREATE TABLE IF NOT EXISTS question_patterns (
  id TEXT PRIMARY KEY,
  canonical_form TEXT NOT NULL,
  course_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,

  -- Pattern metadata
  pattern_name TEXT, -- Human-readable name
  techniques TEXT NOT NULL, -- JSON array

  -- Statistics
  appearance_count INTEGER DEFAULT 1,
  appearance_rate REAL DEFAULT 0, -- % of exams containing this pattern
  difficulty_avg REAL DEFAULT 0,

  -- First/last seen
  first_seen_year INTEGER,
  first_seen_exam_id TEXT,
  last_seen_year INTEGER,
  last_seen_exam_id TEXT,

  -- Example question
  example_question_id TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (course_id) REFERENCES courses(id),
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);

-- ==========================================
-- 7. USAGE ANALYTICS (OPTIONAL)
-- ==========================================

-- Track which questions are used in practice sessions
CREATE TABLE IF NOT EXISTS question_usage (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question_source TEXT NOT NULL, -- 'exam', 'practice', 'conceptual'
  session_id TEXT, -- Practice session ID

  -- Performance
  attempted INTEGER DEFAULT 0,
  correct INTEGER DEFAULT 0,
  time_spent INTEGER, -- seconds
  hints_used INTEGER DEFAULT 0,

  -- Timestamp
  accessed_at INTEGER DEFAULT (strftime('%s', 'now')),

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ==========================================
-- 8. VERIFICATION QUERIES
-- ==========================================

-- Count questions by type
SELECT 'exam_questions' as source, COUNT(*) as count FROM exam_questions
UNION ALL
SELECT 'practice_questions', COUNT(*) FROM practice_questions
UNION ALL
SELECT 'conceptual_questions', COUNT(*) FROM conceptual_questions;

-- Count by section (exam questions only)
SELECT section, COUNT(*) as count FROM exam_questions GROUP BY section ORDER BY section;

-- Count by topic
SELECT topic_id, COUNT(*) as count FROM exam_questions GROUP BY topic_id ORDER BY count DESC;
