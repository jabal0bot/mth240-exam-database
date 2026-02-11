# Context7 + Memory System Integration

## How They Work Together

Context7 and the Memory System are complementary layers that together provide comprehensive knowledge management:

```
┌─────────────────────────────────────────────────────────────┐
│                    KNOWLEDGE LAYERS                         │
├─────────────────────────────────────────────────────────────┤
│  EXTERNAL (Context7)          │  INTERNAL (Memory)          │
│                               │                              │
│  📚 Official Documentation     │  🧠 Learned Patterns        │
│  - React API docs             │  - What worked for us       │
│  - GSAP methods               │  - Component patterns       │
│  - KaTeX commands             │  - Performance solutions    │
│  - Framer Motion props        │  - Design decisions         │
│                               │                              │
│  ✅ Version-accurate          │  ✅ Project-specific        │
│  ✅ Authoritative source      │  ✅ Evolves over time       │
│  ❌ Generic to all users      │  ❌ Only what we capture    │
└─────────────────────────────────────────────────────────────┘
```

## Context7 Setup

### How It Works
1. **MCP Server**: Runs as `npx @anthropic-ai/mcp-context7`
2. **Indexed Libraries**: Pre-indexed documentation for popular packages
3. **Query Interface**: Natural language queries return relevant docs
4. **Caching**: Results cached locally for performance

### Available Libraries
Currently configured for:
- `react` - React 19 API and patterns
- `react-router` - Routing documentation
- `framer-motion` - Animation library
- `gsap` - GreenSock animation platform
- `tailwindcss` - Utility classes and config
- `katex` - Math rendering
- `radix-ui` - Primitive components
- `hono` - Backend framework
- `cloudflare-workers` - Edge runtime

### Query Examples
```
"How does useEffect cleanup work in React?"
"Framer Motion AnimatePresence exit animations"
"GSAP ScrollTrigger snap configuration"
"KaTeX supported commands for integrals"
```

## Memory System Setup

### How It Works
1. **File-Based Storage**: JSON files in `.claude/memory/`
2. **Structured Layers**: Entities, Patterns, Decisions, Learnings
3. **Knowledge Graph**: Relationships between entities
4. **Temporal Validity**: Facts have creation/update timestamps

### Memory Types
| Type | Content | Example |
|------|---------|---------|
| `entities` | Project components | `engineering_library_aesthetic`, `gsap` |
| `patterns` | Code templates | Index card component, API hooks |
| `decisions` | ADRs | React 19 choice, Credit system |
| `learnings` | Session outcomes | Bundle reduction, GSAP cleanup |

## Integration Flow

### During Implementation
```
1. User asks for new feature
        ↓
2. Query Memory System
   → Check patterns/ for similar work
   → Check learnings/ for past issues
   → Load relevant entities
        ↓
3. Query Context7 (if needed)
   → API specifics for unfamiliar libraries
   → Best practices verification
   → Edge case handling
        ↓
4. Implement with combined knowledge
        ↓
5. Capture to Memory
   → New patterns discovered
   → Decisions made
   → Learnings (success/failure)
```

### Example: Creating New Component
```
User: "Create a new Card component"

Memory Query:
→ patterns/component_patterns.json
  Found: "index_card_component" with 95% success rate
  Template available

Context7 Query (if needed):
→ "React component composition patterns"
→ "Framer Motion whileHover variants"

Implementation:
→ Uses stored pattern + official best practices

Post-Implementation:
→ Capture any modifications to pattern
→ Update success rate
→ Document new variants
```

## Pre-Compact Hook Integration

The pre-compact hook bridges sessions by:

1. **Extracting** key context before compaction
2. **Condensing** into token-efficient format
3. **Storing** in `.claude/memory/last_session_context.md`
4. **Injecting** on session restart

### Injection Format
```markdown
## Last Session Context (Auto-Injected)

**When**: 2026-02-09 20:30 UTC

**Goal**: Implement lazy loading for landing page
**Active Files**: LandingPage.tsx, Navigation.tsx
**Recent Work**: feat: add ErrorBoundary; fix: ScrollTrigger cleanup
**Decisions**: Use React.lazy over dynamic imports (accepted)
**Completed**: T1 ScrollTrigger cleanup, T2 RAF throttling

### Relevant Patterns
- Index Card Component: Standard container with paper-aged background
- Framer Motion Animation: Page entrance with fadeInDirection

### Key Architecture Decisions
- Use React 19 + Vite for Frontend (accepted)
- Engineering Library Design Aesthetic (accepted)
```

## Token Efficiency Strategy

### Context7 (External)
- **When to query**: Specific API questions, unfamiliar libraries
- **Token cost**: Query-time only, cached results
- **Value**: Authoritative, version-accurate

### Memory (Internal)
- **When to query**: Project patterns, past decisions, learned solutions
- **Token cost**: Pre-loaded at session start (~500-1000 tokens)
- **Value**: Project-specific, battle-tested

### Pre-Compact Injection
- **When to inject**: Session restart after compaction
- **Token cost**: ~300-500 tokens
- **Value**: Critical context continuity

## Best Practices

1. **Query Context7 for**: New libraries, API specifics, official patterns
2. **Query Memory for**: Project conventions, past solutions, design system
3. **Capture to Memory**: Every decision, successful pattern, failure lesson
4. **Consolidate weekly**: Merge duplicates, archive outdated facts

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Context7 not responding | Check `claude mcp list` for connection |
| Memory files growing large | Run consolidation, archive old sessions |
| Outdated patterns | Update success rates, mark deprecated |
| Missing context after compaction | Check pre-compact hook ran, injection file exists |

## Configuration Reference

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-context7"]
    }
  },
  "context7": {
    "documentationSources": ["react", "gsap", ...],
    "autoQuery": true,
    "cacheResults": true
  },
  "memory": {
    "enabled": true,
    "persistenceLayer": "file-system",
    "consolidationInterval": "weekly"
  }
}
```
