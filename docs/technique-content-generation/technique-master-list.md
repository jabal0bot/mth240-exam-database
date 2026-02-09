# Technique Mastery Content - Master List

> **For Gemini**: Generate comprehensive technique content for the 27 ACTUAL MIDTERM techniques following the schema in `technique-content-schema.json` and the example in `example-technique-content.json`.

## Important: Only Midterm Topics

The MTH240 midterm only covers **8 topics** from the textbook:
- **Ch 3 Integration**: 3.1, 3.2, 3.3, 3.4, 3.7
- **Ch 4 Differential Equations**: 4.1, 4.2, 4.5

Generate content **ONLY** for these 27 techniques that exist in the codebase.

## Format Requirements

Each technique must be a complete JSON file with:
1. **Recognition** - Visual signals, verbal triggers, non-examples
2. **Algorithm** - Decision tree and step-by-step process
3. **CommonErrors** - 4-6 errors with symptom, diagnosis, fix, and example
4. **WorkedExamples** - 3 examples (Easy, Medium, Hard) with step-by-step solutions
5. **DrillSets** - Recognition MCQs, execution problems, exam-style problems
6. **CheatSheet** - One-liner, when to use, formula, quick check
7. **PatternConnections** - Links to exam patterns (use IDs from patterns.json)
8. **MasteryCriteria** - Speed and accuracy targets

---

## Section 3.1: Integration by Parts (3 techniques)

### 1. integration_by_parts
- **Display Name**: Integration by Parts
- **Core Concept**: ∫u dv = uv - ∫v du for products of functions
- **Key Challenge**: Choosing u correctly using LIATE
- **Exam Frequency**: Very High
- **Section ID**: integration_by_parts

### 2. cyclic_integration
- **Display Name**: Cyclic Integration
- **Core Concept**: When IBP twice returns to original form (e^ax·sin(bx))
- **Key Challenge**: Algebraic solution after collecting like terms
- **Exam Frequency**: High
- **Section ID**: integration_by_parts

### 3. tabular_integration
- **Display Name**: Tabular Integration
- **Core Concept**: Shortcut for repeated IBP when polynomial differentiates to zero
- **Key Challenge**: Sign pattern and diagonal pairing
- **Exam Frequency**: Medium
- **Section ID**: integration_by_parts

---

## Section 3.2: Trigonometric Integrals (4 techniques)

### 4. trig_identity
- **Display Name**: Trigonometric Identities
- **Core Concept**: Using Pythagorean identities (sin² + cos² = 1, 1 + tan² = sec²)
- **Key Challenge**: Choosing right identity direction
- **Exam Frequency**: High
- **Section ID**: trig_integrals

### 5. power_reduction
- **Display Name**: Power Reduction Formulas
- **Core Concept**: Converting sin²(x) and cos²(x) to first power using double-angle
- **Key Challenge**: Sign errors: sin² = (1-cos(2x))/2 (minus!), cos² = (1+cos(2x))/2 (plus!)
- **Exam Frequency**: High
- **Section ID**: trig_integrals

### 6. half_angle
- **Display Name**: Half-Angle Substitution
- **Core Concept**: t = tan(x/2) to convert rational trig functions
- **Key Challenge**: Complex rational trig expressions that resist other methods
- **Exam Frequency**: Low
- **Section ID**: trig_integrals

### 7. product_to_sum
- **Display Name**: Product-to-Sum Formulas
- **Core Concept**: Converting sin(A)cos(B) products to sums
- **Key Challenge**: Formula confusion and 1/2 coefficient
- **Exam Frequency**: Medium
- **Section ID**: trig_integrals

---

## Section 3.3: Trigonometric Substitution (3 techniques)

### 8. trig_substitution
- **Display Name**: Trigonometric Substitution
- **Core Concept**: Eliminating radicals using trig substitutions
- **Key Challenge**: √(a²-x²)→x=a·sin(θ), √(a²+x²)→x=a·tan(θ), √(x²-a²)→x=a·sec(θ)
- **Exam Frequency**: Very High
- **Section ID**: trig_substitution

