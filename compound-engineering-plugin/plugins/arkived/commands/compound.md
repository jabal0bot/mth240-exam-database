---
name: arkived-compound
description: Capture solved problems as reusable knowledge. Auto-triggers with /insights (usage report) at 5% context.
argument-hint: "[what was solved]"
---

# Arkived Compound Command

## Purpose

Document solved problems as reusable knowledge. This command captures patterns, learnings, and solutions for future reference.

**Auto-triggers with**: `/arkived:insights` (which runs both `/insights` + compound)

## Invocation

The user wants to compound knowledge about: **$ARGUMENTS**

## Auto-Trigger Behavior

### When Compound Runs Automatically

1. **Via `/arkived:insights`**: When `/arkived:insights` runs, it calls compound automatically
2. **Post-Workflow**: After `/arkived:work` completes successfully
3. **Context Threshold**: PreCompact hook at 5% context remaining → runs `/arkived:insights` (which runs both `/insights` + compound)

### Context Threshold Auto-Trigger (5%)

When the PreCompact hook detects context at 5% or lower:
1. It creates marker file `.arkived_insights_pending`
2. On next session start or command execution, `/arkived:insights` runs
3. `/arkived:insights` runs `/insights` (usage report) then `/arkived:compound` (knowledge capture)
4. Both commands execute automatically without user intervention

### Marker Files

The system creates a single marker file:
- `.claude/memory/.arkived_insights_pending` → Run `/arkived:insights` (which runs both usage report + compound)

## Process

### 1. Identify What Was Solved

- What problem did you solve?
- What approach did you take?
- What patterns emerged?
- What would you do differently?

### 2. Capture to Memory System

**Patterns** (`.claude/memory/patterns/`):
```json
{
  "pattern_id": "uuid",
  "name": "pattern-name",
  "category": "frontend|backend|design|architecture",
  "context": "when to use",
  "implementation": "how to implement",
  "example": "code example",
  "success_rate": 0.95,
  "source_files": ["file1.tsx"],
  "extracted_at": "2026-02-10T12:00:00Z"
}
```

**Learnings** (`.claude/memory/learnings/`):
```json
{
  "learning_id": "uuid",
  "type": "success|failure|insight|anti-pattern",
  "title": "Brief title",
  "context": "What we were trying to do",
  "what_happened": "What actually happened",
  "why": "Root cause analysis",
  "action": "What to do in the future",
  "confidence": "high|medium|low",
  "extracted_at": "2026-02-10T12:00:00Z"
}
```

**Decisions** (`.claude/memory/decisions/`):
```json
{
  "decision_id": "uuid",
  "decision": "what was decided",
  "context": "why",
  "consequences": ["expected outcomes"],
  "status": "accepted|pending|rejected",
  "date": "2026-02-10",
  "reversibility": "high|medium|low"
}
```

### 3. Update Knowledge Graph

- Link related entities
- Document relationships
- Tag with technologies
- Update temporal facts

### 4. Clean Up Marker Files

Remove `.arkived_insights_pending` after successful capture.

## Integration with `/arkived:insights`

When the context threshold (5%) triggers auto-execution:
1. `/arkived:insights` runs - it calls `/insights` (usage report) then `/arkived:compound` (knowledge capture)
2. Both update their respective knowledge stores
3. Marker file is cleaned up

**Execution Order**:
```
Context hits 5%
    ↓
PreCompact hook creates marker
    ↓
Next session/command triggers:
    ↓
/arkived:insights
    ↓
Run /insights (built-in usage report)
    ↓
Run /arkived:compound (knowledge capture)
    ↓
Update memory + knowledge graph
    ↓
Clean up marker
```

**What Each Component Does**:
- `/insights` - Claude Code built-in that analyzes your usage patterns, session history, and provides insights report
- `/arkived:compound` - Custom command that extracts patterns/learnings and saves to `.claude/memory/`

## Arkived-Specific Patterns

**Frontend Patterns:**
- Index card containers
- Technical stamp callouts
- LaTeX rendering patterns
- Animation patterns with Framer Motion
- Error boundary patterns

**Backend Patterns:**
- D1 query patterns
- Hono middleware patterns
- Auth flow patterns
- API response structures

**Design Patterns:**
- Color token usage
- Typography hierarchy
- Component composition
- Responsive breakpoints

## Solutions Directory

Also document in `docs/solutions/`:
```
docs/solutions/
├── performance-issues/
├── debugging-patterns/
├── configuration-fixes/
├── integration-issues/
└── deployment-issues/
```

Each solution file should have YAML frontmatter:
```yaml
---
title: "Solution Title"
category: performance-issues
tags: [react, performance]
module: ComponentName
date: 2026-02-10
---
```

## Output

Confirm what was captured:
- ✅ Patterns documented: N
- ✅ Learnings recorded: N
- ✅ Decisions archived: N
- ✅ Knowledge graph updated
- ✅ Marker files cleaned up

## Manual Override

To run compound without insights:
```bash
/arkived:compound "what was solved"
```

To prevent auto-trigger (create this file):
```bash
touch .claude/memory/.skip_auto_compound
```
