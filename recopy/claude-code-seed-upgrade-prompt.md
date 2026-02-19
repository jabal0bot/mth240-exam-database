# Pattern Workbench Seed Upgrade — Delegated Task

## Objective

Upgrade the `common_mistakes` and `fast_checks` sections in all 10 patterns inside `worker/src/data/patternWorkbenchSeed.ts`. Each pattern's tutor section needs more specific, actionable content.

## File to Modify

```
worker/src/data/patternWorkbenchSeed.ts
```

This is a 1419-line TypeScript file exporting `PATTERN_WORKBENCH_SEED` as a `const` array. It contains 10 pattern objects, each with a `tutor` section that has `common_mistakes` (string array) and `fast_checks` (string array).

## DO NOT touch these files (already upgraded separately)

```
frontend/src/data/patterns.json ✅ (already upgraded)
frontend/src/data/techniques/* ✅ (being upgraded by another instance)
topic analysis data/* ✅ (already upgraded)
```

## Current State — What Needs Fixing

Each pattern currently has 2-3 generic `common_mistakes` and 2 generic `fast_checks`. They need to be:

1. **`common_mistakes`**: Expand to 4-5 per pattern. Each should follow the format: **"[Specific mistake] → Fix: [concrete action]"**
2. **`fast_checks`**: Expand to 3-4 per pattern. Each should be a **testable micro-contract** students can verify in <5 seconds.

## Pattern-by-Pattern Upgrade Specifications

### Pattern 1: `pattern_de_hidden_linear` (lines ~135-143)

**Current common_mistakes:**
```json
"common_mistakes": [
  "Forgetting to put equation in standard form first",
  "Using Q(x) instead of P(x) in integrating factor",
  "Not recognizing product derivative after multiplying"
]
```

**Upgrade to:**
```json
"common_mistakes": [
  "Forgetting to divide ALL terms by the coefficient of y' → Fix: write y' + P(x)y = Q(x) as a separate line before proceeding",
  "Using Q(x) instead of P(x) in integrating factor → Fix: P(x) is always the coefficient of y, never the RHS",
  "Not recognizing d/dx[I(x)y] after multiplying → Fix: verify I'(x) = P(x)·I(x) to confirm the product rule structure",
  "Forgetting +C when integrating the RHS → Fix: write +C inside the bracket before dividing by I(x)",
  "Log simplification error: writing e^{2ln(x)} = 2x instead of x^2 → Fix: use the rule e^{a·ln(x)} = x^a"
]
```

**Current fast_checks:**
```json
"fast_checks": [
  "Standard form first",
  "I(x) always built from P(x)"
]
```

**Upgrade to:**
```json
"fast_checks": [
  "Is the coefficient of y' exactly 1? If not, divide first",
  "Is I(x) built from P(x), NOT Q(x)?",
  "After multiplying by I(x), does the LHS look like d/dx[I(x)·y]?",
  "Did I include +C before dividing by I(x)?"
]
```

---

### Pattern 2: `pattern_de_separable_grouping` (lines ~274-282)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Declaring 'not separable' too early without attempting grouping → Fix: always try grouping pairs before switching methods",
  "Failing to extract the shared binomial factor (x+a) from both groups → Fix: look for the same expression in both grouped chunks",
  "Switching to integrating factor when equation IS separable → Fix: separable is faster; only use IF when separation fails",
  "Losing the constant from separation of variables → Fix: add +C immediately after integration, not at the end"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Does the RHS have 4 terms? Try grouping in pairs first",
  "After grouping, do both halves share a common factor?",
  "After factoring, is the RHS a product f(x)·g(y)?",
  "Did I check if y=0 is a lost solution from dividing by g(y)?"
]
```

---

### Pattern 3: `pattern_ibp_half_angle` (lines ~415-423)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Attempting IBP directly on x·sin²(ax) without reducing the trig power first → Fix: half-angle identity BEFORE IBP",
  "Using the wrong identity: sin²(ax) = (1+cos(2ax))/2 → Fix: Sine Subtracts: sin²(ax) = (1−cos(2ax))/2",
  "Losing the 1/2 coefficient from the identity when splitting integrals → Fix: factor 1/2 out first and keep it visible throughout",
  "Forgetting the 1/(2a) factor when integrating cos(2ax) → Fix: ∫cos(2ax)dx = sin(2ax)/(2a), not sin(2ax)"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I apply the half-angle identity BEFORE setting up IBP?",
  "Is the identity correct? sin² subtracts: (1−cos)/2",
  "After splitting, is the 1/2 factor still present in both integrals?",
  "In IBP for x·cos(2ax), is u=x and dv=cos(2ax)dx?"
]
```