### 9. completing_the_square
- **Display Name**: Completing the Square
- **Core Concept**: Converting ax²+bx+c to perfect square form before trig sub
- **Key Challenge**: Algebraic manipulation before substitution
- **Exam Frequency**: Medium
- **Section ID**: trig_substitution

### 10. inverse_trig
- **Display Name**: Inverse Trigonometric Forms
- **Core Concept**: Recognizing and using inverse trig integral forms
- **Key Challenge**: Distinguishing from regular trig substitution
- **Exam Frequency**: Medium
- **Section ID**: trig_substitution

---

## Section 3.4: Partial Fractions (5 techniques)

### 11. partial_fractions
- **Display Name**: Partial Fractions
- **Core Concept**: General partial fraction decomposition
- **Key Challenge**: Setting up correct decomposition form
- **Exam Frequency**: Very High
- **Section ID**: partial_fractions

### 12. linear_factors
- **Display Name**: Linear Factors
- **Core Concept**: Distinct and repeated linear factors (x-a), (x-a)ⁿ
- **Key Challenge**: Cover-up method for distinct, repeated root handling
- **Exam Frequency**: Very High
- **Section ID**: partial_fractions

### 13. irreducible_quadratics
- **Display Name**: Irreducible Quadratics
- **Core Concept**: ax²+bx+c that doesn't factor over reals
- **Key Challenge**: Ax+B numerator for quadratic factors
- **Exam Frequency**: Medium
- **Section ID**: partial_fractions

### 14. repeated_roots
- **Display Name**: Repeated Roots
- **Core Concept**: Multiple powers of same factor (x-a)², (x-a)³
- **Key Challenge**: Building denominator powers progressively
- **Exam Frequency**: Medium
- **Section ID**: partial_fractions

### 15. polynomial_long_division
- **Display Name**: Polynomial Long Division
- **Core Concept**: Degree numerator ≥ degree denominator
- **Key Challenge**: Proper division before partial fractions
- **Exam Frequency**: Medium
- **Section ID**: partial_fractions

---

## Section 3.7: Improper Integrals (4 techniques)

### 16. improper_integral_limit
- **Display Name**: Improper Integral Limits
- **Core Concept**: Evaluating ∫_a^∞, ∫_-∞^b, ∫_-∞^∞ using limits
- **Key Challenge**: Proper limit notation and evaluation
- **Exam Frequency**: Very High
- **Section ID**: improper_integrals

### 17. comparison_test
- **Display Name**: Comparison Test
- **Core Concept**: Determining convergence by comparison to known integrals
- **Key Challenge**: Finding appropriate comparison function
- **Exam Frequency**: High
- **Section ID**: improper_integrals

### 18. limit_comparison
- **Display Name**: Limit Comparison Test
- **Core Concept**: Using limits to compare growth rates
- **Key Challenge**: Computing limit of ratio
- **Exam Frequency**: Medium
- **Section ID**: improper_integrals

### 19. p_integrals
- **Display Name**: p-Integrals
- **Core Concept**: ∫_1^∞ 1/x^p dx and ∫_0^1 1/x^p dx convergence
- **Key Challenge**: Remembering p > 1 converges (infinite), p < 1 converges (zero)
- **Exam Frequency**: High
- **Section ID**: improper_integrals

---

## Section 4.1: Directly Integrable DEs (2 techniques)

### 20. direct_integration
- **Display Name**: Direct Integration
- **Core Concept**: dy/dx = f(x) → y = ∫f(x)dx
- **Key Challenge**: Recognifying directly integrable form
- **Exam Frequency**: Medium
- **Section ID**: directly_integrable_de

### 21. initial_value_problem
- **Display Name**: Initial Value Problems
- **Core Concept**: Finding particular solution given initial condition
- **Key Challenge**: Solving for C using initial condition
- **Exam Frequency**: High
- **Section ID**: directly_integrable_de

