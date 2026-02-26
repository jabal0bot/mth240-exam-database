# JSON-UI Alignment Swarm Fix Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans with parallel agent teams to implement this plan.

**Goal:** Verify and fix ALL 33 JSON files to align with UI component expectations

**Architecture:** 5 parallel agent teams, each handling 7 files (longer files get dedicated planning agents)

**Approach:** Brainstorm first for complex files, then parallel verification and fixing

---

## Overview

The UI expects consistent JSON schemas but we have 3 incompatible formats:
- Schema 1: Simple flat format (broken - single string solutions)
- Schema 2: WorkedExample format (correct - structured steps)
- Schema 3: Quiz format (partially broken - different field names)

Every JSON file needs verification and potential conversion to Schema 2.

---

## File Distribution Across Agents

### Agent Team 1: Technique Files 1-7
**Agent:** `json-verifier-team-1`
**Files:**
1. `technique-comparison_test.json`
2. `technique-completing_the_square.json`
3. `technique-cyclic_integration.json`
4. `technique-direct_integration.json`
5. `technique-explicit_solution.json`
6. `technique-half_angle.json`
7. `technique-implicit_solution.json`

### Agent Team 2: Technique Files 8-14
**Agent:** `json-verifier-team-2`
**Files:**
1. `technique-improper_integral_limit.json`
2. `technique-initial_value_problem.json`
3. `technique-integrating_factor.json`
4. `technique-integration_by_parts.json`
5. `technique-inverse_trig.json`
6. `technique-irreducible_quadratics.json`
7. `technique-limit_comparison.json`

### Agent Team 3: Technique Files 15-21
**Agent:** `json-verifier-team-3`
**Files:**
1. `technique-linear_factors.json`
2. `technique-p_integrals.json`
3. `technique-partial_fractions_linear.json`
4. `technique-polynomial_long_division.json`
5. `technique-power_reduction.json`
6. `technique-product_to_sum.json`
7. `technique-repeated_roots.json`

### Agent Team 4: Technique Files 22-27 + Patterns
**Agent:** `json-verifier-team-4`
**Files:**
1. `technique-separation_of_variables.json`
2. `technique-standard_form.json`
3. `technique-tabular_integration.json`
4. `technique-trig_identity.json`
5. `technique-trigonometric_substitution.json`
6. `technique-variation_of_parameters.json`
7. `patterns.json`

### Agent Team 5: Midterm Content Files (LARGE FILES - Special Handling)
**Agent:** `json-verifier-team-5` (gets extra time for large files)
**Files:**
1. `midtermReviewLecture.json` (~10KB)
2. `midtermReviewQuizzes.json` (~15KB)
3. `mockMidtermReviewLecture.json` (~27KB) - LARGE
4. `mockMidtermReviewLecture_premium_v2.json` (~94KB) - VERY LARGE
5. `mockMidtermReviewQuizzes.json` (~20KB)
6. `mock_midterm_ece_questions_premium.json` (~34KB) - LARGE, KNOWN ISSUES
7. `rendererSpec.json` (~5KB)

---

## Phase 1: Brainstorm/Plan (Team 5 Large Files Only)

### T1: Brainstorm Large File Strategy
**Agent:** `large-file-strategist`
**depends_on:** []
**files:** All 6 midterm content files
**description:**
For each large midterm file, analyze:
1. Current schema structure
2. UI components that consume it
3. Field-by-field mapping issues
4. Conversion complexity
5. Risk assessment

**Deliverable:** `/docs/plans/midterm-file-conversion-strategy.md`

### T2: Review Large File Strategy
**Agent:** `strategy-reviewer`
**depends_on:** [T1]
**description:** Review the strategy document for gaps and validate approach

**Deliverable:** Approval or revision requests

---

## Phase 2: Parallel Verification (All 5 Teams)

### T3: Verify Team 1 Files (Techniques 1-7)
**Agent:** `json-verifier-team-1`
**depends_on:** []
**description:**
For each of 7 technique files:
1. Read entire JSON file
2. Check every field that renders in UI:
   - `recognition.visualSignals[]` - LaTeX formatting
   - `recognition.verbalTriggers[]` - markdown bold
   - `algorithm.steps[].instruction` - **Step N:** formatting
   - `algorithm.steps[].pitfall` - text clarity
   - `algorithm.steps[].check` - text formatting
   - `commonErrors[].symptom/diagnosis/fix/example` - all fields
   - `workedExamples[].problem/keyInsight/solution[].explanation/math`
   - `drillSets.*.questions[].integral/options/explanation`
   - `drillSets.*.problems[].problem/hint`
   - `cheatSheet.*` fields
   - `masteryCriteria.*` fields
   - `patternConnections[]`

3. Document every issue found:
   - Field path
   - Current broken content
   - Expected format
   - Recommended fix

**Deliverable:** `/test-results/team1-verification-report.md`

### T4: Verify Team 2 Files (Techniques 8-14)
**Agent:** `json-verifier-team-2`
**depends_on:** []
**description:** Same as T3 for files 8-14
**Deliverable:** `/test-results/team2-verification-report.md`

