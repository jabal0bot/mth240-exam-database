---
name: arkived-brainstorm
description: Explore user intent, approaches, and design decisions before planning. Use when requirements are unclear, multiple approaches exist, or trade-offs need exploration.
argument-hint: "[feature or problem to brainstorm]"
---

# Arkived Brainstorm Command

## Purpose

Explore WHAT to build before diving into HOW to build it. This command guides the brainstorming process to clarify requirements and explore approaches.

## Invocation

The user wants to brainstorm: **$ARGUMENTS**

## Process

1. **Load the brainstorming skill**
   ```
   Skill: brainstorming
   ```

2. **Follow the skill's guidance**
   - Assess requirement clarity
   - Ask clarifying questions one at a time
   - Explore trade-offs and approaches
   - Document decisions

3. **Output**
   - Summarize what was decided
   - Document key trade-offs considered
   - Note any open questions
   - Suggest next steps (planning, implementation, or more research)

## Arkived Context

This is for the Arkived project (React 19, TypeScript, Tailwind CSS, Cloudflare Workers, LaTeX math education platform). Consider:
- Engineering Library design aesthetic (paper-cream, blueprint-navy, stamp-red)
- LaTeX rendering requirements for math content
- Credit system and user progression
- Performance on Cloudflare edge

## When Complete

Once brainstorming is done, suggest the next step:
- `/arkived:plan [feature]` - Create implementation plan
- `/arkived:work [plan]` - Start implementation (if plan exists)
- Research specific technical questions
