# Question JSON Schema for Gemini Output

## Exam Question Schema

Each exam question returned by Gemini should follow this JSON structure:

```json
{
  "id": "q_2025w_1",
  "exam_id": "2025_winter_midterm",
  "course_id": "calc2",
  "question_number": "1",
  "question_text": "Evaluate $\\int \\tan^{5}(x) \\sec^{6}(x) dx$",
  "solution_steps": "Step 1: Factor $\\sec^{2}(x)$ for substitution...\\nStep 2: ...",
  "answer": "$\\frac{\\tan^{10}(x)}{10} + \\frac{\\tan^{8}(x)}{4} + \\frac{\\tan^{6}(x)}{6} + C$",
  "topic_id": "trig_integrals",
  "section": "3.2",
  "techniques": ["trig_identity", "u_substitution", "power_expansion"],
  "points": 7,
  "difficulty": 3,
  "is_tricky": 0,
  "estimated_time": 7,
  "has_subparts": 0,
  "subparts_json": null,
  "canonical_form": "\\int \\tan^{c1}(v1) \\sec^{c2}(v1) dv1",
  "similar_to_exams": ["2015_winter_midterm1"],
  "source_exam_year": 2025,
  "source_exam_type": "Midterm",
  "source_points": 7,
  "source_type": "exam_archive"
}
```

## With Subparts Example

```json
{
  "id": "q_2025w_7",
  "exam_id": "2025_winter_midterm",
  "course_id": "calc2",
  "question_number": "7",
  "question_text": "Solve first-order linear DE: $x^{2}y' + 2xy = \\ln(x)$, $y(1)=2$",
  "solution_steps": "See subparts",
  "answer": "See subparts",
  "topic_id": "first_order_linear_de",
  "section": "4.5",
  "techniques": ["integrating_factor", "integration_by_parts", "initial_value_problem"],
  "points": 10,
  "difficulty": 4,
  "is_tricky": 0,
  "estimated_time": 12,
  "has_subparts": 1,
  "subparts_json": [
    {
      "number": "a",
      "points": 2,
      "text": "Classify the DE",
      "solution": "First-order linear: y' + (2/x)y = ln(x)/x²"
    },
    {
      "number": "b",
      "points": 8,
      "text": "Solve IVP",
      "solution": "IF = x². Result: y = (xlnx - x + 3)/x²"
    }
  ],
  "canonical_form": "v1^{c1} v2' + c2 v1 v2 = \\ln(v1)",
  "similar_to_exams": ["2024_spring_midterm", "2025_summer_midterm"],
  "source_exam_year": 2025,
  "source_exam_type": "Midterm",
  "source_points": 10,
  "source_type": "exam_archive"
}
```

## Field Definitions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | ✅ | Format: `q_{YEAR}{SEMESTER}_{NUMBER}` (e.g., `q_2025w_1`) |
| `exam_id` | string | ✅ | Format: `{YEAR}_{semester}_midterm` (e.g., `2025_winter_midterm`) |
| `course_id` | string | ✅ | Always `"calc2"` |
| `question_number` | string | ✅ | Question number on exam (can include subpart like "1a") |
| `question_text` | string | ✅ | Full LaTeX question text |
| `solution_steps` | string | ✅ | Step-by-step solution with `\n` between steps |
| `answer` | string | ✅ | Final answer in LaTeX |
| `topic_id` | string | ✅ | See Topic ID Mapping below |
| `section` | string | ✅ | One of: `3.1`, `3.2`, `3.3`, `3.4`, `3.7`, `4.1`, `4.2`, `4.5` |
| `techniques` | string[] | ✅ | JSON array of technique tags |
| `points` | integer | ✅ | Point value shown on exam |
| `difficulty` | integer | ✅ | 1-5 scale (1=easy, 5=very hard) |
| `is_tricky` | integer | ✅ | 1 if has traps/subtle issues, else 0 |
| `estimated_time` | integer | ✅ | Minutes for average calc student |
| `has_subparts` | integer | ✅ | 1 if has (a)(b)(c) parts, else 0 |
| `subparts_json` | array | ❌ | Subpart data if has_subparts=1 |
| `canonical_form` | string | ✅ | Abstract template pattern |
| `similar_to_exams` | string[] | ✅ | Array of related exam_ids |
| `source_exam_year` | integer | ✅ | Year from exam header |
| `source_exam_type` | string | ✅ | `Midterm`, `Midterm 1`, `Midterm 2`, etc. |
| `source_points` | integer | ✅ | Points on original exam |
| `source_type` | string | ✅ | Always `"exam_archive"` |

