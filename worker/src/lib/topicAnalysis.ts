export interface TopicQuestionRecord {
  id: string;
  question_text?: string | null;
  exam_id?: string | null;
}

export interface DetectedPattern {
  pattern_id: string;
  name: string;
  canonical_form: string;
  appearance_count: number;
  appearance_rate: number;
  example_question_ids: string[];
}

export interface TopicStaticContent {
  description: string;
  pitfalls: string[];
  study_strategy: string[];
  confidence_checklist: string[];
}

export function detectPatterns(questions: TopicQuestionRecord[], totalExams: number): DetectedPattern[] {
  const patterns: Array<{
    pattern_id: string;
    name: string;
    canonical_form: string;
    regex: RegExp;
    count: number;
    examples: string[];
  }> = [
    {
      pattern_id: 'cyclic_ibp_exp_trig',
      name: 'Cyclic IBP with exp/trig',
      canonical_form: '∫ e^{ax} sin(bx) dx or ∫ e^{ax} cos(bx) dx',
      regex: /e\^\{?[^}]*\}?.*\\sin|e\^\{?[^}]*\}?.*\\cos|\\sin.*e\^|\\cos.*e\^/i,
      count: 0,
      examples: [],
    },
    {
      pattern_id: 'ibp_log_polynomial',
      name: 'IBP with logarithmic',
      canonical_form: '∫ x^n ln(x) dx',
      regex: /\\ln|log.*x\^|x\^.*\\ln/i,
      count: 0,
      examples: [],
    },
    {
      pattern_id: 'inverse_trig',
      name: 'Inverse trigonometric',
      canonical_form: '∫ involving arctan, arcsin, arccos',
      regex: /\\arctan|\\arcsin|\\arccos|\\tan\^\{-1\}|\\sin\^\{-1\}|\\cos\^\{-1\}/i,
      count: 0,
      examples: [],
    },
    {
      pattern_id: 'trig_identity',
      name: 'Trigonometric identity',
      canonical_form: 'sin²(x), cos²(x), tan²(x) using identities',
      regex: /sin\^2|cos\^2|tan\^2|sin²|cos²|tan²/i,
      count: 0,
      examples: [],
    },
    {
      pattern_id: 'partial_fractions',
      name: 'Partial fraction decomposition',
      canonical_form: '∫ P(x)/Q(x) dx with factoring',
      regex: /frac\{[^}]+\}\{[^}]+\}|partial fraction|decompose/i,
      count: 0,
      examples: [],
    },
  ];

  questions.forEach((question) => {
    const text = question.question_text || '';
    patterns.forEach((pattern) => {
      if (pattern.regex.test(text) && pattern.examples.length < 2) {
        pattern.count += 1;
        pattern.examples.push(question.id);
      }
    });
  });

  return patterns
    .filter((pattern) => pattern.count > 0)
    .map((pattern) => ({
      pattern_id: pattern.pattern_id,
      name: pattern.name,
      canonical_form: pattern.canonical_form,
      appearance_count: pattern.count,
      appearance_rate: Math.round((pattern.count / totalExams) * 100) / 100,
      example_question_ids: pattern.examples,
    }))
    .sort((a, b) => b.appearance_count - a.appearance_count)
    .slice(0, 5);
}

export function generateQuestionTypes(topicId: string, patterns: Array<{ name: string }>): string[] {
  const typeMap: Record<string, string[]> = {
    integration_by_parts: [
      'Evaluate ∫ x^n e^{ax} dx using IBP',
      'Evaluate ∫ e^{ax} sin(bx) dx (cyclic IBP)',
      'Evaluate ∫ x^n ln(x) dx with u = ln(x)',
    ],
    trig_integrals: [
      'Evaluate ∫ sin^n(x) cos^m(x) dx',
      'Evaluate ∫ tan^n(x) sec^m(x) dx',
      'Use trig identities to simplify and integrate',
    ],
    trig_substitution: [
      'Evaluate ∫ involving √(a² - x²) using x = a sin(θ)',
      'Evaluate ∫ involving √(a² + x²) using x = a tan(θ)',
      'Evaluate ∫ involving √(x² - a²) using x = a sec(θ)',
    ],
    partial_fractions: [
      'Decompose and integrate rational function P(x)/Q(x)',
      'Evaluate ∫ with repeated linear factors',
      'Evaluate ∫ with irreducible quadratic factors',
    ],
    improper_integrals: [
      'Evaluate integral with infinite bound',
      'Evaluate integral with discontinuity',
      'Determine convergence using comparison test',
    ],
    sequences: [
      'Find limit of sequence a_n',
      'Determine if sequence is monotonic',
      'Find recursive formula',
    ],
    series_convergence: [
      'Determine convergence using ratio test',
      'Determine convergence using root test',
      'Apply comparison test for convergence',
    ],
    power_series: [
      'Find radius of convergence',
      'Find interval of convergence',
      'Represent function as power series',
    ],
    taylor_series: [
      'Find Taylor series expansion',
      'Estimate using Taylor polynomial',
      'Find Maclaurin series',
    ],
  };

  const defaults = [
    'Evaluate the integral using appropriate technique',
    'Simplify and solve step by step',
    'Apply the fundamental approach for this topic',
  ];

  return typeMap[topicId] || patterns.map((pattern) => pattern.name) || defaults;
}

