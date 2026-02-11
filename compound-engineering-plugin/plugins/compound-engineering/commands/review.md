---
name: arkived:review
description: Comprehensive code review using parallel review agents. Use after implementing features or before merging.
argument-hint: "[path to code or PR description]"
---

# Arkived Review Command

## Purpose

Run comprehensive code reviews using parallel review agents. This command uses the requesting-code-review skill for thorough quality checks.

## Invocation

The user wants to review: **$ARGUMENTS**

## Process

1. **Load the requesting-code-review skill**
   ```
   Skill: superpowers:requesting-code-review
   ```

2. **Follow the skill's guidance**
   - Identify review scope
   - Spawn parallel review agents
   - Synthesize findings
   - Prioritize issues

3. **Review Dimensions**
   - Code correctness
   - Architecture and design
   - Performance
   - Security
   - Testing
   - Documentation

## Arkived-Specific Review Agents

Use these custom agents for Arkived reviews:

- `@design-reviewer` - UI/UX consistency
  - Engineering Library aesthetic compliance
  - Color token usage
  - Typography hierarchy
  - Component patterns

- `@performance-guardian` - Performance
  - React optimization
  - Bundle size
  - Cloudflare edge performance
  - Database query efficiency

- `@latex-validator` - Math content
  - LaTeX syntax correctness
  - Rendering validation
  - Accessibility

- `@docs-maintainer` - Documentation
  - CLAUDE.md updates
  - Code comments
  - API documentation

## Arkived Quality Standards

**TypeScript:**
- Strict mode compliance
- No unused variables
- Explicit types on public APIs

**React:**
- Proper hook usage
- Error boundaries
- Performance optimizations

**Design:**
- Correct color tokens
- Sharp corners (2px)
- Proper font classes

**Backend:**
- Input validation
- Error handling
- D1 query efficiency

## Output

Create review report with:
- Summary of findings
- Priority issues (P0, P1, P2)
- Recommendations
- Next steps

## Next Steps

After review:
- `/arkived:resolve-todo-parallel` - Fix identified issues
- Address findings manually
- Proceed to testing
