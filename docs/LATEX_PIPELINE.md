# LaTeX Pipeline Documentation

**Last Updated**: 2026-02-08

## Overview

This document describes the comprehensive LaTeX processing pipeline for the Arkived exam prep platform. All mathematical content is rendered using KaTeX, and this pipeline ensures proper formatting and validation.

## Pipeline Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  JSON Database  │───▶│  Validation      │───▶│  SQL Generation │
│  (source)       │    │  (validate-      │    │  (generate-     │
│                 │    │   exam-data.py)  │    │   sql-from-json)│
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
   36 questions           Check LaTeX             Auto-fix issues
   5 exams               (0 errors)              (answer $ delimiters,
                                                  escape functions)
         │                       │                       │
         └───────────────────────┴───────────────────────┘
                                 │
                                 ▼
                    ┌─────────────────────┐
                    │  D1 Database        │
                    │  (Cloudflare)       │
                    └─────────────────────┘
                                 │
                                 ▼
                    ┌─────────────────────┐
                    │  Frontend           │
                    │  (React + KaTeX)    │
                    │  - Auto-correction  │
                    │  - Error boundaries │
                    └─────────────────────┘
```

## Frontend Rendering

**File**: `frontend/src/components/LatexRenderer.tsx`

The frontend renderer includes multiple layers of protection:

### 1. Preprocessing (Auto-correction)

Before rendering, LaTeX is preprocessed to fix common issues:

```typescript
// Math functions auto-escaped
sin(x) → \sin(x)
cos(x) → \cos(x)
ln(x) → \ln(x)

// Differential spacing added
∫ f(x) dx → ∫ f(x) \,dx

// Limits formatting
\lim_x→0 → \lim_{x→0}
```

### 2. Validation

- Balanced delimiter check (braces, brackets, parentheses)
- Error boundary catches render failures
- Falls back to monospace text on error

### 3. Parsing

The parser handles mixed text/LaTeX:
- `$...$` for inline math
- `$$...$$` for display math
- Prices like `$5` or `$10.50` are detected and excluded

## Validation Script

**File**: `worker/scripts/validate-exam-data.py`

Run before importing new questions:

```bash
python3 worker/scripts/validate-exam-data.py "Exam database/questions database.json"
```

### Validation Checks

1. **JSON Structure**: Well-formed, required fields present
2. **Section/Topic**: Valid combinations
3. **LaTeX Delimiters**: Balanced `{ }`, `[ ]`, `( )`
4. **Math Functions**: All `sin`, `cos`, `tan`, `ln`, etc. must be escaped as `\sin`, `\cos`
5. **Answer Fields**: Must have `$...$` delimiters if containing LaTeX

### Error Examples

```
❌ Q3 (2025w_midterm #2).answer: Answer field has LaTeX content but missing $ delimiters: '\frac{x^2}{2}'
❌ Q7 (2016f_final #1).text: Unescaped 'tan' at position 45 - should be '\tan'
❌ Q12 (2019f_midterm #3).solution: Unmatched opening '{' at position 123
```

## SQL Generation

**File**: `worker/scripts/generate-sql-from-json.py`

Generates SQL with auto-fixing:

```bash
python3 worker/scripts/generate-sql-from-json.py "Exam database/questions database.json"
```

### Auto-fixes Applied

1. **Answer Delimiters**: Wraps answers with `$` if they contain LaTeX
2. **Math Functions**: Escapes unescaped functions
3. **Subparts**: Fixes nested question parts recursively

### Example

Input:
```json
{
  "answer": "\\frac{x^2}{2} + C",
  "text": "Find the integral of tan(x)"
}
```

Output SQL:
```sql
-- answer auto-wrapped with $ delimiters
'$\frac{x^2}{2} + C$'

-- tan auto-escaped to \tan
'Find the integral of \tan(x)'
```

## Best Practices for Content Creators

### Writing LaTeX

1. **Always use `$...$` for inline math**
   ```json
   "text": "Find the integral of $\\int x^2 dx$"
   ```

2. **Escape all math functions**
   ```json
   "solution": "Use $\\sin(x)$ and $\\cos(x)$ with $\\ln(x)$"
   ```

3. **Use `\\,` before differentials** (optional - auto-added)
   ```json
   "solution": "$\\int x^2 \\,dx$"
   ```

4. **Answer field must have delimiters**
   ```json
   "answer": "$\\frac{1}{2}$"
   ```

### Common Mistakes

| Mistake | Correct |
|---------|---------|
| `sin(x)` | `$\\sin(x)$` |
| `answer: "\\frac{1}{2}"` | `answer: "$\\frac{1}{2}"` |
| `lim_x→∞` | `$\\lim_{x \\to \\infty}$` |
| `∫ x^2 dx` | `$\\int x^2 \\,dx$` |

## Adding New Questions

### Step-by-Step Workflow

1. **Add to JSON database**
   ```bash
   # Edit "Exam database/questions database.json"
   ```

2. **Validate**
   ```bash
   python3 worker/scripts/validate-exam-data.py "Exam database/questions database.json"
   ```

3. **Generate SQL**
   ```bash
   python3 worker/scripts/generate-sql-from-json.py "Exam database/questions database.json"
   ```

4. **Import to database**
   ```bash
   cd worker && npx wrangler d1 execute testament-db --remote --file="scripts/questions database-generated.sql"
   ```

## Scripts Reference

### Validation Scripts

| Script | Purpose | Exit Code |
|--------|---------|-----------|
| `validate-exam-data.py` | Full validation | 0=pass, 1=fail |
| `validate-latex-comprehensive.py` | LaTeX-only deep check | 0=pass, 1=fail |
| `fix-latex-issues.py` | Auto-fix all issues | 0=success, 1=error |

### Generation Scripts

| Script | Purpose |
|--------|---------|
| `generate-sql-from-json.py` | Generate SQL with auto-fixes |
| `seed-exam-questions-clean.sql` | Clean seed data |

## Current Status

**Database**: 36 questions, 0 LaTeX errors

**Coverage**:
- All 5 MTH240 exams (2015-2025)
- 8 topic areas
- 100% LaTeX validation pass rate

**Renderer**: Auto-correction enabled for:
- 15 math functions
- 6 differential forms
- Common typos (`implies`, `therefore`)

## Troubleshooting

### LaTeX Not Rendering

1. Check validation:
   ```bash
   python3 worker/scripts/validate-latex-comprehensive.py
   ```

2. Run auto-fix:
   ```bash
   python3 worker/scripts/fix-latex-issues.py
   ```

3. Rebuild frontend:
   ```bash
   cd frontend && npm run build
   ```

### Common Fixes

**Missing answer delimiters**:
```bash
# The fix-latex-issues.py script handles this automatically
```

**Unescaped functions**:
```bash
# The renderer auto-corrects these, but fix in source for consistency
```

**Unbalanced braces**:
```bash
# Must fix manually - check for missing } or {
```
