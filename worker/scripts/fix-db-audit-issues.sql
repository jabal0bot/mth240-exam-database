-- ==========================================
-- FIX DATABASE AUDIT ISSUES
-- Fixes placeholder answers and LaTeX in exam_questions.
--
-- Local:  sqlite3 .wrangler/state/v3/d1/.../*.sqlite < fix-db-audit-issues.sql
-- Prod:  wrangler d1 execute <DB_NAME> --file=worker/scripts/fix-db-audit-issues.sql
--
-- Also run seed-question-patterns-clean.sql if question_patterns is empty.
-- ==========================================

-- 1. Fix q_2015w_1: placeholder answer
UPDATE exam_questions SET
  answer = '\frac{\sec^{10}x}{10} - \frac{\sec^8 x}{4} + \frac{\sec^6 x}{6} + C',
  solution_steps = 'Step 1: Factor $\sec^{2}(x)$ for substitution.
Step 2: Convert $\sec^{4}(x)$ to tangent using identity.
Step 3: Substitute $u = \tan(x)$.
Step 4: Integrate polynomial.
Step 5: Back-substitute: $\frac{\tan^{10}(x)}{10} + \frac{\tan^{8}(x)}{4} + \frac{\tan^{6}(x)}{6} + C$.'
WHERE id = 'q_2015w_1';

-- 2. Fix q_2015w_3: placeholder answer
UPDATE exam_questions SET
  answer = '-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C',
  solution_steps = 'Step 1: Substitute $u = \sqrt{x}$.
Step 2: Transform to $2\int e^{-u} \sin(u) du$.
Step 3: Integration by parts twice (cyclic).
Step 4: Result: $-e^{-u}(\sin(u) + \cos(u)) + C$.
Step 5: Back-substitute.'
WHERE id = 'q_2015w_3';

-- 3. Fix q_2015w_4: placeholder answer
UPDATE exam_questions SET
  answer = '\frac{\pi}{96} - \frac{\sqrt{3}}{64}',
  solution_steps = 'Step 1: Rewrite as $\sqrt{1-(2x)^{2}}$.
Step 2: Substitute $2x = \sin(\theta)$.
Step 3: Transform to $\frac{1}{8}\int_{0}^{\pi/6} \sin^{2}(\theta) d\theta$.
Step 4: Power reduction.
Step 5: Evaluate: $\frac{\pi}{96} - \frac{\sqrt{3}}{64}$.'
WHERE id = 'q_2015w_4';

-- 4. Fix q_2015w_6: placeholder answer
UPDATE exam_questions SET
  answer = '-\frac{1}{9}',
  solution_steps = 'Step 1: Type II improper at $z=0$. Set up limit.
Step 2: Integration by parts: $u=\ln(z)$, $dv=z^{2}dz$.
Step 3: Evaluate and take limit.
Step 4: Converges to $-\frac{1}{9}$.'
WHERE id = 'q_2015w_6';

-- 5. Fix q_2025w_1: placeholder answer AND plain √ → LaTeX \sqrt{}
UPDATE exam_questions SET
  answer = '-(1+e^{\pi})',
  solution_steps = 'Subparts (a) and (b): Substitute $u=\sqrt{x}$, cyclic IBP twice. Result involves $e^{\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x})$.'
WHERE id = 'q_2025w_1';
