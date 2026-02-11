const TOPIC_ALIAS_GROUPS: string[][] = [
  ['integration_by_parts'],
  ['trig_integrals', 'trigonometric_integrals'],
  ['trig_substitution', 'trigonometric_substitution'],
  ['partial_fractions', 'partial_fractions_linear'],
  ['improper_integrals'],
  ['separable_de', 'separable_differential_equations'],
  ['first_order_linear_de', 'first_order_linear_differential_equations'],
  ['directly_integrable_de', 'direct_integration'],
];

const TOPIC_ALIAS_LOOKUP = new Map<string, string>();

for (const group of TOPIC_ALIAS_GROUPS) {
  const canonical = group[0];
  for (const alias of group) {
    TOPIC_ALIAS_LOOKUP.set(alias, canonical);
  }
}

export function canonicalizeTopicId(topicId: string | null | undefined): string | null {
  if (!topicId) return null;
  return TOPIC_ALIAS_LOOKUP.get(topicId) ?? topicId;
}

export function resolveTopicFilter(
  requestedTopic: string | null | undefined,
  availableTopicIds: string[],
): string | null {
  if (!requestedTopic || availableTopicIds.length === 0) return null;

  const canonicalRequested = canonicalizeTopicId(requestedTopic);
  if (!canonicalRequested) return null;

  const availableCanonicalToRaw = new Map<string, string>();
  for (const topicId of availableTopicIds) {
    availableCanonicalToRaw.set(canonicalizeTopicId(topicId) ?? topicId, topicId);
  }

  return availableCanonicalToRaw.get(canonicalRequested) ?? null;
}

export function normalizeLibrarySort(
  requestedSort: string | null | undefined,
  hasTopicFilter: boolean,
): 'newest' | 'difficulty' | 'topic' {
  if (requestedSort === 'newest' || requestedSort === 'difficulty' || requestedSort === 'topic') {
    return requestedSort;
  }

  return hasTopicFilter ? 'difficulty' : 'newest';
}

