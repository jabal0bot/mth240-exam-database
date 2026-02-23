---
title: "compound engineering analysis"
description: "Implementation plan for compound engineering analysis"
category: plan
status: current
created: 2026-02-10
updated: 2026-02-10
version: "1.0"
---

# Compound-Engineering Plugin - Comprehensive Analysis

**Date:** 2026-02-10
**Analyzed By:** Claude Code Subagent
**Source:** `/Users/muadhsambul/exam-prep-platform/compound-engineering-plugin/`

---

## Executive Summary

The compound-engineering plugin is an AI-powered development toolkit implementing the philosophy: **"Each unit of engineering work should make subsequent units of work easier—not harder."**

**Current Version:** 2.31.1
**Components:** 29 agents, 25 commands, 16 skills, 1 MCP server
**Author:** Kieran Klaassen (kieran@every.to)
**Repository:** https://github.com/EveryInc/compound-engineering-plugin

---

## Agents (29 Total)

### Review Agents (15)
| Agent | Purpose | When Triggered |
|-------|---------|----------------|
| `agent-native-reviewer` | Verify features are agent-native (action + context parity) | Architecture reviews |
| `architecture-strategist` | Analyze architectural decisions and compliance | Design reviews |
| `code-simplicity-reviewer` | Final pass for simplicity and minimalism | Pre-merge review |
| `data-integrity-guardian` | Database migrations and data integrity | Migration PRs |
| `data-migration-expert` | Validate ID mappings, check for swapped values | Data change PRs |
| `deployment-verification-agent` | Create Go/No-Go deployment checklists | Risky deployments |
| `dhh-rails-reviewer` | Rails review from DHH's 37signals perspective | Rails code review |
| `julik-frontend-races-reviewer` | Review JavaScript/Stimulus for race conditions | Frontend PRs |
| `kieran-rails-reviewer` | Strict Rails conventions (Turbo streams, naming) | Rails PRs |
| `kieran-python-reviewer` | Python code review with strict conventions | Python PRs |
| `kieran-typescript-reviewer` | TypeScript code review with strict conventions | TypeScript PRs |
| `pattern-recognition-specialist` | Analyze code for patterns and anti-patterns | Any review |
| `performance-oracle` | Performance analysis and optimization | Optimization reviews |
| `schema-drift-detector` | Detect unrelated schema.rb changes | Migration PRs |
| `security-sentinel` | Security audits and vulnerability assessments | Security reviews |

**Key Pattern:** Review agents run in parallel during `/workflows:review`. Conditional agents (data-migration-expert, deployment-verification-agent) only run when PR contains database migrations.

### Research Agents (5)
| Agent | Purpose |
|-------|---------|
| `best-practices-researcher` | Gather external best practices and examples |
| `framework-docs-researcher` | Research framework documentation |
| `git-history-analyzer` | Analyze git history and code evolution |
| `learnings-researcher` | Search institutional learnings for past solutions |
| `repo-research-analyst` | Research repository structure and conventions |

### Design Agents (3)
| Agent | Purpose |
|-------|---------|
| `design-implementation-reviewer` | Verify UI implementations match Figma |
| `design-iterator` | Iteratively refine UI through systematic iterations |
| `figma-design-sync` | Synchronize web implementations with Figma |

### Workflow Agents (5)
| Agent | Purpose |
|-------|---------|
| `bug-reproduction-validator` | Systematically reproduce and validate bug reports |
| `every-style-editor` | Edit content to conform to Every's style guide |
| `lint` | Run linting and code quality checks |
| `pr-comment-resolver` | Address PR comments and implement fixes |
| `spec-flow-analyzer` | Analyze user flows and identify spec gaps |

### Docs Agents (1)
| Agent | Purpose |
|-------|---------|
| `ankane-readme-writer` | Create READMEs following Andrew Kane's style |

---

## Commands (25 Total)

### Workflow Commands (5) - Core Development Cycle
| Command | Purpose |
|---------|---------|
| `/workflows:brainstorm` | Explore requirements before planning |
| `/workflows:plan` | Create implementation plans |
| `/workflows:work` | Execute work items systematically |
| `/workflows:review` | Run comprehensive code reviews |
| `/workflows:compound` | Document solved problems |

### LFG Commands (Autonomous Workflows)
| Command | Description |
|---------|-------------|
| `/lfg` | Full autonomous engineering workflow (sequential) |
| `/admin` | Full autonomous workflow with swarm mode (parallel) |

