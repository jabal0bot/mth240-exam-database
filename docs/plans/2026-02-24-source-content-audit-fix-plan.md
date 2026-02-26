# Source Content Audit & Fix Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or /arkived:work to implement this plan task-by-task.

**Goal:** Audit and fix LaTeX content at the source - in JSON files and database - to ensure clean, valid content that renders correctly without relying on frontend preprocessing.

**Architecture:** Systematic audit of all content sources, batch-fix common patterns, manual review for complex cases, validation testing.

**Tech Stack:** TypeScript (audit scripts), SQL (database fixes), JSON (technique files)

---

## Task 1: Audit Technique JSON Files

**Files:**
- Read: `frontend/src/data/techniques/technique-*.json` (29 files)
- Create: `scripts/audit-techniques.ts`
- Report: `test-results/technique-audit-report.md`

**Step 1: Create audit script**

```typescript
// scripts/audit-techniques.ts
// Reads all technique JSON files and identifies LaTeX issues
// Checks for:
// - Missing backslashes (rac{, sqrt{, int)
// - Malformed math delimiters
// - Unescaped special characters
// - Inconsistent formatting
```

**Step 2: Run audit on all 29 technique files**

```bash
cd frontend && npx tsx scripts/audit-techniques.ts
```

Expected: List of all malformations with file paths and line numbers

**Step 3: Document findings**

Report should include:
- Summary table: File | Issue Count | Severity
- Specific examples of each issue type
- Recommended fix for each pattern

**Validation:** Script runs without errors and produces comprehensive report

---

## Task 2: Fix Technique JSON Files

**Files:**
- Modify: `frontend/src/data/techniques/technique-*.json` (29 files)
- Create: `scripts/fix-techniques.ts`
- Test: `scripts/validate-techniques.ts`

**Step 1: Create batch fix script**

```typescript
// scripts/fix-techniques.ts
// Applies fixes to technique JSON files:
// - rac{ -> \frac{
// - sqrt{ -> \sqrt{
// - int -> \int
// - etc.
// Preserves file structure and formatting
```

**Step 2: Run fix script**

```bash
npx tsx scripts/fix-techniques.ts
```

**Step 3: Manual review of complex cases**

Review files with >5 issues manually to ensure fixes are correct.

**Step 4: Validate all JSON is parseable**

```bash
npx tsx scripts/validate-techniques.ts
```

**Validation:** All 29 files pass JSON validation and schema check

**Commit:** `git add frontend/src/data/techniques/ && git commit -m "fix: correct LaTeX in technique JSON files"`

---

## Task 3: Audit Pattern JSON Files

**Files:**
- Read: `frontend/src/data/patterns.json`
- Read: `frontend/src/data/techniqueMetadata.ts`
- Create: `scripts/audit-patterns.ts`
- Report: `test-results/pattern-audit-report.md`

**Step 1: Create audit script for patterns**

```typescript
// scripts/audit-patterns.ts
// Checks patterns.json and techniqueMetadata.ts
// Identifies LaTeX malformations in:
// - canonical_form_latex fields
// - identification_signal fields
// - strategy steps
```

**Step 2: Run audit**

```bash
npx tsx scripts/audit-patterns.ts
```

**Step 3: Document findings**

**Validation:** Report generated with all issues documented

---

## Task 4: Fix Pattern JSON Files

**Files:**
- Modify: `frontend/src/data/patterns.json`
- Modify: `frontend/src/data/techniqueMetadata.ts`
- Create: `scripts/fix-patterns.ts`

**Step 1: Create fix script**

```typescript
// scripts/fix-patterns.ts
// Applies same fixes as technique fix script
// Handles both patterns.json and techniqueMetadata.ts
```

**Step 2: Run fix script**

```bash
npx tsx scripts/fix-patterns.ts
```

**Step 3: Validate JSON structure**

```bash
npx tsc --noEmit frontend/src/data/*.ts
```

**Validation:** No TypeScript errors, JSON is valid

**Commit:** `git commit -am "fix: correct LaTeX in patterns and metadata"`

---

## Task 5: Audit Database Content

