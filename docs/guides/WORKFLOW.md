---
title: Arkived Development Workflow
description: Unified workflow guide for Arkived development with Claude Code
category: guide
version: 2.0.0
last_updated: 2026-02-10
migrated_from:
  - /WORKFLOW.md
  - /WORKFLOW_GUIDE.md
---

# Arkived Development Workflow

**Version**: 2.0.0
**Last Updated**: 2026-02-10
**Status**: Production Ready

---

## Overview

This is the single, unified workflow for all Arkived development work. It integrates:
- **Superpowers skills** (process-first discipline)
- **Agent teams** (parallel execution)
- **Arkived commands** (project-specific tooling)
- **Auto-triggered insights** (knowledge capture)

**All other workflow documentation is deprecated.**

---

## Philosophy: Reality Over Hype

> **Critical Principle**: Always tell the reality.
>
> - If something will take 3 days, say 3 days
> - If a feature is complex, explain the complexity
> - If there's a risk of failure, flag it early
> - If you're uncertain, say "I'm uncertain" and explain why
> - Never say "this will be easy" unless it truly is

**Hallucination Prevention**: Every claim must be verifiable. Every plan must have exit criteria. Every feature must have a "done" definition before starting.

---

## The Unified Workflow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ARKIVED WORKFLOW v2.0                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   START ──→ BRAINSTORM ──→ PLAN ──→ WORK ──→ REVIEW ──→ COMPOUND      │
│                ↓              ↓         ↓         ↓           ↓         │
│           Superpowers    Superpowers  Agent    Agent     Insights     │
│           + Arkived      + Arkived   Teams    Teams      + Compound   │
│                                                                         │
│   Auto-triggers:                                                        │
│   • Insights at 10% context remaining                                   │
│   • Compound after successful work completion                           │
│   • Pattern extraction on file modifications                            │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Brainstorm (Superpowers + Arkived)

**When**: Starting new features, ambiguous requirements, exploring ideas
**Command**: `/arkived:brainstorm` or `/superpowers:brainstorming`

Both skills render in sync:
1. **Superpowers**: Structured exploration, requirement analysis
2. **Arkived**: Project-specific context, pattern suggestions

**Process**:
```bash
# Single command triggers both
/arkived:brainstorm "Feature idea or problem statement"

# Or with agent teams for complex exploration
Create agent team to brainstorm: 3 teammates exploring different angles
```

**Output**: Clarified requirements, approach options, decision points

---

## Phase 2: Plan (Superpowers + Arkived)

**When**: Requirements clear, need implementation plan
**Command**: `/arkived:plan [description]`

**Process**:
1. Superpowers `writing-plans` creates structured plan
2. Arkived adds project-specific considerations
3. Agent teams can parallelize plan research

**With Agent Teams**:
```
Create agent team to plan this feature:
- Architect teammate: Design the technical approach
- UX teammate: Plan the user experience
- Risk analyst teammate: Identify edge cases and mitigation
```

**Output**: Implementation plan with tasks, dependencies, estimates

---

## Phase 3: Work (Agent Teams + Arkived)

**When**: Plan exists, ready to build
**Command**: `/arkived:work` or agent teams

**Option A: Single Session (Simple Work)**
```bash
/arkived:work
```

**Option B: Agent Teams (Complex Work)**
```
Create agent team to implement this plan:
- Frontend teammate: Build UI components
- Backend teammate: Implement API endpoints
- Integration teammate: Connect frontend to backend
```

**Auto-triggers During Work**:
- Pattern extraction on file saves
- Type checking on TypeScript edits
- Insights when context hits 10%

---

## Phase 4: Review (Agent Teams + Arkived)

**When**: Implementation complete, need quality check
**Command**: `/arkived:review` or agent teams

**With Agent Teams (Recommended)**:
```
Create agent team to review this PR:
- Security reviewer: Check auth, data handling
- Performance reviewer: Analyze bundle, rendering
- Design reviewer: Verify UI/UX consistency
```

**Output**: Review findings, recommendations, approval/block decision

---

## Phase 5: Compound + Insights (Auto-triggered)

**When**: Work completes OR context at 10%
**Commands**: `/arkived:compound` and `/arkived:insights`

**Auto-triggers**:
1. **Post-workflow**: After `/arkived:work` completes
2. **Context threshold**: PreCompact hook at 10% remaining
3. **Manual**: User runs commands directly

**What Gets Captured**:
- **Patterns**: Reusable code patterns with success rates
- **Learnings**: Successes, failures, insights, anti-patterns
- **Decisions**: Architecture decisions with context
- **Knowledge Graph**: Entity relationships, temporal facts

**Memory Locations**:
- Patterns: `.claude/memory/patterns/`
- Learnings: `.claude/memory/learnings/`
- Decisions: `.claude/memory/decisions/`
- Knowledge Graph: `.claude/memory/consolidated/`

---

## Agent Teams Integration

