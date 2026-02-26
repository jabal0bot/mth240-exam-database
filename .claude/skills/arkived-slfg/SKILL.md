# Arkived Swarm-First Workflow (SLFG)

**Autonomous multi-agent workflow with debate, planning, implementation, and validation.**

## Philosophy

This workflow executes complex objectives through collaborative agent intelligence:

1. **Debate, Don't Assume** - Multiple agents explore approaches before deciding
2. **Plan With Precision** - Karpathy-guided surgical planning
3. **Team Execution** - Parallel agent teams, not sequential subagents
4. **Verify Before Claim** - No completion without evidence
5. **Never Lose Context** - State persisted across phases

## Complexity-Based Execution Strategy

| Complexity | Execution Mode | When to Use |
|------------|---------------|-------------|
| **Simple** (< 3 files, < 100 lines) | Direct implementation | Quick fixes, single component changes |
| **Medium** (3-10 files, 100-500 lines) | Subagent swarm (this workflow) | Feature additions, multi-file refactoring |
| **Complex** (> 10 files, > 500 lines, cross-cutting) | **Agent Teams** (TeamCreate) | Architecture changes, major features |

**For complex tasks:** Use `TeamCreate` to form persistent agent teams with shared task lists instead of subagent swarms. Agent teams provide:
- Better coordination for cross-cutting changes
- Shared state via team config
- Persistent team memory
- More reliable handoff via message passing

## Required Skills Integration

This workflow **automatically invokes** these skills at appropriate phases:

| Phase | Skill | Purpose |
|-------|-------|---------|
| 3 (Plan) | `@superpowers:writing-plans` | Detailed implementation planning |
| 5 (Implement) | `@superpowers:test-driven-development` | Red-green-refactor cycle |
| 6 (Test) | `@superpowers:verification-before-completion` | Evidence-based completion |
| 8 (Validate) | `/arkived:review` | Multi-agent technical review |

**These skills are REQUIRED and auto-loaded.** Do not skip them.

## Workflow Phases

