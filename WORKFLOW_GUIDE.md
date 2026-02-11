# Arkived Development Workflow Guide

**How to work effectively with Claude Code on this project**

---

## Philosophy: Reality Over Hype

> **Critical Principle**: I hate overpromising and underdelivering. Always tell me the reality.
>
> - If something will take 3 days, say 3 days
> - If a feature is complex, explain the complexity
> - If there's a risk of failure, flag it early
> - If you're uncertain, say "I'm uncertain" and explain why
> - Never say "this will be easy" unless it truly is

**Hallucination Prevention**: Every claim must be verifiable. Every plan must have exit criteria. Every feature must have a "done" definition before starting.

---

## Session Startup Protocol

### Step 1: Context Load (Automatic)
On session start, Claude will:
1. Load `.claude/memory/last_session_context.md`
2. Run `skill-router` agent to classify your intent
3. Check for doc drift from previous sessions
4. Announce available workflows

**You don't need to do anything** - just start typing your goal.

### Step 2: State Your Goal (Natural Language)

**Good examples** (triggers auto-routing):
```
"I want to brainstorm a new practice mode feature"
"Plan the implementation of a credit system"
"Create a QuestionCard component"
"Fix all the scroll issues on the landing page"
"Review the PatternWorkbench code"
"Update the documentation for the API"
```

**Claude will auto-detect** and route to appropriate workflow.

---

## Workflow Selection Guide

### Scenario A: New Feature (Ambiguous Requirements)

**Your input**: "I want to add a streak system for daily practice"

**Auto-triggers**: `/workflows:brainstorm`

**What happens**:
1. Socratic exploration of the feature
2. 2-3 approaches presented with trade-offs
3. Design decisions made with your input
4. Output: Design document in `docs/plans/`

**Next step**: Review design → `/workflows:plan` → `/workflows:work`

### Scenario B: Clear Feature (Ready to Build)

**Your input**: "Implement the credit system as designed in the PRD"

**Auto-triggers**: `/workflows:plan`

**What happens**:
1. Detailed implementation plan created
2. Tasks with dependencies mapped
3. Parallel execution groups identified
4. Output: `docs/plans/YYYY-MM-DD-feature.md`

**Next step**: Review plan → `/workflows:work`

### Scenario C: Execute Existing Plan

**Your input**: "Execute the plan for the profile page"

**Auto-triggers**: `/workflows:work`

**What happens**:
1. Load plan from `docs/plans/`
2. Execute tasks in dependency order
3. Use parallel agents where possible
4. Report progress between batches

**You**: Review and approve each batch

### Scenario D: Code Review

**Your input**: "Review the PatternWorkbench implementation"

**Auto-triggers**: `/workflows:review`

**What happens**:
1. Multi-agent review (design-reviewer, performance-guardian, etc.)
2. Issues categorized by severity
3. Specific fixes suggested
4. Output: Review report with action items

### Scenario E: Autonomous Mode (Ralph Loop)

**Your input**: "/lfg" or "Run full autonomous workflow"

**What happens**:
1. Compound-engineering runs full pipeline:
   - Brainstorm (if needed)
   - Plan
   - Work (with parallel agents)
   - Review
   - Compound (capture knowledge)
2. You get checkpoints for approval
3. Agents work autonomously between checkpoints

**Use when**: You trust the direction and want minimal interruption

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

## Compound-Engineering Workflow Integration

### Full Autonomous Pipeline (`/lfg`)

```
You: "/lfg Implement a practice mode with spaced repetition"

Claude:
1. Brainstorm → Design doc created
2. [Checkpoint: Review design?]
3. Plan → Implementation plan created
4. [Checkpoint: Approve plan?]
5. Work → Agents implement in parallel
6. Review → Multi-agent code review
7. Compound → Knowledge captured to memory
```

**You'll approve at each checkpoint.**

### Swarm Mode (`/slfg`)

Same as `/lfg` but agents work in parallel swarm:
- Faster execution
- More agents active simultaneously
- Use for large features

### Deepen Plan (`/deepen-plan`)

When a plan needs more detail:
```
"/deepen-plan docs/plans/my-feature.md"
```

Spawns parallel research agents for each section.

### Document Review (`/workflows:document-review`)

Before implementing, review the design:
```
"/workflows:document-review docs/plans/feature-design.md"
```

Catches issues before code is written.

---

## Memory & Self-Improvement

### Automatic Capture

