---
name: arkived-workflow
description: Arkived custom workflow system extending compound-engineering with project-specific tools and context
---

# Arkived Workflow

**Your personalized compound-engineering workflow.**

This skill extends compound-engineering's meta-system power with Arkived's specific tools, context, and conventions.

## Philosophy

Compound-engineering generates better systems. Arkived-workflow makes those systems **yours**.

- Your skills (`@frontend-design`, `@superpowers:*`)
- Your agents (`design-reviewer`, `performance-guardian`, `latex-validator`)
- Your memory (patterns, learnings, decisions)
- Your design system (Engineering Library)
- Your tech stack (React 19, TypeScript, Tailwind, GSAP, Framer Motion)

## Commands

| Command | Purpose | Equivalent |
|---------|---------|------------|
| `/arkived:brainstorm` | Explore with Arkived context | `/workflows:brainstorm` + your memory |
| `/arkived:plan` | Plan with Arkived conventions | `/workflows:plan` + your patterns |
| `/arkived:work` | Build with your tools | `/workflows:work` + your agents |
| `/arkived:review` | Review with your standards | `/workflows:review` + your agents |
| `/arkived:compound` | Capture to your memory | `/workflows:compound` + your knowledge graph |
| `/arkived:full` | Complete pipeline | All phases with checkpoints |

## How It Works

### Phase 1: Brainstorm (`/arkived:brainstorm`)

**Loads before starting:**
- `.claude/memory/patterns/` - Past successful designs
- `.claude/memory/learnings/` - What worked, what failed
- `CLAUDE.md` - Engineering Library aesthetic
- `docs/plans/` - Previous design docs

**Uses:**
- `@superpowers:brainstorming` - Structured exploration
- `@memory-systems` - Retrieve relevant patterns

**Output:**
- `docs/plans/YYYY-MM-DD-brainstorm-{topic}.md`
- Captured to memory as pattern

### Phase 2: Plan (`/arkived:plan`)

**Checks:**
- Similar past work in memory
- Technical constraints from learnings
- Design system compliance

**Uses:**
- `@superpowers:writing-plans` - Detailed planning
- `@vercel-react-best-practices` - Performance patterns

**Enforces:**
- TypeScript strict mode
- Engineering Library design tokens
- Component patterns from memory

**Output:**
- `docs/plans/YYYY-MM-DD-plan-{feature}.md`
- Dependency graph
- Parallel execution groups

### Phase 3: Work (`/arkived:work`)

**Your tools:**
- `@frontend-design` - Components with your aesthetic
- `@vercel-react-best-practices` - Optimized code
- `@superpowers:subagent-driven-development` - Parallel execution

**Your agents (parallel):**
- `design-reviewer` - UI consistency
- `performance-guardian` - Speed optimization
- `latex-validator` - Math content (if applicable)

**Checkpoints:**
1. After component structure
2. After styling
3. After animations
4. Before completion

**Auto-runs:**
- TypeScript check on edit
- Pattern capture on success

### Phase 4: Review (`/arkived:review`)

**Multi-agent review:**
- `design-reviewer` - Design system compliance
- `performance-guardian` - 60fps, no jank
- `latex-validator` - Math rendering (if applicable)

**Checks:**
- [ ] Engineering Library aesthetic
- [ ] Animation performance
- [ ] Accessibility
- [ ] TypeScript strict
- [ ] Memory leak prevention

### Phase 5: Compound (`/arkived:compound`)

**Captures to your memory:**
- Patterns discovered
- Decisions made
- Learnings (success/failure)
- Knowledge graph updates

**Creates:**
- Pattern entry in `.claude/memory/patterns/`
- Learning entry in `.claude/memory/learnings/`
- Decision record in `.claude/memory/decisions/`

## Auto-Triggers

Just like compound-engineering, but Arkified:

| You Say | Triggers |
|---------|----------|
| "brainstorm" | `/arkived:brainstorm` |
| "plan feature" | `/arkived:plan` |
| "build this" | `/arkived:work` |
| "review code" | `/arkived:review` |
| "capture this" | `/arkived:compound` |

## Differences from Compound-Engineering

| Aspect | Compound-Engineering | Arkived-Workflow |
|--------|---------------------|------------------|
| Skills | Generic/bundled | Your skills with context |
| Agents | Built-in 29 agents | Your 6 custom agents |
| Memory | Generic | Your project memory |
| Design | None specified | Engineering Library |
| Checkpoints | Standard | Arkived-specific |
| Output | Generic docs | Arkived conventions |

## Usage Example

```
You: "I want to add a streak system"

Claude: [Auto-triggers /arkived:brainstorm]
       [Loads your memory: gamification patterns]
       [Uses @superpowers:brainstorming]

Claude: "Here are 3 approaches based on your Project patterns..."

You: "Approach 2 looks good"

Claude: [Auto-suggests /arkived:plan]

You: "Create the plan"

Claude: [/arkived:plan with your conventions]
       [Checks similar work in memory]
       [Outputs to docs/plans/]

You: "/arkived:work"

Claude: [Executes with your agents]
       [design-reviewer checks UI]
       [performance-guardian checks speed]
       [Checkpoints for approval]

Claude: "/arkived:compound"

Claude: [Captures to your memory]
       [Updates knowledge graph]
```

## Integration with Compound-Engineering

This doesn't replace compound-engineering. It **extends** it:

- Use `/workflows:brainstorm` for generic exploration
- Use `/arkived:brainstorm` for Arkived-specific work
- Both can run in the same project
- `/arkived:full` runs the complete Arkified pipeline

## Configuration

Your workflow config: `.claude/workflows/arkived-workflow.json`

Modify to add:
- New phases
- Custom agents
- Additional skills
- Project-specific checkpoints

## Self-Improvement

The workflow improves itself:

1. **Pattern Recognition** - Successful implementations become templates
2. **Learning Capture** - Failures documented to prevent repeats
3. **Agent Tuning** - Review feedback improves agent prompts
4. **Workflow Evolution** - `/workflows:compound` captures workflow improvements

## Remember

This is **your** system. It learns from:
- Every component you build
- Every decision you make
- Every success and failure
- Every pattern you establish

The more you use it, the more Arkified it becomes.
