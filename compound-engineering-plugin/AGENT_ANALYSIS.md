# Compound-Engineering Agent Analysis for Arkived Fork

## Overview

This document analyzes all 29 agents from the compound-engineering plugin and categorizes them for inclusion/exclusion in the Arkived-specific fork.

**Arkived Tech Stack**: React 19, TypeScript, Tailwind CSS 4, Cloudflare Workers, Hono, D1
**User's Custom Agents**: design-reviewer, performance-guardian, latex-validator, mass-change, docs-maintainer, skill-router

---

## Agent Categorization

### ✅ KEEP - Universal Value (13 agents)

These agents provide value regardless of tech stack and should be kept as-is.

| Agent | Category | Value Proposition |
|-------|----------|-------------------|
| `performance-oracle` | review | Algorithmic complexity, DB queries, memory, caching - universal concerns |
| `pattern-recognition-specialist` | review | Design patterns, anti-patterns, duplication - language agnostic |
| `security-sentinel` | review | Security audits, OWASP compliance - critical for any web app |
| `kieran-typescript-reviewer` | review | **ESSENTIAL** - Strict TypeScript review, matches Arkived stack |
| `julik-frontend-races-reviewer` | review | Race conditions, async UI issues - critical for React apps |
| `best-practices-researcher` | research | External research with Context7 integration - universally useful |
| `framework-docs-researcher` | research | Documentation lookup with deprecation checks - essential |
| `git-history-analyzer` | research | Code archaeology, understanding why patterns exist |
| `learnings-researcher` | research | Institutional knowledge from docs/solutions/ - core to compound-engineering |
| `repo-research-analyst` | research | Onboarding, understanding codebase conventions |
| `architecture-strategist` | review | SOLID principles, dependency analysis - universal |
| `code-simplicity-reviewer` | review | YAGNI enforcement, minimalism - universal good practice |
| `agent-native-reviewer` | review | Agent parity checking - relevant for AI-native features |

### 🔧 MODIFY - Adapt for Arkived (5 agents)

These agents have value but need modification for React/TypeScript/Cloudflare context.

| Agent | Category | Modification Needed |
|-------|----------|---------------------|
| `design-implementation-reviewer` | design | Remove ERB references, adapt for React/Tailwind |
| `design-iterator` | design | Remove ERB references, adapt for React component structure |
| `figma-design-sync` | design | Remove ERB references, adapt for React/Tailwind patterns |
| `data-integrity-guardian` | review | Adapt examples for D1/SQLite instead of Rails/ActiveRecord |
| `deployment-verification-agent` | review | Adapt for Cloudflare Workers deployment, remove Rails-specific checks |

### ❌ REMOVE - Rails/Python Specific (8 agents)

These agents provide no value for Arkived's React/TypeScript/Cloudflare stack.

| Agent | Category | Reason for Removal |
|-------|----------|-------------------|
| `kieran-python-reviewer` | review | Python-specific - not applicable |
| `kieran-rails-reviewer` | review | Rails-specific conventions, Turbo, ActiveRecord |
| `dhh-rails-reviewer` | review | Rails philosophy review - not applicable |
| `data-migration-expert` | review | Rails migration focused (schema.rb, rake tasks) |
| `schema-drift-detector` | review | Rails-specific (schema.rb, ActiveRecord) |
| `ankane-readme-writer` | docs | Ruby gem documentation - not applicable |
| `lint` | workflow | Ruby/ERB linting (standardrb, erblint, brakeman) |
| `every-style-editor` | workflow | Every-specific editorial style - not applicable |

### 🤔 CONSIDER - Optional/Situational (3 agents)

These may have limited use cases for Arkived.

| Agent | Category | Assessment |
|-------|----------|------------|
| `bug-reproduction-validator` | workflow | Generic debugging - could be useful but overlaps with user's skill-router |
| `pr-comment-resolver` | workflow | PR workflow - may not be needed for solo development |
| `spec-flow-analyzer` | workflow | Requirements analysis - useful for complex features |

---

## Agent Replacement Matrix

| Compound Agent | User's Equivalent | Action |
|----------------|-------------------|--------|
| `design-implementation-reviewer` | `design-reviewer` | Merge - keep both with different focuses |
| `performance-oracle` | `performance-guardian` | Merge - user's agent is more focused, compound's is broader |
| N/A | `latex-validator` | Keep user's - unique to Arkived (math content) |
| N/A | `mass-change` | Keep user's - codebase-wide changes |
| N/A | `docs-maintainer` | Keep user's - documentation maintenance |
| N/A | `skill-router` | Keep user's - task classification |

