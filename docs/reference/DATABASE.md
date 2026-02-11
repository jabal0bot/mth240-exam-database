---
title: "Database Schema Documentation"
description: "> **Last Updated:** February 10, 2026  "
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Database Schema Documentation

> **Last Updated:** February 10, 2026  
> **Database:** Cloudflare D1 (SQLite)  
> **Database Name:** testament-db

---

## Overview

The Arkived platform uses Cloudflare D1, a SQLite database replicated globally at the edge. The schema supports user authentication, course content, exam analysis, and credit-based monetization.

**Note on Technique Data:** The Technique Mastery System (27 techniques) stores content in frontend JSON files (`frontend/src/data/techniques/`) rather than the database. This allows for rich, structured content without database overhead.

**Note on Topic Analysis Data:** Topic analysis patterns (7 topics) are stored in JSON files (`topic analysis data/`) for curated pattern recognition content.

---

## Entity Relationship Diagram

```
┌─────────────┐
│    users    │
└──────┬──────┘
       │ 1
       │
       │ N
┌──────┴──────┐         ┌──────────────┐
│  sessions   │         │   credit_    │
└─────────────┘         │ transactions │
                        └──────────────┘

┌─────────────┐
│   courses   │
└──────┬──────┘
       │ 1
       ├────────────────┬────────────────┐
       │ N              │ N              │ N
┌──────┴──────┐  ┌─────┴──────┐  ┌─────┴──────┐
│    exams    │  │   topics   │  │  questions │
└──────┬──────┘  └─────┬──────┘  └─────┬──────┘
       │ 1             │ 1              │
       │               │                │
       │ N             │ N              │
       └───────────────┴────────────────┘
                  questions

┌──────────────────┐
│ question_patterns│
└──────────────────┘

┌──────────────────┐
│contact_submissions│
└──────────────────┘
```

---

## Table Schemas

### users

Stores user accounts, authentication, and credit information.

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,                    -- UUID
  email TEXT UNIQUE NOT NULL,             -- User email (unique)
  password_hash TEXT NOT NULL,            -- PBKDF2 hash
  name TEXT,                              -- Display name
  credits INTEGER DEFAULT 5,              -- Current credit balance
  plan TEXT DEFAULT 'free',               -- 'free', 'starter', 'unlimited'
  monthly_credits INTEGER DEFAULT 5,      -- Credits to reset to each month
  has_unlimited INTEGER DEFAULT 0,        -- 1 if unlimited plan active
  unlimited_until TIMESTAMP,              -- Expiration for unlimited plan
  credits_reset_at TIMESTAMP,             -- Next credit reset date
  stripe_customer_id TEXT,                -- Stripe customer ID
  stripe_subscription_id TEXT,            -- Stripe subscription ID
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_stripe_customer ON users(stripe_customer_id);
```

**Constraints:**
- `email` must be unique
- `credits` cannot be negative (enforced in application)
- `plan` must be one of: 'free', 'starter', 'unlimited'

**Example Row:**
```json
{
  "id": "usr_abc123",
  "email": "student@example.com",
  "password_hash": "pbkdf2:sha256:100000$...",
  "name": "John Doe",
  "credits": 5,
  "plan": "free",
  "monthly_credits": 5,
  "has_unlimited": 0,
  "unlimited_until": null,
  "credits_reset_at": "2026-03-08T00:00:00Z",
  "stripe_customer_id": null,
  "stripe_subscription_id": null,
  "created_at": "2026-02-08T12:00:00Z",
  "updated_at": "2026-02-08T12:00:00Z"
}
```

---

### sessions

Stores active user sessions for authentication.

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,                    -- UUID (session token)
  user_id TEXT NOT NULL,                  -- Foreign key to users
  expires_at TIMESTAMP NOT NULL,          -- Session expiration (7 days)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_expires ON sessions(expires_at);
```

**Session Lifecycle:**
- Created on login/register
- Expires after 7 days
- Deleted on logout
- Automatically cleaned up (expired sessions removed)

**Example Row:**
```json
{
  "id": "sess_xyz789",
  "user_id": "usr_abc123",
  "expires_at": "2026-02-15T12:00:00Z",
  "created_at": "2026-02-08T12:00:00Z"
}
```

---

### courses

Stores course information (currently only Calculus 2).

