-- ==========================================
-- SECTION 4.1: DIRECTLY INTEGRABLE DEs
-- Add topic (practice exam/Questions removed - Winter 2026 practice card removed)
-- ==========================================

-- First, add the topic for Section 4.1
INSERT OR IGNORE INTO topics (id, course_id, name, slug, category, difficulty, frequency_score, avg_points, total_appearances) VALUES
('directly_integrable_de', 'calc2', 'Directly Integrable DEs', 'directly-integrable-des', 'differential_equations', 1, 0.15, 6.0, 3);

/* Practice exam and questions removed - was showing as "Winter 2026 Practice" card
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('practice_4_1_set', 'calc2', 'MTH240', 2025, 'Winter', 'Practice', 18, 63880000000, 'easy', 1);

INSERT OR IGNORE INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques,
  points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated
) VALUES
('q_4_1_001', 'practice_4_1_set', 'calc2', '1',
 'Solve the differential equation: $\frac{dy}{dx} = 3x^2 + 2x$',
 'Step 1: Recognize this is a directly integrable differential equation because the right side depends only on $x$ (no $y$ terms).\n\nStep 2: Integrate both sides with respect to $x$:\n$y = \int (3x^2 + 2x) \, dx$\n\nStep 3: Apply the power rule to each term:\n$\int 3x^2 \, dx = x^3$\n$\int 2x \, dx = x^2$\n\nStep 4: Add the constant of integration:\n$y = x^3 + x^2 + C$',
 '$y = x^3 + x^2 + C$',
 'directly_integrable_de', '4.1', '["direct_integration", "power_rule"]',
 5, 1, 0, 180,
 0, NULL, 'dy/dx = polynomial', NULL,
 2025, 'Practice', 5, 'practice', 0);

INSERT OR IGNORE INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques,
  points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated
) VALUES
('q_4_1_002', 'practice_4_1_set', 'calc2', '2',
 'Solve the initial value problem: $\frac{dy}{dx} = e^{2x} + \sin(x)$, where $y(0) = 3$',
 'Step 1: Recognize this is directly integrable. Integrate both sides:\n$y = \int (e^{2x} + \sin(x)) \, dx$\n\nStep 2: Integrate $e^{2x}$ using substitution. Let $u = 2x$, so $du = 2dx$ and $dx = \frac{du}{2}$:\n$\int e^{2x} dx = \frac{1}{2}e^{2x}$\n\nStep 3: Integrate $\sin(x)$:\n$\int \sin(x) dx = -\cos(x)$\n\nStep 4: Combine and add constant:\n$y = \frac{1}{2}e^{2x} - \cos(x) + C$\n\nStep 5: Apply initial condition $y(0) = 3$:\n$3 = \frac{1}{2}e^{0} - \cos(0) + C$\n$3 = \frac{1}{2} - 1 + C$\n$3 = -\frac{1}{2} + C$\n$C = \frac{7}{2}$\n\nStep 6: Write the particular solution:\n$y = \frac{1}{2}e^{2x} - \cos(x) + \frac{7}{2}$',
 '$y = \frac{1}{2}e^{2x} - \cos(x) + \frac{7}{2}$',
 'directly_integrable_de', '4.1', '["direct_integration", "exponential_integral", "trig_integral", "initial_value_problem"]',
 7, 2, 0, 300,
 0, NULL, 'dy/dx = exponential + trig with IVP', NULL,
 2025, 'Practice', 7, 'practice', 0);

INSERT OR IGNORE INTO exam_questions (
  id, exam_id, course_id, question_number, question_text,
  solution_steps, answer, topic_id, section, techniques,
  points, difficulty, is_tricky, estimated_time,
  has_subparts, subparts_json, canonical_form, similar_to_exams,
  source_exam_year, source_exam_type, source_points, source_type, is_generated
) VALUES
('q_4_1_003', 'practice_4_1_set', 'calc2', '3',
 'Solve the differential equation: $\frac{dy}{dx} = \frac{1}{x} + x^{-2}$ for $x > 0$',
 'Step 1: Rewrite the equation with negative exponents for clarity:\n$\frac{dy}{dx} = x^{-1} + x^{-2}$\n\nStep 2: Integrate both sides with respect to $x$:\n$y = \int (x^{-1} + x^{-2}) \, dx$\n\nStep 3: Integrate each term separately.\nFor $x^{-1}$: This is a special case - $\int x^{-1} dx = \ln|x|$. Since $x > 0$, this becomes $\ln(x)$.\n\nFor $x^{-2}$: Use the power rule:\n$\int x^{-2} dx = \frac{x^{-1}}{-1} = -x^{-1} = -\frac{1}{x}$\n\nStep 4: Combine results and add constant:\n$y = \ln(x) - \frac{1}{x} + C$\n\nStep 5: Note that the domain restriction $x > 0$ ensures $\ln(x)$ is defined.',
 '$y = \ln(x) - \frac{1}{x} + C$',
 'directly_integrable_de', '4.1', '["direct_integration", "log_integral", "power_rule"]',
 6, 2, 1, 240,
 0, NULL, 'dy/dx = rational_function', NULL,
 2025, 'Practice', 6, 'practice', 0);
*/

-- Update topic count (no practice questions, so 0 appearances)
UPDATE topics SET
  total_appearances = 0,
  avg_points = 0.0
WHERE id = 'directly_integrable_de';