### When to Use Agent Teams

| Scenario | Recommendation |
|----------|----------------|
| Research/exploration | ✅ 3+ teammates, different angles |
| New feature (multi-file) | ✅ Frontend + Backend + Integration |
| Code review | ✅ Security + Performance + Design |
| Debugging | ✅ Competing hypotheses approach |
| Simple bug fix | ❌ Single session |
| Single file change | ❌ Single session |

### Agent Team Workflow

```
1. CREATE TEAM
   "Create agent team to [task]"

2. ASSIGN ROLES
   - Teammate 1: [Specific role]
   - Teammate 2: [Specific role]
   - Teammate 3: [Specific role]

3. COORDINATE
   - Lead manages shared task list
   - Teammates self-claim tasks
   - Direct messaging between teammates

4. SYNTHESIZE
   - Lead aggregates findings
   - Resolves conflicts
   - Produces final output

5. CLEANUP
   "Clean up the team"
```

### Display Modes

- **In-process** (default): Shift+Up/Down to switch teammates
- **Split panes** (tmux/iTerm2): Each teammate in separate pane

---

## Auto-Trigger System

### PreCompact Hook (Context-Aware)

**Triggers at 5% context remaining**:
1. Runs `.claude/hooks/pre-compact.sh`
2. Runs `.claude/hooks/context-insights.sh`
3. Creates `.arkived_insights_pending` marker

**User Notification**:
```
🚨 Context at 5% (threshold: 5%)
🔄 Auto-trigger queued: /arkived:insights (runs usage report + knowledge capture)
```

### Post-Tool-Use Hooks

**On Edit/Write**:
- TypeScript type checking (`.tsx` files)
- Pattern extraction to memory
- Protected file warnings (`.env`, lock files)

---

## Command Reference

### Core Workflow Commands

| Command | Phase | Purpose |
|---------|-------|---------|
| `/arkived:brainstorm` | 1 | Explore ideas, clarify requirements |
| `/arkived:plan [desc]` | 2 | Create implementation plan |
| `/arkived:work` | 3 | Execute plan |
| `/arkived:review` | 4 | Quality review |
| `/arkived:compound` | 5 | Capture knowledge (auto-runs with `/arkived:insights`) |
| `/arkived:insights` | 5 | Run usage report + compound together |

### Agent Team Commands

| Command | Purpose |
|---------|---------|
| `Create agent team to [task]` | Spawn parallel teammates |
| `Clean up the team` | Shutdown and cleanup |
| Shift+Up/Down | Switch between teammates |
| Ctrl+T | Toggle task list |

### Utility Commands

| Command | Purpose |
|---------|---------|
| `/arkived:deepen-plan [file]` | Enhance plan with research |
| `/arkived:triage` | Assess issue complexity |
| `/arkived:lfg` | Quick start (brainstorm → plan → work) |
| `/arkived:slfg` | Super LFG (with agent teams) |

---

## Skill Invocation Guide

### Design & UI

| Skill | When to Use | Example |
|-------|-------------|---------|
| `@frontend-design` | Creating new components/pages | "Create a landing page for the new course" |
| `@design-reviewer` | UI looks off or inconsistent | "Review the QuestionCard component for design issues" |

### Code Quality

| Skill | When to Use | Example |
|-------|-------------|---------|
| `@code-simplifier` | Code feels messy or complex | "Simplify the PatternWorkbench component" |
| `@performance-guardian` | Slow performance suspected | "Optimize the scroll animations" |
| `@latex-validator` | Math not rendering correctly | "Fix the LaTeX in solution steps" |

### Planning & Architecture

| Skill | When to Use | Example |
|-------|-------------|---------|
| `@superpowers:brainstorming` | Ambiguous feature requirements | "Explore approaches for gamification" |
| `@superpowers:writing-plans` | Need detailed implementation plan | "Create plan for the credit system" |
| `@superpowers:subagent-driven-development` | Complex multi-file feature | "Implement the profile page with subagents" |

### Specialized

| Skill | When to Use | Example |
|-------|-------------|---------|
| `@mass-change` | Refactor across many files | "Rename all 'variant' props to 'intent'" |
| `@docs-maintainer` | Docs out of sync with code | "Update documentation for API changes" |

---

## Memory System Integration

### Automatic Capture

| Trigger | What Gets Captured | Where |
|---------|-------------------|-------|
| File edit | Code patterns | `.claude/memory/patterns/` |
| Task complete | Implementation learning | `.claude/memory/learnings/` |
| Decision made | Architecture decision | `.claude/memory/decisions/` |
| Context 10% | Session insights | `.claude/memory/compactions/` |
| Post-workflow | Compound knowledge | All memory layers |

### Retrieval

Memory is automatically loaded at session start:
1. Patterns injected into context
2. Learnings displayed in relevance order
3. Decisions shown for related work
4. Knowledge graph queried for relationships

### Manual Capture

