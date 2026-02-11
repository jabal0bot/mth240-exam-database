# Arkived Memory System

This directory contains the permanent memory layer for the Arkived project, enabling self-learning and compounded knowledge improvement across Claude sessions.

## Memory Architecture

### Layer 1: Working Memory (Context Window)
- Active task context
- Current conversation
- Recently retrieved facts

### Layer 2: Short-Term Memory (Session Storage)
- Current session state: `sessions/session_*.json`
- Task progress tracking
- Temporary working data

### Layer 3: Long-Term Memory (Structured Storage)
- **Entities** (`entities/`): Project components, libraries, people
- **Patterns** (`patterns/`): Successful code patterns and templates
- **Decisions** (`decisions/`): Architecture Decision Records (ADRs)
- **Learnings** (`learnings/`): Successes, failures, insights

### Layer 4: Consolidated Knowledge (`consolidated/`)
- Knowledge graph with relationships
- Temporal facts with validity periods
- Community clustering for related concepts

## Memory Types

### Entity Memory
Track persistent entities across sessions:
- Components (Button, Card, Modal)
- Libraries (GSAP, Framer Motion, KaTeX)
- Services (API endpoints, external integrations)
- People (stakeholders, domain experts)

### Pattern Memory
Capture reusable patterns with:
- Template code
- Usage context
- Success rate tracking
- Example implementations

### Decision Memory
Architecture Decision Records with:
- Context and constraints
- Decision rationale
- Consequences (positive/negative)
- Reversibility assessment

### Learning Memory
Session-to-session learning:
- What worked
- What failed
- Insights discovered
- Anti-patterns to avoid

## Usage

### Reading Memory
```
Memory entities loaded from .claude/memory/entities/
Knowledge graph: .claude/memory/consolidated/knowledge_graph.json
Recent learnings: .claude/memory/learnings/
```

### Writing Memory
New memories are automatically captured via hooks:
- Successful pattern implementations → `patterns/`
- Architecture decisions → `decisions/`
- Learnings from failures/successes → `learnings/`

### Consolidation
Run weekly consolidation to:
1. Merge duplicate entities
2. Update relationship strengths
3. Archive outdated facts
4. Summarize community clusters

## Integration with Context7

The memory system works with Context7 MCP for:
- Live documentation lookup (React, GSAP, etc.)
- Version-accurate API references
- Best practice retrieval

Query pattern:
```
Search Context7 for [library] [concept]
Apply learned patterns from memory
Generate implementation
```

## Self-Learning Loop

1. **Observe**: Track what happens during implementation
2. **Capture**: Write outcomes to appropriate memory file
3. **Retrieve**: Check memory before starting similar tasks
4. **Apply**: Use learned patterns and avoid past mistakes
5. **Improve**: Update success rates, consolidate knowledge

## Memory Query Examples

**Find patterns for component type:**
```bash
grep -r "type.*card" .claude/memory/patterns/
```

**Check past decisions about a technology:**
```bash
grep -r "gsap" .claude/memory/decisions/
```

**Review recent failures:**
```bash
cat .claude/memory/learnings/* | jq '.learnings[] | select(.type == "failure")'
```
