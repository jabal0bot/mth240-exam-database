-- ==========================================
-- ENSURE EXAMS EXIST
-- ==========================================

INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2024_spring_midterm', 'calc2', 'MTH240', 2024, 'Spring', 'Midterm', 50, 63828864000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2025_summer_midterm', 'calc2', 'MTH240', 2025, 'Summer', 'Midterm', 50, 63860400000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2015_winter_midterm1', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm 1', 50, 63545040000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2015_winter_midterm2', 'calc2', 'MTH240', 2015, 'Winter', 'Midterm 2', 50, 63545040000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2016_winter_midterm1', 'calc2', 'MTH240', 2016, 'Winter', 'Midterm 1', 50, 63576576000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2019_winter_midterm2', 'calc2', 'MTH240', 2019, 'Winter', 'Midterm 2', 50, 63671184000, 'medium', 1);
INSERT OR IGNORE INTO exams (id, course_id, course_code, year, semester, exam_type, total_points, exam_date, difficulty_label, processed) VALUES
('2025_winter_midterm', 'calc2', 'MTH240', 2025, 'Winter', 'Midterm', 50, 63860400000, 'medium', 1);


-- ==========================================
-- EXAM QUESTIONS IMPORT
-- 36 questions
-- ==========================================

DELETE FROM exam_questions WHERE 1=1;

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2019_winter_midterm2_5', '2019_winter_midterm2', 'calc2', '5',
 'Solve the differential equation (do not solve for y):\n$4y\frac{dy}{dx}=(y^{4}-1)\tan^{-1}(x)$',
 'Step 1: Separate Variables.\nDivide both sides by $y^4-1$ and multiply by $dx$:\n$\frac{4y}{y^4-1} dy = \tan^{-1}(x) dx$\n\nStep 2: Integrate LHS using Partial Fractions.\nFactor denominator: $y^4-1 = (y^2-1)(y^2+1) = (y-1)(y+1)(y^2+1)$.\n$\frac{4y}{y^4-1} = \frac{A}{y-1} + \frac{B}{y+1} + \frac{Cy+D}{y^2+1}$.\n$4y = A(y+1)(y^2+1) + B(y-1)(y^2+1) + (Cy+D)(y^2-1)$.\nSet $y=1: 4 = A(2)(2) \implies 4=4A \implies A=1$.\nSet $y=-1: -4 = B(-2)(2) \implies -4=-4B \implies B=1$.\nCoeff of $y^3$: $A+B+C=0 \implies 1+1+C=0 \implies C=-2$.\nConstant: $A-B-D=0 \implies 1-1-D=0 \implies D=0$.\nDecomposition: $\frac{1}{y-1} + \frac{1}{y+1} - \frac{2y}{y^2+1}$.\nIntegrate: $\ln|y-1| + \ln|y+1| - \ln(y^2+1) = \ln|\frac{y^2-1}{y^2+1}|$.\n\nStep 3: Integrate RHS using Integration by Parts.\nLet $u=\tan^{-1}x, dv=dx \implies du=\frac{1}{1+x^2}dx, v=x$.\n$\int \tan^{-1}x dx = x\tan^{-1}x - \int \frac{x}{1+x^2} dx$.\n$= x\tan^{-1}x - \frac{1}{2}\ln(1+x^2) + C$.\n\nStep 4: Combine.\n$\ln|\frac{y^2-1}{y^2+1}| = x\tan^{-1}x - \frac{1}{2}\ln(1+x^2) + C$.',
 '\ln\left|\frac{y^2-1}{y^2+1}\right| = x\tan^{-1}(x) - \frac{1}{2}\ln(1+x^2) + C',
 'separable_de', '4.2',
 '["separation_of_variables", "partial_fractions", "integration_by_parts"]',
 8, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2019, 'Midterm 2', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2019_winter_midterm2_6', '2019_winter_midterm2', 'calc2', '6',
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
 'Step 1: Classify.\nDivide by $x^2$: $y'' + \frac{2}{x}y = \frac{\ln x}{x^2}$.\nThis matches the standard form $y'' + P(x)y = Q(x)$, so it is a First-Order Linear DE.\n\nStep 2: Solve.\nNotice LHS is Product Rule derivative: $(x^2 y)'' = x^2 y'' + 2xy$.\nSo $(x^2 y)'' = \ln x$.\nIntegrate both sides: $x^2 y = \int \ln x dx$.\nUse IBP: $u=\ln x, dv=dx \implies x\ln x - x$.\n$x^2 y = x\ln x - x + C$.\n$y = \frac{\ln x}{x} - \frac{1}{x} + \frac{C}{x^2}$.\n\nStep 3: IVP $y(1)=2$.\n$2 = \frac{0}{1} - 1 + C \implies 3 = C$.\nSolution: $y = \frac{\ln x - 1}{x} + \frac{3}{x^2}$.',
 'y = \frac{x(\ln x - 1) + 3}{x^2}',
 'first_order_linear_de', '4.5',
 '["integrating_factor", "integration_by_parts"]',
 10, 3, 0, 12,
 1, '[{"num": "a", "points": 2, "text": "Classify", "solution": "First-Order Linear"}, {"num": "b", "points": 8, "text": "Solve IVP", "solution": "y = \\frac{x(\\ln x - 1) + 3}{x^2}"}]',
 '',
 '[]',
 2025, 'Midterm', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_1', '2015_winter_midterm1', 'calc2', '1',
 'Evaluate the following integral.\n$\int \tan^{5}x~\sec^{6}xdx$',
 'Step 1: Strategy (Odd Tangent).\nPull out $\sec x \tan x$ to serve as $du$.\n$\int \tan^4 x \sec^5 x (\sec x \tan x) dx$.\nConvert $\tan^4 x = (\sec^2 x - 1)^2$.\n\nStep 2: Substitute.\nLet $u = \sec x, du = \sec x \tan x dx$.\n$\int (u^2-1)^2 u^5 du = \int (u^4 - 2u^2 + 1)u^5 du = \int (u^9 - 2u^7 + u^5) du$.\n\nStep 3: Integrate.\n$\frac{1}{10}u^{10} - \frac{1}{4}u^8 + \frac{1}{6}u^6 + C$.\nBack Substitute: $\frac{1}{10}\sec^{10}x - \frac{1}{4}\sec^8 x + \frac{1}{6}\sec^6 x + C$.',
 '\frac{\sec^{10}x}{10} - \frac{\sec^8 x}{4} + \frac{\sec^6 x}{6} + C',
 'trig_integrals', '3.2',
 '["trig_reduction"]',
 7, 2, 0, 8,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 7, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_2', '2015_winter_midterm1', 'calc2', '2',
 'Write out the form of the partial fraction decomposition of the function. Do not determine the numerical values of the coefficients.\n$\frac{2x-7}{(x^{3}-3x)(x^{2}+4x+6)}$',
 'Step 1: Factor Denominator.\n$x^3-3x = x(x^2-3) = x(x-\sqrt{3})(x+\sqrt{3})$.\n$x^2+4x+6$: Check discriminant $b^2-4ac = 16-24 = -8 < 0$. Irreducible quadratic.\nFull denominator: $x(x-\sqrt{3})(x+\sqrt{3})(x^2+4x+6)$.\n\nStep 2: Setup Decomposition.\n$\frac{A}{x} + \frac{B}{x-\sqrt{3}} + \frac{C}{x+\sqrt{3}} + \frac{Dx+E}{x^2+4x+6}$.',
 '\frac{A}{x} + \frac{B}{x-\sqrt{3}} + \frac{C}{x+\sqrt{3}} + \frac{Dx+E}{x^2+4x+6}',
 'partial_fractions', '3.4',
 '["partial_fraction_decomposition"]',
 3, 2, 1, 5,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 3, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_3', '2015_winter_midterm1', 'calc2', '3',
 'Evaluate the integral.\n$\int\frac{e^{-\sqrt{x}}\sin(\sqrt{x})}{\sqrt{x}}dx$',
 'Step 1: Substitute.\nLet $w = \sqrt{x}, dw = \frac{1}{2\sqrt{x}} dx \implies \frac{dx}{\sqrt{x}} = 2dw$.\nIntegral becomes $2 \int e^{-w} \sin w dw$.\n\nStep 2: Integration by Parts (Cyclic).\nLet $I = \int e^{-w} \sin w dw$. $u=\sin w, dv=e^{-w}dw$.\n$I = -e^{-w}\sin w - \int -e^{-w}\cos w dw = -e^{-w}\sin w + \int e^{-w}\cos w dw$.\nIBP again: $u=\cos w, dv=e^{-w}dw$.\n$\int e^{-w}\cos w dw = -e^{-w}\cos w - \int -e^{-w}(-\sin w) dw = -e^{-w}\cos w - I$.\nSo $I = -e^{-w}\sin w - e^{-w}\cos w - I \implies 2I = -e^{-w}(\sin w + \cos w)$.\n\nStep 3: Final Answer.\nThe original integral was $2I$, so the answer is $-e^{-w}(\sin w + \cos w) + C$.\n$-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C$.',
 '-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C',
 'integration_by_parts', '3.1',
 '["u_substitution", "integration_by_parts"]',
 10, 3, 0, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_4', '2015_winter_midterm1', 'calc2', '4',
 'Evaluate the integral.\n$\int_{0}^{1/4}\frac{x^{2}}{\sqrt{1-4x^{2}}}dx$',
 'Step 1: Trig Substitution.\n$\sqrt{1-(2x)^2}$. Let $2x = \sin\theta \implies x = \frac{1}{2}\sin\theta, dx = \frac{1}{2}\cos\theta d\theta$.\nBounds: $x=0 \to \theta=0$. $x=1/4 \to \sin\theta=1/2 \to \theta=\pi/6$.\nDenominator: $\sqrt{1-\sin^2\theta} = \cos\theta$.\n\nStep 2: Substitute.\n$\int_0^{\pi/6} \frac{\frac{1}{4}\sin^2\theta}{\cos\theta} \cdot \frac{1}{2}\cos\theta d\theta = \frac{1}{8} \int_0^{\pi/6} \sin^2\theta d\theta$.\n\nStep 3: Integrate.\n$\frac{1}{8} \int \frac{1-\cos(2\theta)}{2} d\theta = \frac{1}{16} [\theta - \frac{1}{2}\sin(2\theta)]_0^{\pi/6}$.\n$= \frac{1}{16} (\frac{\pi}{6} - \frac{1}{2}\sin(\frac{\pi}{3})) = \frac{1}{16} (\frac{\pi}{6} - \frac{\sqrt{3}}{4})$.\n$= \frac{\pi}{96} - \frac{\sqrt{3}}{64}$.',
 '\frac{\pi}{96} - \frac{\sqrt{3}}{64}',
 'trig_substitution', '3.3',
 '["trig_substitution"]',
 10, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_5', '2015_winter_midterm1', 'calc2', '5',
 'Evaluate the integral.\n$\int\frac{x^{2}-6x-15}{x^{2}-5x-6}dx$',
 'Step 1: Long Division.\nNumerator degree = Denominator degree. Divide.\n$x^2-6x-15 = 1(x^2-5x-6) + (-x-9)$.\nIntegral = $\int (1 - \frac{x+9}{x^2-5x-6}) dx = x - \int \frac{x+9}{(x-6)(x+1)} dx$.\n\nStep 2: Partial Fractions.\n$\frac{x+9}{(x-6)(x+1)} = \frac{A}{x-6} + \frac{B}{x+1}$.\n$x+9 = A(x+1) + B(x-6)$.\n$x=6 \implies 15 = 7A \implies A=15/7$.\n$x=-1 \implies 8 = -7B \implies B=-8/7$.\n\nStep 3: Integrate.\n$x - (\frac{15}{7}\ln|x-6| - \frac{8}{7}\ln|x+1|) + C$.\n$x - \frac{15}{7}\ln|x-6| + \frac{8}{7}\ln|x+1| + C$.',
 'x - \frac{15}{7}\ln|x-6| + \frac{8}{7}\ln|x+1| + C',
 'partial_fractions', '3.4',
 '["polynomial_division", "partial_fractions"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm1_6', '2015_winter_midterm1', 'calc2', '6',
 'Determine whether the following integral is convergent or divergent. If it is convergent, find its value.\n$\int_{0}^{1}z^{2}\ln~zdz$',
 'Step 1: Setup Limit.\nImproper at $z=0$. Limit $t \to 0^+$ of $\int_t^1 z^2 \ln z dz$.\n\nStep 2: IBP.\n$u=\ln z, dv=z^2 dz \implies du=1/z, v=z^3/3$.\n$\int z^2 \ln z dz = \frac{z^3}{3}\ln z - \int \frac{z^2}{3} dz = \frac{z^3}{3}\ln z - \frac{z^3}{9}$.\n\nStep 3: Evaluate.\nAt 1: $0 - 1/9 = -1/9$.\nAt t: $\frac{t^3}{3}\ln t - \frac{t^3}{9}$.\nLimit $t \to 0^+$: $\lim \frac{\ln t}{3t^{-3}} = \lim \frac{1/t}{-9t^{-4}} = \lim \frac{t^3}{-9} = 0$. (L''Hopital)\nResult: $-1/9 - 0 = -1/9$.\nConvergent.',
 '-\frac{1}{9}',
 'improper_integrals', '3.7',
 '["improper_integration", "integration_by_parts"]',
 10, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm2_5', '2015_winter_midterm2', 'calc2', '5',
 'Find the orthogonal trajectories of the family of curves\n$y=\frac{k}{x^{2}}$',
 'Step 1: Find differential equation of family.\n$k = x^2 y$.\nDifferentiate implicit or isolate k: $y'' = -2kx^{-3}$.\nSub $k=x^2 y$: $y'' = -2(x^2 y)x^{-3} = -\frac{2y}{x}$.\n\nStep 2: Orthogonal Slope.\n$m_{orth} = -\frac{1}{y''} = \frac{x}{2y}$.\n\nStep 3: Solve Orthogonal DE.\n$\frac{dy}{dx} = \frac{x}{2y} \implies 2y dy = x dx$.\nIntegrate: $y^2 = \frac{x^2}{2} + C$.\n$y^2 - \frac{x^2}{2} = C$. (Hyperbolas)',
 'y^2 - \frac{x^2}{2} = C',
 'separable_de', '4.2',
 '["separation_of_variables", "orthogonal_trajectories"]',
 8, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 2', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2015_winter_midterm2_6', '2015_winter_midterm2', 'calc2', '6',
 'Solve the initial value problem\n$y^{\prime}-y~\sin~x=\sin~x$ $y(\pi)=2$',
 'Step 1: Integrating Factor.\n$P(x) = -\sin x$. $I(x) = e^{\int -\sin x dx} = e^{\cos x}$.\n\nStep 2: Multiply and Integrate.\n$(y e^{\cos x})'' = \sin x e^{\cos x}$.\n$\int \sin x e^{\cos x} dx$: Let $u=\cos x, du=-\sin x dx$.\n$= \int -e^u du = -e^{\cos x} + C$.\n$y e^{\cos x} = -e^{\cos x} + C \implies y = -1 + C e^{-\cos x}$.\n\nStep 3: Apply IVP.\n$y(\pi) = -1 + C e^{-\cos \pi} = -1 + C e^1 = 2$.\n$C e = 3 \implies C = 3e^{-1}$.\nSolution: $y = -1 + 3e^{-1} e^{-\cos x} = -1 + 3e^{-(1+\cos x)}$.',
 'y = -1 + 3e^{-(1+\cos x)}',
 'first_order_linear_de', '4.5',
 '["integrating_factor"]',
 8, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2015, 'Midterm 2', 8, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm1_1', '2016_winter_midterm1', 'calc2', '1',
 'Evaluate the following integral.\n$\int_{0}^{\pi/4}\tan^{4}x~dx$',
 'Step 1: Reduction.\n$\int \tan^2 x (\sec^2 x - 1) dx = \int \tan^2 x \sec^2 x dx - \int \tan^2 x dx$.\n$= \frac{\tan^3 x}{3} - \int (\sec^2 x - 1) dx$.\n$= \frac{\tan^3 x}{3} - \tan x + x$.\n\nStep 2: Evaluate.\nAt $\pi/4$: $\frac{1}{3} - 1 + \frac{\pi}{4} = \frac{\pi}{4} - \frac{2}{3}$.\nAt 0: 0.',
 '\frac{\pi}{4} - \frac{2}{3}',
 'trig_integrals', '3.2',
 '["trig_reduction"]',
 10, 2, 0, 10,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm1_2', '2016_winter_midterm1', 'calc2', '2',
 'Evaluate the following integral.\n$\int\frac{1}{\sqrt{4x^{2}+4x+5}}dx$',
 'Step 1: Complete Square.\n$4(x^2+x) + 5 = 4(x^2+x+1/4) + 4 = 4(x+1/2)^2 + 4 = (2x+1)^2 + 4$.\nIntegral: $\int \frac{dx}{\sqrt{(2x+1)^2 + 4}}$.\n\nStep 2: Trig Sub.\n$2x+1 = 2\tan\theta \implies 2dx = 2\sec^2\theta d\theta$.\nDenominator: $2\sec\theta$.\n$\int \frac{\sec^2\theta}{2\sec\theta} d\theta = \frac{1}{2}\int \sec\theta d\theta = \frac{1}{2}\ln|\sec\theta+\tan\theta|$.\n\nStep 3: Back Substitute.\n$\tan\theta = \frac{2x+1}{2}$. $\sec\theta = \frac{\sqrt{4x^2+4x+5}}{2}$.\n$\frac{1}{2}\ln|\frac{\sqrt{}+2x+1}{2}| = \frac{1}{2}\ln|\sqrt{4x^2+4x+5} + 2x + 1| + C$.',
 '\frac{1}{2}\ln|\sqrt{4x^2+4x+5} + 2x + 1| + C',
 'trig_substitution', '3.3',
 '["trig_substitution", "completing_the_square"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm1_3', '2016_winter_midterm1', 'calc2', '3',
 'Evaluate the following integral.\n$\int_{0}^{2\pi}t^{2}\sin~2t~dt$',
 'Step 1: IBP 1.\n$u=t^2, dv=\sin 2t \implies v=-\cos 2t/2$.\n$-t^2/2 \cos 2t + \int t \cos 2t dt$.\n\nStep 2: IBP 2.\n$u=t, dv=\cos 2t \implies v=\sin 2t/2$.\n$t/2 \sin 2t - \int 1/2 \sin 2t dt = t/2 \sin 2t + 1/4 \cos 2t$.\n\nStep 3: Evaluate.\n$[-t^2/2 \cos 2t + t/2 \sin 2t + 1/4 \cos 2t]_0^{2\pi}$.\nAt $2\pi$: $-(4\pi^2)/2 (1) + 0 + 1/4 = -2\pi^2 + 0.25$.\nAt 0: $0 + 0 + 1/4 = 0.25$.\nResult: $-2\pi^2$.',
 '-2\pi^{2}',
 'integration_by_parts', '3.1',
 '["integration_by_parts"]',
 10, 3, 0, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm1_4', '2016_winter_midterm1', 'calc2', '4',
 'Evaluate the integral.\n$\int\frac{4x-8}{x^{4}-1}dx$',
 'Step 1: Factor.\n$x^4-1 = (x-1)(x+1)(x^2+1)$.\n\nStep 2: PFD.\n$\frac{A}{x-1} + \frac{B}{x+1} + \frac{Cx+D}{x^2+1}$.\nCoeffs: $A=-1, B=3, C=-2, D=4$.\n\nStep 3: Integrate.\n$-\ln|x-1| + 3\ln|x+1| + \int \frac{-2x}{x^2+1} + \int \frac{4}{x^2+1}$.\n$-\ln|x-1| + 3\ln|x+1| - \ln(x^2+1) + 4\tan^{-1}x + C$.',
 '3\ln|x+1| - \ln|x-1| - \ln(x^2+1) + 4\tan^{-1}x + C',
 'partial_fractions', '3.4',
 '["partial_fractions"]',
 10, 3, 1, 15,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2016_winter_midterm1_5', '2016_winter_midterm1', 'calc2', '5',
 'Determine whether the following integral is convergent or divergent. If it is convergent, find its value.\n$\int_{0}^{\infty}\frac{e^{x}dx}{e^{2x}+5e^{x}+6}$',
 'Step 1: Sub $u=e^x$.\n$\int_1^\infty \frac{du}{u^2+5u+6} = \int \frac{du}{(u+2)(u+3)}$.\n\nStep 2: PFD.\n$\frac{1}{u+2} - \frac{1}{u+3}$.\nIntegral: $\ln|\frac{u+2}{u+3}|$.\n\nStep 3: Evaluate.\nAt $\infty$: $\ln(1) = 0$.\nAt 1: $\ln(3/4)$.\nResult: $-\ln(3/4) = \ln(4/3)$.',
 '\ln(4/3)',
 'improper_integrals', '3.7',
 '["u_substitution", "partial_fractions", "improper_integration"]',
 10, 3, 1, 12,
 0, NULL,
 '',
 '[]',
 2016, 'Midterm 1', 10, 'exam_archive', 0);

