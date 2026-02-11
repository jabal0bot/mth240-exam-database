---
name: warn-skill-router-bypass
enabled: true
event: prompt
conditions:
  - field: user_prompt
    operator: regex_match
    pattern: (create|build|make|implement|add).*(component|feature|page|ui)
---

🎯 **Skill Router Check**

The user is asking for implementation work. Before proceeding:

**Required:** Run `@skill-router` to classify and route this task properly.

**Why this matters:**
- Ensures the right workflow is used
- Prevents bypassing established patterns
- Routes to appropriate skills (@frontend-design, @code-simplifier, etc.)
- Maintains consistency with project conventions

**Auto-detected keywords:** create, build, make, implement, add + component/feature/page/ui

**Action:**
1. Invoke `@skill-router` with the user's request
2. Follow the routing decision
3. Do NOT proceed with raw implementation

This enforces the workflow discipline defined in WORKFLOW_GUIDE.md.
