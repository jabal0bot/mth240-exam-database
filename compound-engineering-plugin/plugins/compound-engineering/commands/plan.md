---
name: arkived:plan
description: Create comprehensive implementation plans with parallel subagent research. Use when you have clear requirements and need a detailed execution plan.
argument-hint: "[feature description or path to requirements]"
---

# Arkived Plan Command

## Purpose

Create a comprehensive, implementation-ready plan by delegating research to parallel subagents. This command uses the writing-plans skill to create detailed plans.

## Invocation

The user wants to plan: **$ARGUMENTS**

## Process

1. **Load the writing-plans skill**
   ```
   Skill: superpowers:writing-plans
   ```

2. **Follow the skill's guidance**
   - Parse requirements
   - Spawn parallel research agents
   - Synthesize findings
   - Create structured plan

3. **Plan Structure**
   Plans should include:
   - Overview and goals
   - Technical approach
   - Implementation phases
   - File changes
   - Testing strategy
   - Acceptance criteria

## Arkived Context

This is for the Arkived project (React 19, TypeScript, Tailwind CSS, Cloudflare Workers, LaTeX math education platform). Plans should consider:

**Frontend (React 19 + Vite):**
- Component structure in `frontend/src/components/`
- Pages in `frontend/src/pages/`
- API client in `frontend/src/lib/api.ts`
- Auth via AuthContext

**Backend (Cloudflare Workers + Hono + D1):**
- API routes in `worker/src/index.ts`
- Database schema considerations
- Edge deployment constraints

**Design System:**
- Engineering Library aesthetic
- Color tokens: paper-cream, blueprint-navy, stamp-red
- Typography: font-serif, font-condensed, font-mono
- Sharp corners (2px border-radius)

**LaTeX:**
- Math rendering requirements
- LatexRenderer component usage
- Validation needs

## Output Location

Save plans to: `docs/plans/YYYY-MM-DD-[feature-name]-plan.md`

## Next Steps

After planning, suggest:
- `/arkived:deepen-plan [plan-path]` - Enhance with more research
- `/arkived:work [plan-path]` - Start implementation
- `/arkived:review [plan-path]` - Review plan before implementation