The system captures without you doing anything:
- **Patterns**: Successful component implementations
- **Learnings**: What worked, what failed
- **Decisions**: Architecture decisions with context
- **Workflows**: How this session went

### Manual Capture

To explicitly save knowledge:
```
"/workflows:compound"
```

Documents a solved problem for future sessions.

### Before Starting Similar Work

Claude checks:
1. `patterns/` - Has this been done before?
2. `learnings/` - What failed last time?
3. `decisions/` - What was decided?

**You benefit** from accumulated project knowledge.

---

## Quality Assurance Checkpoints

### Before Any Code Change

Claude runs:
1. **Skill Router** - Is this the right approach?
2. **Memory Check** - Have we done this before?
3. **Context7 Query** - API documentation (if needed)

### After Code Changes

Auto-run via hooks:
1. **TypeScript check** - No type errors
2. **Lint check** - Code style compliance
3. **Pattern extraction** - Save successful patterns

### Before Marking Complete

Manual verification:
1. **Design review** - Does it match the aesthetic?
2. **Performance check** - No jank, fast loading
3. **Accessibility check** - Keyboard, screen reader
4. **Mobile check** - Responsive layout

---

## Communication Style

### What I Need From You

**Tell me**:
- The goal (what success looks like)
- Constraints (time, tech, design system)
- Priorities (speed vs. quality vs. scope)
- Context (what you've tried, what's failed)

**Don't**:
- Ask "what should I do?" without context
- Request features without explaining why
- Expect mind-reading

### What I'll Tell You

**Always**:
- The realistic scope and timeline
- Trade-offs between approaches
- Risks and unknowns
- When I'm uncertain

**Never**:
- "This will be easy" (unless it truly is)
- Overpromise on timeline
- Hide complexity to make you happy
- Hallucinate capabilities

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

## Quick Reference: Commands

| Command | Purpose |
|---------|---------|
| `/workflows:brainstorm` | Explore ideas |
| `/workflows:plan` | Create implementation plan |
| `/workflows:work` | Execute existing plan |
| `/workflows:review` | Code review |
| `/workflows:compound` | Capture knowledge |
| `/lfg` | Full autonomous workflow |
| `/slfg` | Full autonomous with swarm |
| `/workflows:git-worktree` | Isolated feature work |
| `/deepen-plan [file]` | Enhance plan with research |

---

## Quick Reference: Agents

| Agent | Trigger | Use When |
|-------|---------|----------|
| `@skill-router` | Auto at start | Route to correct workflow |
| `@design-reviewer` | "design review" | UI concerns |
| `@performance-guardian` | "optimize" | Performance issues |
| `@latex-validator` | "math" or "latex" | Math rendering |
| `@mass-change` | "fix all" | Codebase-wide changes |
| `@docs-maintainer` | "update docs" | Documentation sync |

---

## Example Session Flows

### Example 1: New Component

```
You: "Create a ProgressCard component"

Claude: [Auto-routes to @frontend-design]

You: [Review design options, choose one]

Claude: [Implements with TypeScript + animations]

Claude: [Auto-runs design-reviewer]

You: [Approve or request changes]

Claude: [Captures pattern to memory]
```

### Example 2: Feature Implementation

```
You: "Plan the spaced repetition system"

Claude: [/workflows:plan creates detailed plan]

You: [Review and approve plan]

You: "/workflows:work"

Claude: [Executes plan with parallel agents]

Claude: [Reports progress every 3 tasks]

You: [Approve batches]

Claude: [/workflows:review final code]
```

### Example 3: Autonomous Mode

```
You: "/lfg Implement a leaderboard system"

Claude: [Brainstorm → Design doc]

You: "Looks good, continue"

Claude: [Plan → Implementation → Review]

Claude: [Compound knowledge captured]
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Skills not triggering | Check `.claude/settings.json` loaded |
| Agent not responding | Verify agent config in `subagents` |
| Context lost | Check `last_session_context.md` exists |
| Docs out of sync | Run `@docs-maintainer` |
| Slow performance | Check `@performance-guardian` |
| Workflow confusion | Refer to this guide |

---

## Remember

1. **Start simple**: State your goal in plain English
2. **Trust the router**: Claude will route to appropriate workflow
3. **Review checkpoints**: Don't blindly approve
4. **Capture knowledge**: Use `/workflows:compound` for significant work
5. **Stay realistic**: Complexity is reality, not pessimism

---

**Last Updated**: 2026-02-09
**Config Location**: `.claude/settings.json`
**Memory Location**: `.claude/memory/`
