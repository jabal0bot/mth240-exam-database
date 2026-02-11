# Documentation Standards

> **Version:** 1.0
> **Last Updated:** 2026-02-10
> **Status:** Current

---

## Overview

This document defines the standards for all Arkived project documentation. Following these standards ensures consistency, discoverability, and enables automated maintenance.

---

## Folder Structure

```
docs/
├── README.md                 # Documentation entry point
├── INDEX.md                  # Auto-generated navigation
├── standards/                # This folder - meta documentation
│   ├── DOC_STANDARDS.md      # This file
│   ├── TEMPLATES.md          # Doc templates
│   └── VALIDATION.md         # Validation rules
├── reference/                # Technical reference docs
│   ├── ARCHITECTURE.md
│   ├── API_REFERENCE.md
│   ├── DATABASE.md
│   └── ...
├── guides/                   # Task-oriented docs
│   ├── QUICK_START.md
│   ├── DEPLOYMENT.md
│   ├── TROUBLESHOOTING.md
│   └── CONTRIBUTING.md
├── plans/                    # Implementation plans
│   └── YYYY-MM-DD-feature.md
├── decisions/                # Architecture Decision Records
│   └── YYYY-MM-DD-title.md
└── .scripts/                 # Maintenance scripts
    ├── validate-docs.sh
    ├── generate-index.sh
    └── check-drift.sh
```

---

## Required Frontmatter

Every documentation file MUST have YAML frontmatter:

```yaml
---
title: "Document Title"
description: "One-line summary of the document's purpose"
category: reference|guide|plan|decision
status: current|draft|deprecated
created: YYYY-MM-DD
updated: YYYY-MM-DD
version: "1.0"
authors: [name]
tags: [tag1, tag2]
related:
  - ./OTHER_DOC.md
  - ../guides/QUICK_START.md
---
```

### Field Definitions

| Field | Required | Description |
|-------|----------|-------------|
| `title` | ✅ | Human-readable document title |
| `description` | ✅ | One-line summary (max 120 chars) |
| `category` | ✅ | `reference`, `guide`, `plan`, or `decision` |
| `status` | ✅ | `current`, `draft`, or `deprecated` |
| `created` | ✅ | Creation date (YYYY-MM-DD) |
| `updated` | ✅ | Last modification date (YYYY-MM-DD) |
| `version` | ✅ | Semantic version (e.g., "1.2.3") |
| `authors` | ❌ | List of document maintainers |
| `tags` | ❌ | Keywords for search/discovery |
| `related` | ❌ | Internal links to related docs |

---

## Naming Conventions

### Reference Docs (docs/reference/)

- **Format:** `UPPER_SNAKE_CASE.md`
- **Examples:**
  - `API_REFERENCE.md`
  - `DATABASE.md`
  - `FRONTEND_GUIDE.md`

### Guides (docs/guides/)

- **Format:** `UPPER_SNAKE_CASE.md`
- **Examples:**
  - `QUICK_START.md`
  - `TROUBLESHOOTING.md`
  - `CONTRIBUTING.md`

### Plans (docs/plans/)

- **Format:** `YYYY-MM-DD-kebab-case.md`
- **Examples:**
  - `2026-02-10-ibp-redesign.md`
  - `2026-02-08-credit-system.md`

### Decisions (docs/decisions/)

- **Format:** `YYYY-MM-DD-kebab-case.md`
- **Examples:**
  - `2026-02-08-use-d1-database.md`
  - `2026-02-05-react-19-migration.md`

---

## Content Structure

### Standard Sections

Every document should follow this structure:

```markdown
# Title

> **Version:** X.X
> **Last Updated:** YYYY-MM-DD
> **Status:** Current/Draft/Deprecated

---

## Overview

Brief description of what this document covers.

---

## Main Content

### Section 1
...

### Section 2
...

---

## Examples

Working code examples with context.

---

## Related Documentation

- [Related Doc](./RELATED_DOC.md)
- [Guide](../guides/QUICK_START.md)

---

**Document Version:** X.X
**Last Updated:** YYYY-MM-DD
```

---

## Cross-Reference Rules

### Internal Links

- Use relative paths: `./OTHER_DOC.md` or `../guides/QUICK_START.md`
- Always include the `.md` extension
- Verify links work before committing

### External Links

- Use full URLs: `https://example.com/docs`
- Prefer official documentation
- Include access date for volatile resources

---

## Maintenance Automation

### PreToolUse Hook (On Edit)

When any `.md` file is edited:
1. Validate frontmatter required fields
2. Update `updated` timestamp
3. Check cross-references resolve
4. Verify naming convention

### Weekly PreCompact Hook

1. Run `validate-docs.sh` - Check all links and frontmatter
2. Run `generate-index.sh` - Update INDEX.md
3. Run `check-drift.sh` - Compare docs vs code
4. Report orphaned docs

---

## Migration Status

| Phase | Status | Description |
|-------|--------|-------------|
| 1 | 🚧 In Progress | Consolidate folders |
| 2 | ⏳ Pending | Add frontmatter |
| 3 | ⏳ Pending | Implement automation |

---

## Validation Checklist

Before committing documentation:

- [ ] Frontmatter has all required fields
- [ ] File follows naming convention
- [ ] Internal links resolve correctly
- [ ] No duplicate content
- [ ] Examples are tested and working
- [ ] Related docs are cross-referenced

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
