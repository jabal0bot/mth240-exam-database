const TECHNIQUE_ALIAS_MAP: Record<string, string> = {
  trig_substitution: 'trigonometric_substitution',
  trig_sub: 'trigonometric_substitution',
  trig_identities: 'trig_identity',
  separable_de: 'separation_of_variables',
  partial_fractions: 'partial_fractions_linear',
  partial_fraction_decomposition: 'partial_fractions_linear',
  improper_integrals: 'improper_integral_limit',
  improper_integration: 'improper_integral_limit',
  first_order_linear_de: 'integrating_factor',
  de_separable: 'separation_of_variables',
};

export function canonicalizeTechniqueTag(input: string): string {
  const normalized = input.trim().toLowerCase();
  return TECHNIQUE_ALIAS_MAP[normalized] ?? normalized;
}

export function canonicalizeTechniqueTags(tags: string[] | undefined): string[] {
  if (!tags?.length) return [];
  return Array.from(new Set(tags.map(canonicalizeTechniqueTag).filter(Boolean)));
}