To explicitly save knowledge:
```
"/workflows:compound"
```

Documents a solved problem for future sessions.

---

## Premium Feature Development

### The "Craftsman's Codex" Standard

Every premium feature must have:

1. **Visual Polish**
   - Animations (Framer Motion or GSAP)
   - Micro-interactions (hover states, transitions)
   - Consistent design tokens (Engineering Library aesthetic)
   - No jank, no FOUC, no layout shifts

2. **Interaction Design**
   - Clear feedback for user actions
   - Progressive disclosure (don't overwhelm)
   - Error states designed, not just "Error occurred"
   - Loading states that feel intentional

3. **Performance**
   - < 100ms response to interaction
   - Lazy loading for below-fold content
   - GPU-accelerated animations
   - No unnecessary re-renders

4. **Accessibility**
   - Keyboard navigation
   - Screen reader support
   - Reduced motion respected
   - Color contrast compliant

### Development Checklist

Before calling a feature "done":

- [ ] TypeScript strict mode passes
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Animations smooth (60fps)
- [ ] Error boundaries in place
- [ ] Loading states implemented
- [ ] Edge cases handled
- [ ] Memory leak check (useEffect cleanup)

---

## Configuration

### Required Settings (`.claude/settings.json`)

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "teammateMode": "auto",
  "memory": {
    "enabled": true,
    "persistenceLayer": "file-system",
    "memoryPath": ".claude/memory",
    "autoLoadPatterns": true,
    "autoLoadLearnings": true
  },
  "learning": {
    "autoCapturePatterns": true,
    "captureSuccessfulImplementations": true,
    "captureFailedAttempts": true
  }
}
```

### Hooks Configuration

PreCompact hooks (run automatically):
- `.claude/hooks/pre-compact.sh` - Session context capture
- `.claude/hooks/context-insights.sh` - 10% context trigger

---

## Best Practices

### 1. Always Start with Brainstorm

Even for "simple" tasks. The 2-minute investment prevents rework.

### 2. Use Agent Teams for Parallel Work

If you find yourself saying "I need to check...", spawn teammates.

### 3. Let Insights Run Automatically

Don't manually trigger `/arkived:insights` unless urgent. The 10% trigger handles it.

### 4. Review with Multiple Lenses

Security + Performance + Design = Comprehensive review.

### 5. Compound After Every Significant Session

The knowledge you capture compounds across sessions.

---

## Session Types

### Type 1: Exploratory (Brainstorm → Plan)

**Use when**: You have an idea but need to figure out the approach

**Duration**: 30-60 minutes

**Output**: Design document

### Type 2: Implementation (Plan → Work)

**Use when**: You know what you want built

**Duration**: 1-4 hours (with checkpoints)

**Output**: Working code

### Type 3: Review (Review → Fix)

**Use when**: Code exists but needs improvement

**Duration**: 30-90 minutes

**Output**: Review report + fixes

### Type 4: Autonomous (/lfg)

**Use when**: You want minimal involvement

**Duration**: Hours to days (with checkpoints)

**Output**: Full implementation

---

## Troubleshooting

### Agent Teams Not Appearing

- Check `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` in settings
- In-process mode: Press Shift+Down to cycle teammates
- Split panes: Ensure tmux installed (`which tmux`)

### Insights Not Triggering

- Check `.claude/hooks/context-insights.sh` exists and is executable
- Verify PreCompact hooks in settings.json
- Manual trigger: `/arkived:insights`

### Memory Not Loading

- Check `.claude/memory/` directory exists
- Verify `memory.enabled: true` in settings
- Check file permissions

### Skills Not Triggering

- Check `.claude/settings.json` loaded
- Verify agent config in `subagents`
- Context lost: Check `last_session_context.md` exists

---

## Migration from Old Workflows

### Deprecated Commands

| Old | New |
|-----|-----|
| `/workflows:brainstorm` | `/arkived:brainstorm` |
| `/workflows:plan` | `/arkived:plan` |
| `/workflows:work` | `/arkived:work` or agent teams |
| `/workflows:review` | `/arkived:review` or agent teams |
| `/workflows:compound` | `/arkived:compound` (auto-triggered) |

### Deprecated Documentation

All other workflow docs are replaced by this file:
- `docs/workflows/*.md` → Use this file
- `CLAUDE.md` workflow sections → Use this file
- Plugin workflow docs → Use this file

---

## Summary

**One workflow to rule them all:**

1. **Brainstorm** → Superpowers + Arkived
2. **Plan** → Superpowers + Arkived
3. **Work** → Agent teams (parallel) or single session
4. **Review** → Agent teams (multiple lenses)
5. **Compound** → Auto-triggered insights + knowledge capture

**Everything else is automatic.**

---

*For implementation details, see source in:*
- `.claude/settings.json`
- `.claude/hooks/`
- `compound-engineering-plugin/plugins/compound-engineering/commands/`
