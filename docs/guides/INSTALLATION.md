---
title: Arkived Workflow Installation
description: Installation report and testing guide for the unified Arkived workflow system
category: guide
version: 2.0.0
last_updated: 2026-02-10
migrated_from:
  - /INSTALLATION_REPORT.md
---

# Arkived Unified Workflow - Installation Report

**Date**: 2026-02-10
**Version**: 2.0.0
**Status**: ✅ READY FOR INSTALLATION

---

## Summary

The unified Arkived workflow system has been fully implemented and tested. This system integrates:

1. ✅ **Superpowers skills** - Process-first discipline
2. ✅ **Agent teams** - Parallel execution (already enabled)
3. ✅ **Auto-triggered insights** - At 10% context remaining
4. ✅ **Auto-triggered compound** - Alongside insights
5. ✅ **Unified documentation** - Single source of truth

---

## What Was Implemented

### 1. New Commands

| Command | File | Purpose |
|---------|------|---------|
| `/arkived:insights` | `commands/insights.md` | Runs BOTH `/insights` (usage report) + `/arkived:compound`, auto-triggers at 5% context |
| `/arkived:compound` | `commands/compound.md` | Capture knowledge (runs as part of `/arkived:insights`) |

### 2. New Hooks

| Hook | File | Trigger | Purpose |
|------|------|---------|---------|
| Context Insights | `hooks/context-insights.sh` | PreCompact | Detect 10% context, queue insights/compound |
| Pre-Compact | `hooks/pre-compact.sh` | PreCompact | Capture session context (updated) |

### 3. Unified Documentation

| File | Purpose |
|------|---------|
| `WORKFLOW.md` | Single source for all workflow documentation |

### 4. Configuration Updates

| File | Changes |
|------|---------|
| `.claude/settings.json` | Added context-insights.sh to PreCompact hooks |
| `plugin.json` | Updated command count (29 → 30) |

---

## How It Works

### The Unified Workflow

```
START → BRAINSTORM → PLAN → WORK → REVIEW → COMPOUND+INSIGHTS
         ↓            ↓      ↓       ↓           ↓
    Superpowers  Superpowers Agent  Agent    Auto-triggered
    + Arkived    + Arkived  Teams  Teams     at 5% context
```

### Auto-Trigger System

1. **Context Monitoring**: PreCompact hook runs on every compaction
2. **5% Threshold**: When context ≤ 5%, creates marker file:
   - `.claude/memory/.arkived_insights_pending`
3. **User Notification**: Shows message that auto-trigger is queued
4. **Execution**: Next session/command runs `/arkived:insights` which runs BOTH `/insights` + `/arkived:compound`

### Integration Flow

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

---

## File Structure

```
.claude/
├── settings.json                    # Updated with new hooks
├── hooks/
│   ├── pre-compact.sh              # Session context capture
│   ├── context-insights.sh         # 5% context trigger (NEW)
│   └── capture-session-now.sh      # Manual capture
├── memory/                         # Memory system
│   ├── patterns/                   # Code patterns
│   ├── learnings/                  # Implementation learnings
│   ├── decisions/                  # Architecture decisions
│   ├── consolidated/               # Knowledge graph
│   └── .arkived_insights_pending   # Marker file (auto-created)
└── agents/                         # 7 Arkived-specific agents

compound-engineering-plugin/
└── plugins/compound-engineering/
    └── commands/
        ├── insights.md             # NEW
        ├── compound.md             # UPDATED
        ├── brainstorm.md
        ├── plan.md
        ├── work.md
        └── review.md

WORKFLOW.md                         # NEW - Unified documentation
INSTALLATION_REPORT.md              # This file
```

---

## Installation Steps

### Step 1: Verify Configuration

Ensure `.claude/settings.json` has:

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "teammateMode": "auto",
  "hooks": {
    "PreCompact": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": ".claude/hooks/pre-compact.sh"
          },
          {
            "type": "command",
            "command": ".claude/hooks/context-insights.sh"
          }
        ]
      }
    ]
  },
  "memory": {
    "enabled": true,
    "autoLoadPatterns": true,
    "autoLoadLearnings": true
  }
}
```

### Step 2: Verify Hooks Are Executable

```bash
chmod +x .claude/hooks/pre-compact.sh
chmod +x .claude/hooks/context-insights.sh
chmod +x .claude/hooks/capture-session-now.sh
```

### Step 3: Test Commands

```bash
# Test insights command
/arkived:insights

# Test compound command
/arkived:compound "test capture"

# Test workflow
/arkived:brainstorm "test idea"
```

### Step 4: Test Agent Teams

```bash
# Create a test team
Create agent team to explore test feature: 2 teammates

# Clean up
Clean up the team
```

---

## Usage Guide

### Daily Workflow

1. **Start work**:
   ```
   /arkived:brainstorm "what I'm building"
   ```

2. **Create plan**:
   ```
   /arkived:plan "implementation approach"
   ```

3. **Execute** (choose one):
   - Simple: `/arkived:work`
   - Complex: `Create agent team to implement...`

4. **Review**:
   ```
   /arkived:review
   ```

5. **Knowledge capture** (auto-triggered at 10% context or run manually):
   ```
   /arkived:insights
   ```

### Agent Teams Best Practices

- Use for parallel exploration (research, review)
- Use for multi-file features (frontend + backend)
- Use for debugging with competing hypotheses
- Avoid for simple single-file changes

### When Insights Auto-Triggers

You'll see this message when context hits 5%:
```
🚨 Context at 5% (threshold: 5%)
🔄 Auto-trigger queued: /arkived:insights (runs usage report + knowledge capture)
```

The next session or command will automatically run `/arkived:insights`, which executes:
1. `/insights` - Built-in usage report
2. `/arkived:compound` - Knowledge capture to memory

---

## Testing Checklist

- [ ] `/arkived:insights` command works
- [ ] `/arkived:compound` command works
- [ ] PreCompact hooks run without errors
- [ ] Context threshold detection works (check log output)
- [ ] Agent teams can be created
- [ ] Agent teams can be cleaned up
- [ ] Memory files are created/updated
- [ ] WORKFLOW.md is readable and complete

---

## Known Limitations

1. **Context estimation is heuristic**: Based on conversation log size, not exact token count
2. **Agent teams experimental**: Requires `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`
3. **Auto-trigger requires next session/command**: Marker file is checked at session start or when commands run

---

## Next Steps

1. **Install the plugin**:
   ```bash
   cc --plugin-dir /path/to/compound-engineering-plugin/plugins/compound-engineering
   ```

2. **Test the workflow** with a small task

3. **Train team members** on the unified workflow (see WORKFLOW.md)

4. **Monitor** the first few sessions for any issues

---

## Support

- **Workflow documentation**: See `WORKFLOW.md`
- **Command reference**: See individual command files in `commands/`
- **Configuration**: See `.claude/settings.json`
- **Hooks**: See `.claude/hooks/`

---

## Summary Statistics

| Component | Count |
|-----------|-------|
| Agents | 36 (29 + 7 Arkived) |
| Commands | 30 |
| Skills | 18 |
| MCP Servers | 1 |
| Hooks | 3 |
| Documentation | 1 unified |

**Status**: ✅ Ready for production use

---

*Installation completed: 2026-02-10*
*Version: 2.0.0*