**LFG Workflow Steps:**
1. `/ralph-wiggum:ralph-loop` - Autonomous completion check
2. `/workflows:plan` - Create implementation plan
3. `/compound-engineering:deepen-plan` - Enhance with parallel research
4. `/workflows:work` - Execute (swarm mode in SLFG)
5. `/workflows:review` - Code review
6. `/compound-engineering:resolve_todo_parallel` - Fix issues
7. `/compound-engineering:test-browser` - Browser testing
8. `/compound-engineering:feature-video` - Record walkthrough

### Planning & Analysis
| Command | Description |
|---------|-------------|
| `/deepen-plan` | Enhance plans with parallel research agents |
| `/technical_review` | Multi-agent technical/architecture review |
| `/agent-native-audit` | Comprehensive agent-native architecture review |

### PR & Review Management
| Command | Description |
|---------|-------------|
| `/resolve_pr_parallel` | Resolve all PR comments in parallel |
| `/resolve_todo_parallel` | Resolve TODOs in parallel |
| `/triage` | Triage and categorize findings |

### Bug Management
| Command | Description |
|---------|-------------|
| `/reproduce-bug` | Reproduce bugs using logs, console, screenshots |
| `/report-bug` | Report bugs (creates GitHub issue) |

### Testing & Verification
| Command | Description |
|---------|-------------|
| `/test-browser` | Run browser tests on PR-affected pages |
| `/xcode-test` | Build and test iOS apps on simulator |

### Content & Documentation
| Command | Description |
|---------|-------------|
| `/changelog` | Create engaging changelogs |
| `/feature-video` | Record video walkthroughs |
| `/release-docs` | Build and update documentation site |
| `/deploy-docs` | Validate docs for GitHub Pages |

### Skill & Command Management
| Command | Description |
|---------|-------------|
| `/create-agent-skill` | Create or edit Claude Code skills |
| `/heal-skill` | Fix incorrect SKILL.md files |
| `/generate_command` | Generate new slash commands |

---

## Skills (16 Total)

### Architecture & Design
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `agent-native-architecture` | Designing agent-native systems | 5 core principles, 8 architecture patterns, anti-patterns |

### Development Tools
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `andrew-kane-gem-writer` | Creating Ruby gems | Entry point patterns, class macro DSL, Rails integration |
| `compound-docs` | "that worked", "it's fixed" | 7-step process to document solved problems |
| `create-agent-skills` | Creating skills/commands | SKILL.md format, frontmatter, progressive disclosure |
| `dhh-rails-style` | Ruby/Rails code | 37signals conventions, REST purity, Hotwire patterns |
| `dspy-ruby` | Building LLM apps in Ruby | Type-safe signatures, modules, tools, optimization |
| `frontend-design` | Building web components/pages | Distinctive design aesthetics, anti-"AI slop" |
| `skill-creator` | Creating new skills | 6-step creation process, packaging, validation |

### Content & Workflow
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `brainstorming` | "let's brainstorm", "explore approaches" | 4-phase process: assess → understand → explore → capture |
| `document-review` | Refining brainstorm/plan docs | 4-phase review: assess → evaluate → identify → make changes |
| `every-style-editor` | Reviewing copy | Grammar, punctuation, Every style guide compliance |
| `file-todos` | Managing todos/ directory | File-based todo tracking, triage workflow |
| `git-worktree` | Parallel development | Worktree creation, switching, cleanup with .env preservation |

### Multi-Agent Orchestration
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `orchestrating-swarms` | Multi-agent coordination | 13 TeammateTool operations, 3 spawn backends, team patterns |

### File Transfer
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `rclone` | "upload to S3", "sync to cloud" | Cloud storage upload, sync, configuration |

### Browser Automation
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `agent-browser` | "browse website", "fill form" | Vercel agent-browser CLI usage, ref-based element selection |

### Image Generation
| Skill | Triggers On | Knowledge Provided |
|-------|-------------|-------------------|
| `gemini-imagegen` | "generate image", "create logo" | Gemini API image generation, editing, refinement |

---

## Workflow Patterns

### 1. Parallel Subagent Execution
**Pattern:** Spawn multiple Task agents simultaneously for independent work

**Example from `/workflows:review`:**
```
Parallel Agents (run simultaneously):
1. Task kieran-rails-reviewer(PR content)
2. Task dhh-rails-reviewer(PR title)
3. Task git-history-analyzer(PR content)
4. Task security-sentinel(PR content)
5. Task performance-oracle(PR content)
...
```