---

## Final Agent Count

| Category | Keep | Modify | User's | Total |
|----------|------|--------|--------|-------|
| review | 8 | 2 | 2 | 12 |
| research | 5 | 0 | 0 | 5 |
| design | 0 | 3 | 1 | 4 |
| workflow | 0 | 0 | 2 | 2 |
| docs | 0 | 0 | 1 | 1 |
| **Total** | **13** | **5** | **6** | **24** |

**Net result**: 24 agents (down from 29), all relevant to Arkived's stack.

---

## Modification Details

### Design Agents Changes

All design agents need ERB → React/JSX conversion:

```diff
- <!-- In parent HTML/ERB file -->
- <div class="w-full max-w-screen-xl mx-auto px-5 md:px-8 lg:px-[30px]">
-   <%= render SomeComponent.new(...) %>
- </div>

+ // In parent React component
+ <div className="w-full max-w-screen-xl mx-auto px-5 md:px-8 lg:px-[30px]">
+   <SomeComponent {...props} />
+ </div>
```

### Data Agents Changes

Update SQL examples for D1/SQLite:

```diff
- SELECT status, COUNT(*) FROM records GROUP BY status;
+ SELECT status, COUNT(*) as count FROM records GROUP BY status;

- Record.where(new_column: nil).count
+ db.prepare('SELECT COUNT(*) FROM records WHERE new_column IS NULL').first()
```

### Deployment Agent Changes

Replace Rails deployment with Cloudflare Workers:

```diff
- Deploy commit [sha]
- Run migration
- Enable feature flag

+ Deploy worker: wrangler deploy
+ Verify on staging: https://arkived.clawdbotinstaller.workers.dev
+ Enable in production
```

---

## File Structure After Fork

```
plugins/arkived/
├── .claude-plugin/
│   └── plugin.json              # Updated name, version, counts
├── agents/
│   ├── review/                  # 12 agents
│   │   ├── performance-oracle.md
│   │   ├── pattern-recognition-specialist.md
│   │   ├── security-sentinel.md
│   │   ├── kieran-typescript-reviewer.md
│   │   ├── julik-frontend-races-reviewer.md
│   │   ├── architecture-strategist.md
│   │   ├── code-simplicity-reviewer.md
│   │   ├── agent-native-reviewer.md
│   │   ├── data-integrity-guardian.md      # MODIFIED
│   │   ├── deployment-verification-agent.md # MODIFIED
│   │   ├── design-reviewer.md              # USER'S
│   │   └── performance-guardian.md         # USER'S
│   ├── research/                # 5 agents
│   │   ├── best-practices-researcher.md
│   │   ├── framework-docs-researcher.md
│   │   ├── git-history-analyzer.md
│   │   ├── learnings-researcher.md
│   │   └── repo-research-analyst.md
│   ├── design/                  # 4 agents
│   │   ├── design-implementation-reviewer.md # MODIFIED
│   │   ├── design-iterator.md                # MODIFIED
│   │   ├── figma-design-sync.md              # MODIFIED
│   │   └── latex-validator.md                # USER'S
│   ├── workflow/                # 2 agents
│   │   ├── mass-change.md                    # USER'S
│   │   └── skill-router.md                   # USER'S
│   └── docs/                    # 1 agent
│       └── docs-maintainer.md                # USER'S
├── commands/
│   └── workflows/               # Modified for Arkived context
│       ├── brainstorm.md
│       ├── plan.md
│       ├── work.md
│       ├── review.md
│       └── compound.md
├── skills/
│   └── arkived-workflow/        # Renamed from compound-engineering
│       └── SKILL.md
├── README.md                    # Updated for Arkived
└── CHANGELOG.md                 # New fork changelog
```

---

## Next Steps

1. **Create fork structure** - Copy relevant agents, remove others
2. **Modify design agents** - Replace ERB with React/JSX patterns
3. **Modify data agents** - Update SQL examples for D1
4. **Update workflow commands** - Inject Arkived-specific context
5. **Update plugin.json** - New name, version, component counts
6. **Create installation guide** - Document the fork
