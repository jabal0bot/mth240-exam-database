---
name: arkived:work
description: Execute implementation plans with parallel subagent delegation. Use when you have a plan and need to implement it.
argument-hint: "[path to plan file or feature description]"
---

# Arkived Work Command

## Purpose

Execute implementation plans by delegating to parallel subagents. This command uses the subagent-driven-development skill for systematic execution.

## Invocation

The user wants to implement: **$ARGUMENTS**

## Process

1. **Load the subagent-driven-development skill**
   ```
   Skill: superpowers:subagent-driven-development
   ```

2. **Follow the skill's guidance**
   - Read the plan (if path provided)
   - Identify parallelizable tasks
   - Spawn subagents for each task
   - Synthesize results
   - Handle dependencies

3. **Execution Strategy**
   - Break work into independent chunks
   - Spawn multiple subagents in parallel
   - Use appropriate agent types for each task
   - Coordinate dependencies

## Arkived-Specific Agents

Use these Arkived custom agents when appropriate:

- `@design-reviewer` - UI/UX consistency with Engineering Library aesthetic
- `@performance-guardian` - Performance optimization for React/Cloudflare
- `@latex-validator` - Math content validation
- `@docs-maintainer` - Documentation updates
- `@mass-change` - Codebase-wide changes
- `@skill-router` - Task classification
- `@arkived-orchestrator` - Complex multi-step orchestration

## Arkived Context

**Frontend Patterns:**
- React 19 with TypeScript strict mode
- Tailwind CSS with custom design tokens
- Framer Motion for animations
- LatexRenderer for math
- ErrorApology for error states

**Backend Patterns:**
- Hono framework on Cloudflare Workers
- D1 database for persistence
- JWT auth with httpOnly cookies
- Structured API responses

**Quality Checks:**
- TypeScript strict mode (no unused vars, no implicit any)
- No console.log in production code
- Error boundaries for components
- Design system compliance

## Memory Capture

After completing work:
1. Capture patterns to `.claude/memory/patterns/`
2. Document learnings to `.claude/memory/learnings/`
3. Update knowledge graph if significant

## Next Steps

After work completes:
- `/arkived:review` - Code review
- `/arkived:test-browser` - Browser testing
- `/arkived:compound` - Document learnings
