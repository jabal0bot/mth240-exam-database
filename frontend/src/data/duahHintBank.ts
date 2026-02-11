export type DuahHintStage = 'recognition' | 'firstMove' | 'trapCheck' | 'examTip';

export interface DuahHintEntry {
  readonly topicId: string;
  readonly section: string;
  readonly recognition: string;
  readonly firstMove: string;
  readonly trapCheck: string;
  readonly examTip: string;
  readonly sourceLectures: readonly string[];
}

const CALC2_DUAH_HINT_BANK: readonly DuahHintEntry[] = [
  {
    topicId: 'integration_by_parts',
    section: '3.1',
    recognition:
      'Use integration by parts when substitution does not simplify, especially products like polynomial x exponential, polynomial x trig, or logs.',
    firstMove:
      'Choose u as the part that simplifies when differentiated and dv as the part you can integrate immediately. Then apply integral(u dv) = u v - integral(v du).',
    trapCheck:
      'Students lose marks by choosing u and dv backwards or dropping the minus sign in u v - integral(v du).',
    examTip:
      'If the same integral reappears after a second pass, isolate it algebraically (cyclic IBP pattern).',
    sourceLectures: [
      'MTH240 Lecture 1 Integration By Parts (With Answers) W26 (1).pdf',
      'MTH240 Lecture 2 Further Integration By Parts (With  Answers) W26X (1).pdf',
    ],
  },
  {
    topicId: 'trig_integrals',
    section: '3.2',
    recognition:
      'Trigger trig-integral identities when you see powers/products of sin, cos, tan, sec that are not a direct substitution.',
    firstMove:
      'Classify parity first: odd power of sin/cos -> peel one factor and convert rest using identity; even-even often needs half-angle formulas.',
    trapCheck:
      'Common error is applying identities before checking odd/even structure, which creates unnecessary algebra.',
    examTip:
      'Write the identity you chose explicitly before expanding; this keeps marker-visible logic and reduces sign mistakes.',
    sourceLectures: ['MTH240 Lecture 3 Trigonometric Integrals Version (With Answers)  Version 2026 XUSEA.pdf'],
  },
  {
    topicId: 'trigonometric_substitution',
    section: '3.3',
    recognition:
      'Use trig substitution when a radical contains a square form like a^2 - x^2, a^2 + x^2, or x^2 - a^2.',
    firstMove:
      'Map form to substitution: x = a sin(theta), x = a tan(theta), or x = a sec(theta), then convert dx and simplify with identities.',
    trapCheck:
      'Students often finish the integral but forget to back-substitute from theta to x using a reference triangle.',
    examTip:
      'For definite integrals, convert bounds into theta bounds to avoid back-substitution errors at the end.',
    sourceLectures: ['MTH240 Lecture 4 Trigonometric Substitution (With Answers) W26XYZ.pdf'],
  },
  {
    topicId: 'partial_fractions_linear',
    section: '3.4',
    recognition:
      'Use partial fractions on rational functions after checking numerator degree vs denominator degree.',
    firstMove:
      'If improper, do polynomial division first. Then factor denominator completely and write decomposition template before solving constants.',
    trapCheck:
      'A frequent exam error is using an incomplete template (missing repeated-factor powers or linear numerators over irreducible quadratics).',
    examTip:
      'State the factor type next to each term in your template. It makes coefficient setup faster and easier to audit.',
    sourceLectures: [
      'MTH240 Lecture 5 Integration of Rational Functions by Partial Fraction (With  Answers) (Updated) W26 X.pdf',
      'MTH240 Lecture 6 Integration of Impropter Rational Functions by Partial Fraction Decomposition (With Answers) W26.pdf',
    ],
  },
  {
    topicId: 'improper_integrals',
    section: '3.7',
    recognition:
      'An integral is improper when interval is infinite or integrand is unbounded at a limit/interior point.',
    firstMove:
      'Rewrite as a limit immediately. Split at interior discontinuities before evaluating pieces.',
    trapCheck:
      'Do not substitute bounds directly before taking limits; this gives invalid finite values for divergent integrals.',
    examTip:
      'Mark each piece as convergent/divergent before combining. One divergent piece means the original integral diverges.',
    sourceLectures: ['MTH240 Lecture 7  Improper Integrals (With Answers) F26.pdf'],
  },
  {
    topicId: 'directly_integrable_de',
    section: '4.1',
    recognition:
      'Directly integrable DEs have derivative isolated in a form that allows immediate integration with respect to x.',
    firstMove:
      'Integrate both sides and include +C. If initial condition is given, solve for C right away.',
    trapCheck:
      'Students lose marks by omitting +C or by mixing derivative notation and algebra inconsistently.',
    examTip:
      'After solving, differentiate your result quickly to verify it recreates the original DE.',
    sourceLectures: ['MTH240 Lecture 8 Directly Integrable and Seperable Differential Equations (With Answers)  W26.pdf'],
  },
  {
    topicId: 'separable_de',
    section: '4.2',
    recognition:
      'A DE is separable if it can be rearranged into f(y) dy = g(x) dx.',
    firstMove:
      'Separate variables cleanly, integrate both sides, and apply initial conditions only after integration.',
    trapCheck:
      'Watch for lost equilibrium solutions and log absolute-value mistakes.',
    examTip:
      'Before separation, check if h(y)=0 yields constant solutions and record them.',
    sourceLectures: ['MTH240 Lecture 8 Directly Integrable and Seperable Differential Equations (With Answers)  W26.pdf'],
  },
  {
    topicId: 'first_order_linear_de',
    section: '4.5',
    recognition:
      'First-order linear DEs match y\' + P(x)y = Q(x) after rearrangement.',
    firstMove:
      'Put into standard form first, then compute integrating factor mu(x) = e^(integral P(x) dx). Multiply through to create product-rule left side.',
    trapCheck:
      'Most frequent errors are wrong sign in P(x), not multiplying both sides by mu, or forgetting constant after integration.',
    examTip:
      'Write (mu y)\' explicitly before integrating. It prevents product-rule confusion under exam pressure.',
    sourceLectures: ['Lecture 9 Linear Differential Equations (With Answers) W26.pdf'],
  },
];

export const DUAH_HINT_BANK_BY_COURSE: Readonly<Record<string, readonly DuahHintEntry[]>> = {
  calc2: CALC2_DUAH_HINT_BANK,
};
