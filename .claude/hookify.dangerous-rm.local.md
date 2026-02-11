---
name: block-dangerous-rm
enabled: true
event: bash
pattern: rm\s+-rf|rm\s+-f\s+/
action: block
---

🛑 **DANGEROUS COMMAND BLOCKED**

You attempted to run a destructive `rm` command that could delete important files.

**Why this is blocked:**
- `rm -rf` is irreversible and can delete entire directories
- Accidental usage has caused data loss for many developers
- This project has important files in `.claude/memory/` that should never be deleted

**Safe alternatives:**
- Move to trash: `mv <file> ~/.Trash/` (macOS) or `gio trash <file>` (Linux)
- Use `rm -i` for interactive confirmation
- Double-check the path before running destructive commands

If you absolutely need to run this command, ask the user for explicit confirmation first.
