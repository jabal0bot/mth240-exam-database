-- Migration: Repair unified questions view and normalize legacy midterm exam IDs
-- Created: 2026-02-23
-- Description:
--   1) Recreate questions_unified so it does not reference missing conceptual columns.
--   2) Ensure practice/conceptual tables exist for view dependencies.
--   3) Normalize exam_questions.exam_id using canonical IDs derived from question IDs.

CREATE TABLE IF NOT EXISTS practice_questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,
  techniques TEXT NOT NULL,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  is_tricky INTEGER DEFAULT 0,
  estimated_time INTEGER,
  has_subparts INTEGER DEFAULT 0,
  subparts_json TEXT,
  canonical_form TEXT,
  based_on_exam_id TEXT,
  practice_type TEXT DEFAULT 'drill',
  is_generated INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS conceptual_questions (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  section TEXT NOT NULL,
  question_text TEXT NOT NULL,
  solution_steps TEXT NOT NULL,
  answer TEXT NOT NULL,
  difficulty INTEGER CHECK(difficulty BETWEEN 1 AND 5),
  estimated_time INTEGER,
  question_type TEXT NOT NULL,
  options_json TEXT,
  correct_option TEXT,
  techniques TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP VIEW IF EXISTS questions_unified;

CREATE VIEW questions_unified AS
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
FROM conceptual_questions cq;

-- Create canonical exam rows before rewriting exam_ids on question rows.
INSERT OR IGNORE INTO exams (
  id,
  course_id,
  course_code,
  year,
  semester,
  exam_type,
  total_points,
  exam_date,
  difficulty_label,
  processed
)
SELECT DISTINCT
  canonical_exam_id,
  COALESCE(existing_exam.course_id, q.course_id, 'calc2') AS course_id,
  COALESCE(existing_exam.course_code, 'MTH240') AS course_code,
  COALESCE(existing_exam.year, q.source_exam_year, CAST(substr(canonical_exam_id, 1, 4) AS INTEGER)) AS year,
  COALESCE(
    existing_exam.semester,
    CASE
      WHEN canonical_exam_id LIKE '%_winter_%' THEN 'Winter'
      WHEN canonical_exam_id LIKE '%_spring_%' THEN 'Spring'
      WHEN canonical_exam_id LIKE '%_summer_%' THEN 'Summer'
      WHEN canonical_exam_id LIKE '%_fall_%' THEN 'Fall'
      ELSE 'Unknown'
    END
  ) AS semester,
  COALESCE(
    existing_exam.exam_type,
    CASE
      WHEN canonical_exam_id LIKE '%_midterm_1' THEN 'Midterm 1'
      WHEN canonical_exam_id LIKE '%_midterm_2' THEN 'Midterm 2'
      ELSE 'Midterm'
    END
  ) AS exam_type,
  COALESCE(existing_exam.total_points, 50) AS total_points,
  COALESCE(existing_exam.exam_date, 0) AS exam_date,
  COALESCE(existing_exam.difficulty_label, 'medium') AS difficulty_label,
  COALESCE(existing_exam.processed, 1) AS processed
FROM (
  SELECT
    id,
    course_id,
    source_exam_year,
    exam_id AS legacy_exam_id,
    REPLACE(
      REPLACE(substr(id, 3, length(id) - length(question_number) - 3), 'midterm1', 'midterm_1'),
      'midterm2',
      'midterm_2'
    ) AS canonical_exam_id
  FROM exam_questions
  WHERE id GLOB 'q_*midterm*_*'
) q
LEFT JOIN exams existing_exam ON existing_exam.id = q.legacy_exam_id
WHERE canonical_exam_id IS NOT NULL
  AND canonical_exam_id != '';

-- Normalize exam_ids in exam_questions to match canonical IDs in question IDs.
UPDATE exam_questions
SET exam_id = REPLACE(
  REPLACE(substr(id, 3, length(id) - length(question_number) - 3), 'midterm1', 'midterm_1'),
  'midterm2',
  'midterm_2'
)
WHERE id GLOB 'q_*midterm*_*'
  AND exam_id != REPLACE(
    REPLACE(substr(id, 3, length(id) - length(question_number) - 3), 'midterm1', 'midterm_1'),
    'midterm2',
    'midterm_2'
  );

-- Remove now-unused legacy exam rows if nothing references them anymore.
DELETE FROM exams
WHERE id IN ('2015_winter', '2016_winter', '2019_winter')
  AND NOT EXISTS (
    SELECT 1
    FROM exam_questions q
    WHERE q.exam_id = exams.id
  );
