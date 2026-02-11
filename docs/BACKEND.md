# Backend (Implemented vs Planned)

> **Last Updated:** 2026-02-11
> **Runtime:** Cloudflare Workers (Hono)
> **Database:** Cloudflare D1 (SQLite)

This document merges the prior backend docs into a single source with a clear split between **Implemented** and **Planned**. The implemented section reflects the current worker code in `worker/src/index.ts`.

---

## Implemented

### Database Schema (D1)

**Table: `users`**
```sql
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,   -- PBKDF2 (salt:hash)
  credits INTEGER DEFAULT 5,
  plan TEXT DEFAULT 'free',      -- 'free' | 'starter' | 'unlimited'
  monthly_credits INTEGER DEFAULT 5,
  has_unlimited INTEGER DEFAULT 0,
  unlimited_until INTEGER,
  credits_reset_at INTEGER,
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: `sessions`**
```sql
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,           -- session token
  user_id TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Table: `courses`**
```sql
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,           -- 'calc2', 'calc3', etc.
  name TEXT NOT NULL,
  description TEXT,
  exam_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Table: `exams`**
```sql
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
);
```

**Table: `topics`**
```sql
CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),
  frequency_score DECIMAL(3,2),
  avg_points DECIMAL(4,1),
  total_appearances INTEGER DEFAULT 0,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);
```

**Table: `exam_questions`**
```sql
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
);
```

**Table: `question_patterns`**
```sql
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
);
```

**Table: `credit_transactions`**
```sql
CREATE TABLE IF NOT EXISTS credit_transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  amount INTEGER NOT NULL,
  type TEXT NOT NULL,
  description TEXT,
  stripe_payment_intent_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Table: `user_midterms`**
```sql
CREATE TABLE IF NOT EXISTS user_midterms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  course_id TEXT NOT NULL,
  template_type TEXT NOT NULL CHECK(template_type IN ('easy', 'sample', 'hard', 'custom')),
  config_json TEXT,
  question_ids TEXT NOT NULL,    -- JSON array
  current_question_index INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  status TEXT DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'abandoned')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Table: `contact_submissions`**
```sql
CREATE TABLE IF NOT EXISTS contact_submissions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  page_url TEXT,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status TEXT DEFAULT 'new'
);
```

**Table: `password_change_codes`**
```sql
CREATE TABLE IF NOT EXISTS password_change_codes (
  user_id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  used INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

**Table: `pattern_workbench_patterns`**
```sql
CREATE TABLE IF NOT EXISTS pattern_workbench_patterns (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  canonical_form_latex TEXT NOT NULL,
  category TEXT NOT NULL,        -- e.g., 'integration', 'differential_equations'
  subcategory TEXT,              -- e.g., 'power_reduction', 'cyclic'
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  source_meta_json TEXT NOT NULL, -- JSON: { exam_year, exam_type, frequency, etc. }
  tutor_json TEXT,               -- JSON: tutoring content
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Indexes (created in init)**
```sql
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_topics_course ON topics(course_id);
CREATE INDEX IF NOT EXISTS idx_topics_category ON topics(category);
CREATE INDEX IF NOT EXISTS idx_exam_questions_exam ON exam_questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_topic ON exam_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_exam_questions_section ON exam_questions(section);
CREATE INDEX IF NOT EXISTS idx_exam_questions_difficulty ON exam_questions(difficulty);
CREATE INDEX IF NOT EXISTS idx_exam_questions_course ON exam_questions(course_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_type ON credit_transactions(user_id, type);
CREATE INDEX IF NOT EXISTS idx_transactions_user_created ON credit_transactions(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_user_midterms_user ON user_midterms(user_id);
CREATE INDEX IF NOT EXISTS idx_user_midterms_status ON user_midterms(status);
CREATE INDEX IF NOT EXISTS idx_pattern_workbench_course ON pattern_workbench_patterns(course_id);
```

### Auth & Sessions
- Password hashing: PBKDF2 via Web Crypto
- Session token stored in `sessions` table
- Auth header: `Authorization: Bearer <session>`

### Implemented API Endpoints

**Auth**
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

**Credits**
- `GET /api/credits/balance`
- `GET /api/credits/transactions` (auth)
- `POST /api/credits/purchase` (placeholder: returns checkout URL stub)

**Courses**
- `GET /api/courses` (public)
- `GET /api/courses/:id/stats`
- `GET /api/courses/:id/exams`
- `GET /api/courses/:id/topics`
- `GET /api/courses/:id/topics/public`
- `GET /api/courses/:id/techniques/:techniqueId/count` (public)

**Analysis**
- `GET /api/courses/:id/analysis` (costs 2 credits)
- `GET /api/courses/:id/analysis-detailed` (costs 2 credits) - **NEW: Unified topic analysis hub**

**Questions**
- `GET /api/questions` (browse)
- `GET /api/questions/:id` (single question)
- `POST /api/questions/practice` (cost per question, supports technique filtering)
- `POST /api/questions/bundle` (3 questions for 1 credit)
- `GET /api/questions/public` (public samples)

**Exams**
- `GET /api/exams/:examId/questions`

**User**
- `GET /api/user/stats` (auth)
- `POST /api/user/delete-account` (auth)
- `POST /api/user/request-password-change` (auth)
- `POST /api/user/change-password` (auth)

**Public**
- `GET /api/stats` (public)
- `GET /api/featured-question` (no auth required)
- `GET /api/topics` (public)
- `GET /api/topics/:topicId/public` (public topic preview)

**Midterm**
- `GET /api/midterm/presets` (public)
- `POST /api/midterm/generate` (costs 2–4 credits)
- `GET /api/midterm/saved` (auth)
- `GET /api/midterm/:id` (auth)
- `POST /api/midterm/:id/progress` (auth)

**Stripe**
- `POST /api/stripe/create-checkout` (auth)
- `POST /api/stripe/webhook` (public)

**Pattern Workbench**
- `GET /api/pattern-workbench/patterns` (public)
- `GET /api/pattern-workbench/patterns/:patternId` (public)

**Contact**
- `POST /api/contact` (public)

**Admin (protected)**
- `POST /api/admin/seed-mth240` (requires admin key in production)
- `POST /api/admin/create-test-users` (requires admin key in production)

---

## Planned (Not Implemented Yet)

These items came from the original backend design docs and are still planned.

### Additional Tables
- `question_options` (MCQ choices)
- `user_progress`
- `user_courses`
- `exam_analysis` or `analysis_cache`

### Planned/Unimplemented Endpoints
- `GET /api/courses/:id`
- `POST /api/courses/:id/enroll`
- `POST /api/questions/:id/start`
- `POST /api/questions/:id/solution`
- `POST /api/questions/:id/submit`
- `POST /api/assessment/weak-topics`

### Additional Backend Architecture (Planned)
- Modular route files (`routes/auth.ts`, `routes/questions.ts`, etc.)
- Service layer (`credit.service.ts`, `analysis.service.ts`, etc.)
- Rate limiting middleware
- Cache strategy for analysis/questions

---

## Notes

- This doc is the new backend single source. The old docs remain for now:
  - `docs/BACKEND_STRUCTURE.md`
  - `docs/BACKEND_DESIGN.md`
- If you want, I can replace the old files with a short pointer to this doc.
