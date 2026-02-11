import type { TopicContent, ManipulationHint } from './types';
import { inferSourceFromContext } from './sourceAttribution';

const MANIPULATION_HINTS: Record<string, ManipulationHint> = {
  type_2_stealth: {
    reason: 'Before solving, normalize the denominator and classify the singular point explicitly.',
  },
  comparison_tests: {
    reason: 'Use algebraic splitting to isolate the dominant comparison term before applying the test.',
  },
  case_1_distinct_linear: {
    reason: 'Run long division first when degrees tie, then set decomposition form by factor type.',
  },
  case_2_repeated_linear: {
    reason: 'Write the full repeated-factor decomposition form before solving coefficients.',
  },
  case_3_irreducible_quadratic: {
    reason: 'Complete the square early to reveal inverse-trig-ready or decomposition-ready structure.',
  },
  case_2_tangent: {
    reason: 'Factor constants to expose the exact a^2 + x^2 template before trig substitution.',
  },
  case_3_secant: {
    reason: 'Normalize coefficients first so the x^2-a^2 pattern is explicit before substitution.',
  },
};

export function enrichTopicContent(content: TopicContent): TopicContent {
  return {
    ...content,
    patterns: content.patterns.map((pattern) => {
      const workedExample = pattern.worked_example
        ? {
            ...pattern.worked_example,
            source: pattern.worked_example.source ?? inferSourceFromContext(pattern.worked_example.context_source),
          }
        : undefined;

      return {
        ...pattern,
        manipulation_hint: pattern.manipulation_hint ?? MANIPULATION_HINTS[pattern.id],
        worked_example: workedExample,
      };
    }),
  };
}

