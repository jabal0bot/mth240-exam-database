# Documentation Migration Plan

> **Version:** 1.0
> **Last Updated:** 2026-02-10
> **Status:** Draft

---

## Overview

This plan describes how to migrate from the current documentation chaos to the standardized, self-maintaining system.

---

## Current State Analysis

### Documentation Locations

| Location | Files | Status | Action |
|----------|-------|--------|--------|
| `docs/kiro-docs/` | 16 | ✅ Well organized | Rename to `reference/` |
| `docs/plans/` | 29 | ⚠️ Mixed naming | Standardize with dates |
| `docs/designs/` | 4 | ⚠️ Sparse | Consolidate or expand |
| `docs/` root | 25+ | ❌ Disorganized | Categorize and move |
| Project root | 8 | ❌ Scattered | Move to appropriate folders |
| `.claude/memory/` | 10+ | ⚠️ Template issues | Fix templates |
| `compound-engineering-plugin/` | 15+ | ⚠️ Duplicates | Deduplicate |

### Key Issues

1. **Naming Inconsistency**: UPPER_SNAKE_CASE vs kebab-case vs lowercase
2. **Duplicate Content**: Multiple workflow docs, installation guides
3. **Orphaned Files**: `scroll changes.md`, `lab3`, `kimi-design-prompt.md`
4. **Missing Frontmatter**: Most docs lack standardized metadata

---

## Migration Phases

### Phase 1: Consolidate (Week 1)

**Goal:** Establish clean folder structure

#### Week 1, Day 1-2: Create New Structure

```bash
# Create new folders
mkdir -p docs/reference
mkdir -p docs/guides
mkdir -p docs/plans
mkdir -p docs/decisions
mkdir -p docs/standards
mkdir -p docs/.scripts

# Move kiro-docs to reference
mv docs/kiro-docs/* docs/reference/
rmdir docs/kiro-docs
```

#### Week 1, Day 3-4: Move Root-Level Docs

| Source | Destination |
|--------|-------------|
| `CLAUDE.md` | `docs/guides/PROJECT_CLAUDE.md` |
| `WORKFLOW.md` | `docs/guides/WORKFLOW.md` |
| `WORKFLOW_GUIDE.md` | Merge into `WORKFLOW.md` |
| `INSTALLATION_REPORT.md` | `docs/guides/INSTALLATION.md` |
| `ARKIVED_REBRAND_PLAN.md` | `docs/plans/2026-02-10-arkived-rebrand.md` |
| `archive-redesign-plan.md` | `docs/plans/2026-02-08-archive-redesign.md` |
| `archive-redesign-implementation-plan.md` | Merge into above |
| `scroll changes.md` | Review and delete or archive |

#### Week 1, Day 5: Clean Up Orphaned Files

```bash
# Delete or archive these files
docs/lab3
docs/lab3.c
docs/kimi-design-prompt.md
docs/scroll changes.md

# Move design specs
docs/designs/* → Keep or merge into reference/
```

### Phase 2: Standardize (Week 2)

**Goal:** Add frontmatter and standardize naming

#### Week 2, Day 1-2: Add Frontmatter to Reference Docs

For each file in `docs/reference/`:

```markdown
---
title: "Document Title"
description: "One-line summary"
category: reference
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---
```

Priority order:
1. `README.md`
2. `ARCHITECTURE.md`
3. `API_REFERENCE.md`
4. `DATABASE.md`
5. Others

#### Week 2, Day 3-4: Standardize Plan Naming

Rename all plan files:

```bash
# Before → After
docs/plans/ibp-redesign.md → docs/plans/2026-02-10-ibp-redesign.md
docs/plans/credit-system.md → docs/plans/2026-02-08-credit-system.md
# etc.
```

Add frontmatter to each:

```markdown
---
title: "Feature Plan"
description: "Implementation plan for..."
category: plan
status: current
created: YYYY-MM-DD
updated: YYYY-MM-DD
version: "1.0"
---
```

#### Week 2, Day 5: Update Cross-References

- Update all internal links to use new paths
- Verify links resolve correctly
- Update `docs/reference/README.md` navigation

### Phase 3: Automate (Week 3)

**Goal:** Implement self-maintenance

#### Week 3, Day 1-2: Install Validation Scripts

```bash
# Scripts already created in docs/.scripts/
chmod +x docs/.scripts/*.sh

# Test validation
./docs/.scripts/validate-docs.sh
```

#### Week 3, Day 3-4: Configure Hooks

