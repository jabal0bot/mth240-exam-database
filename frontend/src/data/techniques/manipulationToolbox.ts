import type { ManipulationTool } from '../../types/technique';

const MANIPULATION_TOOL_LIBRARY: ManipulationTool[] = [
  {
    id: 'presub-radical',
    label: 'Pre-Sub Radical Flatten',
    trigger: 'A radical hides inside exponent/trig/log with a matching derivative factor nearby.',
    move: 'Substitute the radical core first (e.g., w = \\sqrt{x}) before picking a full integration technique.',
    before: '\\int \\frac{e^{\\sqrt{x}}\\sin(\\sqrt{x})}{\\sqrt{x}}\\,dx',
    after: '\\text{Let } w=\\sqrt{x},\\; dx=2w\\,dw,\\; \\int 2e^w\\sin(w)\\,dw',
    whyItWorks: 'It converts a disguised chain into a clean standard form, then LIATE/IBP decisions become reliable.',
    duahAnchor: 'Lecture 1-2: Algebraic manipulation and substitution before IBP.',
  },
  {
    id: 'split-numerator',
    label: 'Derivative Split',
    trigger: 'Numerator almost matches derivative of denominator or quadratic term.',
    move: 'Add/subtract terms to split into a log-part + standard-part.',
    before: '\\int \\frac{x^2+3x+5}{x^2+2x+5}\\,dx',
    after: '\\int 1\\,dx+\\int \\frac{x+1}{x^2+2x+5}\\,dx+\\int \\frac{4}{x^2+2x+5}\\,dx',
    whyItWorks: 'One piece becomes direct \\ln|g(x)| and the remainder maps to arctan/completing-square forms.',
    duahAnchor: 'Lecture 4-5: complete square + decomposition-ready algebra.',
  },
  {
    id: 'complete-square-shift',
    label: 'Square Completion Shift',
    trigger: 'Quadratic appears as x^2+bx+c under root or in denominator.',
    move: 'Rewrite as (x+h)^2+k then shift variable u=x+h.',
    before: '\\int \\frac{dx}{x^2+6x+10}',
    after: '\\int \\frac{du}{u^2+1}\\quad (u=x+3)',
    whyItWorks: 'It exposes canonical inverse-trig or trig-substitution templates immediately.',
    duahAnchor: 'Lecture 4 Activity 8: complete the square to standard forms.',
  },
  {
    id: 'factor-constant-normalize',
    label: 'Constant Normalization',
    trigger: 'Inside radical or denominator, coefficients block pattern recognition.',
    move: 'Factor constants to reveal a^2-u^2, a^2+u^2, or u^2-a^2 templates.',
    before: '\\int \\frac{dx}{\\sqrt{9-4x^2}}',
    after: '\\frac{1}{3}\\int \\frac{dx}{\\sqrt{1-(\\frac{2x}{3})^2}}',
    whyItWorks: 'Pattern matching becomes immediate and substitution choices become deterministic.',
    duahAnchor: 'Lecture 4 substitution table scaling variants.',
  },
  {
    id: 'long-division-first',
    label: 'Long Division First',
    trigger: 'Rational integrand with deg(numerator) >= deg(denominator).',
    move: 'Perform polynomial long division before partial fractions.',
    before: '\\int \\frac{x^3+2x^2+1}{x^2+1}\\,dx',
    after: '\\int (x+2)\\,dx+\\int \\frac{-x-1}{x^2+1}\\,dx',
    whyItWorks: 'It reduces improper rational forms to proper pieces where PFD or direct forms apply.',
    duahAnchor: 'Lecture 5-6: proper vs improper rational workflow.',
  },
  {
    id: 'pfd-form-planning',
    label: 'PFD Form Planner',
    trigger: 'You can factor denominator, but coefficient solving feels messy.',
    move: 'Write decomposition form first by factor type before solving coefficients.',
    before: '\\frac{P(x)}{(x-a)^2(x^2+b)}',
    after: '\\frac{A}{x-a}+\\frac{B}{(x-a)^2}+\\frac{Cx+D}{x^2+b}',
    whyItWorks: 'It prevents missing terms and enforces a complete coefficient system.',
    duahAnchor: 'Lecture 5 decomposition templates (distinct/repeated/irreducible).',
  },
];

const TECHNIQUE_TOOL_MAP: Record<string, string[]> = {
  integration_by_parts: ['presub-radical', 'split-numerator'],
  cyclic_integration: ['presub-radical', 'factor-constant-normalize'],
  tabular_integration: ['split-numerator'],
  trigonometric_substitution: ['factor-constant-normalize', 'complete-square-shift'],
  inverse_trig: ['factor-constant-normalize', 'complete-square-shift'],
  completing_the_square: ['complete-square-shift', 'split-numerator'],
  partial_fractions_linear: ['long-division-first', 'pfd-form-planning', 'split-numerator'],
  linear_factors: ['long-division-first', 'pfd-form-planning'],
  repeated_roots: ['long-division-first', 'pfd-form-planning'],
  irreducible_quadratics: ['pfd-form-planning', 'complete-square-shift'],
  polynomial_long_division: ['long-division-first', 'split-numerator'],
  improper_integral_limit: ['split-numerator', 'factor-constant-normalize'],
  manipulation_toolbox: MANIPULATION_TOOL_LIBRARY.map((tool) => tool.id),
};

const toolLookup = new Map(MANIPULATION_TOOL_LIBRARY.map((tool) => [tool.id, tool]));

export function getTechniqueManipulationTools(techniqueId: string): ManipulationTool[] {
  const ids = TECHNIQUE_TOOL_MAP[techniqueId] ?? [];
  return ids
    .map((id) => toolLookup.get(id))
    .filter((tool): tool is ManipulationTool => Boolean(tool));
}
