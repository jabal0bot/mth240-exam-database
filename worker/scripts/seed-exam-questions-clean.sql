-- ==========================================
-- REMOVE DEPRECATED EXAM ROWS (0 questions after consolidation)
-- ==========================================

DELETE FROM exams WHERE id IN (
  '2015_winter_midterm1', '2015_winter_midterm2',
  '2016_winter_midterm1', '2016_winter_midterm_1',
  '2019_winter_midterm2', '2019_winter_midterm_2',
  '2015_winter', '2016_winter', '2019_winter',
  'practice_4_1_set'
);

-- ==========================================
-- ENSURE EXAMS EXIST
-- ==========================================

INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2024_spring_midterm', 'calc2', 'MTH240', 2024, 'Spring', 'Midterm', 50, 63828864000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2025_summer_midterm', 'calc2', 'MTH240', 2025, 'Summer', 'Midterm', 50, 63860400000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2015_winter_midterm_1', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm 1', 50, 63545040000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2015_winter_midterm_2', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm 2', 50, 63545040000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2016_winter_midterm_1', 'calc2', 'MTH240', 2016, 'Winter', 'Midterm 1', 50, 63576576000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2019_winter_midterm_2', 'calc2', 'MTH240', 2019, 'Winter', 'Midterm 2', 50, 63671184000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2025_winter_midterm', 'calc2', 'MTH240', 2025, 'Winter', 'Midterm', 50, 63860400000, 'medium', 1);


-- ==========================================
-- EXAM QUESTIONS IMPORT
-- 36 questions
-- ==========================================

