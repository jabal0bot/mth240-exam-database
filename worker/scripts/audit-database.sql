-- ==========================================
-- DATABASE LATEX AUDIT QUERIES
-- Run these against the D1 database to check for LaTeX malformations
-- ==========================================

-- ==========================================
-- 1. FIND MALFORMED \frac COMMANDS
-- Check for 'rac{' without preceding backslash (missing \)
-- ==========================================

-- Check exam_questions table for malformed frac
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content
FROM exam_questions
WHERE question_text LIKE '%rac{%'
  AND question_text NOT LIKE '%\frac{%'

UNION ALL

SELECT
    id,
    exam_id,
    question_number,
    'solution_steps' as column_name,
    solution_steps as content
FROM exam_questions
WHERE solution_steps LIKE '%rac{%'
  AND solution_steps NOT LIKE '%\frac{%'

UNION ALL

SELECT
    id,
    exam_id,
    question_number,
    'answer' as column_name,
    answer as content
FROM exam_questions
WHERE answer LIKE '%rac{%'
  AND answer NOT LIKE '%\frac{%';

-- ==========================================
-- 2. FIND UNESCAPED TRIG FUNCTIONS IN MATH MODE
-- Check for sin, cos, tan, ln without backslash in $...$ delimiters
-- ==========================================

-- Check for unescaped sin
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content
FROM exam_questions
WHERE (question_text LIKE '%$%sin%' OR question_text LIKE '%sin%$%')
  AND question_text NOT LIKE '%\sin%';

-- Check for unescaped cos
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content
FROM exam_questions
WHERE (question_text LIKE '%$%cos%' OR question_text LIKE '%cos%$%')
  AND question_text NOT LIKE '%\cos%';

-- Check for unescaped tan
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content
FROM exam_questions
WHERE (question_text LIKE '%$%tan%' OR question_text LIKE '%tan%$%')
  AND question_text NOT LIKE '%\tan%';

-- Check for unescaped ln
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content
FROM exam_questions
WHERE (question_text LIKE '%$%ln%' OR question_text LIKE '%ln%$%')
  AND question_text NOT LIKE '%\ln%';

-- ==========================================
-- 3. FIND MISSING MATH DELIMITERS
-- Check for LaTeX commands outside of $...$ delimiters
-- ==========================================

-- Find rows where LaTeX commands appear without surrounding math delimiters
-- This checks for common patterns like \frac, \int, \sqrt not in math mode
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    question_text as content,
    CASE
        WHEN question_text LIKE '%\frac{%' AND question_text NOT LIKE '%$%\frac{%' THEN 'frac outside math mode'
        WHEN question_text LIKE '%\int%' AND question_text NOT LIKE '%$%\int%' THEN 'int outside math mode'
        WHEN question_text LIKE '%\sqrt{%' AND question_text NOT LIKE '%$%\sqrt{%' THEN 'sqrt outside math mode'
        ELSE 'other'
    END as issue_type
FROM exam_questions
WHERE (question_text LIKE '%\frac{%' OR question_text LIKE '%\int%' OR question_text LIKE '%\sqrt{%')
  AND question_text NOT LIKE '%$%\frac{%'
  AND question_text NOT LIKE '%$%\int%'
  AND question_text NOT LIKE '%$%\sqrt%';

-- ==========================================
-- 4. CHECK SUBPARTS_JSON FOR LATEX ISSUES
-- Verify proper escaping in JSON content
-- ==========================================

-- Find subparts_json with potential LaTeX escaping issues
-- In proper JSON, backslashes should be escaped as \\
SELECT
    id,
    exam_id,
    question_number,
    subparts_json
FROM exam_questions
WHERE has_subparts = 1
  AND subparts_json IS NOT NULL
  AND (
      -- Look for single backslash before LaTeX commands (potential issue)
      subparts_json LIKE '%"solution": "\%"%'  -- Should be \\
      OR subparts_json LIKE '%"text": "\%"%'   -- Should be \\
      -- Look for unescaped special characters
      OR subparts_json LIKE '%"solution": "%frac{%"%'  -- Missing backslash
      OR subparts_json LIKE '%"text": "%frac{%"%'      -- Missing backslash
  );