### 2. Ralph Loop Integration
**Command:** `/ralph-wiggum:ralph-loop`
**Purpose:** Autonomous completion agent that runs before planning
**How it works:**
- Analyzes current state and goal
- Determines if task can be completed immediately
- If yes: executes directly without full workflow
- If no: hands off to `/workflows:plan`

### 3. Swarm Mode in SLFG
**Command:** `/admin` (Swarm LFG)
**Difference from LFG:** Uses swarm mode during work phase
**Implementation:** Parallel agent execution via TeammateTool pattern
**Benefit:** Faster execution by working on independent tasks simultaneously

### 4. Todo File Management
**Location:** `todos/` directory
**Naming:** `{id}-{status}-{priority}-{description}.md`
**Statuses:** pending → ready → complete
**Priorities:** p1 (critical), p2 (important), p3 (nice-to-have)

**Workflow Integration:**
1. Review agents create `{id}-pending-p{level}-{desc}.md` files
2. `/triage` command converts pending → ready
3. `/resolve_todo_parallel` processes ready todos in parallel
4. Completion renames to `{id}-complete-p{level}-{desc}.md`

### 5. File-Based Knowledge Capture
**Compound Docs:** `docs/solutions/{category}/{filename}.md`
**Categories:** performance-issues, security-vulnerabilities, api-design, etc.
**Trigger Phrases:** "that worked", "it's fixed", "problem solved"
**YAML Schema:** Enforces consistent metadata (problem_type, severity, tags)

---

## Integrations

### MCP Servers (1)
**Context7** - Framework Documentation Lookup
- **Type:** HTTP
- **URL:** https://mcp.context7.com/mcp
- **Tools:**
  - `resolve-library-id` - Find library ID
  - `get-library-docs` - Get documentation
- **Supports:** 100+ frameworks (Rails, React, Next.js, Vue, Django, Laravel)

**Note:** Known issue - may not auto-load; manual configuration required

### External Tool Dependencies
| Tool | Used By | Purpose |
|------|---------|---------|
| **gh CLI** | `/report-bug`, `/changelog`, `/resolve_pr_parallel` | GitHub issue/PR management |
| **agent-browser** | `/test-browser`, agent-browser skill | Browser automation |
| **XcodeBuildMCP** | `/xcode-test` | iOS simulator testing |
| **rclone** | rclone skill | Cloud storage transfers |
| **Playwright** | `/reproduce-bug`, `/test-browser` | Browser automation (MCP) |

---

## Key Architectural Patterns

### 1. Agent-Native Architecture
- **Parity:** Whatever users can do, agents can do
- **Granularity:** Atomic primitives over workflow tools
- **Composability:** New features via prompts, not code
- **Emergent Capability:** Agents handle unanticipated requests

### 2. Progressive Disclosure
- Skills load in 3 levels: metadata → SKILL.md → references
- Keeps context window efficient
- Detailed docs in `references/` loaded only when needed

### 3. Compound Engineering
- Document solutions in `docs/solutions/`
- YAML frontmatter for searchability
- Cross-reference related issues
- Build institutional knowledge over time

### 4. Multi-Agent Orchestration
- Teams, teammates, leaders, tasks, inboxes
- TeammateTool for coordination
- Parallel execution for independent work
- Sequential execution for dependent work

---

## Version Discrepancies Noted

The README.md shows **25 commands**, but plugin.json description says **24 commands**. The actual count from the file listing is **25 commands**.

**Skills count:** README shows 16, plugin.json shows 18. From file reading, there are **16 skills** in the skills/ directory.

---

## Arkived Customization Plan

Based on this analysis, the Arkived plugin will:

1. **Keep all 29 existing agents** - They provide universal value
2. **Add 7 custom agents** in `agents/arkived/`:
   - `design-reviewer` - UI/UX for Engineering Library aesthetic
   - `performance-guardian` - React/Cloudflare specific
   - `latex-validator` - Math content validation
   - `mass-change` - Codebase-wide changes
   - `docs-maintainer` - Documentation maintenance
   - `skill-router` - Task classification
   - `arkived-orchestrator` - Workflow orchestration

3. **Update plugin.json:**
   - Name: `arkived`
   - Version: `1.0.0`
   - Description: Update counts (36 agents, 25 commands, 16 skills)
   - Author: You

4. **Keep all 25 commands** - The LFG/SLFG workflow is essential

5. **Keep all 16 skills** - They provide valuable domain expertise

6. **Add hooks** for Arkived-specific automation

---

*Analysis completed 2026-02-10*