DELETE FROM exam_questions WHERE 1=1;

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2019_winter_midterm_2_5', '2019_winter_midterm_2', 'calc2', '5',
 'Solve the differential equation (do not solve for y):\n$4y\frac{dy}{dx}=(y^{4}-1)\tan^{-1}(x)$',
 'Step 1: Separate Variables.\nDivide both sides by $y^4-1$ and multiply by $dx$:\n$\frac{4y}{y^4-1} dy = \tan^{-1}(x) dx$\n\nStep 2: Integrate LHS using Partial Fractions.\nFactor denominator: $y^4-1 = (y^2-1)(y^2+1) = (y-1)(y+1)(y^2+1)$.\n$\frac{4y}{y^4-1} = \frac{A}{y-1} + \frac{B}{y+1} + \frac{Cy+D}{y^2+1}$.\n$4y = A(y+1)(y^2+1) + B(y-1)(y^2+1) + (Cy+D)(y^2-1)$.\nSet $y=1: 4 = A(2)(2) \implies 4=4A \implies A=1$.\nSet $y=-1: -4 = B(-2)(2) \implies -4=-4B \implies B=1$.\nCoeff of $y^3$: $A+B+C=0 \implies 1+1+C=0 \implies C=-2$.\nConstant: $A-B-D=0 \implies 1-1-D=0 \implies D=0$.\nDecomposition: $\frac{1}{y-1} + \frac{1}{y+1} - \frac{2y}{y^2+1}$.\nIntegrate: $\ln|y-1| + \ln|y+1| - \ln(y^2+1) = \ln|\frac{y^2-1}{y^2+1}|$.\n\nStep 3: Integrate RHS using Integration by Parts.\nLet $u=\tan^{-1}x, dv=dx \implies du=\frac{1}{1+x^2}dx, v=x$.\n$\int \tan^{-1}x dx = x\tan^{-1}x - \int \frac{x}{1+x^2} dx$.\n$= x\tan^{-1}x - \frac{1}{2}\ln(1+x^2) + C$.\n\nStep 4: Combine.\n$\ln|\frac{y^2-1}{y^2+1}| = x\tan^{-1}x - \frac{1}{2}\ln(1+x^2) + C$.',
 '\ln\left|\frac{y^2-1}{y^2+1}\right| = x\tan^{-1}(x) - \frac{1}{2}\ln(1+x^2) + C',
 'separable_de', '4.2',
 '["separation_of_variables", "partial_fractions", "integration_by_parts"]',
 8, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2019, 'Midterm', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2019_winter_midterm_2_6', '2019_winter_midterm_2', 'calc2', '6',
 'Solve the initial value problem\n$\frac{1}{\sqrt{x}}\frac{dy}{dx}=\frac{x^{3/2}(1-12y)}{x^{3}+2}$\nwhere $y(1)=1$',
 'Step 1: Separate Variables.\nMultiply by $\sqrt{x}$ and divide by $(1-12y)$:\n$\frac{dy}{1-12y} = \frac{x^{3/2} \cdot x^{1/2}}{x^3+2} dx = \frac{x^2}{x^3+2} dx$.\n\nStep 2: Integrate both sides.\nLHS: $\int \frac{1}{1-12y} dy = -\frac{1}{12}\ln|1-12y|$.\nRHS: Let $u=x^3+2, du=3x^2 dx$. $\int \frac{1}{3u} du = \frac{1}{3}\ln|x^3+2|$.\nEquation: $-\frac{1}{12}\ln|1-12y| = \frac{1}{3}\ln|x^3+2| + C$.\n\nStep 3: Solve for y.\nMultiply by -12: $\ln|1-12y| = -4\ln|x^3+2| - 12C$.\nExponentiate: $|1-12y| = e^{-12C}(x^3+2)^{-4}$.\n$1-12y = A(x^3+2)^{-4}$.\n\nStep 4: Apply Initial Condition $y(1)=1$.\n$1-12(1) = A(1^3+2)^{-4}$.\n$-11 = A(3)^{-4} = \frac{A}{81} \implies A = -891$.\n\nStep 5: Final Solution.\n$1-12y = -891(x^3+2)^{-4} \implies 12y = 1 + \frac{891}{(x^3+2)^4}$.\n$y = \frac{1}{12} + \frac{297}{4(x^3+2)^4}$.',
 'y = \frac{1}{12} + \frac{297}{4(x^3+2)^4}',
 'separable_de', '4.2',
 '["separation_of_variables", "u_substitution"]',
 10, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2019, 'Midterm 2', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_1', '2025_winter_midterm', 'calc2', '1',
 '(a) Evaluate the indefinite integral $\int\frac{e^{\sqrt{x}}\cos(\sqrt{x})}{\sqrt{x}}dx.$\n(b) Using your answer from part (a), show that $\int_{0}^{\pi^{2}}\frac{e^{\sqrt{x}}\cos(\sqrt{x})}{\sqrt{x}}dx=-(1+e^{\pi}).$\n(c) What is the geometric interpretation of the value of the integral in part (b)?',
 'Step 1: U-Substitution.\nLet $w = \sqrt{x} \implies dw = \frac{1}{2\sqrt{x}}dx \implies \frac{dx}{\sqrt{x}} = 2dw$.\n$I = \int e^w \cos(w) \cdot 2dw = 2 \int e^w \cos(w) dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $J = \int e^w \cos w dw$. Use IBP: $u=e^w, dv=\cos w dw$.\n$J = e^w \sin w - \int e^w \sin w dw$.\nIBP again: $u=e^w, dv=\sin w dw$.\n$J = e^w \sin w - (e^w(-\cos w) - \int e^w(-\cos w) dw)$.\n$J = e^w \sin w + e^w \cos w - J \implies 2J = e^w(\sin w + \cos w)$.\nSo $2 \int e^w \cos w dw = e^w(\sin w + \cos w) + C$.\nBack substitute: $e^{\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C$.\n\nStep 3: Definite Integral.\nEvaluate at $\pi^2$: $e^\pi(\sin\pi + \cos\pi) = e^\pi(0 - 1) = -e^\pi$.\nEvaluate at $0$: $e^0(\sin 0 + \cos 0) = 1(0 + 1) = 1$.\nResult: $-e^\pi - 1 = -(1+e^\pi)$.\n\nStep 4: Geometric Interpretation.\nThe definite integral represents the net signed area between the curve $y = \frac{e^{\sqrt{x}}\cos(\sqrt{x})}{\sqrt{x}}$ and the x-axis from $x=0$ to $x=\pi^2$.',
 '-(1+e^{\pi})',
 'integration_by_parts', '3.1',
 '["u_substitution", "integration_by_parts"]',
 10, 3, 1, 12,
 1, '[{"num": "a", "points": 7, "text": "Evaluate indefinite integral", "solution": "e^{\\sqrt{x}}(\\sin\\sqrt{x} + \\cos\\sqrt{x}) + C"}, {"num": "b", "points": 0, "text": "Evaluate definite integral", "solution": "-(1+e^{\\pi})"}, {"num": "c", "points": 3, "text": "Geometric interpretation", "solution": "Net signed area"}]',
 '',
 '[]',
 2025, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_2', '2025_winter_midterm', 'calc2', '2',
 'Evaluate the following integrals.\n(a) $\int \tan^{4}x~dx$.\n(b) $\int_{0}^{\pi/4}\tan^{4}x~dx.$',
 'Step 1: Reduction Identity.\n$\tan^4 x = \tan^2 x (\sec^2 x - 1) = \tan^2 x \sec^2 x - \tan^2 x$.\n$= \tan^2 x \sec^2 x - (\sec^2 x - 1)$.\n\nStep 2: Integrate.\n$\int \tan^2 x \sec^2 x dx$: Let $u=\tan x, du=\sec^2 x dx \implies \frac{u^3}{3} = \frac{\tan^3 x}{3}$.\n$\int \sec^2 x dx = \tan x$.\n$\int 1 dx = x$.\nResult: $\frac{1}{3}\tan^3 x - \tan x + x + C$.\n\nStep 3: Definite Integral.\nEvaluate at $\pi/4$: $\frac{1}{3}(1)^3 - 1 + \frac{\pi}{4} = \frac{1}{3} - 1 + \frac{\pi}{4} = \frac{\pi}{4} - \frac{2}{3}$.\nEvaluate at $0$: $0 - 0 + 0 = 0$.',
 '\frac{\pi}{4} - \frac{2}{3}',
 'trig_integrals', '3.2',
 '["trig_reduction"]',
 10, 2, 0, 10,
 1, '[{"num": "a", "points": 7, "text": "Evaluate $\\int \tan^{4}x~dx$.", "solution": "\\frac{1}{3}\\tan^3 x - \\tan x + x + C"}, {"num": "b", "points": 3, "text": "Evaluate $\\int_{0}^{\\pi/4}\tan^{4}x~dx.$", "solution": "\\frac{\\pi}{4} - \\frac{2}{3}"}]',
 '',
 '[]',
 2025, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_3', '2025_winter_midterm', 'calc2', '3',
 '(b) Evaluate $\int\frac{x}{(x-3)^{3}}dx.$\n(c) Explain why the following definite integral is an improper integral. $I=\int_{1}^{3}\frac{x}{(x-3)^{3}}dx.$\n(d) Show whether I is convergent or divergent.',
 'Step 1: U-Substitution.\nLet $u = x-3 \implies x = u+3, dx = du$.\n$\int \frac{u+3}{u^3} du = \int (u^{-2} + 3u^{-3}) du$.\n$= -u^{-1} - \frac{3}{2}u^{-2} = -\frac{1}{x-3} - \frac{3}{2(x-3)^2} + C$.\n\nStep 2: Improper Integral check.\nThe function has a vertical asymptote at $x=3$ because the denominator is zero. Since $3$ is the upper limit of integration, it is an improper integral of Type 2.\n\nStep 3: Convergence.\nEvaluate $\lim_{t \to 3^-} \left[ -\frac{1}{x-3} - \frac{3}{2(x-3)^2} \right]_1^t$.\nLimit term: $\frac{-2(x-3)-3}{2(x-3)^2} = \frac{-2x+3}{2(x-3)^2}$.\nNumerator approaches $-3$, Denominator approaches $0^+$. Limit is $-\infty$.\nTherefore, the integral diverges.',
 'Divergent',
 'improper_integrals', '3.7',
 '["u_substitution", "improper_integration"]',
 10, 3, 1, 12,
 1, '[{"num": "b", "points": 4, "text": "Evaluate $\\int\\frac{x}{(x-3)^{3}}dx.$", "solution": "-\\frac{1}{x-3} - \\frac{3}{2(x-3)^2} + C"}, {"num": "c", "points": 2, "text": "Explain why improper", "solution": "Vertical asymptote at x=3"}, {"num": "d", "points": 4, "text": "Show convergence/divergence", "solution": "Divergent"}]',
 '',
 '[]',
 2025, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_4', '2025_winter_midterm', 'calc2', '4',
 'Consider the integral $I=\int\frac{x^{2}}{\sqrt{16-x^{2}}}dx.$\n(a) What integration technique could be used to evaluate the integral I.\n(b) Evaluate the integral I.',
 'Step 1: Identify Technique.\nTrigonometric Substitution is best because of the $\sqrt{a^2-x^2}$ form.\n\nStep 2: Substitution.\nLet $x = 4\sin\theta, dx = 4\cos\theta d\theta$.\n$\sqrt{16-x^2} = \sqrt{16(1-\sin^2\theta)} = 4\cos\theta$.\n\nStep 3: Integrate.\n$\int \frac{16\sin^2\theta}{4\cos\theta} \cdot 4\cos\theta d\theta = 16 \int \sin^2\theta d\theta$.\nUse identity $\sin^2\theta = \frac{1-\cos(2\theta)}{2}$.\n$16 \int \frac{1}{2}(1-\cos(2\theta)) d\theta = 8(\theta - \frac{1}{2}\sin(2\theta)) + C$.\n$= 8\theta - 8\sin\theta\cos\theta + C$.\n\nStep 4: Back Substitute.\n$\theta = \sin^{-1}(x/4)$.\n$\sin\theta = x/4$.\n$\cos\theta = \frac{\sqrt{16-x^2}}{4}$.\nResult: $8\sin^{-1}(\frac{x}{4}) - 8(\frac{x}{4})(\frac{\sqrt{16-x^2}}{4}) + C$.\n$= 8\sin^{-1}(\frac{x}{4}) - \frac{1}{2}x\sqrt{16-x^2} + C$.',
 '8\sin^{-1}\left(\frac{x}{4}\right) - \frac{1}{2}x\sqrt{16-x^2} + C',
 'trig_substitution', '3.3',
 '["trig_substitution"]',
 8, 3, 0, 10,
 1, '[{"num": "a", "points": 2, "text": "What integration technique...", "solution": "Trigonometric Substitution"}, {"num": "b", "points": 6, "text": "Evaluate the integral I.", "solution": "8\\sin^{-1}\\left(\\frac{x}{4}\\right) - \\frac{1}{2}x\\sqrt{16-x^2} + C"}]',
 '',
 '[]',
 2025, 'Midterm', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_5', '2025_winter_midterm', 'calc2', '5',
 'Evaluate the integral\n$\int\frac{2x+1}{x^{2}+2x-8}dx.$',
 'Step 1: Factor Denominator.\n$x^2+2x-8 = (x+4)(x-2)$.\n\nStep 2: Partial Fractions.\n$\frac{2x+1}{(x+4)(x-2)} = \frac{A}{x+4} + \frac{B}{x-2}$.\n$2x+1 = A(x-2) + B(x+4)$.\nSet $x=2: 5 = 6B \implies B=5/6$.\nSet $x=-4: -7 = -6A \implies A=7/6$.\n\nStep 3: Integrate.\n$\int (\frac{7/6}{x+4} + \frac{5/6}{x-2}) dx = \frac{7}{6}\ln|x+4| + \frac{5}{6}\ln|x-2| + C$.',
 '\frac{7}{6}\ln|x+4| + \frac{5}{6}\ln|x-2| + C',
 'partial_fractions', '3.4',
 '["partial_fractions"]',
 7, 2, 0, 8,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 7, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_6', '2025_winter_midterm', 'calc2', '6',
 'Find an implicit general solution of the following differential equation.\n$\frac{du}{dt}=\frac{1+t^{4}}{ut^{2}+u^{4}t^{2}}.$',
 'Step 1: Factor and Separate.\nRHS = $\frac{1+t^4}{t^2(u+u^4)} = \frac{1+t^4}{t^2} \cdot \frac{1}{u(1+u^3)}$.\nMultiply by $u(1+u^3)$ and $dt$:\n$(u+u^4) du = \frac{1+t^4}{t^2} dt = (t^{-2} + t^2) dt$.\n\nStep 2: Integrate.\n$\int (u+u^4) du = \frac{u^2}{2} + \frac{u^5}{5}$.\n$\int (t^{-2} + t^2) dt = -t^{-1} + \frac{t^3}{3} + C$.\n\nStep 3: Implicit Solution.\n$\frac{u^2}{2} + \frac{u^5}{5} = -\frac{1}{t} + \frac{t^3}{3} + C$.',
 '\frac{u^2}{2} + \frac{u^5}{5} = \frac{t^3}{3} - \frac{1}{t} + C',
 'separable_de', '4.2',
 '["separation_of_variables"]',
 5, 3, 1, 8,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 5, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_winter_midterm_7', '2025_winter_midterm', 'calc2', '7',
 'Consider the following differential equation, $x^{2}y^{\prime}+2xy=\ln~x$ .\n(a) Classify the differential equation as either directly integrable differential equation, separable differential equation, or first-order linear differential equation. Justify your answer.\n(b) Solve the initial value problem, $x^{2}y^{\prime}+2xy=\ln~x$, where $y(1)=2$.',
 'Step 1: Classify.\nDivide by $x^2$: $\frac{dy}{dx} + \frac{2}{x}y = \frac{\ln x}{x^2}$. This is first-order linear form $\frac{dy}{dx} + P(x)y = Q(x)$ with $P(x) = 2/x$, $Q(x) = \ln x/x^2$, so it is a First-Order Linear DE.\n\nStep 2: Solve.\nThe left side is the derivative of a product: $\frac{d}{dx}(x^2 y) = x^2 \frac{dy}{dx} + 2xy$. So $x^2 \frac{dy}{dx} + 2xy = \ln x$ gives $\frac{d}{dx}(x^2 y) = \ln x$.\nIntegrate: $x^2 y = \int \ln x \, dx$. Use IBP with $u=\ln x$, $dv=dx$: $du = \frac{1}{x}dx$, $v=x$, so $\int \ln x \, dx = x\ln x - x + C$.\nHence $x^2 y = x\ln x - x + C$, so $y = \frac{\ln x}{x} - \frac{1}{x} + \frac{C}{x^2}$.\n\nStep 3: Apply IVP $y(1)=2$.\n$2 = 0 - 1 + C$, so $C = 3$.\nSolution: $y = \frac{\ln x - 1}{x} + \frac{3}{x^2} = \frac{x(\ln x - 1) + 3}{x^2}$.',
 'y = \frac{x(\ln x - 1) + 3}{x^2}',
 'first_order_linear_de', '4.5',
 '["integrating_factor", "integration_by_parts"]',
 10, 3, 0, 12,
 1, '[{"num": "a", "points": 2, "text": "Classify", "solution": "First-Order Linear"}, {"num": "b", "points": 8, "text": "Solve IVP", "solution": "y = \\frac{x(\\ln x - 1) + 3}{x^2}"}]',
 '',
 '[]',
 2025, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_1', '2015_winter_midterm_1', 'calc2', '1',
 'Evaluate the following integral.\n$\int \tan^{5}x~\sec^{6}xdx$',
 'Step 1: Strategy (odd power of tangent).\nWe have $\int \tan^5 x \sec^6 x \, dx$. Keep $\sec x \tan x \, dx$ for $du$ and write the rest in terms of $\sec x$: $\tan^5 x \sec^5 x = (\tan^2 x)^2 \sec^5 x \tan x = (\sec^2 x - 1)^2 \sec^5 x \tan x$.\nSo the integral is $\int (\sec^2 x - 1)^2 \sec^5 x \, (\sec x \tan x \, dx)$.\n\nStep 2: Substitute $u = \sec x$, $du = \sec x \tan x \, dx$.\nThen $\tan^2 x = u^2 - 1$, so $(\sec^2 x - 1)^2 = (u^2-1)^2 = u^4 - 2u^2 + 1$. The integral becomes $\int (u^4 - 2u^2 + 1) u^5 \, du = \int (u^9 - 2u^7 + u^5) \, du$.\n\nStep 3: Integrate and back-substitute.\n$\frac{u^{10}}{10} - \frac{2u^8}{8} + \frac{u^6}{6} + C = \frac{u^{10}}{10} - \frac{u^8}{4} + \frac{u^6}{6} + C$.\nBack-substitute $u = \sec x$: $\frac{\sec^{10}x}{10} - \frac{\sec^8 x}{4} + \frac{\sec^6 x}{6} + C$.',
 '\frac{\sec^{10}x}{10} - \frac{\sec^8 x}{4} + \frac{\sec^6 x}{6} + C',
 'trig_integrals', '3.2',
 '["trig_reduction"]',
 7, 2, 0, 8,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 7, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_2', '2015_winter_midterm_1', 'calc2', '2',
 'Write out the form of the partial fraction decomposition of the function. Do not determine the numerical values of the coefficients.\n$\frac{2x-7}{(x^{3}-3x)(x^{2}+4x+6)}$',
 'Step 1: Factor Denominator.\n$x^3-3x = x(x^2-3) = x(x-\sqrt{3})(x+\sqrt{3})$.\n$x^2+4x+6$: Check discriminant $b^2-4ac = 16-24 = -8 < 0$. Irreducible quadratic.\nFull denominator: $x(x-\sqrt{3})(x+\sqrt{3})(x^2+4x+6)$.\n\nStep 2: Setup Decomposition.\n$\frac{A}{x} + \frac{B}{x-\sqrt{3}} + \frac{C}{x+\sqrt{3}} + \frac{Dx+E}{x^2+4x+6}$.',
 '\frac{A}{x} + \frac{B}{x-\sqrt{3}} + \frac{C}{x+\sqrt{3}} + \frac{Dx+E}{x^2+4x+6}',
 'partial_fractions', '3.4',
 '["partial_fraction_decomposition"]',
 3, 2, 1, 5,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 3, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_3', '2015_winter_midterm_1', 'calc2', '3',
 'Evaluate the integral.\n$\int\frac{e^{-\sqrt{x}}\sin(\sqrt{x})}{\sqrt{x}}dx$',
 'Step 1: Substitute.\nLet $w = \sqrt{x}, dw = \frac{1}{2\sqrt{x}} dx \implies \frac{dx}{\sqrt{x}} = 2dw$.\nIntegral becomes $2 \int e^{-w} \sin w dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $I = \int e^{-w} \sin w dw$. $u=\sin w, dv=e^{-w}dw$.\n$I = -e^{-w}\sin w - \int -e^{-w}\cos w dw = -e^{-w}\sin w + \int e^{-w}\cos w dw$.\nIBP again: $u=\cos w, dv=e^{-w}dw$.\n$\int e^{-w}\cos w dw = -e^{-w}\cos w - \int -e^{-w}(-\sin w) dw = -e^{-w}\cos w - I$.\nSo $I = -e^{-w}\sin w - e^{-w}\cos w - I \implies 2I = -e^{-w}(\sin w + \cos w)$.\n\nStep 3: Final Answer.\nThe original integral was $2I$, so the answer is $-e^{-w}(\sin w + \cos w) + C$.\n$-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C$.',
 '-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C',
 'integration_by_parts', '3.1',
 '["u_substitution", "integration_by_parts"]',
 10, 3, 0, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_4', '2015_winter_midterm_1', 'calc2', '4',
 'Evaluate the integral.\n$\int_{0}^{1/4}\frac{x^{2}}{\sqrt{1-4x^{2}}}dx$',
 'Step 1: Trig Substitution.\n$\sqrt{1-(2x)^2}$. Let $2x = \sin\theta \implies x = \frac{1}{2}\sin\theta, dx = \frac{1}{2}\cos\theta d\theta$.\nBounds: $x=0 \to \theta=0$. $x=1/4 \to \sin\theta=1/2 \to \theta=\pi/6$.\nDenominator: $\sqrt{1-\sin^2\theta} = \cos\theta$.\n\nStep 2: Substitute.\n$\int_0^{\pi/6} \frac{\frac{1}{4}\sin^2\theta}{\cos\theta} \cdot \frac{1}{2}\cos\theta d\theta = \frac{1}{8} \int_0^{\pi/6} \sin^2\theta d\theta$.\n\nStep 3: Integrate.\n$\frac{1}{8} \int \frac{1-\cos(2\theta)}{2} d\theta = \frac{1}{16} [\theta - \frac{1}{2}\sin(2\theta)]_0^{\pi/6}$.\n$= \frac{1}{16} (\frac{\pi}{6} - \frac{1}{2}\sin(\frac{\pi}{3})) = \frac{1}{16} (\frac{\pi}{6} - \frac{\sqrt{3}}{4})$.\n$= \frac{\pi}{96} - \frac{\sqrt{3}}{64}$.',
 '\frac{\pi}{96} - \frac{\sqrt{3}}{64}',
 'trig_substitution', '3.3',
 '["trig_substitution"]',
 10, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_5', '2015_winter_midterm_1', 'calc2', '5',
 'Evaluate the integral.\n$\int\frac{x^{2}-6x-15}{x^{2}-5x-6}dx$',
 'Step 1: Long Division.\nNumerator degree = Denominator degree. Divide.\n$x^2-6x-15 = 1(x^2-5x-6) + (-x-9)$.\nIntegral = $\int (1 - \frac{x+9}{x^2-5x-6}) dx = x - \int \frac{x+9}{(x-6)(x+1)} dx$.\n\nStep 2: Partial Fractions.\n$\frac{x+9}{(x-6)(x+1)} = \frac{A}{x-6} + \frac{B}{x+1}$.\n$x+9 = A(x+1) + B(x-6)$.\n$x=6 \implies 15 = 7A \implies A=15/7$.\n$x=-1 \implies 8 = -7B \implies B=-8/7$.\n\nStep 3: Integrate.\n$x - (\frac{15}{7}\ln|x-6| - \frac{8}{7}\ln|x+1|) + C$.\n$x - \frac{15}{7}\ln|x-6| + \frac{8}{7}\ln|x+1| + C$.',
 'x - \frac{15}{7}\ln|x-6| + \frac{8}{7}\ln|x+1| + C',
 'partial_fractions', '3.4',
 '["polynomial_division", "partial_fractions"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_1_6', '2015_winter_midterm_1', 'calc2', '6',
 'Determine whether the following integral is convergent or divergent. If it is convergent, find its value.\n$\int_{0}^{1}z^{2}\ln~zdz$',
 'Step 1: Set up the improper integral.\nThe integrand $z^2 \ln z$ is undefined at $z=0$ ($\ln z \to -\infty$). So we define $\int_0^1 z^2 \ln z \, dz = \lim_{t \to 0^+} \int_t^1 z^2 \ln z \, dz$.\n\nStep 2: Integration by parts.\nLet $u = \ln z$, $dv = z^2 \, dz$. Then $du = \frac{1}{z} \, dz$, $v = \frac{z^3}{3}$.\n$\int z^2 \ln z \, dz = \frac{z^3}{3}\ln z - \int \frac{z^3}{3} \cdot \frac{1}{z} \, dz = \frac{z^3}{3}\ln z - \frac{z^3}{9} + C$.\n\nStep 3: Evaluate the limit.\n$\lim_{t \to 0^+} \left[ \frac{z^3}{3}\ln z - \frac{z^3}{9} \right]_t^1 = \left( 0 - \frac{1}{9} \right) - \lim_{t \to 0^+} \left( \frac{t^3}{3}\ln t - \frac{t^3}{9} \right)$.\nAs $t \to 0^+$, $\frac{t^3}{9} \to 0$. For $\frac{t^3}{3}\ln t$, use L''Hopital on $\frac{\ln t}{3t^{-3}}$: $\frac{1/t}{-9t^{-4}} = -\frac{t^3}{9} \to 0$. So the limit is $-\frac{1}{9} - 0 = -\frac{1}{9}$. The integral converges.',
 '-\frac{1}{9}',
 'improper_integrals', '3.7',
 '["improper_integration", "integration_by_parts"]',
 10, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_2_5', '2015_winter_midterm_2', 'calc2', '5',
 'Find the orthogonal trajectories of the family of curves\n$y=\frac{k}{x^{2}}$',
 'Step 1: Find the differential equation of the family.\nFrom $y = k/x^2$ we get $k = x^2 y$. Differentiate with respect to $x$: $0 = 2xy + x^2 \frac{dy}{dx}$, so $\frac{dy}{dx} = -\frac{2y}{x}$ (slope of the family).\n\nStep 2: Orthogonal trajectories have slope $m_{orth} = -\frac{1}{dy/dx} = \frac{x}{2y}$.\n\nStep 3: Solve the separable DE for the orthogonal family.\n$\frac{dy}{dx} = \frac{x}{2y}$ gives $2y \, dy = x \, dx$. Integrate: $y^2 = \frac{x^2}{2} + C$.\nImplicit form: $y^2 - \frac{x^2}{2} = C$ (family of hyperbolas).',
 'y^2 - \frac{x^2}{2} = C',
 'separable_de', '4.2',
 '["separation_of_variables", "orthogonal_trajectories"]',
 8, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm_2_6', '2015_winter_midterm_2', 'calc2', '6',
 'Solve the initial value problem\n$y^{\prime}-y~\sin~x=\sin~x$\nwhere $y(\pi)=2$',
 'Step 1: Standard form and integrating factor.\nThe DE is $\frac{dy}{dx} - y\sin x = \sin x$, so $P(x) = -\sin x$. Integrating factor: $\mu(x) = e^{\int -\sin x \, dx} = e^{\cos x}$.\n\nStep 2: Multiply through and integrate.\nMultiplying by $e^{\cos x}$: $e^{\cos x}\frac{dy}{dx} - e^{\cos x} y \sin x = e^{\cos x}\sin x$. The left side is $\frac{d}{dx}(y e^{\cos x})$.\nSo $\frac{d}{dx}(y e^{\cos x}) = e^{\cos x}\sin x$. Integrate: let $u = \cos x$, $du = -\sin x \, dx$, so $\int e^{\cos x}\sin x \, dx = -\int e^u du = -e^{\cos x} + C$.\nThus $y e^{\cos x} = -e^{\cos x} + C$, so $y = -1 + C e^{-\cos x}$.\n\nStep 3: Apply IVP $y(\pi) = 2$.\n$2 = -1 + C e^{-\cos \pi} = -1 + C e$, so $Ce = 3$, hence $C = 3/e$.\nSolution: $y = -1 + \frac{3}{e} e^{-\cos x} = -1 + 3e^{-(1+\cos x)}$.',
 'y = -1 + 3e^{-(1+\cos x)}',
 'first_order_linear_de', '4.5',
 '["integrating_factor"]',
 8, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm_1_1', '2016_winter_midterm_1', 'calc2', '1',
 'Evaluate the following integral.\n$\int_{0}^{\pi/4}\tan^{4}x~dx$',
 'Step 1: Rewrite using $\tan^2 x = \sec^2 x - 1$.\n$\tan^4 x = \tan^2 x \cdot \tan^2 x = \tan^2 x (\sec^2 x - 1) = \tan^2 x \sec^2 x - \tan^2 x$.\nSo $\int \tan^4 x \, dx = \int \tan^2 x \sec^2 x \, dx - \int \tan^2 x \, dx$.\n\nStep 2: First integral — substitute $u = \tan x$, $du = \sec^2 x \, dx$: $\int \tan^2 x \sec^2 x \, dx = \frac{\tan^3 x}{3}$.\nSecond integral: $\int \tan^2 x \, dx = \int (\sec^2 x - 1) \, dx = \tan x - x$.\nHence $\int \tan^4 x \, dx = \frac{\tan^3 x}{3} - \tan x + x + C$.\n\nStep 3: Evaluate on $[0, \pi/4]$.\nAt $x = \pi/4$: $\frac{1}{3}(1)^3 - 1 + \frac{\pi}{4} = \frac{\pi}{4} - \frac{2}{3}$.\nAt $x = 0$: $0 - 0 + 0 = 0$.\nResult: $\frac{\pi}{4} - \frac{2}{3}$.',
 '\frac{\pi}{4} - \frac{2}{3}',
 'trig_integrals', '3.2',
 '["trig_reduction"]',
 10, 2, 0, 10,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm_1_2', '2016_winter_midterm_1', 'calc2', '2',
 'Evaluate the following integral.\n$\int\frac{1}{\sqrt{4x^{2}+4x+5}}dx$',
 'Step 1: Complete the square in the denominator.\n$4x^2 + 4x + 5 = 4(x^2 + x) + 5 = 4(x^2 + x + 1/4) + 5 - 1 = 4(x + 1/2)^2 + 4 = (2x+1)^2 + 4$.\nSo the integral is $\int \frac{dx}{\sqrt{(2x+1)^2 + 4}}$.\n\nStep 2: Trigonometric substitution.\nUse $\sqrt{u^2 + a^2}$ with $u = 2x+1$, $a = 2$. Set $2x+1 = 2\tan\theta$, so $2 \, dx = 2\sec^2\theta \, d\theta$, i.e. $dx = \sec^2\theta \, d\theta$.\nThen $\sqrt{(2x+1)^2 + 4} = \sqrt{4\tan^2\theta + 4} = 2\sec\theta$.\nIntegral becomes $\int \frac{\sec^2\theta \, d\theta}{2\sec\theta} = \frac{1}{2} \int \sec\theta \, d\theta = \frac{1}{2} \ln|\sec\theta + \tan\theta| + C$.\n\nStep 3: Back-substitute to $x$.\nFrom $2x+1 = 2\tan\theta$ we get $\tan\theta = \frac{2x+1}{2}$. So $\sec\theta = \sqrt{1+\tan^2\theta} = \frac{\sqrt{4x^2+4x+5}}{2}$.\nThus $\frac{1}{2}\ln\left| \frac{\sqrt{4x^2+4x+5}}{2} + \frac{2x+1}{2} \right| + C = \frac{1}{2}\ln|\sqrt{4x^2+4x+5} + 2x + 1| + C$.',
 '\frac{1}{2}\ln|\sqrt{4x^2+4x+5} + 2x + 1| + C',
 'trig_substitution', '3.3',
 '["trig_substitution", "completing_the_square"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm_1_3', '2016_winter_midterm_1', 'calc2', '3',
 'Evaluate the following integral.\n$\int_{0}^{2\pi}t^{2}\sin~2t~dt$',
 'Step 1: First integration by parts.\nLet $u = t^2$, $dv = \sin 2t \, dt$. Then $du = 2t \, dt$ and $v = -\frac{\cos 2t}{2}$.\n$\int t^2 \sin 2t \, dt = -\frac{t^2}{2}\cos 2t - \int (-\frac{\cos 2t}{2}) 2t \, dt = -\frac{t^2}{2}\cos 2t + \int t \cos 2t \, dt$.\n\nStep 2: Second integration by parts on $\int t \cos 2t \, dt$.\nLet $u = t$, $dv = \cos 2t \, dt$. Then $du = dt$, $v = \frac{\sin 2t}{2}$.\n$\int t \cos 2t \, dt = \frac{t}{2}\sin 2t - \int \frac{\sin 2t}{2} \, dt = \frac{t}{2}\sin 2t + \frac{\cos 2t}{4}$.\nSo $\int t^2 \sin 2t \, dt = -\frac{t^2}{2}\cos 2t + \frac{t}{2}\sin 2t + \frac{\cos 2t}{4} + C$.\n\nStep 3: Evaluate from $0$ to $2\pi$.\nAt $t = 2\pi$: $\cos(4\pi) = 1$, $\sin(4\pi) = 0$, so $-\frac{4\pi^2}{2}(1) + 0 + \frac{1}{4} = -2\pi^2 + \frac{1}{4}$.\nAt $t = 0$: $0 + 0 + \frac{1}{4} = \frac{1}{4}$.\nResult: $(-2\pi^2 + \frac{1}{4}) - \frac{1}{4} = -2\pi^2$.',
 '-2\pi^{2}',
 'integration_by_parts', '3.1',
 '["integration_by_parts"]',
 10, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm_1_4', '2016_winter_midterm_1', 'calc2', '4',
 'Evaluate the integral.\n$\int\frac{4x-8}{x^{4}-1}dx$',
 'Step 1: Factor the denominator.\n$x^4 - 1 = (x^2-1)(x^2+1) = (x-1)(x+1)(x^2+1)$.\n\nStep 2: Partial fraction decomposition.\n$\frac{4x-8}{(x-1)(x+1)(x^2+1)} = \frac{A}{x-1} + \frac{B}{x+1} + \frac{Cx+D}{x^2+1}$.\nMultiply through: $4x-8 = A(x+1)(x^2+1) + B(x-1)(x^2+1) + (Cx+D)(x-1)(x+1)$.\nSubstitute $x=1$: $-4 = A(2)(2) \Rightarrow A = -1$.\nSubstitute $x=-1$: $-12 = B(-2)(2) \Rightarrow B = 3$.\nCompare coefficients of $x^3$: $0 = A + B + C \Rightarrow C = -2$.\nCompare constant terms: $-8 = A - B - D \Rightarrow -8 = -1 - 3 - D \Rightarrow D = 4$.\nSo $\frac{4x-8}{x^4-1} = \frac{-1}{x-1} + \frac{3}{x+1} + \frac{-2x+4}{x^2+1}$.\n\nStep 3: Integrate.\n$\int \frac{-1}{x-1} \, dx = -\ln|x-1|$; $\int \frac{3}{x+1} \, dx = 3\ln|x+1|$.\nFor $\frac{-2x+4}{x^2+1}$: $\int \frac{-2x}{x^2+1} \, dx = -\ln(x^2+1)$ (sub $u=x^2+1$); $\int \frac{4}{x^2+1} \, dx = 4\tan^{-1}x$.\nResult: $-\ln|x-1| + 3\ln|x+1| - \ln(x^2+1) + 4\tan^{-1}x + C$.',
 '3\ln|x+1| - \ln|x-1| - \ln(x^2+1) + 4\tan^{-1}x + C',
 'partial_fractions', '3.4',
 '["partial_fractions"]',
 10, 3, 1, 15,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm_1_5', '2016_winter_midterm_1', 'calc2', '5',
 'Determine whether the following integral is convergent or divergent. If it is convergent, find its value.\n$\int_{0}^{\infty}\frac{e^{x}dx}{e^{2x}+5e^{x}+6}$',
 'Step 1: Set up the improper integral and substitute.\nThe integral is $\lim_{t \to \infty} \int_0^t \frac{e^x}{e^{2x}+5e^x+6} \, dx$. Let $u = e^x$, so $du = e^x \, dx$; when $x=0$, $u=1$; when $x \to \infty$, $u \to \infty$.\nThen $\int_0^\infty \frac{e^x \, dx}{e^{2x}+5e^x+6} = \int_1^\infty \frac{du}{u^2+5u+6}$.\n\nStep 2: Factor and partial fractions.\n$u^2+5u+6 = (u+2)(u+3)$. Write $\frac{1}{(u+2)(u+3)} = \frac{A}{u+2} + \frac{B}{u+3}$.\n$1 = A(u+3) + B(u+2)$. So $A+B=0$ and $3A+2B=1$, giving $A=1$, $B=-1$.\nHence $\frac{1}{(u+2)(u+3)} = \frac{1}{u+2} - \frac{1}{u+3}$.\nAntiderivative: $\ln\left|\frac{u+2}{u+3}\right| + C$.\n\nStep 3: Evaluate the limit.\n$\lim_{t \to \infty} \left[ \ln\frac{u+2}{u+3} \right]_1^t = \lim_{t \to \infty} \left( \ln\frac{t+2}{t+3} - \ln\frac{3}{4} \right)$.\nAs $t \to \infty$, $\frac{t+2}{t+3} \to 1$, so $\ln\frac{t+2}{t+3} \to 0$. Result: $0 - \ln(3/4) = \ln(4/3)$. The integral converges.',
 '\ln(4/3)',
 'improper_integrals', '3.7',
 '["u_substitution", "partial_fractions", "improper_integration"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_1', '2024_spring_midterm', 'calc2', '1',
 'Determine whether the following integral is convergent or divergent. Evaluate if it is convergent. Show your work.\n$\int_{1}^{\infty}\frac{\ln(x)}{x^{3}}dx$',
 'Step 1: Set up as improper integral.\nThe integral has an infinite upper limit, so we evaluate $\lim_{t \to \infty} \int_1^t \frac{\ln x}{x^3} \, dx$.\n\nStep 2: Integration by parts.\nLet $u = \ln x$, $dv = x^{-3} \, dx$. Then $du = \frac{1}{x} \, dx$ and $v = -\frac{1}{2x^2}$.\n$\int x^{-3} \ln x \, dx = -\frac{\ln x}{2x^2} - \int \left(-\frac{1}{2x^2}\right) \frac{1}{x} \, dx = -\frac{\ln x}{2x^2} + \frac{1}{2}\int x^{-3} \, dx = -\frac{\ln x}{2x^2} - \frac{1}{4x^2} + C$.\n\nStep 3: Evaluate the limit.\n$\lim_{t \to \infty} \left[ -\frac{\ln x}{2x^2} - \frac{1}{4x^2} \right]_1^t$. As $t \to \infty$, both $\frac{\ln t}{t^2} \to 0$ and $\frac{1}{t^2} \to 0$ (e.g. by L''Hopital on $\frac{\ln t}{t^2}$), so the upper limit contributes $0$.\nAt $x=1$: $-0 - \frac{1}{4} = -\frac{1}{4}$.\nResult: $0 - (-\frac{1}{4}) = \frac{1}{4}$. The integral converges.',
 '\frac{1}{4}',
 'improper_integrals', '3.7',
 '["integration_by_parts", "improper_integration"]',
 6, 2, 0, 10,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_2', '2024_spring_midterm', 'calc2', '2',
 'Evaluate the following integral. Write your final answer without trigonometric expressions.\n$\int\frac{dx}{x^{4}\sqrt{x^{2}-4}}$',
 'Step 1: Trigonometric substitution.\nFor $\sqrt{x^2 - 4}$ (form $\sqrt{x^2 - a^2}$ with $a=2$) use $x = 2\sec\theta$. Then $dx = 2\sec\theta\tan\theta \, d\theta$ and $\sqrt{x^2-4} = \sqrt{4\sec^2\theta - 4} = 2\tan\theta$ (for $x \ge 2$).\n\nStep 2: Substitute and simplify.\n$\int \frac{dx}{x^4\sqrt{x^2-4}} = \int \frac{2\sec\theta\tan\theta \, d\theta}{16\sec^4\theta \cdot 2\tan\theta} = \frac{1}{16} \int \frac{1}{\sec^3\theta} \, d\theta = \frac{1}{16} \int \cos^3\theta \, d\theta$.\n\nStep 3: Integrate.\n$\cos^3\theta = (1-\sin^2\theta)\cos\theta$. Let $u = \sin\theta$, $du = \cos\theta \, d\theta$: $\frac{1}{16} \int (1-u^2) \, du = \frac{1}{16}\left(\sin\theta - \frac{\sin^3\theta}{3}\right) + C$.\n\nStep 4: Back-substitute.\nFrom $x = 2\sec\theta$ we get $\cos\theta = \frac{2}{x}$, $\sin\theta = \frac{\sqrt{x^2-4}}{x}$.\nSo $\frac{1}{16}\cdot\frac{\sqrt{x^2-4}}{x} - \frac{1}{48}\cdot\frac{(x^2-4)^{3/2}}{x^3} + C = \frac{\sqrt{x^2-4}}{16x} - \frac{(x^2-4)^{3/2}}{48x^3} + C$.',
 '\frac{\sqrt{x^2-4}}{16x} - \frac{(x^2-4)^{3/2}}{48x^3} + C',
 'trig_substitution', '3.3',
 '["trig_substitution", "trig_integrals"]',
 8, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_3', '2024_spring_midterm', 'calc2', '3',
 'Solve the following initial value problem. Solve explicitly for $y(x)$.\n$y^{\prime}+y=\cos(e^{x})$\n$y(\ln~\pi)=2$',
 'Step 1: Standard form and integrating factor.\nThe DE is $\frac{dy}{dx} + y = \cos(e^x)$, so $P(x) = 1$. Integrating factor: $\mu(x) = e^{\int 1 \, dx} = e^x$.\n\nStep 2: Multiply and integrate.\nMultiplying by $e^x$: $e^x \frac{dy}{dx} + e^x y = e^x \cos(e^x)$. The left side is $\frac{d}{dx}(y e^x)$.\nSo $\frac{d}{dx}(y e^x) = e^x \cos(e^x)$. Integrate: let $u = e^x$, $du = e^x \, dx$, so $\int e^x \cos(e^x) \, dx = \int \cos u \, du = \sin u = \sin(e^x) + C$.\nThus $y e^x = \sin(e^x) + C$, so $y = e^{-x}\sin(e^x) + C e^{-x}$.\n\nStep 3: Apply IVP $y(\ln \pi) = 2$.\n$2 = e^{-\ln \pi} \sin(e^{\ln \pi}) + C e^{-\ln \pi} = \frac{1}{\pi}\sin(\pi) + \frac{C}{\pi} = 0 + \frac{C}{\pi}$, so $C = 2\pi$.\nSolution: $y = e^{-x}(\sin(e^x) + 2\pi)$.',
 'y = e^{-x}(\sin(e^x) + 2\pi)',
 'first_order_linear_de', '4.5',
 '["integrating_factor", "u_substitution"]',
 6, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_4', '2024_spring_midterm', 'calc2', '4',
 'Consider the rational function\n$\frac{4x^{2}-2x^{2}+x}{(x+1)(x^{2}-1)^{2}(x^{2}+x+1)^{2}}$\nWrite the partial fraction decomposition form of this function. Do NOT evaluate the constants.',
 'Step 1: Factor the denominator completely.\n$(x+1)(x^2-1)^2(x^2+x+1)^2$. Note $x^2-1 = (x-1)(x+1)$, so $(x^2-1)^2 = (x-1)^2(x+1)^2$.\nThe factor $(x+1)$ appears once from the first term and twice from $(x^2-1)^2$, so $(x+1)^3$ in total. We have $(x-1)^2$ and $(x^2+x+1)^2$; $x^2+x+1$ has discriminant $1-4 < 0$, so it is irreducible.\nFull factorization: $(x+1)^3 (x-1)^2 (x^2+x+1)^2$.\n\nStep 2: Write the partial fraction form.\nFor $(x+1)^3$: $\frac{A_1}{x+1} + \frac{A_2}{(x+1)^2} + \frac{A_3}{(x+1)^3}$.\nFor $(x-1)^2$: $\frac{B_1}{x-1} + \frac{B_2}{(x-1)^2}$.\nFor $(x^2+x+1)^2$: $\frac{C_1 x + D_1}{x^2+x+1} + \frac{C_2 x + D_2}{(x^2+x+1)^2}$.',
 '\frac{A_1}{x+1} + \frac{A_2}{(x+1)^2} + \frac{A_3}{(x+1)^3} + \frac{B_1}{x-1} + \frac{B_2}{(x-1)^2} + \frac{C_1x+D_1}{x^2+x+1} + \frac{C_2x+D_2}{(x^2+x+1)^2}',
 'partial_fractions', '3.4',
 '["partial_fraction_decomposition"]',
 5, 3, 1, 8,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 5, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_5', '2024_spring_midterm', 'calc2', '5',
 'Determine if the following integral converges or diverges. Justify your answer. [Hint: use comparison theorem in integrals]\n$\int_{1}^{\infty}\frac{x^{2}+\sin^{2}x}{x^{5}}dx$',
 'Step 1: Set up a comparison.\nFor $x \ge 1$, $0 \le \sin^2 x \le 1$, so $x^2 \le x^2 + \sin^2 x \le x^2 + 1$.\nTherefore $0 \le \frac{x^2 + \sin^2 x}{x^5} \le \frac{x^2+1}{x^5} = \frac{1}{x^3} + \frac{1}{x^5}$.\n\nStep 2: Convergence of the comparison integrals.\n$\int_1^\infty \frac{1}{x^3} \, dx$ converges (p-test: $p=3>1$). $\int_1^\infty \frac{1}{x^5} \, dx$ also converges ($p=5>1$). So $\int_1^\infty \left( \frac{1}{x^3} + \frac{1}{x^5} \right) dx$ converges.\n\nStep 3: Conclusion.\nBy the Direct Comparison Test, since $0 \le \frac{x^2+\sin^2 x}{x^5} \le \frac{1}{x^3}+\frac{1}{x^5}$ and the latter integral converges, the original integral $\int_1^\infty \frac{x^2+\sin^2 x}{x^5} \, dx$ converges.',
 'Convergent',
 'improper_integrals', '3.7',
 '["comparison_test"]',
 3, 2, 0, 5,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 3, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_6', '2024_spring_midterm', 'calc2', '6',
 'Determine whether the following integral is convergent or divergent. Evaluate it if it is convergent. Show your work.\n$\int_{0}^{2}\frac{1}{(x-1)^{\frac{2}{3}}}dx$',
 'Step 1: Identify the discontinuity.\nThe integrand $\frac{1}{(x-1)^{2/3}}$ has a vertical asymptote at $x=1$, which lies inside $[0,2]$. This is a Type 2 improper integral. We split: $\int_0^2 \frac{dx}{(x-1)^{2/3}} = \lim_{t \to 1^-} \int_0^t \frac{dx}{(x-1)^{2/3}} + \lim_{s \to 1^+} \int_s^2 \frac{dx}{(x-1)^{2/3}}$.\n\nStep 2: Find an antiderivative.\n$\int (x-1)^{-2/3} \, dx = 3(x-1)^{1/3} + C$ (since $\frac{d}{dx}[3(x-1)^{1/3}] = (x-1)^{-2/3}$).\n\nStep 3: Evaluate both limits.\nFirst part: $\lim_{t \to 1^-} \left[ 3(x-1)^{1/3} \right]_0^t = \lim_{t \to 1^-} \left( 3(t-1)^{1/3} - 3(-1)^{1/3} \right)$. For real cube root, $(-1)^{1/3} = -1$. As $t \to 1^-$, $(t-1)^{1/3} \to 0$. So the first part equals $0 - 3(-1) = 3$.\nSecond part: $\lim_{s \to 1^+} \left[ 3(x-1)^{1/3} \right]_s^2 = \lim_{s \to 1^+} \left( 3(1)^{1/3} - 3(s-1)^{1/3} \right) = 3 - 0 = 3$.\nTotal: $3 + 3 = 6$. The integral converges.',
 '6',
 'improper_integrals', '3.7',
 '["improper_integration"]',
 6, 2, 1, 8,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_7', '2024_spring_midterm', 'calc2', '7',
 'Solve the following differential equation. Solve explicitly for $y(x).$\n$(x^{2}+3x+2)y^{\prime}=y$',
 'Step 1: Separate variables.\n$(x^2+3x+2)\frac{dy}{dx} = y$, and $x^2+3x+2 = (x+1)(x+2) \ne 0$ on typical domains. So $\frac{dy}{y} = \frac{dx}{(x+1)(x+2)}$.\n\nStep 2: Partial fractions and integrate.\n$\frac{1}{(x+1)(x+2)} = \frac{A}{x+1} + \frac{B}{x+2}$. Then $1 = A(x+2) + B(x+1)$. Set $x=-1$: $1 = A$; set $x=-2$: $1 = -B$, so $B = -1$. Hence $\frac{1}{(x+1)(x+2)} = \frac{1}{x+1} - \frac{1}{x+2}$.\nIntegrate: $\ln|y| = \ln|x+1| - \ln|x+2| + C = \ln\left|\frac{x+1}{x+2}\right| + C$.\n\nStep 3: Solve explicitly for $y$.\n$|y| = e^C \left|\frac{x+1}{x+2}\right|$, so $y = A \frac{x+1}{x+2}$ where $A$ is a nonzero constant (absorbing $\pm e^C$).',
 'y = A\frac{x+1}{x+2}',
 'separable_de', '4.2',
 '["separation_of_variables", "partial_fractions"]',
 6, 2, 0, 10,
 0, NULL,
 '',
 '[]',
 2024, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_1', '2025_summer_midterm', 'calc2', '1',
 'Determine whether the following integral is convergent or divergent. Evaluate if it is convergent. Show your work.\n$\int_{1}^{\infty}\frac{\ln(x)}{x^{3}}dx$',
 'Step 1: Set up as improper integral.\nThe integral has an infinite limit, so we write $\lim_{t \to \infty} \int_1^t \frac{\ln x}{x^3} dx$.\n\nStep 2: Integration by Parts.\nLet $u = \ln x$, $dv = x^{-3} dx$. Then $du = \frac{1}{x} dx$ and $v = -\frac{1}{2x^2}$.\n$\int x^{-3} \ln x \, dx = -\frac{\ln x}{2x^2} - \int \left(-\frac{1}{2x^2}\right) \cdot \frac{1}{x} dx = -\frac{\ln x}{2x^2} + \frac{1}{2} \int x^{-3} dx$.\n$= -\frac{\ln x}{2x^2} - \frac{1}{4x^2} + C$.\n\nStep 3: Evaluate the limit.\n$\lim_{t \to \infty} \left[ -\frac{\ln x}{2x^2} - \frac{1}{4x^2} \right]_1^t$.\nAs $t \to \infty$: $\frac{\ln t}{t^2} \to 0$ and $\frac{1}{t^2} \to 0$ (e.g., by L''Hopital on $\frac{\ln t}{t^2}$). So the upper limit contributes $0$.\nAt $x=1$: $-\frac{0}{2} - \frac{1}{4} = -\frac{1}{4}$.\nResult: $0 - (-\frac{1}{4}) = \frac{1}{4}$. The integral converges.',
 '\frac{1}{4}',
 'improper_integrals', '3.7',
 '["improper_integration", "integration_by_parts"]',
 6, 2, 0, 10,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_2', '2025_summer_midterm', 'calc2', '2',
 'Evaluate the following integral. Write your final answer without trigonometric expressions.\n$\int\frac{dx}{x^{3}\sqrt{x^{2}-4}}$',
 'Step 1: Trigonometric substitution.\nFor $\sqrt{x^2 - a^2}$ with $a=2$, use $x = 2\sec\theta$. Then $dx = 2\sec\theta\tan\theta \, d\theta$ and $\sqrt{x^2-4} = \sqrt{4\sec^2\theta - 4} = 2\tan\theta$.\n\nStep 2: Substitute and simplify.\n$\int \frac{2\sec\theta\tan\theta}{8\sec^3\theta \cdot 2\tan\theta} d\theta = \frac{1}{8} \int \frac{1}{\sec^2\theta} d\theta = \frac{1}{8} \int \cos^2\theta \, d\theta$.\n\nStep 3: Integrate using power-reduction.\n$\cos^2\theta = \frac{1+\cos(2\theta)}{2}$, so $\frac{1}{8} \int \frac{1+\cos(2\theta)}{2} d\theta = \frac{1}{16} \left( \theta + \frac{\sin(2\theta)}{2} \right) + C = \frac{1}{16}(\theta + \sin\theta\cos\theta) + C$.\n\nStep 4: Back substitute.\nSince $x = 2\sec\theta$, we have $\sec\theta = x/2$, so $\theta = \sec^{-1}(x/2)$.\n$\cos\theta = \frac{2}{x}$ and $\sin\theta = \frac{\sqrt{x^2-4}}{x}$.\n$\sin\theta\cos\theta = \frac{\sqrt{x^2-4}}{x} \cdot \frac{2}{x} = \frac{2\sqrt{x^2-4}}{x^2}$.\nFinal: $\frac{1}{16}\sec^{-1}(x/2) + \frac{\sqrt{x^2-4}}{8x^2} + C$.',
 '\frac{1}{16}\sec^{-1}\left(\frac{x}{2}\right) + \frac{\sqrt{x^2-4}}{8x^2} + C',
 'trig_substitution', '3.3',
 '["trig_substitution", "trig_integrals"]',
 7, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 7, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_3', '2025_summer_midterm', 'calc2', '3',
 'Solve the following initial value problem. Solve explicitly for $y(x)$.\n$xy^{\prime}=y+x^{2}\sin(x)$\n$y(\pi)=0$',
 'Step 1: Put in standard linear form.\nDivide by $x$: $\frac{dy}{dx} - \frac{1}{x}y = x\sin x$ (first-order linear form $\frac{dy}{dx} + P(x)y = Q(x)$ with $P(x) = -\frac{1}{x}$, $Q(x) = x\sin x$).\nIntegrating factor: $\mu(x) = e^{\int -\frac{1}{x} dx} = e^{-\ln|x|} = \frac{1}{x}$ (for $x>0$).\n\nStep 2: Multiply and integrate.\n$\frac{1}{x}\frac{dy}{dx} - \frac{1}{x^2}y = \sin x$. The left side equals $\frac{d}{dx}\left( \frac{y}{x} \right)$ by the quotient rule.\nSo $\frac{d}{dx}\left( \frac{y}{x} \right) = \sin x$, hence $\frac{y}{x} = -\cos x + C$ and $y = -x\cos x + Cx$.\n\nStep 3: Apply initial condition $y(\pi) = 0$.\n$0 = -\pi \cos(\pi) + C\pi = \pi + C\pi$, so $C = -1$.\nSolution: $y = -x\cos x - x = -x(\cos x + 1)$.',
 'y = -x(\cos x + 1)',
 'first_order_linear_de', '4.5',
 '["integrating_factor"]',
 6, 3, 0, 10,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 6, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_4', '2025_summer_midterm', 'calc2', '4',
 'Consider the rational function. Write the partial fraction decomposition form of this function. Do NOT evaluate the constants.\n$\frac{3x^{8}+12}{(x-2){(x^{2}+4)}^{3}(x^{2}+x-6)^{2}}$',
 'Step 1: Factor all denominators completely.\n$x^2+x-6 = (x+3)(x-2)$, so $(x^2+x-6)^2 = (x+3)^2(x-2)^2$.\nThe factor $(x-2)$ appears from the first term and from $(x^2+x-6)^2$, so $(x-2)^3$ total.\n$(x+3)$ appears twice. $(x^2+4)$ is irreducible (discriminant $0-16<0$) and appears to power 3.\nFull factorization: $(x-2)^3 (x+3)^2 (x^2+4)^3$.\n\nStep 2: Write the PFD form.\nFor $(x-2)^3$: $\frac{A_1}{x-2} + \frac{A_2}{(x-2)^2} + \frac{A_3}{(x-2)^3}$.\nFor $(x+3)^2$: $\frac{B_1}{x+3} + \frac{B_2}{(x+3)^2}$.\nFor $(x^2+4)^3$: $\frac{C_1x+D_1}{x^2+4} + \frac{C_2x+D_2}{(x^2+4)^2} + \frac{C_3x+D_3}{(x^2+4)^3}$.',
 '\frac{A_1}{x-2} + \frac{A_2}{(x-2)^2} + \frac{A_3}{(x-2)^3} + \frac{B_1}{x+3} + \frac{B_2}{(x+3)^2} + \frac{C_1x+D_1}{x^2+4} + \frac{C_2x+D_2}{(x^2+4)^2} + \frac{C_3x+D_3}{(x^2+4)^3}',
 'partial_fractions', '3.4',
 '["partial_fraction_decomposition"]',
 5, 3, 1, 8,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 5, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_5', '2025_summer_midterm', 'calc2', '5',
 'Determine if the following integral converges or diverges. Justify your answer. [Hint: use comparison theorem in integrals]\n$\int_{1}^{\infty}\frac{1+\sin^{2}x}{\sqrt{x}}dx$',
 'Step 1: Comparison setup.\nFor $x \ge 1$, we have $0 \le \sin^2 x \le 1$, so $1 \le 1 + \sin^2 x \le 2$.\nTherefore $\frac{1+\sin^2 x}{\sqrt{x}} \ge \frac{1}{\sqrt{x}}$ for $x \ge 1$.\n\nStep 2: P-test on comparison.\n$\int_1^{\infty} \frac{1}{\sqrt{x}} dx = \int_1^{\infty} x^{-1/2} dx$ diverges because $p = \frac{1}{2} < 1$ (p-test for $\int_1^{\infty} x^{-p} dx$).\n\nStep 3: Direct Comparison Theorem.\nSince $\frac{1+\sin^2 x}{\sqrt{x}} \ge \frac{1}{\sqrt{x}} \ge 0$ and $\int_1^{\infty} \frac{1}{\sqrt{x}} dx$ diverges, the original integral $\int_1^{\infty} \frac{1+\sin^2 x}{\sqrt{x}} dx$ also diverges.',
 'Divergent',
 'improper_integrals', '3.7',
 '["comparison_test"]',
 3, 2, 0, 5,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 3, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_6', '2025_summer_midterm', 'calc2', '6',
 'Determine whether the following integral is convergent or divergent. Evaluate it if it is convergent. Show your work.\n$\int_{0}^{4}\frac{1}{x^{2}-x-2}dx$',
 'Step 1: Identify discontinuities.\n$x^2 - x - 2 = (x-2)(x+1)$. The integrand is undefined at $x=2$ and $x=-1$.\nThe interval $[0,4]$ contains $x=2$ but not $x=-1$. This is a Type 2 improper integral.\nWe write $\int_0^4 = \lim_{t \to 2^-} \int_0^t + \lim_{s \to 2^+} \int_s^4$.\n\nStep 2: Partial fractions and antiderivative.\n$\frac{1}{(x-2)(x+1)} = \frac{1/3}{x-2} - \frac{1/3}{x+1}$.\n$\int \frac{1}{x^2-x-2} dx = \frac{1}{3} \ln\left|\frac{x-2}{x+1}\right| + C$.\n\nStep 3: Evaluate the limits.\nFor the first part: $\lim_{t \to 2^-} \left[ \frac{1}{3}\ln\left|\frac{x-2}{x+1}\right| \right]_0^t = \lim_{t \to 2^-} \left( \frac{1}{3}\ln\left|\frac{t-2}{t+1}\right| - \frac{1}{3}\ln\left|\frac{-2}{1}\right| \right)$.\nAs $t \to 2^-$, $t-2 \to 0^-$, so $\frac{t-2}{t+1} \to 0^-$ and $\ln|\cdot| \to -\infty$. The limit does not exist.\nTherefore the integral diverges.',
 'Divergent',
 'improper_integrals', '3.7',
 '["improper_integration", "partial_fractions"]',
 7, 2, 1, 10,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 7, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2025_summer_midterm_7', '2025_summer_midterm', 'calc2', '7',
 'Solve the following differential equation. Solve explicitly for $y(x).$\n$x + 3y^2\sqrt{1+x^2}y^{\prime} = 0$\n$y(0)=1$',
 'Step 1: Separate variables.\nRearrange: $3y^2 \sqrt{1+x^2} \, \frac{dy}{dx} = -x$.\nSeparate: $3y^2 \, dy = -\frac{x}{\sqrt{1+x^2}} dx$.\n\nStep 2: Integrate both sides.\nLHS: $\int 3y^2 \, dy = y^3 + C_1$.\nRHS: Let $u = 1+x^2$, $du = 2x\,dx$, so $-\int \frac{x}{\sqrt{1+x^2}} dx = -\frac{1}{2}\int u^{-1/2} du = -\sqrt{u} = -\sqrt{1+x^2} + C_2$.\nSo $y^3 = -\sqrt{1+x^2} + C$.\n\nStep 3: Apply initial condition $y(0) = 1$.\n$1^3 = -\sqrt{1+0} + C$, so $1 = -1 + C$, hence $C = 2$.\n\nStep 4: Solve explicitly for $y$.\n$y^3 = 2 - \sqrt{1+x^2}$, so $y = \sqrt[3]{2 - \sqrt{1+x^2}}$.',
 'y = \sqrt[3]{2 - \sqrt{1+x^2}}',
 'separable_de', '4.2',
 '["separation_of_variables"]',
 6, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 6, 'exam_archive', 0);
