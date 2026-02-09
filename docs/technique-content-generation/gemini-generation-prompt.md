# Gemini Content Generation Prompt

Copy and paste the following into Gemini to generate the technique mastery content.

---

## PROMPT START

You are generating comprehensive educational content for a Calculus 2 (MTH240) exam preparation platform. The content helps students master specific integration and differential equation techniques through structured learning.

## Your Task

Generate complete technique content for **27 techniques** (the actual midterm topics). Each technique must be a separate JSON file following the exact schema provided.

## Important: Only Midterm Topics

The MTH240 midterm covers **8 sections**:
- **Ch 3 Integration**: 3.1, 3.2, 3.3, 3.4, 3.7
- **Ch 4 Differential Equations**: 4.1, 4.2, 4.5

Generate content **ONLY** for these 27 techniques with the **EXACT IDs** listed below.

## Output Format

For each technique, output a code block with the filename:

```json
// technique-{id}.json
{
  "id": "...",
  "displayName": "...",
  ...
}
```

## Content Quality Guidelines

1. **LaTeX Formatting**: Use proper LaTeX syntax with double backslashes (e.g., `\\int`, `\\frac`)
2. **Exam Realism**: Base difficulty and content on actual university Calculus 2 exams
3. **Progressive Difficulty**: Easy (straightforward), Medium (one twist), Hard (multiple steps)
4. **Common Errors**: Use REAL mistakes students make, not trivial errors
5. **Solutions**: Show ALL steps with explanations

## The 27 Midterm Techniques

### Section 3.1: Integration by Parts (3 techniques)
1. **integration_by_parts** — ∫u dv = uv - ∫v du, LIATE rule
2. **cyclic_integration** — IBP twice returning to original (e^ax·sin(bx))
3. **tabular_integration** — Shortcut for polynomial × exp/trig

### Section 3.2: Trigonometric Integrals (4 techniques)
4. **trig_identity** — Pythagorean identities (sin² + cos² = 1)
5. **power_reduction** — sin²(x) = (1-cos(2x))/2, cos²(x) = (1+cos(2x))/2
6. **half_angle** — t = tan(x/2) substitution
7. **product_to_sum** — sin(A)cos(B) to sum formulas

### Section 3.3: Trigonometric Substitution (3 techniques)
8. **trig_substitution** — √(a²-x²), √(a²+x²), √(x²-a²)
9. **completing_the_square** — Converting ax²+bx+c before trig sub
10. **inverse_trig** — Recognizing inverse trig integral forms

### Section 3.4: Partial Fractions (5 techniques)
11. **partial_fractions** — General decomposition
12. **linear_factors** — Distinct/repeated linear (x-a), (x-a)ⁿ
13. **irreducible_quadratics** — ax²+bx+c that doesn't factor
14. **repeated_roots** — Multiple powers of same factor
15. **polynomial_long_division** — When degree numerator ≥ denominator

### Section 3.7: Improper Integrals (4 techniques)
16. **improper_integral_limit** — ∫_a^∞, ∫_-∞^b using limits
17. **comparison_test** — Convergence by comparison
18. **limit_comparison** — Limit of ratio comparison
19. **p_integrals** — ∫ 1/x^p convergence rules

### Section 4.1: Directly Integrable DEs (2 techniques)
20. **direct_integration** — dy/dx = f(x) → y = ∫f(x)dx
21. **initial_value_problem** — Finding C from initial condition

### Section 4.2: Separable DEs (3 techniques)
22. **separation_of_variables** — dy/dx = g(x)·h(y)
23. **implicit_solution** — F(x,y) = C form
24. **explicit_solution** — Solving for y = f(x)

### Section 4.5: First-Order Linear DEs (3 techniques)
25. **integrating_factor** — μ(x) = e^∫P(x)dx
26. **standard_form** — Converting to dy/dx + P(x)y = Q(x)
27. **variation_of_parameters** — Varying constants (first-order)

## JSON Schema Structure

Each technique must include these top-level keys:

