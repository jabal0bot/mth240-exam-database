# Database Scripts - Auto-Pipeline

## Two Ways to Add Midterms

### Option 1: GitHub Actions (Recommended - No Local Work)

**Push JSON → GitHub validates & imports automatically**

1. Save Gemini output to `Exam database/` folder
2. `git add . && git commit -m "Add new midterm" && git push`
3. GitHub Action validates, generates SQL, imports to database

**Setup required once:** See `.github/workflows/README.md`

---

### Option 2: Local Scripts

**1. Validate your JSON first:**
```bash
python3 worker/scripts/validate-exam-data.py "Exam database/questions-new.json"
```

**2. Generate SQL:**
```bash
python3 worker/scripts/generate-sql-from-json.py "Exam database/questions-new.json"
```

**3. Import to database:**
```bash
npx wrangler d1 execute testament-db --remote --file="worker/scripts/questions-new-generated.sql"
```

## Local vs Remote Worker Testing

Run local worker against local D1:

```bash
cd /Users/muadhsambul/exam-prep-platform/worker
npm run dev
```

Run local worker process backed by remote Cloudflare resources:

```bash
cd /Users/muadhsambul/exam-prep-platform/worker
npm run dev:remote
```

---

## Auto-Watch Mode (Optional)

**Install and start the watcher:**
```bash
pip install watchdog
python3 worker/scripts/watch-and-sync.py
```

Now editing JSON files auto-generates SQL immediately.

---

## File Watcher Pipeline

The `watch-and-sync.py` script watches for changes:

| File | Auto-Generates |
|------|----------------|
| `Exam database/questions database - improved solutions.json` | `worker/scripts/questions database - improved solutions-generated.sql` |
| `Exam database/patterns.json` | `worker/scripts/patterns-patterns-generated.sql` |

**How it works:**
- Uses `INSERT OR IGNORE` for questions (additive, won't duplicate)
- Uses `INSERT OR REPLACE` for patterns (updates existing)
- Exams are auto-created if they don't exist

---

## Manual Generation (No Watcher)

```bash
# Generate questions SQL
python3 worker/scripts/generate-sql-from-json.py "Exam database/questions database - improved solutions.json"

# Generate patterns SQL
python3 worker/scripts/generate-sql-from-json.py "Exam database/patterns.json" --type patterns

# Import
npx wrangler d1 execute testament-db --remote --file="worker/scripts/questions database-generated.sql"
```

---

## Gemini Extraction Prompt

```
Extract all questions from this MTH240 Calculus 2 midterm exam into JSON format.

For each question, provide:
{
  "exam": "Winter 2025 Midterm",
  "question_num": "1",
  "text": "...",
  "solution": "...",
  "answer": "...",
  "section": "3.1",
  "topic": "integration_by_parts",
  "techniques": ["u_substitution", "integration_by_parts"],
  "points": 10,
  "difficulty": 3,
  "tricky": true,
  "minutes": 12,
  "canonical_form": "\\int v1^{c1} e^{c2 v1} dv1",
  "similar_to": ["2019_winter_midterm2"],
  "subparts": [
    {"num": "a", "points": 6, "text": "...", "solution": "..."}
  ]
}

Topic IDs:
- integration_by_parts (3.1)
- trig_integrals (3.2)
- trig_substitution (3.3)
- partial_fractions (3.4)
- improper_integrals (3.7)
- directly_integrable_de (4.1)
- separable_de (4.2)
- first_order_linear_de (4.5)

Output as valid JSON array.
```

Save Gemini output to: `Exam database/questions database - improved solutions.json`

---

## Current Database State

| Table | Records |
|-------|---------|
| `exam_questions` | 36 questions |
| `question_patterns` | 8 patterns |
| `practice_questions` | 0 (ready) |
| `conceptual_questions` | 0 (ready) |

---

## Files Reference

| File | Purpose |
|------|---------|
| `schema-overhaul.sql` | Full database schema |
| `validate-exam-data.py` | **Validate JSON before importing** |
| `generate-sql-from-json.py` | Convert JSON → SQL (used by watcher) |
| `watch-and-sync.py` | File watcher that auto-generates SQL |
| `*-generated.sql` | Auto-generated SQL files (don't edit directly) |

---

## Launch Cleanup Reset

Script: `/Users/muadhsambul/exam-prep-platform/worker/scripts/launch-clean-reset.ts`

This script prepares a clean launch state by keeping only two retained Muadh accounts, forcing admin access for them, and purging user activity/logging tables.

### Safety-first usage

Dry-run first:

```bash
cd worker
npx tsx ./scripts/launch-clean-reset.ts --dry-run --db=testament-db --remote
```

Execute only after reviewing dry-run output:

```bash
cd worker
npx tsx ./scripts/launch-clean-reset.ts --execute --db=testament-db --remote
```

Manual retain override (if canonical-name matching is ambiguous):

```bash
cd worker
npx tsx ./scripts/launch-clean-reset.ts --dry-run --retain-user-id=<USER_ID_1> --retain-user-id=<USER_ID_2>
```

### What it purges

- `sessions`
- `feature_usage`
- `user_midterms`
- `user_technique_mastery`
- `credit_transactions`
- `referrals`
- `contact_submissions`
- `signup_verification_codes`
- `password_reset_tokens`
- `password_change_codes`
- `login_rate_limits`

### What it preserves

- `courses`
- `topics`
- `exams`
- `exam_questions`
- `practice_questions`
- `conceptual_questions`
- `question_patterns`
- `pattern_workbench_patterns`

### Built-in safeguards

- Preflight D1 auth check (`SELECT 1`) before any mutation.
- Aborts if retained users are not resolved to exactly two.
- Prints candidate users for manual override when ambiguous.

## Mock Midterm 2026 Import

Script: `/Users/muadhsambul/exam-prep-platform/worker/scripts/import-mock-midterm-2026.ts`

Imports:
- `/Users/muadhsambul/exam-prep-platform/frontend/src/data/mock_midterm_ece_questions_premium.json`

Behavior:
- Creates/updates exam row `2026_winter_mock_midterm_ece` as `Winter 2026 Mock Midterm`
- Includes bonus questions
- Maps source labels into normalized schema fields for library compatibility
- Preserves original labels in:
  - `source_section_label`
  - `source_topic_label`
  - `source_difficulty_label`

Dry-run:

```bash
cd worker
npx tsx ./scripts/import-mock-midterm-2026.ts --dry-run --db=testament-db --remote
```

Execute:

```bash
cd worker
npx tsx ./scripts/import-mock-midterm-2026.ts --execute --db=testament-db --remote
```

## Prototype Environment (Isolated Cloudflare Worker + D1)

Use this lane to prototype/refactor without affecting production users.

- Prototype worker name: `arkived-prototype`
- Prototype D1: `arkived-prototype-db`
- Prod D1 remains: `testament-db`

### Run prototype worker

```bash
cd worker
npm run dev:prototype
```

Remote-backed prototype local run:

```bash
cd worker
npm run dev:remote:prototype
```

### Deploy prototype only

```bash
cd worker
npm run deploy:prototype
```

### Migrate/seed prototype DB

```bash
cd worker
npm run db:migrate:prototype
npm run db:seed:prototype
```

### Sync prototype DB from production snapshot

```bash
cd worker
npm run db:sync:prototype
```

This exports prod (`testament-db`) and imports into prototype (`arkived-prototype-db`) so behavior stays close to prod without touching live users.
