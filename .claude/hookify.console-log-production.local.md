---
name: warn-console-log-production
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: \.(tsx?|jsx?)$
  - field: new_text
    operator: regex_match
    pattern: console\.(log|warn|error|debug)\(
---

⚠️ **Console statement detected in production code**

You're adding a `console.log()` (or warn/error/debug) statement.

**Why this matters for Arkived:**
- Debug logs shouldn't ship to production
- Console output can expose sensitive data in browser
- Impacts performance for users
- The Engineering Library aesthetic values clean, professional code

**Alternatives:**
- Use proper error boundaries for error handling
- Remove debug logs before committing
- Use React DevTools for debugging component state
- For backend (Workers), use structured logging if needed

**If this is temporary debugging:**
Make sure to remove it before marking the task complete.