## Topic ID Mapping

| Section | Topic ID | Name |
|---------|----------|------|
| 3.1 | `integration_by_parts` | Integration by Parts |
| 3.2 | `trig_integrals` | Trigonometric Integrals |
| 3.3 | `trig_substitution` | Trigonometric Substitution |
| 3.4 | `partial_fractions` | Partial Fractions |
| 3.7 | `improper_integrals` | Improper Integrals |
| 4.1 | `directly_integrable_de` | Directly Integrable DEs |
| 4.2 | `separable_de` | Separable Differential Equations |
| 4.5 | `first_order_linear_de` | First-Order Linear DEs |

## Technique Tags

### Integration Techniques
- `u_substitution` - Basic u-substitution
- `integration_by_parts` - IBP
- `cyclic_integration` - IBP applied 2+ times cyclically
- `trig_identity` - Using trig identities
- `power_reduction` - Power reduction formulas
- `trig_substitution` - Sine/secant/tangent substitutions
- `secant_substitution` - Specifically x = a*sec(θ)
- `partial_fractions` - Partial fraction decomposition
- `polynomial_long_division` - Division before integration
- `polynomial_integration` - Basic power rule

### Improper Integral Techniques
- `improper_integral_limit` - Type I (infinite bounds)
- `improper_integral_discontinuity` - Type II (discontinuity)
- `split_integral` - Split at discontinuity
- `limit_evaluation` - Evaluating limits
- `comparison_test` - Direct comparison
- `p_series_test` - P-series comparison
- `limit_comparison_test` - Limit comparison

### Differential Equation Techniques
- `direct_integration` - Just integrate both sides
- `separation_of_variables` - Separable DEs
- `integrating_factor` - First-order linear DEs
- `initial_value_problem` - Has initial condition
- `boundary_value_problem` - Has boundary conditions
- `explicit_solution` - Solve for y explicitly
- `partial_fractions` - For DE integration too

### General Techniques
- `algebraic_manipulation` - Algebra first
- `factorization` - Factor expressions
- `substitution` - Generic substitution
- `back_substitution` - Return to original variable

## is_tricky Criteria

Set `is_tricky = 1` if ANY of these apply:

1. **Algebraic traps**: Sign errors, forgotten +C, domain issues
2. **Non-obvious**: Requires clever substitution or manipulation
3. **Counterintuitive**: Solution goes against intuition
4. **Common mistakes**: Frequently missed by students
5. **Multi-step**: Requires 3+ distinct techniques
6. **Edge cases**: Unusual bounds, special conditions

## Canonical Form Examples

| Original | Canonical Form |
|----------|----------------|
| `∫x²cos(x)dx` | `\int v1^{c1} \cos(v1) dv1` |
| `∫tan⁵(x)sec⁶(x)dx` | `\int \tan^{c1}(v1) \sec^{c2}(v1) dv1` |
| `dy/dx = (y²-1)tan⁻¹(x)` | `c1 v2 \frac{dv2}{dv1} = (v2^{c2}-c3)\tan^{-1}(v1)` |
| `∫(x²-6x-15)/(x²-5x-6)dx` | `\int \frac{v1^{c1} + c2 v1 + c3}{v1^{c1} + c4 v1 + c5} dv1` |

**Rules:**
- Replace variables with `v1`, `v2`, `v3`...
- Replace constants with `c1`, `c2`, `c3`...
- Keep operators and functions intact
- Use `\` for LaTeX backslashes

## Exam ID Format

| Exam | exam_id |
|------|---------|
| 2015 Winter Midterm 1 | `2015_winter_midterm1` |
| 2019 Winter Midterm 2 | `2019_winter_midterm2` |
| 2024 Spring Midterm | `2024_spring_midterm` |
| 2025 Winter Midterm | `2025_winter_midterm` |
| 2025 Summer Midterm | `2025_summer_midterm` |

## Output Format for Gemini

Ask Gemini to return:

1. **First**: A JSON array of all questions
2. **Then**: SQL INSERT statements using the `exam_questions` table schema

Example:
```
Please return:
1. A valid JSON array of question objects following the schema above
2. SQL INSERT statements for the exam_questions table
```
