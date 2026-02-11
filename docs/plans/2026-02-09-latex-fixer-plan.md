---
title: "latex fixer plan"
description: "Implementation plan for latex fixer plan"
category: plan
status: current
created: 2026-02-09
updated: 2026-02-09
version: "1.0"
---

# Plan: Fix All LaTeX/Math Expressions in Codebase

**Generated**: 2026-02-09

## Overview
Two-wave approach to fix all math expressions:
1. **Wave 1**: Fix JSON data files (28 files in src/data/)
2. **Wave 2**: Fix React/TSX components (189 files in src/)

## Prerequisites
- Node.js 18+
- Existing validation script: `scripts/validate-latex-json.js`
- Backup storage for original files

## Dependency Graph

```
T1 ──┬── T3 ──┐
     │        ├── T5 ── T6 ── T7
T2 ──┴── T4 ──┘

T8 ── T9 ── T10 ── T11 (Wave 2, starts after T7)
```

## Tasks

### T1: Create JSON Math Fixer Script
- **depends_on**: []
- **location**: `frontend/scripts/fix-json-math.js`
- **description**: Create AST-based JSON fixer that:
  - Parses JSON structure properly
  - Targets specific fields by path pattern
  - Applies context-aware fixes (trig exponents, integrals, fractions)
  - Creates backups before modifying
  - Generates change report
- **validation**: Script runs without errors on test file
- **status**: Not Completed

### T2: Enhance Validation Script
- **depends_on**: []
- **location**: `frontend/scripts/validate-latex-json.js`
- **description**: Update validation to:
  - Detect unwrapped math commands specifically
  - Report line numbers and context
  - Exit with error code if issues found
  - Support checking specific file patterns
- **validation**: Script correctly identifies known bad patterns
- **status**: Not Completed

### T3: Fix patterns.json
- **depends_on**: [T1, T2]
- **location**: `frontend/src/data/patterns.json`
- **description**: Fix all math expressions in:
  - `identification_signal` fields
  - `strategy.step_*` fields
  - Wrap bare commands: `\tan^4(x)`, `\sqrt{x}`, `\ln(x)`, etc.
- **validation**: Validation script passes with 0 errors
- **status**: Not Completed

### T4: Fix Technique JSON Files
- **depends_on**: [T1, T2]
- **location**: `frontend/src/data/techniques/*.json` (26 files)
- **description**: Fix math expressions in:
  - `recognition.visual_signals[].formula`
  - `algorithm.steps[].latex`
  - `examples[].problem_statement`
  - `examples[].solution_steps[].latex`
  - `common_errors[].incorrect_formula`
  - `common_errors[].correct_formula`
  - `drills.execution.problems[].problem`
  - `cheat_sheet.formula`
- **validation**: All 26 files pass validation
- **status**: Not Completed

### T5: Fix Questions Database
- **depends_on**: [T3, T4]
- **location**: `Exam database/questions database.json`
- **description**: Fix math in:
  - `text` - question text
  - `solution` - solution text
  - `answer` - final answer
  - `subparts[].text`
  - `subparts[].solution`
- **validation**: Validation script passes
- **status**: Not Completed

### T6: Run Full Validation
- **depends_on**: [T5]
- **location**: All JSON files
- **description**: Run validation script on all JSON files, verify:
  - 0 errors
  - All math expressions properly wrapped
  - No broken JSON syntax
- **validation**: Script exits with code 0
- **status**: Not Completed

### T7: Manual Review & Spot Fixes
- **depends_on**: [T6]
- **location**: Various
- **description**: Review changes, fix any edge cases the script missed
- **validation**: Visual inspection of rendered output
- **status**: Not Completed

### T8: Create TSX Component Fixer
- **depends_on**: [T7]
- **location**: `frontend/scripts/fix-tsx-math.js`
- **description**: Create script to fix math in React components:
  - Parse TSX/TS files
  - Find string literals with math commands
  - Wrap in JSX expression with LatexRenderer
  - Handle JSX attributes vs content
- **validation**: Script runs without errors
- **status**: Not Completed

### T9: Fix Component Math Expressions
- **depends_on**: [T8]
- **location**: `frontend/src/components/**/*.tsx`
- **description**: Fix math expressions in component files:
  - DecisionTree.tsx
  - PatternCard.tsx
  - PatternWorkbenchTab.tsx
  - Any other components with hardcoded math
- **validation**: Build succeeds, no TypeScript errors
- **status**: Not Completed

### T10: Final Build & Test
- **depends_on**: [T9]
- **location**: All frontend
- **description**:
  - Run full build
  - Verify no TypeScript errors
  - Check console for LaTeX render errors
  - Visual verification of key pages
- **validation**: Build succeeds, pages render correctly
- **status**: Not Completed

### T11: Cleanup Backups
- **depends_on**: [T10]
- **location**: All .backup files
- **description**: Remove backup files after successful validation
- **validation**: No .backup files remain
- **status**: Not Completed

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1, T2 | Immediately |
| 2 | T3, T4 | T1, T2 complete |
| 3 | T5 | T3, T4 complete |
| 4 | T6, T7 | T5 complete |
| 5 | T8 | T7 complete |
| 6 | T9 | T8 complete |
| 7 | T10, T11 | T9 complete |

## Context-Aware Fix Rules

| Pattern | Before | After |
|---------|--------|-------|
| Trig with exponent | `\tan^4(x)` or `tan^4(x)` | `$\tan^4(x)$` |
| Trig function | `\tan(x)` or `tan(x)` | `$\tan(x)$` |
| Square root | `\sqrt{x}` | `$\sqrt{x}$` |
| Natural log | `\ln(x)` or `ln(x)` | `$\ln(x)$` |
| Integral | `\int x^2 dx` | `$\int x^2 \, dx$` |
| Fraction | `\frac{a}{b}` | `$\frac{a}{b}$` |
| Limit | `\lim_{x \to 0}` | `$\lim_{x \to 0}$` |
| Differential | `dx` after integral | `$\, dx$` |

## Testing Strategy
1. Run validation script before and after fixes
2. Compare counts to verify improvements
3. Build frontend to catch syntax errors
4. Visual inspection of Pattern Workbench, Question pages
5. Check browser console for KaTeX errors

## Risks & Mitigations
| Risk | Mitigation |
|------|------------|
| Broken JSON syntax | Create backups, validate after each file |
| Over-wrapping (double $) | Check if already wrapped before fixing |
| Missing edge cases | Manual review phase, iterative improvement |
| Build failures | TypeScript check after Wave 2 |
| False positives in components | Careful TSX parsing, test each change |