```
┌─────────────────────────────────────────────────────────────────┐
│  Phase 1        Phase 2        Phase 3        Phase 4          │
│  BRAINSTORM  →  DEBATE      →  PLAN       →  ASSIGN            │
│                                                                 │
│  • Explore     • Agents argue  • Multi-step  • Teams formed    │
│  • Diverge     • Best approach • Karpathy    • Skills loaded   │
│  • 3+ ideas    • Selected      • guided      • Tasks created   │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Phase 5        Phase 6        Phase 7        Phase 8          │
│  IMPLEMENT   →  TEST        →  DEBUG      →  VALIDATE          │
│                                                                 │
│  • Agent teams • Automated    • Fix issues   • Verify fixes    │
│  • Parallel    • Browser      • Re-test      • User review     │
│  • Skills active • Unit tests • Iterate      • Sign-off        │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│  Phase 9: CLEANUP & COMPOUND                                   │
│  • Create summary doc (1 file)                                  │
│  • Delete all temp files                                        │
│  • Capture learnings to memory                                  │
│  • Update workflow from lessons                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Commands

| Command | Triggers | Purpose |
|---------|----------|---------|
| `/arkived-slfg "objective"` | Full workflow | Complete autonomous execution (all 9 phases) |
| `/arkived-slfg:brainstorm` | Phase 1 only | Explore approaches |
| `/arkived-slfg:debate` | Phase 2 only | Agents argue best path |
| `/arkived-slfg:plan` | Phase 3 only | Create surgical plan |
| `/arkived-slfg:execute` | Phases 4-7 | Teams implement with validation |
| `/arkived-slfg:cleanup` | Phase 9 only | Cleanup and compound learnings |

## Phase Details

### Phase 1: Brainstorm (Multi-Agent Exploration)

**CRITICAL: Subagent Completion Protocol**

To avoid `classifyHandoffIfNeeded` errors, subagents MUST:
1. Write their output to the specified file using Write tool
2. Do NOT use SendMessage, classifyHandoff, or similar functions
3. Simply write the file and stop - file creation signals completion

**Agents spawn in parallel using Task tool with explicit instructions:**

```typescript
// Example spawn for explorer
type: "Task"
subagent_type: "Explore"  // Use specific types, not "general-purpose"
prompt: `
  You are an explorer agent.

  **COMPLETION PROTOCOL:**
  When done, write your findings to: {output_path}
  Do NOT use SendMessage or any handoff functions.
  Simply write the file and stop.

  **Your Task:** {specific exploration task}
`
```

**Agents:**
- `explorer-1`: Technical feasibility approach
- `explorer-2`: User experience approach
- `explorer-3`: Performance/architecture approach
- `explorer-4`: Edge cases and risks

**Each agent:**
1. Reads relevant codebase context
2. Explores their angle independently
3. Documents 2-3 approaches with pros/cons
4. **Writes to `.claude/memory/swarm/brainstorm/{agent}.md` using Write tool**
5. **Stops - file write is the completion signal**

**Duration:** Until all agents complete (usually 2-4 min)

**Output:** 4 perspective documents with 8-12 total approaches

---

### Phase 2: Debate (Approach Selection)

**CRITICAL: Subagent Completion Protocol**

All debaters and arbiter MUST:
1. Write their argument/decision to the specified file using Write tool
2. Do NOT use SendMessage, classifyHandoff, or similar functions
3. Simply write the file and stop - file creation signals completion

**Agents spawn in parallel:**
- `architect-debater`: Argues for technical excellence
- `ux-debater`: Argues for user experience
- `pragmatist-debater`: Argues for simplicity/speed
- `arbiter`: Synthesizes and decides

**Debate format:**
1. Each debater reads all brainstorm outputs
2. Each champions 1-2 approaches they think best
3. **Each debater writes argument to `.claude/memory/swarm/debate/{role}.md` using Write tool**
4. Arbiter reads all debate files
5. **Arbiter writes decision to `.claude/memory/swarm/decision.md` using Write tool**
6. **All agents stop after writing - file write is completion signal**

**Karpathy Guidelines enforced:**
- "Simpler is better"
- "Don't refactor unrelated code"
- "One logical change per edit"
- "Evidence before assertions"

**Output:** `.claude/memory/swarm/decision.md`
- Selected approach
- Rejected approaches (with reasons)
- Risk mitigation strategies

---

### Phase 3: Plan (Surgical Implementation Plan)

**Uses:** `@superpowers:writing-plans` + karpathy-guidelines

**Agent:** `surgical-planner`

**Creates:**
1. Multi-step implementation plan
2. File-level task breakdown
3. Agent team assignments
4. Skill requirements per task
5. Checkpoint definitions
6. Validation criteria

**Plan structure:**
```yaml
objective: "Fix recognition phase text rendering"
approach: "Add markdown parsing to WorkbenchTextBlock"
steps:
  - id: 1
    task: "Analyze WorkbenchTextBlock.tsx rendering pipeline"
    team: analysis-team
    skills: [karpathy-guidelines]
    validation: "Document current behavior with line refs"

  - id: 2
    task: "Add markdown bold parsing to stripInlineMarkdown"
    team: implementation-team-a
    skills: [karpathy-guidelines, frontend-design]
    files: [WorkbenchTextBlock.tsx]
    validation: "**bold** renders as <strong>bold</strong>"

  - id: 3
    task: "Fix wrapMathExpression regex for backslash"
    team: implementation-team-b
    skills: [karpathy-guidelines]
    files: [TechniqueMastery.tsx]
    validation: "\int properly wrapped in $...$"

  - id: 4
    task: "Add bounds checking for verbalTriggers"
    team: implementation-team-c
    skills: [karpathy-guidelines]
    files: [Flashcard.tsx]
    validation: "No undefined when visualSignals > verbalTriggers"
```

**Output:** `docs/plans/YYYY-MM-DD-swarm-plan-{objective}.md`

---

### Phase 4: Assign (Team Formation)

**Creates agent teams based on plan:**

```
Team A (Analysis):
  - file-analyzer-1
  - file-analyzer-2
  - dependency-mapper

Team B (Implementation Block 1):
  - implementer-1
  - implementer-2
  - reviewer (karpathy-focused)

Team C (Implementation Block 2):
  - implementer-3
  - implementer-4
  - reviewer (karpathy-focused)

Team D (Testing):
  - test-writer
  - browser-tester
  - validation-agent
