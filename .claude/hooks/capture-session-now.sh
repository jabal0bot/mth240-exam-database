#!/bin/bash
# Manual Session Context Capture
# Run this before restarting to preserve current session context

SESSION_ID="${1:-manual_$(date +%s)}"
SESSION_NAME="${2:-Session}"
MEMORY_DIR=".claude/memory/sessions"
INJECTION_FILE=".claude/memory/last_session_context.md"

mkdir -p "$MEMORY_DIR"

echo "📝 Capturing context for: $SESSION_NAME"

# Create session capture
cat > "$MEMORY_DIR/${SESSION_ID}.json" << 'EOF'
{
  "session_id": "$SESSION_ID",
  "session_name": "$SESSION_NAME",
  "captured_at": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "context": {
    "working_directory": "$(pwd)",
    "branch": "$(git branch --show-current 2>/dev/null || echo 'unknown')",
    "recent_commits": $(git log --oneline -3 --format='"%s"' 2>/dev/null | jq -R . | jq -s . || echo '[]'),
    "modified_files": $(git diff --name-only HEAD 2>/dev/null | jq -R . | jq -s . || echo '[]'),
    "untracked_files": $(git ls-files --others --exclude-standard 2>/dev/null | jq -R . | jq -s . || echo '[]')
  },
  "notes": "CAPTURED_BEFORE_RESTART"
}
EOF

# Append to injection file
cat >> "$INJECTION_FILE" << EOF

---
## $SESSION_NAME (Pre-Restart Capture)
**Time**: $(date -u +"%Y-%m-%d %H:%M UTC")
**Directory**: $(pwd)
**Branch**: $(git branch --show-current 2>/dev/null || echo 'unknown')
**Active Files**: $(git diff --name-only HEAD 2>/dev/null | tr '\n' ', ' | sed 's/,$//' | head -c 100)
EOF

echo "✅ Captured to: $MEMORY_DIR/${SESSION_ID}.json"
echo "📄 Appended to: $INJECTION_FILE"