```json
{
  "id": "exact_id_from_list_above",
  "displayName": "Human Readable Name",
  "recognition": {
    "visualSignals": ["What the integral looks like"],
    "verbalTriggers": ["Phrases hinting at this technique"],
    "nonExamples": ["What this is NOT for"]
  },
  "algorithm": {
    "decisionTree": [{"question": "...", "ifYes": "...", "ifNo": "..."}],
    "steps": [{"stepNumber": 1, "instruction": "...", "pitfall": "...", "check": "..."}],
    "timeEstimate": "3-5 min"
  },
  "commonErrors": [
    {
      "symptom": "What goes wrong",
      "diagnosis": "Why it happens",
      "fix": "How to correct",
      "example": "LaTeX showing the error"
    }
  ],
  "workedExamples": [
    {
      "difficulty": "Easy",
      "problem": "LaTeX integral",
      "solution": [{"step": 1, "math": "LaTeX", "explanation": "..."}],
      "keyInsight": "The 'aha' moment",
      "timeEstimate": "3-4 min"
    }
  ],
  "drillSets": {
    "recognitionDrill": {
      "title": "...",
      "questions": [{"integral": "LaTeX", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "..."}]
    },
    "executionDrill": {
      "title": "...",
      "problems": [{"problem": "LaTeX", "answer": "LaTeX", "hint": "...", "difficulty": "Easy"}]
    },
    "examStyleDrill": {
      "title": "...",
      "problems": [{"problem": "LaTeX", "context": "Exam scenario", "primaryTechnique": "...", "secondaryTechniques": ["..."]}]
    }
  },
  "cheatSheet": {
    "oneLiner": "Max 120 character summary",
    "whenToUse": ["Situation 1", "Situation 2"],
    "formula": "LaTeX formula to memorize",
    "quickCheck": "How to verify answer"
  },
  "patternConnections": ["Pattern Name 1", "Pattern Name 2"],
  "masteryCriteria": {
    "recognitionSpeed": "Identify within X seconds",
    "executionSpeed": "Complete in under X minutes",
    "accuracyTarget": "X/10 correct",
    "selfCheckQuestions": ["Can I...?", "Do I remember...?"]
  }
}
```

## Pattern Connections (Use These Exact Names)

Link techniques to these 8 exam patterns:
1. **Pre-Substitution IBP** — integration_by_parts, cyclic_integration, tabular_integration
2. **Form-Only Partial Fractions** — partial_fractions, linear_factors, irreducible_quadratics
3. **Stealth Improper Integral** — improper_integral_limit, comparison_test, p_integrals
4. **Reduction Pattern** — power_reduction, trig_identity
5. **Cyclic Integration** — cyclic_integration
6. **Trig Substitution Setup** — trig_substitution, completing_the_square
7. **Mixing Problem Setup** — separation_of_variables
8. **First-Order Linear Setup** — integrating_factor, standard_form

## LaTeX Formatting Rules

All LaTeX must use double backslashes:
- `\\int` not `\int`
- `\\frac{a}{b}` not `\frac{a}{b}`
- `\\sin`, `\\cos`, `\\ln` not `\sin`, etc.
- `\\infty` for infinity
- `\\theta` for theta

## Start Generating

Please generate all 27 technique files in this order:
1. Priority 1 (9 techniques): integration_by_parts, trig_substitution, partial_fractions, linear_factors, improper_integral_limit, separation_of_variables, integrating_factor, power_reduction, trig_identity
2. Priority 2 (9 techniques): cyclic_integration, tabular_integration, comparison_test, p_integrals, initial_value_problem, standard_form, product_to_sum, completing_the_square, irreducible_quadratics
3. Priority 3 (9 techniques): half_angle, inverse_trig, repeated_roots, polynomial_long_division, limit_comparison, direct_integration, implicit_solution, explicit_solution, variation_of_parameters

Output each as a separate JSON code block with the filename in a comment.

## PROMPT END

---

## Tips for Best Results

1. **Generate in batches** — Ask for Priority 1 first, then continue with others
2. **Review each batch** — Check for quality before proceeding
3. **Save output** — Copy each JSON block to a file named `technique-{id}.json`
4. **Validate JSON** — Use a JSON validator to ensure no syntax errors
