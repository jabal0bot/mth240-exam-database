---
title: Arkived Plugin Rebrand - Implementation Plan
description: Implementation plan for rebranding compound-engineering-plugin to Arkived
category: plan
date: 2026-02-10
status: planning
migrated_from:
  - /ARKIVED_REBRAND_PLAN.md
---

# Arkived Plugin Rebrand - Implementation Plan

## Context Preservation

**Date:** 2026-02-10
**Status:** Starting implementation
**Base:** compound-engineering-plugin v2.31.1

---

## Files to Modify

### 1. plugin.json (Critical)

**Path:** `plugins/compound-engineering/.claude-plugin/plugin.json`

**Changes:**
- `"name": "compound-engineering"` → `"name": "arkived"`
- `"version": "2.31.1"` → `"version": "1.0.0"`
- `"description": "...29 agents..."` → `"description": "...36 agents..."`
- Update author to user
- Keep MCP server config unchanged

### 2. Add Custom Agents (7)

**Path:** `plugins/compound-engineering/agents/arkived/`

**Files to create:**
- `design-reviewer.md`
- `performance-guardian.md`
- `latex-validator.md`
- `mass-change.md`
- `docs-maintainer.md`
- `skill-router.md`
- `arkived-orchestrator.md`

**Source:** Copy from `.claude/agents/` in project root

### 3. Modify Workflow Commands

**Path:** `plugins/compound-engineering/commands/workflows/`

#### review.md modifications:
- Add Arkived context injection (React 19, TS, Tailwind, Cloudflare, Hono, D1)
- Add calls to design-reviewer, performance-guardian, latex-validator
- Keep all existing 13 agent calls

#### plan.md modifications:
- Inject Arkived tech stack context
- Reference Engineering Library design system

#### work.md modifications:
- Inject Arkived context
- Add skill-router integration

### 4. Update README.md

**Path:** `plugins/compound-engineering/README.md`

**Changes:**
- Update title: "Arkived Plugin"
- Update component counts: 29→36 agents
- Add new agents table section
- Keep all existing documentation

### 5. Create CHANGELOG.md

**Path:** `plugins/compound-engineering/CHANGELOG.md`

**Content:**
- v1.0.0 - Fork from compound-engineering v2.31.1
- Added 7 Arkived-specific agents
- Modified workflows for React/TypeScript/Cloudflare stack

---

## Key Design Decisions

1. **Keep ALL 29 original agents** - They provide universal value
2. **Add 7 new agents in subdirectory** - Clean separation
3. **Modify workflows to inject context** - Not replace, enhance
4. **Preserve LFG/SLFG** - Core autonomous workflow unchanged
5. **Keep all skills** - Domain expertise still relevant

---

## Workflow Integration Points

### /workflows:review

Add these parallel agent calls:
```
# After existing agents, add:
Task design-reviewer(PR content) - For UI/UX changes
Task performance-guardian(PR content) - For React/TS/Cloudflare
Task latex-validator(PR content) - For math content
```

### /workflows:plan

Inject context at start:
```
## Arkived Tech Stack Context
- React 19, TypeScript, Tailwind CSS 4
- Cloudflare Workers, Hono, D1
- Engineering Library design system
```

### /workflows:work

Add skill-router call at beginning for task classification

---

## Next Steps (When Resuming)

1. Read current plugin.json
2. Create arkived/ agent subdirectory
3. Copy 7 custom agents
4. Modify plugin.json
5. Modify workflow commands
6. Update README
7. Create CHANGELOG
8. Test installation

---

## Critical Context to Preserve

- Compound-engineering has 29 agents across 5 categories
- LFG/SLFG use Ralph Loop for autonomous execution
- Parallel review spawns 11-15 agents simultaneously
- Todo files managed in todos/ directory
- MCP server: context7 for documentation
- Skills auto-activate based on context

---

## Files Already Analyzed

Full analysis saved to:
- `docs/plans/2026-02-10-compound-engineering-analysis.md`
- `compound-engineering-plugin/ARKIVED_ANALYSIS.md`

---

## User's Custom Agents (Source Files)

Located at: `/Users/muadhsambul/exam-prep-platform/.claude/agents/`
- design-reviewer.md
- performance-guardian.md
- latex-validator.md
- mass-change.md
- docs-maintainer.md
- skill-router.md
- arkived-orchestrator.md

---

**Status:** Ready to implement when context resumes