---

### Pattern 4: `pattern_ibp_presub` (lines ~558-565)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Applying LIATE and choosing u/dv before simplifying the radical → Fix: if √x appears inside exp/trig AND 1/√x is outside, substitute w=√x first",
  "Failing to isolate the original integral I in cyclic IBP → Fix: after 2 rounds of IBP, collect all I terms on one side and solve algebraically",
  "Wrong sign when solving for I after cyclic IBP → Fix: check whether the repeated integral appears with + or − and track signs carefully",
  "Forgetting to back-substitute w = √x at the end → Fix: replace every w with √x in the final answer"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Does the integrand have √x inside exp/trig AND 1/√x outside? → sub first",
  "After w = √x substitution, is the integral now e^(aw)·trig(bw)?",
  "After 2 rounds of IBP, did the original integral reappear?",
  "Is the final answer expressed in terms of x (not w)?"
]
```

---

### Pattern 5: `pattern_improper_comparison` (lines ~699-707)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Skipping the explicit statement of 0 ≤ sin²(x) ≤ 1 → Fix: this inequality IS the justification for comparison; state it as a separate line",
  "Bounding from below instead of above when proving convergence → Fix: for convergence, you need f(x) ≤ g(x) where g converges",
  "Comparing to the wrong p-integral benchmark → Fix: upper-bound the numerator to a constant K, then compare to K/x^p",
  "Misremembering the p-integral threshold (p>1 converges, p≤1 diverges) → Fix: memorize 'greater than 1 = converges' as the critical rule"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I write the bounded-trig inequality as a separate line?",
  "Is my comparison from ABOVE (f ≤ g), not below?",
  "Is my benchmark a constant multiple of 1/x^p?",
  "Is p > 1 for convergence on [1, ∞)?"
]
```

---

### Pattern 6: `pattern_improper_log_power` (lines ~841-849)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Skipping the limit definition and plugging ∞ directly → Fix: always write lim(t→∞) ∫₁ᵗ before any computation",
  "Wrong LIATE choice: making ln(x) the dv instead of u → Fix: LIATE places Logarithmic first, so u = ln(x) always",
  "Dropping the boundary limit justification for ln(t)/t^(p-1) → Fix: this is ∞/∞ indeterminate, must apply L'Hôpital explicitly",
  "Not recognizing when p ≤ 1 causes divergence → Fix: the integral converges ONLY when p > 1; state this condition"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I write lim(t→∞) before the integral sign?",
  "Is u = ln(x) in my IBP setup (LIATE: L first)?",
  "Did I evaluate the ln(t)/t^(p-1) boundary term via L'Hôpital?",
  "Did I state the convergence condition p > 1 explicitly?"
]
```

---

### Pattern 7: `pattern_improper_stealth` (lines ~982-990)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Treating finite-bound integrals as automatically proper → Fix: always check if the integrand blows up at any point in [a,b]",
  "Not splitting at interior singularities → Fix: if the singularity c is inside (a,b), write ∫ₐᶜ + ∫ᶜᵇ with separate limits",
  "Declaring convergence when only one side converges → Fix: BOTH one-sided limits must exist as finite values",
  "Using the FTC directly across a discontinuity → Fix: FTC requires continuity on the entire interval; limits handle discontinuities"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I plug EVERY critical point into the denominator to check for zeros?",
  "If singularity is interior, did I split into two separate improper integrals?",
  "Do BOTH one-sided limits converge (not just one)?",
  "Did I write limit notation on every line until evaluation?"
]
```

