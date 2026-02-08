-- ==========================================
-- MIGRATION SCRIPT: Old questions -> New schema
-- Run this AFTER creating new tables in schema-overhaul.sql
-- ==========================================

-- Step 1: Backup old questions table
ALTER TABLE questions RENAME TO questions_backup;

-- Step 2: Migrate exam questions to exam_questions table
INSERT INTO exam_questions (
  id, exam_id, course_id, question_number, question_text, solution_steps, answer,
  topic_id, section, techniques, points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated,
  created_at, updated_at
)
SELECT
  id,
  exam_id,
  course_id,
  question_number,
  question_text,
  solution_steps,
  answer,
  topic_id,
  section,
  techniques,
  points,
  difficulty,
  COALESCE(is_tricky, 0),
  estimated_time,
  COALESCE(has_subparts, 0),
  subparts_json,
  canonical_form,
  COALESCE(similar_to_exams, '[]'),
  source_exam_year,
  source_exam_type,
  source_points,
  COALESCE(source_type, 'exam_archive'),
  COALESCE(is_generated, 0),
  created_at,
  COALESCE(updated_at, created_at)
FROM questions_backup
WHERE source_type = 'exam_archive' OR source_type IS NULL OR source_type = 'exam';

-- Step 3: Verify migration
SELECT 'Migration verification' as status,
  (SELECT COUNT(*) FROM questions_backup) as old_count,
  (SELECT COUNT(*) FROM exam_questions) as new_count;

-- Step 4: Show breakdown by section (should match)
SELECT section, COUNT(*) as count FROM exam_questions GROUP BY section ORDER BY section;

-- Step 5: Show breakdown by topic
SELECT topic_id, COUNT(*) as count FROM exam_questions GROUP BY topic_id ORDER BY count DESC;

-- ==========================================
-- VERIFY AND CLEANUP (Run after verification)
-- ==========================================

-- Uncomment these lines after verifying migration was successful:
-- DROP TABLE questions_backup;
-- Or keep as backup: ALTER TABLE questions_backup RENAME TO questions_archive_backup;
