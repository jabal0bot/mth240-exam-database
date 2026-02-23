# Database Migrations

This directory contains database migration scripts for the Arkived platform.

## Migration Files

### 001_admin_dashboard_schema.sql
**Date**: 2026-02-22
**Description**: Phase 1.1 - Admin Dashboard Schema Updates

Adds columns to support admin dashboard features:

#### Users Table
- `is_admin` (INTEGER, DEFAULT 0) - Identifies admin users (0 = false, 1 = true)
- `admin_notes` (TEXT) - Internal admin notes about users

#### Contact Submissions Table
- `replied_at` (INTEGER) - Unix timestamp when admin replied
- `replied_by` (TEXT) - Admin user ID who sent the reply
- `reply_message` (TEXT) - Content of the reply sent to user

### 002_unified_questions_and_exam_id_normalization.sql
**Date**: 2026-02-23
**Description**: Repairs the unified questions view and normalizes legacy exam IDs.

Includes:
- Recreates `questions_unified` with schema-safe conceptual projections
- Ensures `practice_questions` and `conceptual_questions` exist
- Normalizes `exam_questions.exam_id` to canonical IDs derived from question IDs
- Inserts any missing canonical `exams` rows and cleans unused legacy exam rows

## Running Migrations

### Local Development

```bash
# Using wrangler D1
wrangler d1 execute arkived-db --file=./worker/migrations/001_admin_dashboard_schema.sql

# Or using local SQLite
sqlite3 local.db < ./worker/migrations/001_admin_dashboard_schema.sql
```

### Production

```bash
# Apply migration via wrangler
wrangler d1 migrations apply arkived-db
```

## Automatic Migration

The worker automatically runs migrations on startup via the `initializeDatabase()` function in `src/index.ts`. This ensures:

1. New databases get all columns in CREATE TABLE statements
2. Existing databases get ALTER TABLE statements to add missing columns
3. No downtime or manual intervention required

## Migration Pattern

Following the existing codebase pattern, migrations are handled via try/catch blocks:

```typescript
try {
  await runSql(`ALTER TABLE table_name ADD COLUMN column_name TYPE`);
} catch {
  // Column likely already exists
}
```

This approach is idempotent - it can be run multiple times safely.

## Schema Validation

After running migrations, verify the schema:

```sql
-- Check users table schema
PRAGMA table_info(users);

-- Check contact_submissions table schema
PRAGMA table_info(contact_submissions);
```

## Rollback

SQLite does not support dropping columns. To rollback:
1. Create a new table without the columns
2. Copy data over
3. Drop old table
4. Rename new table

For production rollbacks, create a new migration file with the rollback steps.