```

**Each team member gets:**
- Specific task assignment
- Relevant skills loaded
- Clear success criteria
- Reporting instructions

**Output:** `.claude/memory/swarm/team-assignments.json`

---

### Phase 5: Implement (Parallel Execution with TDD)

**CRITICAL: Test-Driven Development Required**

**Auto-invokes:** `@superpowers:test-driven-development`

All implementers MUST follow TDD cycle:
1. **RED** - Write failing test first (if no existing test)
2. **GREEN** - Make minimal change to pass test
3. **REFACTOR** - Clean up while keeping tests green
4. Run TypeScript check: `cd frontend && npx tsc --noEmit`
5. Write completion summary to `.claude/memory/swarm/completed/{task-id}.md`

**TDD Requirements:**
- No production code without a failing test first
- Tests must be written BEFORE implementation
- Each test validates ONE specific behavior
- Run tests after every change

**Implementer Completion Protocol:**
1. Make edits using Edit tool
2. Write/run tests (TDD cycle)
3. Run TypeScript check
4. **Write summary to `.claude/memory/swarm/completed/{task-id}.md`**
5. **Stops - file write is completion signal**

**Reviewers (parallel to implementers):**
- Verify tests exist and pass
- Check against karphy-guidelines
- Write review to `.claude/memory/swarm/reviews/{task-id}.md`
- **Stops after writing review**

**Checkpoint gates:**
- After every 3 tasks: Pause for validation
- After each file: TypeScript check
- After each component: Design review

**Dynamic skill loading:**
- UI tasks → `@frontend-design`, `@design-system`
- Animation tasks → `@interaction-design`, `@12-principles-of-animation`
- API tasks → `@cloudflare-full-stack-integration`
- Content tasks → `@latex-validator`

---

### Phase 6: Test (Automated + Browser)

**Parallel testing agents:**

**Unit Test Agent:**
- Writes tests for modified code
- Runs `npm test`
- Reports coverage

**Type Check Agent:**
- Runs `tsc --noEmit`
- Reports type errors
- Fixes or flags issues

**Browser Test Agent:**
- Uses Playwright MCP
- Screenshots affected pages
- Compares before/after
- Reports visual regressions

**Integration Test Agent:**
- Tests full user flows
- Validates data flow
- Checks state management

**Output:** `.claude/memory/swarm/test-report.md`

---

### Phase 7: Debug (Issue Resolution)

**If tests fail:**

**Debug agents spawn:**
- `debugger-1`: Analyzes error patterns
- `debugger-2`: Checks related code
- `debugger-3`: Searches for similar issues in memory

**Debug process:**
1. Read test failures
2. Analyze root cause
3. Propose fixes
4. Implement fixes
5. Re-run tests
6. Iterate until pass

**Uses:** `@superpowers:systematic-debugging`

**Output:** `.claude/memory/swarm/debug-log.md`

---

### Phase 8: Validate (Final Verification with Evidence)

**Auto-invokes:** `@superpowers:verification-before-completion`

**CRITICAL: Evidence Before Claims**

Before claiming completion, you MUST:
1. Run full verification commands (fresh, complete)
2. Read full output, check exit codes
3. Confirm output validates the claim
4. State claim WITH evidence

**Required Verifications:**
```bash
# TypeScript check
cd frontend && npx tsc --noEmit

# Test run
npm test

# Build check (if applicable)
npm run build
```

**Validation Agents (Arkived Technical Review):**

**karpathy-validator:**
- Reviews all edits
- Confirms surgical precision (lines < 50)
- Verifies no scope creep
- **Rejects any claim without evidence**

**design-validator:**
- Checks Engineering Library aesthetic
- Validates animations
- Reviews responsive behavior
- **Requires screenshots for UI changes**

**functional-validator:**
- Tests all acceptance criteria
- Verifies fixes work
- Checks edge cases
- **Requires test output evidence**

**Arkived Technical Review Process:**
```
1. Spawn /arkived:review agents in parallel
2. Each reviewer examines specific aspects:
   - design-reviewer: UI/UX consistency
   - performance-guardian: Speed optimization
   - latex-validator: Math content (if applicable)
3. Collect all reviews
4. Address any blocking issues
5. Only then mark complete
```

**User Review Gate:**
- Presents summary WITH evidence
- Shows before/after screenshots
- Requests approval
- Documents decision

**Validation Checklist:**
- [ ] TypeScript compiles (evidence: command output)
- [ ] Tests pass (evidence: test output)
- [ ] Design review passed (evidence: review doc)
- [ ] No scope creep (evidence: diff stats)
- [ ] Screenshots for UI (evidence: image files)

**Only after ALL validations pass with evidence:**
- Mark objective complete
- Proceed to Phase 9

---

### Phase 9: Cleanup and Compound

**Purpose:** Avoid file creep and capture learnings

**Step 1: Create Summary Document**

Create ONE summary file at `.claude/memory/swarm/SUMMARY.md`:

```markdown
# Swarm Execution Summary: {Objective}

**Date:** {date}
**Status:** ✅ Complete

## Changes Made
| File | Lines | Description |
|------|-------|-------------|
| {path} | {count} | {description} |

## Key Decisions
- {Decision 1 with rationale}
- {Decision 2 with rationale}