**Files:**
- Read: `worker/scripts/seed-exam-questions-clean.sql`
- Read: `worker/scripts/seed-question-patterns-clean.sql`
- Create: `scripts/audit-database.sql`
- Report: `test-results/database-audit-report.md`

**Step 1: Create SQL audit queries**

```sql
-- scripts/audit-database.sql
-- Find all rows with potential LaTeX issues

-- Check for 'rac{' (missing backslash on frac)
SELECT id, question_text, solution_steps
FROM exam_questions
WHERE question_text LIKE '%rac{%'
   OR solution_steps LIKE '%rac{%';

-- Check for double-escaped LaTeX that shouldn't be
-- Check for missing delimiters
-- etc.
```

**Step 2: Run against local D1 database**

```bash
cd worker && wrangler d1 execute arkived-db --local --file=scripts/audit-database.sql
```

**Step 3: Export results to report**

**Validation:** Complete list of database rows with issues

---

## Task 6: Fix Database Content

**Files:**
- Create: `worker/scripts/fix-database.sql`
- Create: `worker/scripts/validate-fixes.sql`

**Step 1: Create SQL fix script**

```sql
-- worker/scripts/fix-database.sql
-- Fix LaTeX malformations in exam_questions table

-- Fix rac{ -> \frac{
UPDATE exam_questions
SET question_text = REPLACE(question_text, 'rac{', '\frac{'),
    solution_steps = REPLACE(solution_steps, 'rac{', '\frac{'),
    answer = REPLACE(answer, 'rac{', '\frac{')
WHERE question_text LIKE '%rac{%'
   OR solution_steps LIKE '%rac{%'
   OR answer LIKE '%rac{%';

-- Fix other patterns...
```

**Step 2: Test on local database first**

```bash
wrangler d1 execute arkived-db --local --file=scripts/fix-database.sql
```

**Step 3: Validate fixes**

```sql
-- scripts/validate-fixes.sql
-- Re-run audit queries to confirm issues are resolved
```

**Step 4: Create production migration**

```bash
# Create migration file for production
cp scripts/fix-database.sql migrations/005_fix_latex_content.sql
```

**Validation:** All audit queries return 0 rows (no issues remaining)

---

## Task 7: Comprehensive Render Testing

**Files:**
- Create: `scripts/test-rendering.ts`
- Test: All technique pages, pattern pages, question samples

**Step 1: Create render test script**

```typescript
// scripts/test-rendering.ts
// Loads all content and validates it can be parsed
// Uses same preprocessing as frontend
// Reports any remaining issues
```

**Step 2: Run comprehensive test**

```bash
npx tsx scripts/test-rendering.ts
```

**Step 3: Document any remaining issues**

**Validation:** Zero rendering errors reported

---

## Task 8: Visual Verification

**Files:**
- Browser test: Sample pages from each feature
- Report: `test-results/visual-verification.md`

**Step 1: Build frontend**

```bash
cd frontend && npm run build
```

**Step 2: Start local server**

```bash
npm run dev
```

**Step 3: Manually verify key pages**

- [ ] Technique Mastery (sample 5 techniques)
- [ ] Pattern Workbench (all patterns)
- [ ] Question Library (sample from each topic)
- [ ] Topic Briefings

**Step 4: Screenshot and document**

**Validation:** No raw LaTeX visible in any screenshot

---

## Summary of Changes

| Task | Files Modified | Description |
|------|----------------|-------------|
| T1-T2 | 29 technique JSONs | Fix LaTeX malformations |
| T3-T4 | patterns.json, techniqueMetadata.ts | Fix pattern content |
| T5-T6 | Database migration | Fix exam_questions content |
| T7 | Test scripts | Validate all fixes |
| T8 | Documentation | Visual verification report |

---

## Success Criteria

1. All 29 technique JSON files pass audit
2. patterns.json and techniqueMetadata.ts pass audit
3. Database content passes audit
4. Zero rendering errors in test script
5. Visual verification shows no raw LaTeX
6. All tests pass (npm test)
7. TypeScript compilation clean

---

## Rollback Plan

If issues are discovered:
1. Frontend preprocessing still in place (safety net)
2. Database migration can be reversed
3. JSON files are in git history
4. All changes tested locally before production