-- ==========================================
-- 5. SUMMARY STATISTICS
-- Get counts of LaTeX usage by table/column
-- ==========================================

-- Count LaTeX commands in exam_questions
SELECT
    'exam_questions' as table_name,
    'question_text' as column_name,
    COUNT(*) as total_rows,
    SUM(CASE WHEN question_text LIKE '%\frac{%' THEN 1 ELSE 0 END) as frac_count,
    SUM(CASE WHEN question_text LIKE '%\int%' THEN 1 ELSE 0 END) as int_count,
    SUM(CASE WHEN question_text LIKE '%\sqrt{%' THEN 1 ELSE 0 END) as sqrt_count,
    SUM(CASE WHEN question_text LIKE '%\lim%' THEN 1 ELSE 0 END) as lim_count,
    SUM(CASE WHEN question_text LIKE '%\sin%' THEN 1 ELSE 0 END) as sin_count,
    SUM(CASE WHEN question_text LIKE '%\cos%' THEN 1 ELSE 0 END) as cos_count,
    SUM(CASE WHEN question_text LIKE '%\tan%' THEN 1 ELSE 0 END) as tan_count,
    SUM(CASE WHEN question_text LIKE '%\ln%' THEN 1 ELSE 0 END) as ln_count
FROM exam_questions

UNION ALL

SELECT
    'exam_questions' as table_name,
    'solution_steps' as column_name,
    COUNT(*) as total_rows,
    SUM(CASE WHEN solution_steps LIKE '%\frac{%' THEN 1 ELSE 0 END) as frac_count,
    SUM(CASE WHEN solution_steps LIKE '%\int%' THEN 1 ELSE 0 END) as int_count,
    SUM(CASE WHEN solution_steps LIKE '%\sqrt{%' THEN 1 ELSE 0 END) as sqrt_count,
    SUM(CASE WHEN solution_steps LIKE '%\lim%' THEN 1 ELSE 0 END) as lim_count,
    SUM(CASE WHEN solution_steps LIKE '%\sin%' THEN 1 ELSE 0 END) as sin_count,
    SUM(CASE WHEN solution_steps LIKE '%\cos%' THEN 1 ELSE 0 END) as cos_count,
    SUM(CASE WHEN solution_steps LIKE '%\tan%' THEN 1 ELSE 0 END) as tan_count,
    SUM(CASE WHEN solution_steps LIKE '%\ln%' THEN 1 ELSE 0 END) as ln_count
FROM exam_questions

UNION ALL

SELECT
    'exam_questions' as table_name,
    'answer' as column_name,
    COUNT(*) as total_rows,
    SUM(CASE WHEN answer LIKE '%\frac{%' THEN 1 ELSE 0 END) as frac_count,
    SUM(CASE WHEN answer LIKE '%\int%' THEN 1 ELSE 0 END) as int_count,
    SUM(CASE WHEN answer LIKE '%\sqrt{%' THEN 1 ELSE 0 END) as sqrt_count,
    SUM(CASE WHEN answer LIKE '%\lim%' THEN 1 ELSE 0 END) as lim_count,
    SUM(CASE WHEN answer LIKE '%\sin%' THEN 1 ELSE 0 END) as sin_count,
    SUM(CASE WHEN answer LIKE '%\cos%' THEN 1 ELSE 0 END) as cos_count,
    SUM(CASE WHEN answer LIKE '%\tan%' THEN 1 ELSE 0 END) as tan_count,
    SUM(CASE WHEN answer LIKE '%\ln%' THEN 1 ELSE 0 END) as ln_count
FROM exam_questions;

-- ==========================================
-- 6. CHECK QUESTION_PATTERNS TABLE
-- ==========================================

