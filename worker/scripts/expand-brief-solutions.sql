-- ==========================================
-- EXPAND BRIEF/INCOMPLETE SOLUTIONS
-- Replaces stub/outline solutions with full detailed solutions.
--
-- Local:  sqlite3 .wrangler/state/v3/d1/.../*.sqlite < expand-brief-solutions.sql
-- Prod:  wrangler d1 execute <DB_NAME> --file=worker/scripts/expand-brief-solutions.sql
-- ==========================================

-- 1. q_2025w_1: Replace stub with full solution (same as q_2025_winter_midterm_1)
UPDATE exam_questions SET solution_steps = 'Step 1: U-Substitution.
Let $w = \sqrt{x} \implies dw = \frac{1}{2\sqrt{x}}dx \implies \frac{dx}{\sqrt{x}} = 2dw$.
$I = \int e^w \cos(w) \cdot 2dw = 2 \int e^w \cos(w) dw$.

Step 2: Integration by Parts (Cyclic).
Let $J = \int e^w \cos w dw$. Use IBP: $u=e^w, dv=\cos w dw$.
$J = e^w \sin w - \int e^w \sin w dw$.
IBP again: $u=e^w, dv=\sin w dw$.
$J = e^w \sin w - (e^w(-\cos w) - \int e^w(-\cos w) dw)$.
$J = e^w \sin w + e^w \cos w - J \implies 2J = e^w(\sin w + \cos w)$.
So $2 \int e^w \cos w dw = e^w(\sin w + \cos w) + C$.
Back substitute: $e^{\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C$.

Step 3: Definite Integral.
Evaluate at $\pi^2$: $e^\pi(\sin\pi + \cos\pi) = e^\pi(0 - 1) = -e^\pi$.
Evaluate at $0$: $e^0(\sin 0 + \cos 0) = 1(0 + 1) = 1$.
Result: $-e^\pi - 1 = -(1+e^\pi)$.

Step 4: Geometric Interpretation.
The definite integral represents the net signed area between the curve $y = \frac{e^{\sqrt{x}}\cos(\sqrt{x})}{\sqrt{x}}$ and the x-axis from $x=0$ to $x=\pi^2$.'
WHERE id = 'q_2025w_1';

-- 2. q_2015w_1: Replace outline with full solution (same as q_2015_winter_midterm1_1)
UPDATE exam_questions SET solution_steps = 'Step 1: Strategy (Odd Tangent).
Pull out $\sec x \tan x$ to serve as $du$.
$\int \tan^4 x \sec^5 x (\sec x \tan x) dx$.
Convert $\tan^4 x = (\sec^2 x - 1)^2$.

Step 2: Substitute.
Let $u = \sec x, du = \sec x \tan x dx$.
$\int (u^2-1)^2 u^5 du = \int (u^4 - 2u^2 + 1)u^5 du = \int (u^9 - 2u^7 + u^5) du$.

Step 3: Integrate.
$\frac{1}{10}u^{10} - \frac{1}{4}u^8 + \frac{1}{6}u^6 + C$.
Back Substitute: $\frac{1}{10}\sec^{10}x - \frac{1}{4}\sec^8 x + \frac{1}{6}\sec^6 x + C$.'
WHERE id = 'q_2015w_1';

-- 3. q_2015w_3: Replace outline with full solution (same as q_2015_winter_midterm1_3)
UPDATE exam_questions SET solution_steps = 'Step 1: Substitute.
Let $w = \sqrt{x}, dw = \frac{1}{2\sqrt{x}} dx \implies \frac{dx}{\sqrt{x}} = 2dw$.
Integral becomes $2 \int e^{-w} \sin w dw$.

Step 2: Integration by Parts (Cyclic).
Let $I = \int e^{-w} \sin w dw$. $u=\sin w, dv=e^{-w}dw$.
$I = -e^{-w}\sin w - \int -e^{-w}\cos w dw = -e^{-w}\sin w + \int e^{-w}\cos w dw$.
IBP again: $u=\cos w, dv=e^{-w}dw$.
$\int e^{-w}\cos w dw = -e^{-w}\cos w - \int -e^{-w}(-\sin w) dw = -e^{-w}\cos w - I$.
So $I = -e^{-w}\sin w - e^{-w}\cos w - I \implies 2I = -e^{-w}(\sin w + \cos w)$.

Step 3: Final Answer.
The original integral was $2I$, so the answer is $-e^{-w}(\sin w + \cos w) + C$.
$-e^{-\sqrt{x}}(\sin\sqrt{x} + \cos\sqrt{x}) + C$.'
WHERE id = 'q_2015w_3';

-- 4. q_2015w_4: Replace outline with full solution (same as q_2015_winter_midterm1_4)
UPDATE exam_questions SET solution_steps = 'Step 1: Trig Substitution.
$\sqrt{1-(2x)^2}$. Let $2x = \sin\theta \implies x = \frac{1}{2}\sin\theta, dx = \frac{1}{2}\cos\theta d\theta$.
Bounds: $x=0 \to \theta=0$. $x=1/4 \to \sin\theta=1/2 \to \theta=\pi/6$.
Denominator: $\sqrt{1-\sin^2\theta} = \cos\theta$.

Step 2: Substitute.
$\int_0^{\pi/6} \frac{\frac{1}{4}\sin^2\theta}{\cos\theta} \cdot \frac{1}{2}\cos\theta d\theta = \frac{1}{8} \int_0^{\pi/6} \sin^2\theta d\theta$.

Step 3: Integrate.
$\frac{1}{8} \int \frac{1-\cos(2\theta)}{2} d\theta = \frac{1}{16} [\theta - \frac{1}{2}\sin(2\theta)]_0^{\pi/6}$.
$= \frac{1}{16} (\frac{\pi}{6} - \frac{1}{2}\sin(\frac{\pi}{3})) = \frac{1}{16} (\frac{\pi}{6} - \frac{\sqrt{3}}{4})$.
$= \frac{\pi}{96} - \frac{\sqrt{3}}{64}$.'
WHERE id = 'q_2015w_4';

-- 5. q_2015w_6: Replace outline with full solution (same as q_2015_winter_midterm1_6)
UPDATE exam_questions SET solution_steps = 'Step 1: Setup Limit.
Improper at $z=0$. Limit $t \to 0^+$ of $\int_t^1 z^2 \ln z dz$.

Step 2: IBP.
$u=\ln z, dv=z^2 dz \implies du=1/z, v=z^3/3$.
$\int z^2 \ln z dz = \frac{z^3}{3}\ln z - \int \frac{z^2}{3} dz = \frac{z^3}{3}\ln z - \frac{z^3}{9}$.

Step 3: Evaluate.
At 1: $0 - 1/9 = -1/9$.
At t: $\frac{t^3}{3}\ln t - \frac{t^3}{9}$.
Limit $t \to 0^+$: $\lim \frac{\ln t}{3t^{-3}} = \lim \frac{1/t}{-9t^{-4}} = \lim \frac{t^3}{-9} = 0$. (L''Hopital)
Result: $-1/9 - 0 = -1/9$.
Convergent.'
WHERE id = 'q_2015w_6';

-- 6. q_2025_summer_midterm_1: Replace "Same as S2024 Q1" with self-contained full solution
UPDATE exam_questions SET solution_steps = 'Step 1: Set up Limit.
$\lim_{t \to \infty} \int_1^t x^{-3}\ln x dx$.

Step 2: IBP.
$u=\ln x, dv=x^{-3}dx \implies du=dx/x, v=-x^{-2}/2$.
$- \frac{\ln x}{2x^2} - \int \frac{-1}{2x^3} dx = -\frac{\ln x}{2x^2} - \frac{1}{4x^2}$.

Step 3: Evaluate.
At $t \to \infty$: $-\frac{\ln t}{2t^2} \to 0$ (L''Hopital), term 2 $\to 0$.
At 1: $-0 - 1/4 = -1/4$.
Result: $0 - (-1/4) = 1/4$. Convergent.'
WHERE id = 'q_2025_summer_midterm_1';
