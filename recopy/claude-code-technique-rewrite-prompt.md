# Premium Technique JSON Rewrite — Delegated Task

## Objective

Rewrite 19 technique mastery JSON files in `frontend/src/data/techniques/` to premium quality. Each file should receive the same depth of content upgrade as the 8 reference files already completed.

## Files to Rewrite (19 total)

```
frontend/src/data/techniques/technique-comparison_test.json
frontend/src/data/techniques/technique-completing_the_square.json
frontend/src/data/techniques/technique-direct_integration.json
frontend/src/data/techniques/technique-explicit_solution.json
frontend/src/data/techniques/technique-implicit_solution.json
frontend/src/data/techniques/technique-improper_integral_limit.json
frontend/src/data/techniques/technique-initial_value_problem.json
frontend/src/data/techniques/technique-integrating_factor.json
frontend/src/data/techniques/technique-inverse_trig.json
frontend/src/data/techniques/technique-irreducible_quadratics.json
frontend/src/data/techniques/technique-limit_comparison.json
frontend/src/data/techniques/technique-linear_factors.json
frontend/src/data/techniques/technique-p_integrals.json
frontend/src/data/techniques/technique-partial_fractions_linear.json
frontend/src/data/techniques/technique-polynomial_long_division.json
frontend/src/data/techniques/technique-repeated_roots.json
frontend/src/data/techniques/technique-separation_of_variables.json
frontend/src/data/techniques/technique-standard_form.json
frontend/src/data/techniques/technique-variation_of_parameters.json
```

## DO NOT touch these files (already rewritten)

```
technique-integration_by_parts.json ✅
technique-cyclic_integration.json ✅
technique-tabular_integration.json ✅
technique-trig_identity.json ✅
technique-power_reduction.json ✅
technique-half_angle.json ✅
technique-product_to_sum.json ✅
technique-trigonometric_substitution.json ✅
```

## Schema Requirements (MUST preserve)

The technique validator at `frontend/scripts/validate-techniques-json.ts` requires:

```json
{
  "id": "string (matches filename)",
  "displayName": "string",
  "recognition": { ... },
  "algorithm": { ... },
  "workedExamples": [ ... ],
  // All other fields are passthrough (optional but keep them)
}
```

Keep the exact same top-level structure. Do NOT change `id` values. Do NOT remove any existing sections (`drillSets`, `cheatSheet`, `patternConnections`, `masteryCriteria`).

## Reference Example — What "Premium" Looks Like

Use `technique-integration_by_parts.json` as your gold standard. Read it first. Key patterns to replicate:

### 1. Recognition section — expand signals and add context to nonExamples

**Before (weak):**
```json
"visualSignals": ["Forms like 1/(a^2+x^2)"],
"nonExamples": ["∫ x/(1+x^2) dx (Logarithm)"]
```

**After (premium):**
```json
"visualSignals": [
  "Forms like $\\frac{1}{a^2+x^2}$ or $\\frac{1}{\\sqrt{a^2-x^2}}$ — sum/difference of squares",
  "Completing the square in denominator leads to these standard forms",
  "Often appears as the result of Partial Fractions (irreducible quadratic factor)"
],
"nonExamples": [
  "$\\int \\frac{x}{1+x^2}\\,dx$ — Use $u$-sub ($u = 1+x^2$, $du = 2x\\,dx$): the $x$ in the numerator IS the derivative",
  "$\\int \\frac{1}{x^2-1}\\,dx$ — Partial fractions (factors as $(x-1)(x+1)$), not inverse trig"
]
```

### 2. Algorithm steps — add specific pitfalls with Fix directives

**Before (weak):**
```json
{
  "stepNumber": 2,
  "instruction": "Apply formula.",
  "pitfall": "Forgetting the 1/a coefficient for Arctan.",
  "check": "Arctan has 1/a. Arcsin does NOT."
}
```

**After (premium):**
```json
{
  "stepNumber": 2,
  "instruction": "Apply the appropriate formula: $\\int \\frac{1}{a^2+u^2}\\,du = \\frac{1}{a}\\arctan(u/a) + C$. For arcsin: $\\int \\frac{1}{\\sqrt{a^2-u^2}}\\,du = \\arcsin(u/a) + C$ (no $1/a$ factor!).",
  "pitfall": "Forgetting the $1/a$ coefficient for arctan but NOT for arcsin. Fix: memorize that arctan has $1/a$ out front, arcsin does not.",
  "check": "For arctan: is the $1/a$ factor present? For arcsin: is there NO $1/a$ factor?"
}
```

### 3. Common errors — target 3 errors per file, each with symptom/diagnosis/fix/example

**Before (weak, only 1 error):**
```json
"commonErrors": [{
  "symptom": "Wrong constant term",
  "diagnosis": "Forgot to subtract the term added",
  "fix": "+ (b/2)^2 - (b/2)^2.",
  "example": "x^2+6x -> (x+3)^2 (Missing -9)"
}]
```

