# Comprehensive LaTeX Fix Plan

**Generated**: 2026-02-24

## Overview

Fix malformed LaTeX content across all platform features by addressing both:
1. **Root cause:** Fix source content in database and JSON files
2. **Safety net:** Enhance frontend preprocessing for edge cases

## Affected Features

Every feature that displays mathematical content:
- Technique Mastery (29 technique JSON files)
- Pattern Workbench (pattern definitions)
- Question Library (exam_questions table)
- Topic Briefings / CODEX Analysis
- Midterm Practice
- All worked examples and solutions

## Content Storage Locations

### 1. Database Tables
- `exam_questions.question_text` - Question content with LaTeX
- `exam_questions.solution_steps` - Step-by-step solutions
- `exam_questions.answer` - Final answers
- `exam_questions.canonical_form` - Mathematical canonical form
- `exam_questions.subparts_json` - Subpart solutions
- `pattern_workbench_patterns.canonical_form_latex` - Pattern forms

### 2. JSON Files
- `frontend/src/data/techniques/technique-*.json` (29 files)
- `frontend/src/data/patterns.json`
- `frontend/src/data/techniqueMetadata.ts`

### 3. Rendering Pipeline
```
Database/JSON → API → WorkbenchTextBlock → LatexRenderer → KaTeX
```

## Common Malformation Patterns

1. **Missing backslash:** `rac{1}{2}` instead of `\frac{1}{2}`
2. **Double-escaped:** `\\frac` instead of `\frac`
3. **Concatenated text:** `dx—Useu−sub` instead of separate text and math
4. **Raw delimiters showing:** `$a^2-x^2$` visible as text
5. **Broken commands:** `\text{` without closing `}`
6. **Missing math mode:** `\int x dx` without `$` delimiters

## Dependency Graph

```
T1 (Audit) ──┬── T2 (DB Fix) ──┬── T4 (Test)
             │                 │
             └── T3 (JSON Fix) ─┘

T5 (Frontend) ── T6 (Integration) ── T7 (Validation)
```

## Tasks

### T1: Content Audit
- **depends_on**: []
- **location**: Database + JSON files
- **description**:
  - Query database to identify all LaTeX content with malformation patterns
  - Scan all technique JSON files for issues
  - Scan patterns.json for issues
  - Generate detailed report with specific fixes needed per item
- **validation**: Complete list of all malformed content with locations
- **status**: Not Completed

### T2: Database Content Fix
- **depends_on**: [T1]
- **location**: `worker/scripts/fix-latex-content.sql`, D1 database
- **description**:
  - Create SQL migration to fix database content
  - Fix `\frac` → `frac` issues
  - Fix double-escaped backslashes `\\` → `\`
  - Fix concatenated text-math patterns
  - Ensure proper math delimiters
  - Run against production database
- **validation**: All database content renders correctly
- **status**: Not Completed

### T3: JSON Content Fix
- **depends_on**: [T1]
- **location**: `frontend/src/data/techniques/*.json`, `patterns.json`
- **description**:
  - Fix all technique JSON files
  - Fix patterns.json
  - Fix techniqueMetadata.ts
  - Use script to batch-fix common patterns
  - Manual review for complex cases
- **validation**: All JSON content validates and renders
- **status**: Not Completed

### T4: Content Testing
- **depends_on**: [T2, T3]
- **location**: Test scripts
- **description**:
  - Create validation script to check all content
  - Test render each technique
  - Test render sample questions from each topic
  - Test render pattern workbench
  - Generate report of remaining issues
- **validation**: Zero rendering errors in test report
- **status**: Not Completed

### T5: Frontend Renderer Enhancement
- **depends_on**: []
- **location**: `frontend/src/components/LatexRenderer.tsx`, `WorkbenchTextBlock.tsx`
- **description**:
  - Enhance `fixMalformedLatex()` with comprehensive patterns
  - Add recovery for all known malformation types
  - Improve error boundaries with better fallbacks
  - Add logging to catch new malformation patterns
- **validation**: All edge cases render gracefully
- **status**: In Progress (partially complete)

### T6: Integration Testing
- **depends_on**: [T4, T5]
- **location**: Browser testing
- **description**:
  - Test all features end-to-end
  - Technique Mastery (all 29 techniques)
  - Pattern Workbench (all patterns)
  - Question Library (sample from each topic)
  - Topic Briefings
  - Midterm Practice
- **validation**: No raw LaTeX visible, all math renders correctly
- **status**: Not Completed

### T7: Production Validation
- **depends_on**: [T6]
- **location**: Production (arkived.org)
- **description**:
  - Deploy fixes to production
  - Validate production database updates
  - Run comprehensive spot-checks
  - Monitor error logs for 24 hours
- **validation**: Production renders all math correctly
- **status**: Not Completed

## Parallel Execution Groups

| Wave | Tasks | Can Start When |
|------|-------|----------------|
| 1 | T1 (Audit), T5 (Frontend) | Immediately |
| 2 | T2 (DB Fix), T3 (JSON Fix) | T1 complete |
| 3 | T4 (Content Testing) | T2, T3 complete |
| 4 | T6 (Integration) | T4, T5 complete |
| 5 | T7 (Production) | T6 complete |

## Testing Strategy

### Unit Tests
- LaTeX preprocessing functions
- Individual component rendering

### Integration Tests
- Full question rendering flow
- Technique page rendering
- Pattern workbench flow

### Visual Regression
- Screenshots of math-heavy pages
- Before/after comparison

## Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Database migration fails | Test on staging first, have rollback script |
| JSON fixes break structure | Validate JSON schema after changes |
| Over-correction of valid LaTeX | Preserve text blocks, test edge cases |
| Production downtime | Deploy during low-traffic window |

## Success Criteria

1. Zero raw LaTeX code visible to users
2. All `\frac`, `\sqrt`, `\int` commands render correctly
3. No console errors from KaTeX
4. All 29 techniques display correctly
5. All question solutions render properly
6. Pattern workbench canonical forms display correctly