## Verification
- TypeScript: ✅ Pass
- Tests: ✅ Pass / ⚠️ Partial / ❌ Fail (see details)
- Browser: ✅ Pass

## Learnings Captured
See `.claude/memory/learnings/swarm-{date}-{objective}.md`

## Full Details
For complete execution logs, see git history or contact system.
```

**Step 2: Cleanup Temporary Files**

Delete all intermediate files, keeping only:
- ✅ `SUMMARY.md`
- ✅ Learnings (captured to memory system)
- ❌ Delete: brainstorm/*.md
- ❌ Delete: debate/*.md
- ❌ Delete: completed/*.md
- ❌ Delete: test-report.md
- ❌ Delete: debug-log.md

**Step 3: Compound Learnings**

Use `/arkived:compound` or directly capture to memory:

```typescript
// Capture patterns
.claude/memory/patterns/swarm-{objective}.json

// Capture learnings
.claude/memory/learnings/swarm-{date}.md

// Update metrics
.claude/memory/swarm-metrics.json
```

**What to capture:**
1. **What worked well** - Approaches that succeeded
2. **What didn't work** - Failed approaches and why
3. **Time taken** - Per phase timing
4. **Lines changed** - Actual vs estimated
5. **Blockers encountered** - And how resolved
6. **Workflow improvements** - Suggestions for next time

**Step 4: Update Workflow**

If lessons learned suggest workflow improvements:
1. Update `.claude/skills/arkived-slfg/SKILL.md`
2. Update `.claude/workflows/arkived-slfg.json`
3. Document changes in `.claude/memory/decisions/`

---

## State Management

```
.claude/memory/swarm/
├── active-objective.json           # Current objective (during execution)
├── phase.json                      # Current phase (during execution)
├── brainstorm/                     # Phase 1 outputs (deleted after cleanup)
├── debate/                         # Phase 2 outputs (deleted after cleanup)
├── decision.md                     # Phase 2 output (deleted after cleanup)
├── plan.md                         # Phase 3 output (deleted after cleanup)
├── team-assignments.json           # Phase 4 output (deleted after cleanup)
├── in-progress/                    # Phase 5 active tasks (deleted after cleanup)
├── completed/                      # Phase 5 finished tasks (deleted after cleanup)
├── test-report.md                  # Phase 6 output (deleted after cleanup)
├── debug-log.md                    # Phase 7 output (deleted after cleanup)
├── validation-report.md            # Phase 8 output (deleted after cleanup)
├── SUMMARY.md                      # ✅ KEPT: Final summary
└── blockers.json                   # Issues needing user
```

**After Phase 9 (Cleanup), only these remain:**
- `SUMMARY.md` - Final execution summary
- `blockers.json` - If user intervention was needed
- Learnings captured to `.claude/memory/learnings/`
- Metrics updated in `.claude/memory/swarm-metrics.json`

Agents check state files to coordinate during execution.

---

## Karpathy Guidelines Enforcement

**At every phase:**

| Guideline | Enforcement |
|-----------|-------------|
| "Simpler is better" | Debate phase weights simplicity |
| "Don't refactor unrelated code" | Pre-edit hook checks file scope |
| "One logical change per edit" | Post-edit validation |
| "Changed lines < 50" | karpathy-reviewer agent check |
| "Evidence before assertions" | Test phase required before completion |
| "Surface assumptions" | Debate phase surfaces all assumptions |

**karpathy-reviewer agent prompt excerpt:**
```
You are a surgical code reviewer. Your job is to ensure every edit:
1. Touches minimum lines necessary
2. Does one thing only
3. Doesn't refactor "while I'm here"
4. Has evidence it works
5. Can be explained in one sentence

REJECT any edit that:
- Changes >50 lines
- Mixes concerns
- Refactors unrelated code
- Lacks test evidence
```

---

## Dynamic Skill Loading

**Task-type detection:**

| Task Signal | Auto-Loaded Skills |
|-------------|-------------------|
| `.tsx` edit | `@frontend-design`, `@vercel-react-best-practices` |
| `animation` mention | `@interaction-design`, `@12-principles-of-animation` |
| `API`, `endpoint` | `@cloudflare-full-stack-integration` |
| `LaTeX`, `math` | `@latex-validator` |
| `design`, `UI` | `@design-system`, `@design-lab` |
| `test`, `spec` | `@superpowers:test-driven-development` |
| `fix`, `debug` | `@superpowers:systematic-debugging` |
| `review` | `@superpowers:receiving-code-review` |

---

## Usage Examples

### Full Autonomous Execution
```
You: /arkived-slfg "fix text rendering in recognition phase"