Add to `.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | grep -E '\.md$' | xargs -I {} sh -c 'file=\"{}\"; if head -1 \"$file\" | grep -q \"^---\"; then sed -i \"\" \"s/^updated: .*/updated: $(date +%Y-%m-%d)/\" \"$file\" 2>/dev/null || true; fi'"
          }
        ]
      }
    ],
    "PreCompact": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "cd docs && ./.scripts/validate-docs.sh 2>/dev/null || true"
          },
          {
            "type": "command",
            "command": "cd docs && ./.scripts/generate-index.sh 2>/dev/null || true"
          }
        ]
      }
    ]
  }
}
```

#### Week 3, Day 5: Generate Initial Index

```bash
./docs/.scripts/generate-index.sh
./docs/.scripts/check-drift.sh > docs/.scripts/initial-drift-report.md
```

---

## File-by-File Migration Checklist

### Reference Docs (docs/reference/)

- [ ] `README.md` - Add frontmatter, update links
- [ ] `ARCHITECTURE.md` - Add frontmatter
- [ ] `API_REFERENCE.md` - Add frontmatter
- [ ] `DATABASE.md` - Add frontmatter
- [ ] `FRONTEND_GUIDE.md` - Add frontmatter
- [ ] `TROUBLESHOOTING.md` - Add frontmatter
- [ ] `DEPLOYMENT.md` - Add frontmatter
- [ ] `AUTHENTICATION.md` - Add frontmatter
- [ ] `CREDIT_SYSTEM.md` - Add frontmatter
- [ ] `ANALYSIS_ENGINE.md` - Add frontmatter
- [ ] `MIDTERM_GENERATOR.md` - Add frontmatter
- [ ] `CHANGELOG.md` - Add frontmatter
- [ ] `DOCUMENTATION_SUMMARY.md` - Merge into INDEX.md
- [ ] `INDEX.md` - Auto-generate
- [ ] `QUICK_START.md` - Move to guides/

### Guides (docs/guides/)

- [ ] `QUICK_START.md` - Move from reference/
- [ ] `WORKFLOW.md` - Move from root, merge WORKFLOW_GUIDE.md
- [ ] `INSTALLATION.md` - Move from root (was INSTALLATION_REPORT.md)
- [ ] `PROJECT_CLAUDE.md` - Move from root (was CLAUDE.md)
- [ ] `CONTRIBUTING.md` - Create new

### Plans (docs/plans/)

- [ ] Rename all files with `YYYY-MM-DD-` prefix
- [ ] Add frontmatter to each
- [ ] Update internal links

### Root Level Cleanup

- [ ] Delete `WORKFLOW_GUIDE.md` (merged)
- [ ] Delete `INSTALLATION_REPORT.md` (moved)
- [ ] Delete `ARKIVED_REBRAND_PLAN.md` (moved)
- [ ] Delete `archive-redesign-plan.md` (moved)
- [ ] Delete `archive-redesign-implementation-plan.md` (merged)
- [ ] Delete `scroll changes.md` (review and delete)
- [ ] Keep `CLAUDE.md` in root (it's special)

---

## Validation Checkpoints

### After Phase 1

```bash
# Verify structure
ls docs/reference/  # Should have 16 files
ls docs/guides/     # Should have 5+ files
ls docs/plans/      # Should have 29 files
ls docs/decisions/  # Should be empty or have ADRs
ls docs/standards/  # Should have 4 files
```

### After Phase 2

```bash
# Validate all docs
./docs/.scripts/validate-docs.sh

# Should show:
# - 0 errors
# - Minimal warnings
# - All files have frontmatter
```

### After Phase 3

```bash
# Test index generation
./docs/.scripts/generate-index.sh

# Check drift
./docs/.scripts/check-drift.sh

# Verify hooks work
# (Edit a doc, check if timestamp updates)
```

---

## Success Criteria

| Metric | Before | After |
|--------|--------|-------|
| Documentation folders | 7+ scattered | 5 organized |
| Files with frontmatter | ~5% | 100% |
| Naming consistency | Mixed | Standardized |
| Broken internal links | Unknown | 0 |
| Auto-maintenance | None | Full |
| Index generation | Manual | Automatic |

---

## Rollback Plan

If issues arise:

1. **Git backup**: All changes are in git, can revert
2. **Original files**: Keep `kiro-docs/` backup until Phase 2 complete
3. **Gradual migration**: Can do folder-by-folder if needed

---

## Resources

- [Documentation Standards](./DOC_STANDARDS.md)
- [Templates](./TEMPLATES.md)
- [Validation Rules](./VALIDATION.md)
- [Scripts](../.scripts/)

---

**Document Version:** 1.0
**Last Updated:** 2026-02-10
