---
name: block-force-push
enabled: true
event: bash
pattern: git\s+push\s+.*--force|git\s+push\s+-f
action: block
---

🛑 **FORCE PUSH BLOCKED**

You attempted to force push to git, which can overwrite history and cause data loss for the team.

**Why this is blocked:**
- Force push rewrites git history
- Can delete commits from other team members
- Makes it impossible to track what happened
- Can lose work permanently

**Safe alternatives:**
- Use `git push --force-with-lease` (safer, fails if others pushed)
- Merge or rebase normally and resolve conflicts
- Create a new branch if history is messy
- Ask the user for explicit confirmation if absolutely necessary

**If you need to fix a mistake:**
1. Create a revert commit: `git revert <commit>`
2. Or create a fix commit and explain in the message
3. Never rewrite shared history

Only proceed with explicit user approval.
