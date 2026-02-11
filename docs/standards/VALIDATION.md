# Documentation Validation Rules

> **Version:** 1.0
> **Last Updated:** 2026-02-10
> **Status:** Current

---

## Overview

This document defines the validation rules for documentation. These rules are enforced by automated scripts and hooks.

---

## Validation Categories

### 1. Structure Validation

#### Rule: Required Frontmatter Fields

**Severity:** ERROR

All `.md` files must have these frontmatter fields:
- `title`
- `description`
- `category`
- `status`
- `created`
- `updated`
- `version`

**Validation:**
```bash
# Check for missing required fields
yq eval 'select(.title == null or .description == null or .category == null)' "$file"
```

---

#### Rule: Valid Category Values

**Severity:** ERROR

Category must be one of:
- `reference` - Technical reference docs
- `guide` - Task-oriented guides
- `plan` - Implementation plans
- `decision` - Architecture decisions

---

#### Rule: Valid Status Values

**Severity:** WARNING

Status must be one of:
- `current` - Up to date
- `draft` - Work in progress
- `deprecated` - No longer maintained

---

#### Rule: Date Format

**Severity:** ERROR

Dates must be in `YYYY-MM-DD` format.

**Validation:**
```bash
# Check date format
if ! [[ $date =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
  echo "Invalid date format: $date"
fi
```

---

### 2. Naming Validation

#### Rule: Reference Doc Naming

**Severity:** ERROR

Reference docs must use `UPPER_SNAKE_CASE.md`:
- ✅ `API_REFERENCE.md`
- ✅ `DATABASE.md`
- ❌ `api-reference.md`
- ❌ `ApiReference.md`

---

#### Rule: Plan Naming

**Severity:** ERROR

Plans must use `YYYY-MM-DD-kebab-case.md`:
- ✅ `2026-02-10-ibp-redesign.md`
- ✅ `2026-02-08-credit-system.md`
- ❌ `ibp-redesign.md`
- ❌ `2026/02/10/ibp.md`

---

#### Rule: Guide Naming

**Severity:** ERROR

Guides must use `UPPER_SNAKE_CASE.md`:
- ✅ `QUICK_START.md`
- ✅ `TROUBLESHOOTING.md`
- ❌ `quick-start.md`

---

### 3. Link Validation

#### Rule: Internal Links Must Resolve

**Severity:** ERROR

All internal links must point to existing files.

**Validation:**
```bash
# Extract links and verify they exist
grep -oE '\[.*?\]\(.*?\.md\)' "$file" | \
  sed 's/.*(\(.*\))/\1/' | \
  while read link; do
    if [ ! -f "$(dirname "$file")/$link" ]; then
      echo "Broken link: $link in $file"
    fi
  done
```

---

#### Rule: No Absolute File Paths

**Severity:** WARNING

Use relative paths, not absolute:
- ✅ `[Doc](./OTHER.md)`
- ❌ `[Doc](/Users/name/project/docs/OTHER.md)`

---

### 4. Content Validation

#### Rule: No Duplicate Content

**Severity:** WARNING

Content should not be duplicated across files.

**Detection:**
- Fuzzy hash comparison
- Section title similarity > 80%
- Code block exact matches

---

#### Rule: Required Sections

**Severity:** WARNING

Reference docs should have:
- Overview
- Main content
- Examples

Guides should have:
- Prerequisites
- Step-by-step instructions
- Verification

---

#### Rule: Code Examples Tested

**Severity:** INFO

Code examples should be marked with language and ideally tested.

**Format:**
```markdown
```javascript
// Working code
const x = 1;
```
```

---

### 5. Metadata Validation

#### Rule: Updated Timestamp

**Severity:** WARNING

`updated` field should be within 30 days of file modification date.

---

#### Rule: Version Format

**Severity:** ERROR

Version must be semantic: `major.minor.patch`
- ✅ `1.0.0`
- ✅ `2.1.3`
- ❌ `v1.0`
- ❌ `1.0-beta`

---

## Validation Severity Levels

| Level | Action | Examples |
|-------|--------|----------|
| ERROR | Block commit | Missing required frontmatter, broken links |
| WARNING | Warn but allow | Outdated timestamp, missing optional fields |
| INFO | Log only | Untested code examples, style suggestions |

---

## Automated Validation

### PreToolUse Hook

Runs on every `.md` file edit:

```bash
#!/bin/bash
# docs/.scripts/pre-edit-validate.sh

file="$1"

# Update timestamp
sed -i '' "s/^updated: .*/updated: $(date +%Y-%m-%d)/" "$file"

# Validate frontmatter
if ! yq eval '.' "$file" > /dev/null 2>&1; then
  echo "❌ Invalid frontmatter in $file"
  exit 1
fi

echo "✅ Documentation validation passed"
```

### Weekly Full Validation

```bash
#!/bin/bash
# docs/.scripts/validate-all.sh

echo "Running full documentation validation..."

# Check all files
find docs -name "*.md" | while read file; do
  # Validate frontmatter
  # Check links
  # Verify naming
  # Detect duplicates
done

# Generate report
echo "Validation complete. Report: docs/.scripts/validation-report.md"
```

---

## Validation Report Format

```markdown
# Documentation Validation Report

**Date:** 2026-02-10
**Files Checked:** 50
**Errors:** 2
**Warnings:** 5

## Errors

| File | Rule | Message |
|------|------|---------|
| docs/plans/missing-date.md | plan-naming | Missing date prefix |
| docs/reference/api.md | frontmatter | Missing 'version' field |

## Warnings

| File | Rule | Message |
|------|------|---------|
| docs/guides/setup.md | updated-timestamp | Not updated in 45 days |

## Summary

- 2 errors need immediate attention
- 5 warnings should be addressed
- 43 files passed all checks
```

---

## Fixing Common Issues

### Missing Frontmatter

Add the template frontmatter from [TEMPLATES.md](./TEMPLATES.md).

### Broken Links

1. Find the correct target file
2. Update the relative path
3. Re-run validation

### Wrong Naming

```bash
# Rename plan file
mv docs/plans/my-plan.md docs/plans/2026-02-10-my-plan.md

# Rename reference file
mv docs/reference/api-guide.md docs/reference/API_GUIDE.md
```

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