const TOPIC_STATIC_CONTENT_MAP: Record<string, TopicStaticContent> = {
  integration_by_parts: {
    description: 'Integration by Parts (IBP) is used when integrating products of functions. Master choosing u and dv using the LIATE rule, and recognize cyclic patterns that require solving for the original integral.',
    pitfalls: [
      'Incorrect u/dv choice leads to harder algebra instead of simplification',
      'Missing the cyclic pattern and not solving for the original integral',
      'Sign errors when applying the IBP formula repeatedly',
      'Forgetting to include the constant of integration',
    ],
    study_strategy: [
      'Master LIATE rule for choosing u: Logs, Inverse trig, Algebraic, Trig, Exponentials',
      'Practice cyclic IBP until you can solve in 2-3 passes without algebra errors',
      'Start with standard forms: x^n e^x, x^n ln(x), e^x sin(x) before variations',
      'Time yourself: aim for 8-12 minutes per problem',
    ],
    confidence_checklist: [
      'Can identify IBP applicability in ≤10 seconds',
      'Can apply LIATE rule correctly without hesitation',
      'Can solve cyclic IBP (exp/trig) without algebra errors',
      'Average time per problem ≤ 10 minutes',
      'Can handle variations with substitution first',
    ],
  },
  trig_integrals: {
    description: 'Trigonometric integrals involve integrating powers of sine, cosine, tangent, and secant. Key techniques include using identities, u-substitution, and reduction formulas.',
    pitfalls: [
      'Choosing wrong identity for the power combination',
      'Missing u-substitution opportunity with sin/cos pairs',
      'Incorrect handling of odd/even powers',
      'Forgetting to convert tan/sec to sin/cos when stuck',
    ],
    study_strategy: [
      'Memorize key identities: sin² + cos² = 1, 1 + tan² = sec²',
      'Learn the pattern: odd power → save one factor, even power → use identity',
      'Practice converting between tan/sec and sin/cos forms',
      'Master the standard integrals: ∫ tan(x), ∫ sec(x), ∫ sec³(x)',
    ],
    confidence_checklist: [
      'Can identify which identity to use in ≤5 seconds',
      'Can handle both odd and even power combinations',
      'Know when to convert tan/sec to sin/cos',
      'Have memorized standard trig integrals',
      'Can complete problem in 8-12 minutes',
    ],
  },
  trig_substitution: {
    description: 'Trigonometric substitution handles integrals containing √(a²-x²), √(a²+x²), or √(x²-a²). The key is recognizing the form and applying the correct substitution.',
    pitfalls: [
      'Using wrong substitution for the radical form',
      'Algebra errors when simplifying after substitution',
      'Forgetting to convert back to original variable',
      'Not completing the square when necessary',
    ],
    study_strategy: [
      'Memorize the three forms: √(a²-x²)→x=a sin θ, √(a²+x²)→x=a tan θ, √(x²-a²)→x=a sec θ',
      'Practice drawing the reference triangle for each substitution',
      'Master simplifying √(expression)² = |expression| handling',
      'Learn when completing the square is needed first',
    ],
    confidence_checklist: [
      'Can identify which substitution to use immediately',
      'Can draw reference triangle quickly',
      'Can handle dx conversion without errors',
      'Remember to convert back to original variable',
      'Can handle completing the square when needed',
    ],
  },
  partial_fractions: {
    description: 'Partial fraction decomposition breaks complex rational functions into simpler fractions that can be integrated directly. Essential for rational functions where denominator degree > numerator degree.',
    pitfalls: [
      'Not ensuring proper rational function (degree check) first',
      'Algebra errors in solving for coefficients',
      'Missing repeated factor cases',
      'Incorrect handling of irreducible quadratics',
    ],
    study_strategy: [
      'Always check: if deg(num) ≥ deg(den), do long division first',
      'Master factoring denominator completely',
      'Learn the pattern for repeated linear factors: A/(x-a) + B/(x-a)² + ...',
      'Practice cover-up method for simple linear factors',
    ],
    confidence_checklist: [
      'Remember to check degree and do long division if needed',
      'Can factor denominators completely',
      'Can set up partial fraction form correctly',
      'Can solve for coefficients efficiently',
      'Can handle repeated and irreducible cases',
    ],
  },
  improper_integrals: {
    description: 'Improper integrals involve infinite limits of integration or integrands with infinite discontinuities. Understanding convergence tests is crucial for determining if the integral exists.',
    pitfalls: [
      'Treating infinite limit like finite - not using limits',
      'Missing discontinuity within integration interval',
      'Wrong comparison function for convergence tests',
      'Forgetting p-test: ∫₁^∞ 1/x^p converges iff p > 1',
    ],
    study_strategy: [
      'Always rewrite as limit first: ∞ becomes lim(t→∞)',
      'Split integral at discontinuities before evaluating',
      'Master p-test for comparison: know when 1/x^p converges',
      'Practice direct comparison vs limit comparison test',
    ],
    confidence_checklist: [
      'Always rewrite improper integrals using limits',
      'Can identify and split at discontinuities',
      'Have p-test memorized forward and backward',
      'Can choose appropriate comparison functions',
      'Know when integral diverges vs converges',
    ],
  },
  directly_integrable_de: {
    description: 'Directly integrable differential equations are the simplest type where dy/dx = f(x). Solve by direct integration: y = ∫f(x)dx. Often a quick point-gainer if you recognize the form.',
    pitfalls: [
      'Forgetting the +C constant of integration',
      'Not recognizing the equation is directly integrable',
      'Misreading dy/dx as a product instead of derivative notation',
      'Algebra errors when simplifying the integrated result',
    ],
    study_strategy: [
      'Recognize form: if RHS depends only on x, integrate directly',
      'Always include +C and apply initial conditions if given',
      'Practice converting from different notations (y\', dy/dx, Dy)',
      'Verify solution by differentiating back',
    ],
    confidence_checklist: [
      'Can recognize directly integrable form immediately',
      'Apply integration techniques from Ch 3 correctly',
      'Always include constant of integration',
      'Can apply initial conditions to find C',
      'Can verify by substitution back into original equation',
    ],
  },
  separable_de: {
    description: 'Separable DEs can be written as dy/dx = g(x)h(y), allowing separation of variables. Move all y terms to one side, all x terms to the other, then integrate both sides.',
    pitfalls: [
      'Missing solutions where h(y) = 0 (equilibrium solutions)',
      'Algebra errors during separation',
      'Forgetting absolute values in logarithms',
      'Not checking if the equation is actually separable',
    ],
    study_strategy: [
      'Always check: can I write as (1/h(y))dy = g(x)dx?',
      'Factor carefully to identify separable form',
      'Check for equilibrium solutions before separating',
      'Practice verifying by substitution back into original DE',
    ],
    confidence_checklist: [
      'Can identify separable form quickly',
      'Remember to check for equilibrium solutions',
      'Can handle absolute values in ln correctly',
      'Can solve for y explicitly when possible',
      'Can apply initial conditions to find C',
    ],
  },
  first_order_linear_de: {
    description: 'First-order linear DEs have form dy/dx + P(x)y = Q(x). Solve using integrating factor μ(x) = e^∫P(x)dx. Multiplying through makes the left side a product rule derivative.',
    pitfalls: [
      'Forgetting to put equation in standard form first',
      'Sign error in identifying P(x)',
      'Not including the integrating factor on both sides',
      'Forgetting +C when integrating the RHS',
    ],
    study_strategy: [
      'Always rewrite in standard form: y\' + P(x)y = Q(x)',
      'Compute μ(x) = e^∫P(x)dx carefully (can drop +C here)',
      'Recognize that (μy)\' = μQ after multiplying through',
      'Practice the full method until it\'s automatic',
    ],
    confidence_checklist: [
      'Can identify first-order linear form',
      'Can put equation in standard form correctly',
      'Can compute integrating factor without errors',
      'Can apply the product rule in reverse',
      'Can solve for y and apply initial conditions',
    ],
  },
};