SELECT
    'question_patterns' as table_name,
    'canonical_form' as column_name,
    COUNT(*) as total_rows,
    SUM(CASE WHEN canonical_form LIKE '%\frac{%' THEN 1 ELSE 0 END) as frac_count,
    SUM(CASE WHEN canonical_form LIKE '%\int%' THEN 1 ELSE 0 END) as int_count,
    SUM(CASE WHEN canonical_form LIKE '%\sqrt{%' THEN 1 ELSE 0 END) as sqrt_count,
    SUM(CASE WHEN canonical_form LIKE '%\lim%' THEN 1 ELSE 0 END) as lim_count,
    SUM(CASE WHEN canonical_form LIKE '%\sin%' THEN 1 ELSE 0 END) as sin_count,
    SUM(CASE WHEN canonical_form LIKE '%\cos%' THEN 1 ELSE 0 END) as cos_count,
    SUM(CASE WHEN canonical_form LIKE '%\tan%' THEN 1 ELSE 0 END) as tan_count,
    SUM(CASE WHEN canonical_form LIKE '%\ln%' THEN 1 ELSE 0 END) as ln_count
FROM question_patterns;

-- ==========================================
-- 7. VERIFY MATH DELIMITER BALANCE
-- Check for odd number of $ characters (unbalanced delimiters)
-- ==========================================

-- This query checks each row for balanced math delimiters
-- Note: This is a heuristic and may have false positives for escaped $ or currency symbols
SELECT
    id,
    exam_id,
    question_number,
    'question_text' as column_name,
    LENGTH(question_text) - LENGTH(REPLACE(question_text, '$', '')) as dollar_count,
    CASE
        WHEN (LENGTH(question_text) - LENGTH(REPLACE(question_text, '$', ''))) % 2 = 1 THEN 'UNBALANCED'
        ELSE 'OK'
    END as status
FROM exam_questions
WHERE (LENGTH(question_text) - LENGTH(REPLACE(question_text, '$', ''))) % 2 = 1

UNION ALL

SELECT
    id,
    exam_id,
    question_number,
    'solution_steps' as column_name,
    LENGTH(solution_steps) - LENGTH(REPLACE(solution_steps, '$', '')) as dollar_count,
    CASE
        WHEN (LENGTH(solution_steps) - LENGTH(REPLACE(solution_steps, '$', ''))) % 2 = 1 THEN 'UNBALANCED'
        ELSE 'OK'
    END as status
FROM exam_questions
WHERE (LENGTH(solution_steps) - LENGTH(REPLACE(solution_steps, '$', ''))) % 2 = 1

UNION ALL

SELECT
    id,
    exam_id,
    question_number,
    'answer' as column_name,
    LENGTH(answer) - LENGTH(REPLACE(answer, '$', '')) as dollar_count,
    CASE
        WHEN (LENGTH(answer) - LENGTH(REPLACE(answer, '$', ''))) % 2 = 1 THEN 'UNBALANCED'
        ELSE 'OK'
    END as status
FROM exam_questions
WHERE (LENGTH(answer) - LENGTH(REPLACE(answer, '$', ''))) % 2 = 1;

-- ==========================================
-- 8. RECOMMENDED FIXES
-- These are template UPDATE statements for common issues
-- Uncomment and modify as needed after verifying issues
-- ==========================================

-- Fix malformed frac (rac{ -> \frac{)
-- UPDATE exam_questions
-- SET question_text = REPLACE(question_text, 'rac{', '\frac{')
-- WHERE question_text LIKE '%rac{%'
--   AND question_text NOT LIKE '%\frac{%';

-- Fix unescaped trig functions in math mode
-- UPDATE exam_questions
-- SET question_text = REPLACE(REPLACE(REPLACE(question_text, '$sin', '$\sin'), '$cos', '$\cos'), '$tan', '$\tan')
-- WHERE question_text LIKE '%$sin%' OR question_text LIKE '%$cos%' OR question_text LIKE '%$tan%';

-- Fix missing math delimiters around LaTeX commands
-- UPDATE exam_questions
-- SET question_text = '$' || question_text || '$'
-- WHERE question_text LIKE '\frac{%'
--   AND question_text NOT LIKE '%$%\frac{%';
