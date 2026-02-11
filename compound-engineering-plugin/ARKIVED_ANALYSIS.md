# Compound-Engineering Plugin Analysis for Arkived

## Overview

This document captures the analysis of the compound-engineering plugin before modifications for Arkived.

## Current Plugin Structure

### Component Counts
- **Agents**: 29 (in agents/ directory)
- **Commands**: 25 (in commands/ directory, including workflows/ subdirectory)
- **Skills**: 16 (in skills/ directory)
- **MCP Servers**: 1 (context7)

### Agent Categories

#### Review Agents (15)
1. `agent-native-reviewer` - Verify features are agent-native
2. `architecture-strategist` - Analyze architectural decisions
3. `code-simplicity-reviewer` - Final pass for simplicity
4. `data-integrity-guardian` - Database migrations integrity
5. `data-migration-expert` - Validate ID mappings
6. `deployment-verification-agent` - Go/No-Go deployment checklists
7. `dhh-rails-reviewer` - Rails review from DHH's perspective
8. `julik-frontend-races-reviewer` - JavaScript/Stimulus race conditions
9. `kieran-rails-reviewer` - Rails code review
10. `kieran-python-reviewer` - Python code review
11. `kieran-typescript-reviewer` - TypeScript code review
12. `pattern-recognition-specialist` - Pattern analysis
13. `performance-oracle` - Performance analysis
14. `schema-drift-detector` - Detect schema.rb changes
15. `security-sentinel` - Security audits

#### Research Agents (5)
1. `best-practices-researcher` - External best practices
2. `framework-docs-researcher` - Framework documentation
3. `git-history-analyzer` - Git history analysis
4. `learnings-researcher` - Institutional learnings
5. `repo-research-analyst` - Repository research

#### Design Agents (3)
1. `design-implementation-reviewer` - UI implementation review
2. `design-iterator` - Iterative design refinement
3. `figma-design-sync` - Figma synchronization

#### Workflow Agents (5)
1. `bug-reproduction-validator` - Bug reproduction
2. `every-style-editor` - Style guide compliance
3. `lint` - Ruby/ERB linting
4. `pr-comment-resolver` - PR comment resolution
5. `spec-flow-analyzer` - User flow analysis

#### Docs Agents (1)
1. `ankane-readme-writer` - README writing

### Workflow Commands

#### Core Workflow (workflows: prefix)
- `/workflows:brainstorm` - Explore requirements
- `/workflows:plan` - Create implementation plans
- `/workflows:work` - Execute work items
- `/workflows:review` - Comprehensive code reviews
- `/workflows:compound` - Document solved problems

#### Autonomous Workflows
- `/lfg` - Full autonomous workflow (sequential)
- `/slfg` - Full autonomous workflow with swarm mode (parallel)

#### Utility Commands
- `/deepen-plan` - Enhance plans with research
- `/changelog` - Create changelogs
- `/create-agent-skill` - Create skills
- `/generate_command` - Generate commands
- `/heal-skill` - Fix skill issues
- `/technical_review` - Multi-agent review
- `/report-bug` - Report bugs
- `/reproduce-bug` - Reproduce bugs
- `/resolve_parallel` - Resolve TODOs
- `/resolve_pr_parallel` - Resolve PR comments
- `/resolve_todo_parallel` - Resolve todos
- `/triage` - Triage issues
- `/test-browser` - Browser tests
- `/xcode-test` - iOS tests
- `/feature-video` - Record walkthroughs

### Key Skills

#### Multi-Agent
- `orchestrating-swarms` - Multi-agent orchestration guide

#### Development
- `git-worktree` - Git worktree management
- `file-todos` - File-based todo tracking
- `compound-docs` - Documentation capture
- `agent-native-architecture` - Agent-native patterns

#### Domain-Specific
- `frontend-design` - Frontend design
- `dhh-rails-style` - Rails style
- `andrew-kane-gem-writer` - Gem writing
- `dspy-ruby` - DSPy.rb
- `create-agent-skills` - Skill creation
- `skill-creator` - Skill guidance

#### Content
- `brainstorming` - Collaborative dialogue
- `document-review` - Document review
- `every-style-editor` - Style editing

#### Tools
- `rclone` - File transfer
- `agent-browser` - Browser automation
- `gemini-imagegen` - Image generation

### LFG/SLFG Workflow

Both commands run these steps:
1. `/ralph-wiggum:ralph-loop` - Ralph Loop for completion tracking
2. `/workflows:plan` - Create plan
3. `/compound-engineering:deepen-plan` - Enhance plan
4. `/workflows:work` - Execute work
5. `/workflows:review` - Review code
6. `/compound-engineering:resolve_todo_parallel` - Resolve todos
7. `/compound-engineering:test-browser` - Browser tests
8. `/compound-engineering:feature-video` - Record video
9. Output `<promise>DONE</promise>`

**SLFG difference**: Steps 5-6 run in parallel as background tasks

### Parallel Review System

The `/workflows:review` command runs multiple agents in parallel:

**Always run:**
- kieran-rails-reviewer
- dhh-rails-reviewer
- git-history-analyzer
- pattern-recognition-specialist
- architecture-strategist
- security-sentinel
- performance-oracle
- data-integrity-guardian
- agent-native-reviewer

**Conditional (based on PR content):**
- data-migration-expert (if migrations present)
- deployment-verification-agent (if data changes)

### MCP Configuration

```json
{
  "mcpServers": {
    "context7": {
      "type": "http",
      "url": "https://mcp.context7.com/mcp"
    }
  }
}
```

## Modifications for Arkived

### Changes Needed

1. **Update plugin.json**
   - Change name from "compound-engineering" to "arkived"
   - Update version to 1.0.0
   - Update description with new counts
   - Update author information
   - Keep MCP server config

2. **Add Custom Agents**
   Create agents/arkived/ subdirectory with:
   - `design-reviewer.md` - UI/UX for Engineering Library
   - `performance-guardian.md` - React/Cloudflare specific
   - `latex-validator.md` - Math content validation
   - `mass-change.md` - Codebase-wide changes
   - `docs-maintainer.md` - Documentation maintenance
   - `skill-router.md` - Task classification
   - `arkived-orchestrator.md` - Workflow orchestration

3. **Update Counts**
   - Agents: 29 → 36 (29 + 7 new)
   - Commands: 25 (no change)
   - Skills: 16 (no change)

4. **Update README.md**
   - Change all references to compound-engineering → arkived
   - Add new agents to the agents table
   - Keep all existing functionality documented

5. **Create CHANGELOG.md**
   - Start fresh with version 1.0.0
   - Document fork from compound-engineering

### What Stays the Same

- All 29 original agents remain
- All 25 commands remain
- All 16 skills remain
- LFG/SLFG workflow unchanged
- Parallel review system unchanged
- MCP server configuration unchanged
- Workflow command structure unchanged

### Integration Points

The custom agents should integrate with existing workflows:
- `design-reviewer` should be called during `/workflows:review` for UI changes
- `performance-guardian` should be called during review for React/TS files
- `latex-validator` should be available for math content
- `skill-router` should run at session start

## Next Steps

1. Copy the 7 custom agents from .claude/agents/ to plugins/compound-engineering/agents/arkived/
2. Update plugin.json with new name and counts
3. Update README.md with new agent listings
4. Create fresh CHANGELOG.md
5. Test the modified plugin