---

## Section 4.2: Separable DEs (3 techniques)

### 22. separation_of_variables
- **Display Name**: Separation of Variables
- **Core Concept**: dy/dx = g(x)·h(y) → dy/h(y) = g(x)dx
- **Key Challenge**: Proper separation and integration both sides
- **Exam Frequency**: Very High
- **Section ID**: separable_de

### 23. implicit_solution
- **Display Name**: Implicit Solutions
- **Core Concept**: Leaving solution in F(x,y) = C form
- **Key Challenge**: Recognifying when explicit solution is impossible/impractical
- **Exam Frequency**: Medium
- **Section ID**: separable_de

### 24. explicit_solution
- **Display Name**: Explicit Solutions
- **Core Concept**: Solving for y = f(x) when possible
- **Key Challenge**: Algebraic manipulation to isolate y
- **Exam Frequency**: Medium
- **Section ID**: separable_de

---

## Section 4.5: First-Order Linear DEs (3 techniques)

### 25. integrating_factor
- **Display Name**: Integrating Factor Method
- **Core Concept**: μ(x) = e^∫P(x)dx for dy/dx + P(x)y = Q(x)
- **Key Challenge**: Computing integrating factor correctly
- **Exam Frequency**: Very High
- **Section ID**: first_order_linear_de

### 26. standard_form
- **Display Name**: Standard Form
- **Core Concept**: Converting to dy/dx + P(x)y = Q(x) form
- **Key Challenge**: Algebraic manipulation to standard form
- **Exam Frequency**: High
- **Section ID**: first_order_linear_de

### 27. variation_of_parameters (First-Order)
- **Display Name**: Variation of Parameters
- **Core Concept**: Finding particular solution by varying constants
- **Key Challenge**: Setting up and solving for parameter functions
- **Exam Frequency**: Low
- **Section ID**: first_order_linear_de

---

## Priority Order for Generation

### Priority 1: Highest Exam Frequency (9 techniques)
1. integration_by_parts (3.1)
2. trig_substitution (3.3)
3. partial_fractions (3.4)
4. linear_factors (3.4)
5. improper_integral_limit (3.7)
6. separation_of_variables (4.2)
7. integrating_factor (4.5)
8. power_reduction (3.2)
9. trig_identity (3.2)

### Priority 2: High Frequency (9 techniques)
10. cyclic_integration (3.1)
11. tabular_integration (3.1)
12. comparison_test (3.7)
13. p_integrals (3.7)
14. initial_value_problem (4.1)
15. standard_form (4.5)
16. product_to_sum (3.2)
17. completing_the_square (3.3)
18. irreducible_quadratics (3.4)

### Priority 3: Medium Frequency (9 techniques)
19. half_angle (3.2)
20. inverse_trig (3.3)
21. repeated_roots (3.4)
22. polynomial_long_division (3.4)
23. limit_comparison (3.7)
24. direct_integration (4.1)
25. implicit_solution (4.2)
26. explicit_solution (4.2)
27. variation_of_parameters (4.5)

---

## Output Format

For each technique, generate a file named:
```
technique-{id}.json
```

Example: `technique-integration_by_parts.json`

**CRITICAL**: Use the exact `id` values from this list. These must match the codebase technique IDs exactly.

Place all files in the output directory. Each file must be valid JSON following the schema exactly.

---

## Section-to-Pattern Mapping

When writing `patternConnections`, use these exact pattern names from the database:

| Pattern | Related Sections |
|---------|------------------|
| Pre-Substitution IBP | 3.1 |
| Form-Only Partial Fractions | 3.4 |
| Stealth Improper Integral | 3.7 |
| Reduction Pattern | 3.2 |
| Cyclic Integration | 3.1 |
| Trig Substitution Setup | 3.3 |
| Mixing Problem Setup | 4.2 |
| First-Order Linear Setup | 4.5 |
