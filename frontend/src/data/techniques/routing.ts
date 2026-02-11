const TECHNIQUE_TO_TOPIC_ID: Record<string, string> = {
  manipulation_toolbox: 'integration_by_parts',
  integration_by_parts: 'integration_by_parts',
  cyclic_integration: 'integration_by_parts',
  tabular_integration: 'integration_by_parts',

  trig_identity: 'trig_integrals',
  power_reduction: 'trig_integrals',
  half_angle: 'trig_integrals',
  product_to_sum: 'trig_integrals',

  trigonometric_substitution: 'trig_substitution',
  completing_the_square: 'trig_substitution',
  inverse_trig: 'trig_substitution',

  partial_fractions_linear: 'partial_fractions',
  linear_factors: 'partial_fractions',
  irreducible_quadratics: 'partial_fractions',
  repeated_roots: 'partial_fractions',
  polynomial_long_division: 'partial_fractions',

  improper_integral_limit: 'improper_integrals',
  comparison_test: 'improper_integrals',
  limit_comparison: 'improper_integrals',
  p_integrals: 'improper_integrals',

  direct_integration: 'directly_integrable_de',
  initial_value_problem: 'directly_integrable_de',

  separation_of_variables: 'separable_de',
  implicit_solution: 'separable_de',
  explicit_solution: 'separable_de',

  integrating_factor: 'first_order_linear_de',
  standard_form: 'first_order_linear_de',
  variation_of_parameters: 'first_order_linear_de',
};

export function mapTechniqueToTopicId(techniqueId: string): string | null {
  return TECHNIQUE_TO_TOPIC_ID[techniqueId] ?? null;
}

export function buildTechniquePracticeRoute(slug: string, techniqueId: string): string {
  const topicId = mapTechniqueToTopicId(techniqueId);
  const params = new URLSearchParams();

  if (topicId) {
    params.set('topic', topicId);
  }

  params.set('sort', topicId ? 'difficulty' : 'newest');
  params.set('mode', 'library');

  return `/course/${slug}/practice?${params.toString()}`;
}