**After (premium, 3 errors):**
```json
"commonErrors": [
  {
    "symptom": "Wrong constant term after completing the square",
    "diagnosis": "Added $(b/2)^2$ but forgot to subtract it to maintain equality",
    "fix": "Always add AND subtract $(b/2)^2$: $x^2 + bx = (x^2 + bx + (b/2)^2) - (b/2)^2 = (x + b/2)^2 - (b/2)^2$.",
    "example": "$x^2 + 6x \\to (x+3)^2$ is WRONG (changes the expression by adding 9). Correct: $(x+3)^2 - 9$."
  },
  {
    "symptom": "Sign error in the constant $k$",
    "diagnosis": "Computed $(b/2)^2$ correctly but got the sign wrong when combining with $c$",
    "fix": "The constant is $k = c - (b/2)^2$. If $c = 13$ and $(b/2)^2 = 9$, then $k = 13 - 9 = 4$, not $-4$.",
    "example": "$x^2 + 6x + 13 = (x+3)^2 + 4$, not $(x+3)^2 - 4$."
  },
  {
    "symptom": "Forgot to factor out the leading coefficient when $a \\ne 1$",
    "diagnosis": "Tried to complete the square on $2x^2 + 8x + 10$ without factoring out 2 first",
    "fix": "Factor first: $2(x^2 + 4x + 5)$, then complete inside: $2((x+2)^2 + 1)$.",
    "example": "$2x^2 + 8x + 10 = 2((x+2)^2 + 1)$, not $(2x+4)^2 - 6$."
  }
]
```

### 4. Worked examples — add reasoning to EVERY step

**Before (weak):**
```json
{"step": 1, "math": "a^2 = 4 => a = 2", "explanation": "Identify a."}
```

**After (premium):**
```json
{"step": 1, "math": "a^2 = 4 \\implies a = 2", "explanation": "The denominator has the form $a^2 + x^2$ with $a^2 = 4$. Take the square root: $a = 2$ (not $a = 4$ — a common mistake)."}
```

### 5. Self-check questions — 4 per file, timed/observable

**Before (weak):**
```json
"selfCheckQuestions": ["Did I add C?"]
```

**After (premium):**
```json
"selfCheckQuestions": [
  "Did I identify $a$ correctly ($a = \\sqrt{\\text{constant}}$, not the constant itself)?",
  "Did I use the right function: root = arcsin, no root = arctan?",
  "For arctan: did I include the $1/a$ coefficient?",
  "Did I back-substitute if I used a $u$-sub to reach the standard form?"
]
```

### 6. MasteryCriteria — expand speed/accuracy descriptions

**Before:**
```json
"recognitionSpeed": "2 seconds",
"executionSpeed": "2 minutes",
"accuracyTarget": "100%"
```

**After:**
```json
"recognitionSpeed": "Identify the standard form ($a^2 + u^2$ or $\\sqrt{a^2 - u^2}$) within 2 seconds",
"executionSpeed": "Complete in under 2 minutes (formula application is instant once recognized)",
"accuracyTarget": "100% — especially the $1/a$ coefficient for arctan"
```

## Process

For each of the 19 files:

1. **Read** the current file completely
2. **Assess** which sections need upgrading (compare against the premium patterns above)
3. **Rewrite** the file preserving the `id` and overall structure, upgrading:
   - `recognition.visualSignals` → 3+ signals with LaTeX and context
   - `recognition.nonExamples` → explain WHY each is a non-example
   - `algorithm.steps` → each step gets a specific pitfall with "Fix:" and a meaningful check
   - `commonErrors` → 3 errors minimum, each with symptom/diagnosis/fix/example
   - `workedExamples` → reasoning at every step (not just "Apply formula")
   - `masteryCriteria.selfCheckQuestions` → 4 specific, actionable questions
   - `masteryCriteria` speed/accuracy → descriptive, not just numbers
4. **Validate** after each batch:
   ```bash
   cd frontend && npm run validate:techniques
   ```

## Mathematical Content Guidelines

This is a Calculus 2 (MTH240) exam prep platform. Content must be:

- **Exam-focused**: mention point values, time estimates, frequency on midterms
- **Specific**: "Fix: divide by $k$ when integrating $e^{kx}$" not "Be careful with coefficients"
- **Actionable**: every pitfall has a concrete fix, every self-check is observable
- **Correct**: double-check all math. LaTeX uses single backslash (`\frac`, `\int`, `\sin`), no double-escaping needed in the JSON string values since they'll be parsed by a LaTeX renderer
- **Consistent**: use `$...$` delimiters for inline math in description strings

## Verification

After completing all 19 files, run:
```bash
cd frontend
npm run validate:techniques   # Must show 27/27 OK
npm run test                   # Must show all tests pass (113 pass, 3 skipped)
```

## Important Notes

- The `selfCheckQuestions` field was already upgraded via a script — but the rest of each file (recognition, algorithm, commonErrors, workedExamples, etc.) still needs the full premium treatment described above
- Do NOT change file names or `id` fields
- Preserve `drillSets`, `cheatSheet`, `patternConnections` sections (upgrade them if you can, but don't remove content)
- LaTeX in JSON: use `\\` for backslash in LaTeX when inside JSON strings (e.g., `"\\frac{1}{2}"` renders as `\frac{1}{2}`)