---

### Pattern 8: `pattern_pfd_form_only` (lines ~1125-1133)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Not checking proper vs improper first → Fix: if deg(num) ≥ deg(denom), do polynomial long division BEFORE decomposing",
  "Using constant numerator A over irreducible quadratic factor → Fix: irreducible quadratics ALWAYS get (Ax+B) numerator",
  "Omitting repeated-factor ladder terms → Fix: (x-c)^n needs n terms: A₁/(x-c) + A₂/(x-c)² + ... + Aₙ/(x-c)^n",
  "Solving for constants when the question says 'form only' → Fix: stop after writing the template; solving wastes time and can lose marks"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I check proper vs improper before decomposing?",
  "Linear factor → constant numerator A; Quadratic → linear numerator Ax+B?",
  "For (x-c)^n, do I have exactly n terms in the ladder?",
  "Total number of unknown constants = degree of denominator?"
]
```

---

### Pattern 9: `pattern_trig_reduction` (lines ~1267-1274)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Not classifying odd vs even trig power before choosing strategy → Fix: odd powers save one factor; even powers use identities",
  "Missing the identity conversion before attempting substitution → Fix: tan²(x) = sec²(x) - 1 must be applied BEFORE u-sub",
  "Stopping the reduction too early (leaving tan²(x) unsimplified) → Fix: repeat the identity reduction until only tan(x) and sec²(x) terms remain",
  "Confusing u = tan(x) with u = sec(x) for the substitution step → Fix: when you see sec²(x)dx, that's du for u = tan(x)"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I classify the power as odd or even FIRST?",
  "Did I convert tan² = sec² - 1 before substitution?",
  "After distribution, does each term integrate cleanly (u-sub or repeat)?",
  "Is the final answer fully reduced (no remaining tan² terms)?"
]
```

---

### Pattern 10: `pattern_trig_sub_complete_square` (lines ~1407-1415)

**Upgrade common_mistakes to:**
```json
"common_mistakes": [
  "Skipping completing the square and trying trig-sub directly on the raw quadratic → Fix: the middle bx term MUST be eliminated first",
  "Choosing the wrong trig substitution family after completing the square → Fix: u²+a² → u=a·tan(θ), a²-u² → u=a·sin(θ), u²-a² → u=a·sec(θ)",
  "Sign error in the completing-the-square constant k → Fix: verify by expanding (x+h)²+k back to original quadratic",
  "Forgetting to shift the variable (u = x+h) before applying trig-sub → Fix: the substitution maps onto the shifted variable u, not the original x"
]
```

**Upgrade fast_checks to:**
```json
"fast_checks": [
  "Did I complete the square BEFORE choosing a trig substitution?",
  "Did I verify by expanding (x+h)² + k back to the original?",
  "After shifting u = x+h, which trig family matches: +→tan, (a²-u²)→sin, (u²-a²)→sec?",
  "Is the final answer converted back to x (not u or θ)?"
]
```

---

## Process

1. **Read** the file to confirm current content at each pattern's `common_mistakes` and `fast_checks` sections
2. **Apply** the upgrades above using multi-replace edits (each pattern is a separate edit)
3. **Validate** after all edits:
   ```bash
   cd frontend && npm run test
   ```
   The seed file is TypeScript, so also verify:
   ```bash
   cd worker && npx tsc --noEmit
   ```

## Critical Rules

- Do NOT change `decision_steps`, `exam_cues`, `duah_source`, or any other tutor fields
- Do NOT change the pattern `id`, `name`, `description`, `strategy`, or `source_meta` fields
- Only modify `common_mistakes` and `fast_checks` arrays inside each pattern's `tutor` object
- Preserve the `as const` assertion at the end of the array
- Keep all strings as proper JSON inside the TypeScript file (double-quoted)
