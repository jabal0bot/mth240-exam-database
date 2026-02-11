---
title: "latex fixer design"
description: "Implementation plan for latex fixer design"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# LaTeX Math Fixer Design

## Overview
Two-wave approach to fix all math expressions in the codebase:
1. **Wave 1**: Fix JSON data files (questions, patterns, techniques)
2. **Wave 2**: Fix React/TSX components

## Wave 1: JSON Math Fixer

### Architecture
```
JSON Files → AST Parser → Math Detector → Context-Aware Fixer → Validator → Output
```

### Target Fields by File Type

**patterns.json:**
- `canonical_form_latex` - already has $...$, validate only
- `identification_signal` - wrap bare commands like \sqrt{x}
- `strategy.step_*` - wrap math expressions

**technique-*.json:**
- `recognition.visual_signals[].formula`
- `algorithm.steps[].latex`
- `examples[].problem_statement`
- `examples[].solution_steps[].latex`
- `common_errors[].incorrect_formula`
- `common_errors[].correct_formula`
- `drills.execution.problems[].problem`
- `cheat_sheet.formula`

**questions database.json:**
- `text` - question text
- `solution` - solution text
- `answer` - final answer
- `subparts[].text`
- `subparts[].solution`

### Context-Aware Fix Rules

| Pattern | Current | Fixed |
|---------|---------|-------|
| Simple trig with exponent | `tan^4(x)` or `\tan^4(x)` | `$\tan^4(x)$` |
| Trig with parens | `\tan(x)` | `$\tan(x)$` |
| Square root | `\sqrt{x}` or `\sqrt{x+1}` | `$\sqrt{x}$` |
| Natural log | `\ln(x)` or `ln(x)` | `$\ln(x)$` |
| Integral | `\int x^2 dx` | `$\int x^2 \, dx$` |
| Fraction | `\frac{a}{b}` | `$\frac{a}{b}$` |
| Limit | `\lim_{x \to 0}` | `$\lim_{x \to 0}$` |
| Differential | `dx`, `dy`, `dt` (after integral) | `$\, dx$` |
| Inequality | `\le`, `\ge`, `\neq` | Keep inside existing math |

### Smart Detection Logic

```javascript
// Detect if already wrapped
const isWrapped = (text) => {
  const hasOpeningDollar = text.includes('$');
  const hasBackslashCommands = /\\(sqrt|ln|sin|cos|tan|int|lim|frac)/.test(text);
  return hasOpeningDollar && hasBackslashCommands;
};

// Detect math expression boundaries
const findMathExpressions = (text) => {
  // Match patterns like:
  // - \sqrt{...}
  // - \tan^4(x)
  // - \int ... dx
  // - \frac{...}{...}
  const patterns = [
    /\\sqrt\{[^}]+\}/g,
    /\\(sin|cos|tan|sec|csc|cot)\^?\d*\s*\([^)]+\)/g,
    /\\(sin|cos|tan|sec|csc|cot)\^?\d*\b/g,
    /\\ln\([^)]+\)/g,
    /\\int[^\\]+\\,\s*d[xtyu]/g,
    /\\frac\{[^}]+\}\{[^}]+\}/g,
    /\\lim_[\{\(][^\}\)]+[\}\)]/g,
  ];
  return patterns.flatMap(p => text.match(p) || []);
};
```

### Implementation Steps

1. **Load JSON** with proper error handling
2. **Traverse structure** recursively
3. **Detect target fields** by name/path
4. **Apply fixes** per field type
5. **Validate output** (parseable JSON, no broken LaTeX)
6. **Write backup** before overwriting
7. **Generate report** of changes made

### Safety Measures

- Create `.backup` files before modifying
- Validate all output is valid JSON
- Run LaTeX validation script after fixes
- Manual review for complex cases

## Wave 2: React/TSX Component Fixer

(TBD after Wave 1 completion)

## Success Criteria

- [ ] All `\sqrt`, `\ln`, trig functions wrapped in `$...$`
- [ ] Exponents properly formatted: `$\tan^4(x)$` not `tan^4(x)`
- [ ] Differentials have proper spacing: `$\, dx$`
- [ ] No broken JSON output
- [ ] Validation script passes with 0 errors
