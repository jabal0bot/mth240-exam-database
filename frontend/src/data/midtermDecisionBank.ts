export interface DecisionOption {
  readonly id: string;
  readonly label: string;
}

export interface MidtermDecisionItem {
  readonly topicId: string;
  readonly section: string;
  readonly question: string;
  readonly options: readonly DecisionOption[];
  readonly correctOptionId: string;
  readonly rationale: string;
  readonly sourceLectures: readonly string[];
}

const CALC2_MIDTERM_DECISION_BANK: readonly MidtermDecisionItem[] = [
  {
    topicId: 'integration_by_parts',
    section: '3.1',
    question: 'Best first move for this kind of prompt?',
    options: [
      { id: 'a', label: 'Choose u,dv then apply integration by parts once' },
      { id: 'b', label: 'Force trig substitution immediately' },
      { id: 'c', label: 'Assume partial fractions without factoring' },
      { id: 'd', label: 'Differentiate both sides first' },
    ],
    correctOptionId: 'a',
    rationale: 'Products in this topic are usually handled by selecting u and dv strategically before any other technique.',
    sourceLectures: [
      'MTH240 Lecture 1 Integration By Parts (With Answers) W26 (1).pdf',
      'MTH240 Lecture 2 Further Integration By Parts (With  Answers) W26X (1).pdf',
    ],
  },
  {
    topicId: 'trig_integrals',
    section: '3.2',
    question: 'What should you decide before expanding identities?',
    options: [
      { id: 'a', label: 'Check odd/even power structure of trig factors' },
      { id: 'b', label: 'Convert everything to exponentials directly' },
      { id: 'c', label: 'Assume all forms need half-angle' },
      { id: 'd', label: 'Use comparison test for convergence' },
    ],
    correctOptionId: 'a',
    rationale: 'Parity drives the cleanest identity path and prevents algebra bloat.',
    sourceLectures: ['MTH240 Lecture 3 Trigonometric Integrals Version (With Answers)  Version 2026 XUSEA.pdf'],
  },
  {
    topicId: 'trigonometric_substitution',
    section: '3.3',
    question: 'For a radical square form, what is the exam-safe sequence?',
    options: [
      { id: 'a', label: 'Match form to trig-sub template, convert dx, simplify with identities' },
      { id: 'b', label: 'Use integration by parts twice first' },
      { id: 'c', label: 'Apply LHopital before substitution' },
      { id: 'd', label: 'Skip substitution and guess antiderivative' },
    ],
    correctOptionId: 'a',
    rationale: 'The substitution template is the core move for radicals with sum/difference of squares.',
    sourceLectures: ['MTH240 Lecture 4 Trigonometric Substitution (With Answers) W26XYZ.pdf'],
  },
  {
    topicId: 'partial_fractions_linear',
    section: '3.4',
    question: 'What must happen before coefficient solving in partial fractions?',
    options: [
      { id: 'a', label: 'Do long division first if improper, then write full factor template' },
      { id: 'b', label: 'Set denominator to zero and stop' },
      { id: 'c', label: 'Assume only linear factors exist' },
      { id: 'd', label: 'Convert to trig identities first' },
    ],
    correctOptionId: 'a',
    rationale: 'Template correctness is non-negotiable, especially with repeated and irreducible factors.',
    sourceLectures: [
      'MTH240 Lecture 5 Integration of Rational Functions by Partial Fraction (With  Answers) (Updated) W26 X.pdf',
      'MTH240 Lecture 6 Integration of Impropter Rational Functions by Partial Fraction Decomposition (With Answers) W26.pdf',
    ],
  },
  {
    topicId: 'improper_integrals',
    section: '3.7',
    question: 'First step when an integral is improper?',
    options: [
      { id: 'a', label: 'Rewrite as one or more limits before evaluation' },
      { id: 'b', label: 'Plug bounds directly and simplify' },
      { id: 'c', label: 'Always use partial fractions first' },
      { id: 'd', label: 'Differentiate the integrand' },
    ],
    correctOptionId: 'a',
    rationale: 'Limit form is required to classify convergence correctly.',
    sourceLectures: ['MTH240 Lecture 7  Improper Integrals (With Answers) F26.pdf'],
  },
  {
    topicId: 'directly_integrable_de',
    section: '4.1',
    question: 'Which move prevents most directly-integrable DE mistakes?',
    options: [
      { id: 'a', label: 'Integrate both sides and keep +C before IVP substitution' },
      { id: 'b', label: 'Force integrating factor every time' },
      { id: 'c', label: 'Separate variables even if already directly integrable' },
      { id: 'd', label: 'Ignore initial condition until final answer only' },
    ],
    correctOptionId: 'a',
    rationale: 'Dropping +C early causes immediate score loss on IVP problems.',
    sourceLectures: ['MTH240 Lecture 8 Directly Integrable and Seperable Differential Equations (With Answers)  W26.pdf'],
  },
  {
    topicId: 'separable_de',
    section: '4.2',
    question: 'Best check before integrating a separable DE?',
    options: [
      { id: 'a', label: 'Verify form f(y)dy = g(x)dx and note equilibrium possibilities' },
      { id: 'b', label: 'Convert to second-order equation' },
      { id: 'c', label: 'Apply integration by parts to both sides' },
      { id: 'd', label: 'Use only numerical approximation' },
    ],
    correctOptionId: 'a',
    rationale: 'Separation validity and equilibrium solutions are frequent grading checkpoints.',
    sourceLectures: ['MTH240 Lecture 8 Directly Integrable and Seperable Differential Equations (With Answers)  W26.pdf'],
  },
  {
    topicId: 'first_order_linear_de',
    section: '4.5',
    question: 'What is the reliable starting sequence for first-order linear DEs?',
    options: [
      { id: 'a', label: 'Rewrite as y\' + P(x)y = Q(x), then compute integrating factor' },
      { id: 'b', label: 'Separate variables immediately' },
      { id: 'c', label: 'Treat as exact without testing' },
      { id: 'd', label: 'Integrate Q(x) first and backfill terms' },
    ],
    correctOptionId: 'a',
    rationale: 'Standard form precedes integrating factor; skipping this causes sign and structure errors.',
    sourceLectures: ['Lecture 9 Linear Differential Equations (With Answers) W26.pdf'],
  },
];

export const MIDTERM_DECISION_BANK_BY_COURSE: Readonly<Record<string, readonly MidtermDecisionItem[]>> = {
  calc2: CALC2_MIDTERM_DECISION_BANK,
};
