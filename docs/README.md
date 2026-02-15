---
title: "Arkived Documentation"
description: "Entry point for all project documentation"
category: guide
status: current
created: 2026-02-10
updated: 2026-02-15
version: "1.0"
---

# Arkived Documentation

> **Version:** 1.0
> **Last Updated:** February 15, 2026
> **Status:** Current

---

## Quick Navigation

### Getting Started
- [Quick Start](./reference/QUICK_START.md) - Get up and running in 30 minutes

### Reference
- [Architecture](./reference/ARCHITECTURE.md) - System design and tech stack
- [API Reference](./reference/API_REFERENCE.md) - Complete endpoint documentation
- [Database](./reference/DATABASE.md) - Schema and data models
- [Frontend Guide](./reference/FRONTEND_GUIDE.md) - React app structure
- [UI Components](./reference/UI_COMPONENTS.md) - Component library and design system
- [Troubleshooting](./reference/TROUBLESHOOTING.md) - Common issues and solutions

### Operations
- [Deployment](./reference/DEPLOYMENT.md) - Build and deploy guide
- [Workflow](./guides/WORKFLOW.md) - Development workflow

### Planning
- [Implementation Plans](./plans/) - Feature specifications
- [Architecture Decisions](./decisions/) - ADRs

---

## Documentation Structure

```
docs/
├── standards/      # Meta documentation
│   ├── DOC_STANDARDS.md
│   ├── TEMPLATES.md
│   ├── VALIDATION.md
│   └── MIGRATION_PLAN.md
├── reference/      # Technical reference docs
│   ├── archive/    # Archived/outdated docs
│   │   ├── CHANGELOG.md
│   │   └── DOCUMENTATION_SUMMARY.md
│   ├── ARCHITECTURE.md
│   ├── API_REFERENCE.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   ├── FRONTEND_GUIDE.md
│   ├── QUICK_START.md
│   ├── TROUBLESHOOTING.md
│   └── UI_COMPONENTS.md
├── guides/         # How-to guides
│   ├── INSTALLATION.md
│   └── WORKFLOW.md
├── plans/          # Implementation plans
├── decisions/      # Architecture decisions
└── .scripts/       # Maintenance scripts
```

---

## Standards

All documentation follows [DOC_STANDARDS](./standards/DOC_STANDARDS.md):

- YAML frontmatter required
- Standardized naming conventions
- Automated validation
- Self-maintaining index

---

## Contributing

### Creating New Documentation

1. Choose the right folder based on [DOC_STANDARDS](./standards/DOC_STANDARDS.md)
2. Use the appropriate [template](./standards/TEMPLATES.md)
3. Run validation before committing:
   ```bash
   ./docs/.scripts/validate-docs.sh
   ```

### Updating Documentation

1. Edit the file
2. Frontmatter `updated` timestamp auto-updates via hooks
3. Run validation:
   ```bash
   ./docs/.scripts/validate-docs.sh
   ```
4. Regenerate index if needed:
   ```bash
   ./docs/.scripts/generate-index.sh
   ```

---

## Maintenance

### Automated Maintenance

- **On edit**: Timestamp updates, frontmatter validation
- **Weekly**: Full validation, index regeneration, drift detection

### Manual Maintenance

```bash
# Validate all docs
./docs/.scripts/validate-docs.sh

# Generate index
./docs/.scripts/generate-index.sh

# Check for drift
./docs/.scripts/check-drift.sh
```

---

## Index

See [INDEX.md](./INDEX.md) for auto-generated navigation.

---

**Document Version:** 1.0
**Last Updated:** 2026-02-15
