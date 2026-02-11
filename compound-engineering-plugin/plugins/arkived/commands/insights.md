---
name: arkived-insights
description: Run usage report AND capture knowledge to memory. Auto-triggers at 5% context remaining.
argument-hint: "[optional session focus]"
---

# Arkived Insights Command

## Purpose

Runs the complete insights workflow in one command:
1. **Built-in `/insights`** - Generates usage report analyzing your Claude Code sessions
2. **`/arkived:compound`** - Captures patterns, learnings, and decisions to memory

## When This Runs

1. **Manual invocation**: User runs `/arkived:insights`
2. **Auto-trigger**: PreCompact hook detects 5% or less context remaining
3. **Post-workflow**: After `/arkived:work` completes successfully

## Execution Flow

```
/arkived:insights
    ↓
Run /insights (built-in usage report)
    ↓
Run /arkived:compound (knowledge capture)
    ↓
Update memory systems
    ↓
Clean up marker files
```

## What Each Component Does

### 1. Built-in `/insights` (Usage Report)
- Analyzes your Claude Code session history
- Identifies patterns in your workflow
- Shows what's working and what's hindering you
- Provides actionable suggestions

### 2. `/arkived:compound` (Knowledge Capture)
- Extracts patterns from recent work
- Captures learnings (successes, failures, insights)
- Documents architecture decisions
- Updates knowledge graph

## Auto-Trigger at 5% Context

When the PreCompact hook detects context at 5% or lower:
1. Creates marker file `.claude/memory/.insights_pending`
2. On next session start, automatically runs `/arkived:insights`
3. Both usage report AND knowledge capture execute
4. Marker file is cleaned up

## Output

Confirms both operations completed:
- ✅ Usage report generated
- ✅ Patterns extracted: N
- ✅ Learnings captured: N
- ✅ Knowledge graph updated
- ✅ Ready for next session

## Memory Locations

- Patterns: `.claude/memory/patterns/component_patterns.json`
- Learnings: `.claude/memory/learnings/implementation_learnings.json`
- Knowledge Graph: `.claude/memory/consolidated/knowledge_graph.json`
- Usage Reports: `.claude/usage-data/report.html`