export function getTopicStaticContent(topicId: string): TopicStaticContent {
  return TOPIC_STATIC_CONTENT_MAP[topicId] || {
    description: `Study guide for ${topicId}.`,
    pitfalls: ['Practice common error patterns', 'Check your algebra carefully'],
    study_strategy: ['Review fundamental concepts', 'Practice with past exam questions'],
    confidence_checklist: ['Can solve basic problems', 'Can handle exam-level difficulty'],
  };
}

export async function getCrossTopicLinks(
  db: D1Database,
  topicId: string,
  questions: TopicQuestionRecord[]
): Promise<Array<{ topic_id: string; coappear_rate: number }>> {
  if (questions.length === 0) return [];

  const examIds = [...new Set(questions.map((question) => question.exam_id).filter(Boolean))] as string[];
  if (examIds.length === 0) return [];

  const placeholders = examIds.map(() => '?').join(',');
  const coappearing = await db.prepare(`
    SELECT q.topic_id, COUNT(DISTINCT q.exam_id) as coappear_count
    FROM exam_questions q
    WHERE q.exam_id IN (${placeholders})
    AND q.topic_id != ?
    AND q.topic_id IS NOT NULL
    GROUP BY q.topic_id
  `).bind(...examIds, topicId).all<{ topic_id: string; coappear_count: number }>();

  return (coappearing.results ?? [])
    .map((row) => ({
      topic_id: row.topic_id,
      coappear_rate: Math.round((row.coappear_count / examIds.length) * 100) / 100,
    }))
    .sort((a, b) => b.coappear_rate - a.coappear_rate)
    .slice(0, 5);
}