INSERT INTO exam_questions (id, exam_id, course_id, question_number, question_text, solution_steps, answer, topic_id, section, techniques, points, difficulty, is_tricky, estimated_time, has_subparts, subparts_json, canonical_form, similar_to_exams, source_exam_year, source_exam_type, source_points, source_type, is_generated) VALUES
('q_2024_spring_midterm_1', '2024_spring_midterm', 'calc2', '1',
 'Determine whether the following integral is convergent or divergent. Evaluate if it is convergent. Show your work.\n$\int_{1}^{\infty}\frac{\ln(x)}{x^{3}}dx$',
 'Step 1: Set up Limit.\n$\lim_{t \to \infty} \int_1^t x^{-3}\ln x dx$.\n\nStep 2: IBP.\n$u=\ln x, dv=x^{-3}dx \implies du=dx/x, v=-x^{-2}/2$.\n$- \frac{\ln x}{2x^2} - \int \frac{-1}{2x^3} dx = -\frac{\ln x}{2x^2} - \frac{1}{4x^2}$.\n\nStep 3: Evaluate.\nAt $t \to \infty$: $-\frac{\ln t}{2t^2} \to 0$ (L''Hopital), term 2 $\to 0$.\nAt 1: $-0 - 1/4 = -1/4$.\nResult: $0 - (-1/4) = 1/4$. Convergent.',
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
 'Step 1: Trig Sub.\n$x=2\sec\theta, dx=2\sec\theta\tan\theta d\theta, \sqrt{}=2\tan\theta$.\n\nStep 2: Simplify.\n$\int \frac{2\sec\theta\tan\theta}{16\sec^4\theta(2\tan\theta)} d\theta = \frac{1}{16} \int \cos^3\theta d\theta$.\n\nStep 3: Integrate.\n$\frac{1}{16} \int (1-\sin^2\theta)\cos\theta d\theta = \frac{1}{16}(\sin\theta - \frac{\sin^3\theta}{3}) + C$.\n\nStep 4: Back Sub.\n$\sec\theta = x/2 \implies \cos\theta = 2/x, \sin\theta = \frac{\sqrt{x^2-4}}{x}$.\nAnswer: $\frac{1}{16}\frac{\sqrt{x^2-4}}{x} - \frac{1}{48}(\frac{\sqrt{x^2-4}}{x})^3 + C$.',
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
 'Step 1: Integrating Factor.\n$I(x) = e^x$.\n\nStep 2: Integrate.\n$(ye^x)'' = e^x \cos(e^x)$.\nLet $u=e^x$. $\int \cos u du = \sin u = \sin(e^x)$.\n$ye^x = \sin(e^x) + C \implies y = e^{-x}\sin(e^x) + Ce^{-x}$.\n\nStep 3: IVP.\n$x=\ln\pi, y=2$.\n$2 = \frac{1}{\pi}\sin(\pi) + C\frac{1}{\pi} = 0 + C/\pi \implies C=2\pi$.\n$y = e^{-x}(\sin(e^x) + 2\pi)$.',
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
 'Step 1: Factor Denom.\n$(x^2-1)^2 = (x-1)^2(x+1)^2$.\nFull denom: $(x+1)^3 (x-1)^2 (x^2+x+1)^2$.\n\nStep 2: Form.\n$\frac{A_1}{x+1} + \frac{A_2}{(x+1)^2} + \frac{A_3}{(x+1)^3} + \frac{B_1}{x-1} + \frac{B_2}{(x-1)^2} + \frac{C_1x+D_1}{x^2+x+1} + \frac{C_2x+D_2}{(x^2+x+1)^2}$.',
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
 'Step 1: Compare.\n$0 \le \sin^2 x \le 1$.\nNumerator $x^2 \le x^2+\sin^2 x \le x^2+1$.\nTerm $\le \frac{x^2+1}{x^5} = \frac{1}{x^3} + \frac{1}{x^5}$.\n\nStep 2: Conclusion.\n$\int \frac{1}{x^3}$ converges ($p=3>1$).\n$\int \frac{1}{x^5}$ converges.\nSum converges. By comparison, original converges.',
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
 'Step 1: Improper at 1.\nSplit $\int_0^1 + \int_1^2$.\n\nStep 2: Integrate.\n$\int (x-1)^{-2/3} dx = 3(x-1)^{1/3}$.\n\nStep 3: Evaluate.\nPart 1: $3(0) - 3(-1)^{1/3} = 3$.\nPart 2: $3(1) - 3(0) = 3$.\nTotal: 6.',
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
 'Step 1: Separate.\n$\frac{dy}{y} = \frac{dx}{(x+1)(x+2)}$.\n\nStep 2: PFD.\n$\frac{1}{(x+1)(x+2)} = \frac{1}{x+1} - \frac{1}{x+2}$.\n$\ln|y| = \ln|x+1| - \ln|x+2| + C$.\n\nStep 3: Explicit.\n$y = A \frac{x+1}{x+2}$.',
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
 'Step 1: Set up Limit.\n$\lim_{t \to \infty} \int_1^t x^{-3}\ln x dx$.\n\nStep 2: IBP.\n$u=\ln x, dv=x^{-3}dx \implies du=dx/x, v=-x^{-2}/2$.\n$- \frac{\ln x}{2x^2} - \int \frac{-1}{2x^3} dx = -\frac{\ln x}{2x^2} - \frac{1}{4x^2}$.\n\nStep 3: Evaluate.\nAt $t \to \infty$: $-\frac{\ln t}{2t^2} \to 0$ (L''Hopital), term 2 $\to 0$.\nAt 1: $-0 - 1/4 = -1/4$.\nResult: $0 - (-1/4) = 1/4$. Convergent.',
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
 'Step 1: Trig Sub.\n$x=2\sec\theta, dx=2\sec\theta\tan\theta d\theta, \sqrt{}=2\tan\theta$.\n\nStep 2: Simplify.\n$\int \frac{2\sec\theta\tan\theta}{8\sec^3\theta(2\tan\theta)} d\theta = \frac{1}{8} \int \cos^2\theta d\theta$.\n\nStep 3: Integrate.\n$\frac{1}{16} \int (1+\cos 2\theta) d\theta = \frac{1}{16}(\theta + \sin\theta\cos\theta) + C$.\n\nStep 4: Back Sub.\n$\theta = \sec^{-1}(x/2), \cos\theta = 2/x, \sin\theta = \sqrt{x^2-4}/x$.\nAnswer: $\frac{1}{16}\sec^{-1}(x/2) + \frac{\sqrt{x^2-4}}{8x^2} + C$.',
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
 'Step 1: Standard Form.\n$y'' - y/x = x\sin x$.\nIF: $e^{\int -1/x} = 1/x$.\n\nStep 2: Integrate.\n$(y/x)'' = \sin x \implies y/x = -\cos x + C$.\n$y = -x\cos x + Cx$.\n\nStep 3: IVP.\n$0 = -\pi(-1) + C\pi \implies C=-1$.\n$y = -x(\cos x + 1)$.',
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
 'Step 1: Factor Denom.\n$(x^2+x-6)^2 = (x+3)^2(x-2)^2$.\nFull: $(x-2)^3 (x+3)^2 (x^2+4)^3$.\n\nStep 2: Form.\n$\frac{A_1}{x-2} + \dots + \frac{A_3}{(x-2)^3} + \frac{B_1}{x+3} + \frac{B_2}{(x+3)^2} + \frac{C_1x+D_1}{x^2+4} + \dots + \frac{C_3x+D_3}{(x^2+4)^3}$.',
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
 'Step 1: Compare.\nNumerator $\ge 1$.\nFunction $\ge 1/\sqrt{x}$.\n\nStep 2: P-test.\n$\int 1/x^{0.5}$ diverges ($p=0.5 < 1$).\n\nStep 3: Conclusion.\nDiverges by comparison.',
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
 'Step 1: Discontinuities.\n$(x-2)(x+1)$. Undefined at 2.\nSplit at 2.\n\nStep 2: Integrate.\nPFD: $\frac{1}{3}(\frac{1}{x-2} - \frac{1}{x+1})$.\n$\,\frac{1}{3}\ln|\frac{x-2}{x+1}|$.\n\nStep 3: Limit.\nAt 2: $\ln(0) \to -\infty$.\nDiverges.',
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
 'Solve the following differential equation. Solve explicitly for $y(x).$\n$x + 3y^2\sqrt{1+x^2}y'' = 0$\n$y(0)=1$',
 'Step 1: Separate.\n$3y^2 y'' = -x(1+x^2)^{-1/2}$.\n\nStep 2: Integrate.\n$y^3 = -\sqrt{1+x^2} + C$.\n\nStep 3: IVP.\n$1 = -1 + C \implies C=2$.\n\nStep 4: Explicit.\n$y = (2 - \sqrt{1+x^2})^{1/3}$.',
 'y = \sqrt[3]{2 - \sqrt{1+x^2}}',
 'separable_de', '4.2',
 '["separation_of_variables"]',
 6, 3, 1, 10,
 0, NULL,
 '',
 '[]',
 2025, 'Midterm', 6, 'exam_archive', 0);
