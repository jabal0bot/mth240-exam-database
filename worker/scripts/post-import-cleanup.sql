-- Cleanup after importing improved solutions.
-- 1) Remove legacy duplicate IDs (keeps canonical *_midterm_1/*_midterm_2 IDs)
DELETE FROM exam_questions
WHERE id LIKE 'q_2015_winter_midterm1_%'
   OR id LIKE 'q_2015_winter_midterm2_%'
   OR id LIKE 'q_2016_winter_midterm1_%'
   OR id LIKE 'q_2019_winter_midterm2_%';

-- 2) Wrap LaTeX-like answers that are missing math delimiters.
UPDATE exam_questions
SET answer = '$' || answer || '$',
    updated_at = CURRENT_TIMESTAMP
WHERE instr(answer, '$') = 0
  AND (
    instr(answer, '\') > 0
    OR instr(answer, '^') > 0
    OR instr(answer, '_') > 0
    OR instr(answer, '{') > 0
  );

-- 3) Fix IVP question prompt formatting for clean render.
UPDATE exam_questions
SET question_text = 'Solve the initial value problem\n$y^{\prime} - y\sin x = \sin x,\; y(\pi)=2$',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'q_2015_winter_midterm_2_6';