```sql
CREATE TABLE courses (
  id TEXT PRIMARY KEY,                    -- 'calc2'
  name TEXT NOT NULL,                     -- 'Calculus 2'
  description TEXT,                       -- Course description
  exam_count INTEGER DEFAULT 0,           -- Number of exams analyzed
  is_active INTEGER DEFAULT 1,            -- 1 if course is active
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Example Row:**
```json
{
  "id": "calc2",
  "name": "Calculus 2",
  "description": "MTH240 - Integral Calculus, Series, and Differential Equations",
  "exam_count": 4,
  "is_active": 1,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-02-08T00:00:00Z"
}
```

---

### exams

Stores metadata about real past exams.

```sql
CREATE TABLE exams (
  id TEXT PRIMARY KEY,                    -- 'exam_2023_midterm_1'
  course_id TEXT NOT NULL,                -- Foreign key to courses
  year INTEGER NOT NULL,                  -- 2023
  semester TEXT,                          -- 'Fall', 'Spring', 'Summer'
  exam_type TEXT NOT NULL,                -- 'midterm', 'final'
  total_points INTEGER,                   -- Total points possible
  exam_date DATE,                         -- Date exam was given
  processed INTEGER DEFAULT 0,            -- 1 if questions extracted
  difficulty_label TEXT,                  -- 'easy', 'medium', 'hard'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE INDEX idx_exams_course ON exams(course_id);
CREATE INDEX idx_exams_year ON exams(year);
```

**Example Row:**
```json
{
  "id": "exam_2023_midterm_1",
  "course_id": "calc2",
  "year": 2023,
  "semester": "Fall",
  "exam_type": "midterm",
  "total_points": 100,
  "exam_date": "2023-10-15",
  "processed": 1,
  "difficulty_label": "medium",
  "created_at": "2026-01-15T00:00:00Z"
}
```

---

### topics

Stores course topics (chapters/sections).

```sql
CREATE TABLE topics (
  id TEXT PRIMARY KEY,                    -- 'integration_by_parts'
  course_id TEXT NOT NULL,                -- Foreign key to courses
  name TEXT NOT NULL,                     -- 'Integration by Parts'
  slug TEXT NOT NULL,                     -- 'integration-by-parts'
  category TEXT NOT NULL,                 -- 'integration', 'series', 'diffeq'
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),  -- 1-5 scale
  frequency_score DECIMAL(3,2),           -- 0.00-1.00 (appearance rate)
  avg_points DECIMAL(4,1),                -- Average points per question
  total_appearances INTEGER DEFAULT 0,    -- Number of times appeared
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE INDEX idx_topics_course ON topics(course_id);
CREATE INDEX idx_topics_category ON topics(category);
CREATE INDEX idx_topics_slug ON topics(slug);
```

**Categories:**
- `integration` - Integration techniques
- `applications` - Applications of integration
- `series` - Sequences and series
- `diffeq` - Differential equations
- `polar` - Polar coordinates
- `parametric` - Parametric equations

**Example Row:**
```json
{
  "id": "integration_by_parts",
  "course_id": "calc2",
  "name": "Integration by Parts",
  "slug": "integration-by-parts",
  "category": "integration",
  "difficulty": 3,
  "frequency_score": 0.75,
  "avg_points": 12.5,
  "total_appearances": 8,
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-02-08T00:00:00Z"
}
```

---

### questions

Stores individual exam questions with solutions.

```sql
CREATE TABLE questions (
  id TEXT PRIMARY KEY,                    -- 'q_2023_m1_4'
  exam_id TEXT NOT NULL,                  -- Foreign key to exams
  topic_id TEXT,                          -- Foreign key to topics (nullable)
  course_id TEXT NOT NULL,                -- Foreign key to courses
  section TEXT,                           -- Section number (e.g., '3.1', '4.2')
  question_text TEXT NOT NULL,            -- LaTeX-formatted question
  solution_steps TEXT,                    -- JSON array of solution steps
  answer TEXT,                            -- Final answer
  difficulty INTEGER CHECK (difficulty BETWEEN 1 AND 5),  -- 1-5 scale
  techniques TEXT,                        -- JSON array of techniques used
  estimated_time INTEGER,                 -- Minutes to solve
  source_exam_year INTEGER,               -- Year of source exam
  source_exam_type TEXT,                  -- 'midterm' or 'final'
  source_points INTEGER,                  -- Points on original exam
  canonical_form TEXT,                    -- Normalized question pattern
  similar_to_exams TEXT,                  -- JSON array of similar exam IDs
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

CREATE INDEX idx_questions_exam ON questions(exam_id);
CREATE INDEX idx_questions_topic ON questions(topic_id);
CREATE INDEX idx_questions_course ON questions(course_id);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_section ON questions(section);
```

**Note:** Total of 36 questions in database. Section 4.1 has 0 questions (acceptable).

**solution_steps Format:**
```json
[
  {
    "step": 1,
    "description": "Apply integration by parts formula",
    "latex": "\\int u \\, dv = uv - \\int v \\, du"
  },
  {
    "step": 2,
    "description": "Choose u and dv",
    "latex": "u = x, \\quad dv = e^x \\, dx"
  }
]
```

**techniques Format:**
```json
["integration_by_parts", "substitution", "simplification"]
```

**Example Row:**
```json
{
  "id": "q_2023_m1_4",
  "exam_id": "exam_2023_midterm_1",
  "topic_id": "integration_by_parts",
  "course_id": "calc2",
  "question_text": "Evaluate $\\int x e^x \\, dx$",
  "solution_steps": "[{\"step\":1,\"description\":\"Apply integration by parts\",\"latex\":\"...\"}]",
  "answer": "$xe^x - e^x + C$",
  "difficulty": 3,
  "techniques": "[\"integration_by_parts\"]",
  "estimated_time": 8,
  "source_exam_year": 2023,
  "source_exam_type": "midterm",
  "source_points": 12,
  "canonical_form": "int_x_exp",
  "similar_to_exams": "[\"exam_2022_midterm_1\",\"exam_2021_final\"]",
  "created_at": "2026-01-15T00:00:00Z",
  "updated_at": "2026-02-08T00:00:00Z"
}
```

---

### question_patterns

Stores recurring question patterns across exams (8 identified patterns).

```sql
CREATE TABLE question_patterns (
  id TEXT PRIMARY KEY,                    -- 'pattern_int_by_parts_poly'
  course_id TEXT NOT NULL,                -- Foreign key to courses
  topic_id TEXT NOT NULL,                 -- Foreign key to topics
  name TEXT NOT NULL,                     -- 'Polynomial times exponential'
  techniques TEXT,                        -- JSON array of techniques
  canonical_form TEXT,                    -- Regex or pattern identifier
  appearance_count INTEGER DEFAULT 0,     -- Times this pattern appeared
  appearance_rate DECIMAL(3,2),           -- 0.00-1.00 (frequency)
  first_seen_year INTEGER,                -- First year pattern appeared
  last_seen_year INTEGER,                 -- Most recent year
  example_question_id TEXT,               -- Foreign key to questions
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE,
  FOREIGN KEY (example_question_id) REFERENCES questions(id) ON DELETE SET NULL
);

CREATE INDEX idx_patterns_course ON question_patterns(course_id);
CREATE INDEX idx_patterns_topic ON question_patterns(topic_id);
```

**Note:** 8 patterns identified across 36 questions. Techniques stored as JSON arrays.

**Example Row:**
```json
{
  "id": "pattern_int_by_parts_poly",
  "course_id": "calc2",
  "topic_id": "integration_by_parts",
  "name": "Polynomial times exponential",
  "techniques": "[\"integration_by_parts\",\"repeated_integration\"]",
  "canonical_form": "int_poly_exp",
  "appearance_count": 6,
  "appearance_rate": 0.67,
  "first_seen_year": 2015,
  "last_seen_year": 2025,
  "example_question_id": "q_2023_m1_4",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-02-08T00:00:00Z"
}
```

---

### credit_transactions

Audit log for all credit changes.

```sql
CREATE TABLE credit_transactions (
  id TEXT PRIMARY KEY,                    -- UUID
  user_id TEXT NOT NULL,                  -- Foreign key to users
  amount INTEGER NOT NULL,                -- Credits added/removed (negative for deduction)
  type TEXT NOT NULL,                     -- 'deduction', 'purchase', 'reset', 'bonus'
  description TEXT,                       -- Human-readable description
  stripe_payment_intent_id TEXT,          -- Stripe payment ID (if applicable)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_transactions_user ON credit_transactions(user_id);
CREATE INDEX idx_transactions_created ON credit_transactions(created_at);
```

**Transaction Types:**
- `deduction` - Credits spent on features
- `purchase` - Credits bought via Stripe
- `reset` - Monthly credit reset
- `bonus` - Promotional credits

**Example Rows:**
```json
[
  {
    "id": "txn_001",
    "user_id": "usr_abc123",
    "amount": -2,
    "type": "deduction",
    "description": "Topic analysis viewed",
    "stripe_payment_intent_id": null,
    "created_at": "2026-02-08T12:30:00Z"
  },
  {
    "id": "txn_002",
    "user_id": "usr_abc123",
    "amount": 15,
    "type": "purchase",
    "description": "Starter plan purchase",
    "stripe_payment_intent_id": "pi_abc123",
    "created_at": "2026-02-08T13:00:00Z"
  }
]
```

---

### contact_submissions

Stores contact form submissions.

```sql
CREATE TABLE contact_submissions (
  id TEXT PRIMARY KEY,                    -- UUID
  name TEXT NOT NULL,                     -- Submitter name
  email TEXT NOT NULL,                    -- Submitter email
  subject TEXT NOT NULL,                  -- Message subject
  message TEXT NOT NULL,                  -- Message body
  page_url TEXT,                          -- Page where form was submitted
  user_agent TEXT,                        -- Browser user agent
  status TEXT DEFAULT 'new',              -- 'new', 'read', 'replied'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_contact_status ON contact_submissions(status);
CREATE INDEX idx_contact_created ON contact_submissions(created_at);
```

**Example Row:**
```json
{
  "id": "contact_001",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "subject": "Question about credit system",
  "message": "How do monthly credits work?",
  "page_url": "https://arkived.org/",
  "user_agent": "Mozilla/5.0...",
  "status": "new",
  "created_at": "2026-02-08T14:00:00Z"
}
```

---

### password_change_codes

Stores password reset codes for account recovery.

```sql
CREATE TABLE password_change_codes (
  id TEXT PRIMARY KEY,                    -- UUID
  user_id TEXT NOT NULL,                  -- Foreign key to users
  code TEXT NOT NULL,                     -- 6-digit reset code
  expires_at TIMESTAMP NOT NULL,          -- Expiration time (15 minutes)
  used INTEGER DEFAULT 0,                 -- 1 if code has been used
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_password_codes_user ON password_change_codes(user_id);
CREATE INDEX idx_password_codes_code ON password_change_codes(code);
CREATE INDEX idx_password_codes_expires ON password_change_codes(expires_at);
```

**Example Row:**
```json
{
  "id": "code_001",
  "user_id": "usr_abc123",
  "code": "123456",
  "expires_at": "2026-02-09T12:15:00Z",
  "used": 0,
  "created_at": "2026-02-09T12:00:00Z"
}
```

**Usage:**
- User requests password reset
- System generates 6-digit code
- Code expires after 15 minutes
- Code can only be used once
- Old codes are cleaned up automatically

---

## Common Queries

### User Authentication

**Register User:**
```sql
INSERT INTO users (id, email, password_hash, name, credits, plan, monthly_credits, credits_reset_at)
VALUES (?, ?, ?, ?, 5, 'free', 5, datetime('now', '+30 days'));
```

**Login (Get User by Email):**
```sql
SELECT * FROM users WHERE email = ?;
```

**Create Session:**
```sql
INSERT INTO sessions (id, user_id, expires_at)
VALUES (?, ?, datetime('now', '+7 days'));
```

**Validate Session:**
```sql
SELECT u.* FROM users u
JOIN sessions s ON u.id = s.user_id
WHERE s.id = ? AND s.expires_at > datetime('now');
```

---

### Credit Management

**Check Credit Balance:**
```sql
SELECT credits, has_unlimited, unlimited_until FROM users WHERE id = ?;
```

**Deduct Credits:**
```sql
UPDATE users SET credits = credits - ? WHERE id = ?;
```

**Log Transaction:**
```sql
INSERT INTO credit_transactions (id, user_id, amount, type, description)
VALUES (?, ?, ?, ?, ?);
```

**Monthly Reset:**
```sql
UPDATE users 
SET credits = monthly_credits, 
    credits_reset_at = datetime('now', '+30 days')
WHERE id = ? AND credits_reset_at < datetime('now');
```

---

### Course Content

**Get All Topics for Course:**
```sql
SELECT t.*, COUNT(q.id) as question_count
FROM topics t
LEFT JOIN questions q ON t.id = q.topic_id
WHERE t.course_id = ?
GROUP BY t.id
ORDER BY t.total_appearances DESC;
```

**Get Questions by Topic:**
```sql
SELECT * FROM questions
WHERE topic_id = ? AND course_id = ?
ORDER BY difficulty, RANDOM()
LIMIT ?;
```

**Get Exam Statistics:**
```sql
SELECT 
  COUNT(*) as total_questions,
  AVG(difficulty) as avg_difficulty,
  SUM(source_points) as total_points
FROM questions
WHERE exam_id = ?;
```

---

### Analysis Queries

**Topic Frequency Distribution:**
```sql
SELECT 
  t.name,
  t.category,
  COUNT(q.id) as question_count,
  AVG(q.difficulty) as avg_difficulty,
  SUM(q.source_points) as total_points
FROM topics t
LEFT JOIN questions q ON t.id = q.topic_id
WHERE t.course_id = ?
GROUP BY t.id
ORDER BY question_count DESC;
```

**Difficulty Breakdown:**
```sql
SELECT 
  difficulty,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM questions WHERE course_id = ?), 2) as percentage
FROM questions
WHERE course_id = ?
GROUP BY difficulty
ORDER BY difficulty;
```

**High-Value Topics (Most Points):**
```sql
SELECT 
  t.name,
  SUM(q.source_points) as total_points,
  COUNT(q.id) as question_count,
  AVG(q.source_points) as avg_points
FROM topics t
JOIN questions q ON t.id = q.topic_id
WHERE t.course_id = ?
GROUP BY t.id
ORDER BY total_points DESC
LIMIT 5;
```

---

## Data Seeding

### Test Users

```sql
-- Free tier user
INSERT INTO users (id, email, password_hash, name, credits, plan, monthly_credits, credits_reset_at)
VALUES (
  'test_user_1',
  'test@example.com',
  'pbkdf2:sha256:100000$...',
  'Test User',
  5,
  'free',
  5,
  datetime('now', '+30 days')
);

-- Unlimited user
INSERT INTO users (id, email, password_hash, name, credits, plan, has_unlimited, unlimited_until)
VALUES (
  'test_user_2',
  'unlimited@example.com',
  'pbkdf2:sha256:100000$...',
  'Unlimited User',
  999,
  'unlimited',
  1,
  datetime('now', '+365 days')
);
```

### Sample Course Data

See `worker/scripts/seed-mth240.sql` for complete data seeding.

---

## Database Maintenance

### Cleanup Expired Sessions

```sql
DELETE FROM sessions WHERE expires_at < datetime('now');
```

### Recalculate Topic Statistics

```sql
UPDATE topics
SET total_appearances = (
  SELECT COUNT(*) FROM questions WHERE topic_id = topics.id
),
frequency_score = (
  SELECT COUNT(*) * 1.0 / (SELECT COUNT(*) FROM questions WHERE course_id = topics.course_id)
  FROM questions WHERE topic_id = topics.id
)
WHERE course_id = 'calc2';
```

### Archive Old Contact Submissions

```sql
UPDATE contact_submissions
SET status = 'archived'
WHERE created_at < datetime('now', '-90 days') AND status = 'read';
```

---

## Performance Considerations

### Indexes
- All foreign keys have indexes
- Frequently queried columns (email, expires_at) have indexes
- Composite indexes for common query patterns

### Query Optimization
- Use prepared statements (prevents SQL injection, improves performance)
- Limit result sets with LIMIT clause
- Use COUNT(*) instead of fetching all rows
- Avoid SELECT * in production (specify columns)

### D1 Limitations
- SQLite-based (no stored procedures)
- Read-after-write consistency (eventual consistency for global replication)
- 1MB query result limit
- 100k queries/day on free tier

---

## Backup & Recovery

### Backup Strategy
- Cloudflare D1 automatic backups (daily)
- Export to JSON for local backup
- Version control for schema changes

### Export Data

```bash
# Export all tables
wrangler d1 export testament-db --output backup.sql

# Export specific table
wrangler d1 execute testament-db --command "SELECT * FROM users" --json > users.json
```

### Restore Data

```bash
# Import from SQL file
wrangler d1 execute testament-db --file backup.sql
```

---

## Related Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture
- [API_REFERENCE.md](./API_REFERENCE.md) - API endpoints using this schema
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Database deployment