System:
  🚀 Phase 1/8: Brainstorming... (4 agents exploring)
  🗣️  Phase 2/8: Debating approaches... (3 agents arguing)
  📋 Phase 3/8: Creating surgical plan...
  👥 Phase 4/8: Forming teams...
  🔨 Phase 5/8: Implementing... (3 teams in parallel)
  🧪 Phase 6/8: Testing... (browser + unit tests)
  🐛 Phase 7/8: Debugging... (2 issues found and fixed)
  ✅ Phase 8/8: Validating...

  Complete! 4 files modified, all tests pass.
  Review: [link to summary]
```

### Step-by-Step with Approval
```
You: /arkived-slfg:brainstorm "add streak system"

System: Brainstorm complete. 4 approaches documented.
        Continue to debate? (y/n)

You: y

System: Debate complete. Selected: "Daily check-ins with freeze mechanic"
        Continue to plan? (y/n)

You: y

System: Plan created with 6 steps.
        Continue to execute? (y/n)

You: y

[Execution proceeds with checkpoints]
```

### Resume After Interruption
```
You: /arkived-slfg --resume

System: Resuming from Phase 5 (Implementation)
        3 of 6 tasks complete
        Continuing...
```

---

## Integration With Existing System

**Uses your existing:**
- `/arkived:brainstorm` → Phase 1
- `/arkived:plan` → Phase 3
- `/arkived:work` → Phase 5
- `/arkived:review` → Phase 8
- Subagents in `.claude/agents/`
- Skills in `.claude/skills/`
- Memory in `.claude/memory/`

**Adds new:**
- Debate phase (Phase 2)
- Team assignments (Phase 4)
- Debug phase (Phase 7)
- karpathy enforcement throughout

---

## Success Metrics

Track in `.claude/memory/swarm/metrics.json`:

```json
{
  "objectives_completed": 12,
  "average_phases": 7.5,
  "tests_pass_rate": 0.94,
  "rework_rate": 0.08,
  "user_approval_rate": 0.96,
  "avg_lines_changed": 23,
  "skills_used": ["frontend-design", "karpathy-guidelines", ...]
}
```

---

## Configuration

**Default config:** `.claude/workflows/arkived-slfg.json`

```json
{
  "phases": {
    "brainstorm": { "agent_count": 4, "timeout_ms": 300000 },
    "debate": { "agent_count": 4, "structured": true },
    "plan": { "karphy_enforced": true, "max_steps": 20 },
    "implement": { "teams": 3, "parallel": true },
    "test": { "browser": true, "unit": true },
    "debug": { "max_iterations": 5 },
    "validate": { "user_approval": true }
  },
  "skills": {
    "auto_load": true,
    "required": ["karpathy-guidelines"]
  },
  "guidelines": {
    "max_lines_per_edit": 50,
    "require_tests": true,
    "require_evidence": true
  }
}
```

---

---

## Subagent Communication Protocol

**CRITICAL: Avoiding `classifyHandoffIfNeeded` Errors**

Subagents MUST follow this protocol to avoid communication errors:

### DO:
1. **Write files** to signal completion (`.claude/memory/swarm/{output}.md`)
2. **Use Edit/Write tools** for code changes
3. **Run bash commands** for testing
4. **Stop after writing output** - no special completion signal needed

### DO NOT:
- ❌ Use `SendMessage` or similar communication tools
- ❌ Try to "report back" to parent agent
- ❌ Use `classifyHandoffIfNeeded` or similar functions
- ❌ Wait for acknowledgments before completing
- ❌ Use special completion signals

### Correct Subagent Prompt Pattern:

```typescript
{
  type: "Task",
  subagent_type: "Explore",  // Use specific types
  prompt: `
    **COMPLETION PROTOCOL:**
    When done, write your findings to: /path/to/output.md
    Do NOT use SendMessage or any handoff functions.
    Simply write the file and stop.

    **Your Task:** {specific task description}

    **Steps:**
    1. Read {files}
    2. Analyze {specific aspects}
    3. Write findings to /path/to/output.md
    4. Stop
  `
}
```

### Stuck Agents:

If a subagent is stuck (can't find file, analysis blocked):
1. Write partial findings with blockers noted
2. Document what was attempted
3. Complete with status: "BLOCKED - {reason}"

Never leave a subagent hanging. File write = completion, always.

---

## Remember

This workflow is **autonomous but transparent**:

- You can pause at any phase
- You can inspect all agent outputs
- You can override decisions
- You set the objective, agents handle execution
- Evidence required before claiming completion
- No black boxes - everything in `.claude/memory/swarm/`
- Subagents write files to communicate - nothing else
