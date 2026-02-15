const EXACT_TOPIC_ROUTE_MAP: Record<string, string> = {
  'Improper Integrals (FTC limitations)': 'improper_integrals',
  'Integration by Parts (cyclic integrals)': 'integration_by_parts',
  'Trigonometric Integrals (odd powers + fractional exponents)': 'trig_integrals',
  'Weierstrass Substitution': 'trig_substitution',
  'Partial Fraction Decomposition': 'partial_fractions',
  'Completing the Square + Inverse Trig Integrals': 'trig_substitution',
  'Separable Differential Equations': 'separable_de',
  'First-Order Linear Differential Equations (Integrating Factor)': 'first_order_linear_de',
  'Applications: Linear Drag and Terminal Velocity': 'first_order_linear_de',
  'Modeling: Learning Curve Differential Equation': 'separable_de',
};

const KEYWORD_TOPIC_ROUTE_MAP: Array<{ pattern: RegExp; route: string }> = [
  { pattern: /(improper|ftc|discontinuity|limit)/i, route: 'improper_integrals' },
  { pattern: /(integration by parts|cyclic|product derivative)/i, route: 'integration_by_parts' },
  { pattern: /(trig integrals|odd power)/i, route: 'trig_integrals' },
  { pattern: /(weierstrass|rationalizing trig|completing the square|arctan)/i, route: 'trig_substitution' },
  { pattern: /(partial fractions|log integrals|factoring quadratics|discriminant)/i, route: 'partial_fractions' },
  { pattern: /(integrating factor|linear de|linear differential|drag|terminal velocity)/i, route: 'first_order_linear_de' },
  { pattern: /(separable|learning curve|exponential decay|model interpretation)/i, route: 'separable_de' },
];

export function resolveMidtermTopicRoute(topicName: string): string | null {
  const trimmed = topicName.trim();
  if (!trimmed) return null;

  if (EXACT_TOPIC_ROUTE_MAP[trimmed]) {
    return EXACT_TOPIC_ROUTE_MAP[trimmed];
  }

  const matched = KEYWORD_TOPIC_ROUTE_MAP.find(({ pattern }) => pattern.test(trimmed));
  return matched?.route ?? null;
}
