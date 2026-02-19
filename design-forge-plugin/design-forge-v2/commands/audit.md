---
name: audit
description: Run quality and accessibility audit on UI code
argument-hint: "[path] - specific file or directory to audit"
---

# /audit - Quality & Accessibility Audit

Validate UI code for quality, accessibility (WCAG 2.1 AA), and baseline-ui compliance.

## Usage

```
/audit                     # Audit entire project
/audit src/components      # Audit specific directory
/audit src/Button.tsx      # Audit specific file
```

## Checks

### Accessibility (WCAG 2.1 AA)
- Color contrast ratios
- Keyboard navigation
- ARIA labels
- Semantic HTML

### Baseline-UI Compliance
- Tailwind usage
- Design system colors
- Typography scale
- Spacing consistency

### Code Quality
- TypeScript strictness
- React patterns
- Performance considerations

## Output

Generates:
- `AUDIT_REPORT.md` - Full report
- Console output with issues
- Fix recommendations

## Report Format

```markdown
# Quality Audit Report

## Summary
- Status: ✅ PASS / ⚠️ WARNINGS / ❌ FAIL
- Issues: 5
- Critical: 1
- Warnings: 4

## Accessibility
- ✅ Color contrast
- ⚠️ Missing aria-label on icon button
- ❌ Custom dropdown lacks keyboard support

## Recommendations
1. Add aria-label to icon button
2. Implement keyboard navigation for dropdown
```

## Example

```
User: /audit src/components

DesignForge: Running quality audit...

→ Checking accessibility
→ Validating baseline-ui compliance
→ Reviewing code quality

[Output]
⚠️  4 warnings found
❌ 1 critical issue

View full report: AUDIT_REPORT.md
```

## Integration

Used by:
- `/forge` command (Phase 6)
- `forge-quality-auditor` skill
- Automatic hooks on file writes

## Auto-Triggers

Runs automatically:
- After Write/Edit on .tsx files
- Before completion of /forge workflow
