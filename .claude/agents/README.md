# Subagents

Specialized agents for code review and validation with full Opus capabilities.

## Available Agents

| Agent | File | Purpose | Skills |
|-------|------|---------|--------|
| design-reviewer | `design-reviewer.md` | UI/UX consistency | `@frontend-design`, `@vercel-react-best-practices`, `@memory-systems` |
| performance-guardian | `performance-guardian.md` | Performance optimization | `@vercel-react-best-practices`, `@memory-systems`, `@superpowers:systematic-debugging` |
| latex-validator | `latex-validator.md` | Math content validation | `@memory-systems`, `@superpowers:systematic-debugging` |

## Usage

### From Skills
```
Task: Review this component for design consistency
Subagent: design-reviewer
Files: src/components/Button.tsx
```

### From CLI
```bash
claude -p "Review src/components/Button.tsx for design consistency" --agent design-reviewer
```

## Model Configuration
All agents use **Opus** model for maximum reasoning capability.

## Context7 Integration
Each agent queries Context7 for relevant documentation:
- **design-reviewer**: React patterns, Framer Motion, Tailwind
- **performance-guardian**: React optimization, animation performance
- **latex-validator**: KaTeX commands, LaTeX best practices

## Pre-Execution Steps
All agents automatically:
1. Read relevant memory files (patterns, learnings)
2. Query Context7 for documentation
3. Check similar files in codebase for consistency

## Post-Execution Steps
All agents automatically:
1. Update `.claude/memory/learnings/` with findings
2. Capture new patterns if identified
3. Document recommendations