### T5: Verify Team 3 Files (Techniques 15-21)
**Agent:** `json-verifier-team-3`
**depends_on:** []
**description:** Same as T3 for files 15-21
**Deliverable:** `/test-results/team3-verification-report.md`

### T6: Verify Team 4 Files (Techniques 22-27 + Patterns)
**Agent:** `json-verifier-team-4`
**depends_on:** []
**description:** Same as T3 plus patterns.json analysis
**Deliverable:** `/test-results/team4-verification-report.md`

### T7: Verify Team 5 Files (Midterm Content - LARGE)
**Agent:** `json-verifier-team-5`
**depends_on:** [T2]  # Wait for strategy
**description:**
Deep analysis of all 6 midterm files, with special attention to:
- `mock_midterm_ece_questions_premium.json` - Schema 1 → 2 conversion needed
- `mockMidtermReviewLecture_premium_v2.json` - Verify already Schema 2
- Field name inconsistencies (`prompt` vs `stem`, `step` vs `stepNumber`)
- Solution step structure mismatches
- Question text field variations

**Deliverable:** `/test-results/team5-verification-report.md`

---

## Phase 3: Fix Implementation (Parallel)

### T8: Fix Team 1 Issues
**Agent:** `json-fixer-team-1`
**depends_on:** [T3]
**description:**
Apply fixes to all 7 technique files:
1. Fix ** markdown bold markers
2. Fix LaTeX malformations
3. Fix text concatenation
4. Validate JSON structure after changes

**Validation:** All 7 files parse and TypeScript compiles

### T9: Fix Team 2 Issues
**Agent:** `json-fixer-team-2`
**depends_on:** [T4]
**description:** Same as T8 for files 8-14

### T10: Fix Team 3 Issues
**Agent:** `json-fixer-team-3`
**depends_on:** [T5]
**description:** Same as T8 for files 15-21

### T11: Fix Team 4 Issues
**Agent:** `json-fixer-team-4`
**depends_on:** [T6]
**description:** Same as T8 for files 22-27 + patterns

### T12: Fix Team 5 Issues (Complex Conversions)
**Agent:** `json-fixer-team-5`
**depends_on:** [T7]
**description:**
Fix all midterm content files, including:
- Convert `mock_midterm_ece_questions_premium.json` from Schema 1 → Schema 2
  - Split `solution` strings into `steps[]` arrays
  - Create proper `educationalNotes` objects
  - Add missing `commonPitfalls[]` and `tricksToMakeItFaster[]`
  - Extract LaTeX to proper fields
- Align quiz file field names with UI expectations
- Ensure all files follow `MidtermReviewLecture` TypeScript interface

**Validation:** All files pass TypeScript type checking

---

## Phase 4: Integration Testing

### T13: TypeScript Compilation Check
**Agent:** `type-checker`
**depends_on:** [T8, T9, T10, T11, T12]
**description:**
Run `tsc --noEmit` on frontend to verify:
1. All JSON imports work
2. TypeScript types match actual JSON structure
3. No type errors

**Deliverable:** Clean compilation report

### T14: UI Component Verification
**Agent:** `ui-verifier`
**depends_on:** [T13]
**description:**
Verify UI components render fixed content:
1. Build frontend
2. Start dev server
3. Spot check technique pages
4. Spot check midterm review pages
5. Verify no raw ** markdown showing
6. Verify LaTeX renders correctly

**Deliverable:** `/test-results/ui-verification-report.md`

### T15: Regression Testing
**Agent:** `regression-tester`
**depends_on:** [T13]
**description:**
Run existing test suite:
1. `npm test` - unit tests
2. Verify no breaking changes
3. Check technique mastery tests pass
4. Check pattern workbench tests pass

**Deliverable:** Test results summary

---

## Dependency Graph

```
Phase 1 (Strategy):
T1 (Brainstorm) ──→ T2 (Review)

Phase 2 (Verification - All Parallel):
T3 (Team 1) ──┐
T4 (Team 2) ──┤
T5 (Team 3) ──┼── All can start immediately
T6 (Team 4) ──┤
T7 (Team 5) ──┘ (waits for T2)

Phase 3 (Fixing - Parallel per team):
T8  (Fix Team 1) ──┐
T9  (Fix Team 2) ──┤
T10 (Fix Team 3) ──┼── Each waits for its verification
T11 (Fix Team 4) ──┤
T12 (Fix Team 5) ──┘

Phase 4 (Testing):
T13 (Type Check) ──┬── T14 (UI Verify)
                   └── T15 (Regression)
```

---

## Success Criteria

1. All 33 JSON files verified by dedicated agents
2. All Schema 1 files converted to Schema 2
3. All ** markdown rendering correctly in UI
4. All LaTeX rendering correctly
5. TypeScript compilation clean
6. All existing tests pass
7. UI spot check confirms proper rendering

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Large file conversion breaks | Test incrementally, keep backups |
| Field name changes break UI | Update normalizer to handle both old/new |
| JSON syntax errors after edit | Validate after every file change |
| Tests fail after changes | Fix tests or revert if critical |

---

*Generated: 2026-02-24*
*Approach: Parallel swarm with 5 agent teams*
