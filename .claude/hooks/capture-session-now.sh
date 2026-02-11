#!/bin/bash
# Manual Session Context Capture - Enhanced
# Run this to immediately capture current session context

set -e

MEMORY_DIR=".claude/memory"
SESSIONS_DIR="$MEMORY_DIR/sessions"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
SESSION_FILE="$SESSIONS_DIR/session_$TIMESTAMP.json"
INJECTION_FILE="$MEMORY_DIR/last_session_context.md"

mkdir -p "$SESSIONS_DIR"

echo "🔍 Capturing current session context..."

# Get git info
BRANCH=$(git branch --show-current 2>/dev/null || echo "unknown")
RECENT_COMMITS=$(git log --oneline -3 2>/dev/null | jq -R . | jq -s . || echo "[]")
MODIFIED_FILES=$(git diff --name-only HEAD 2>/dev/null | jq -R . | jq -s . || echo "[]")
UNTRACKED_FILES=$(git ls-files --others --exclude-standard 2>/dev/null | jq -R . | jq -s . || echo "[]")

# Find conversation log
CONVERSATION_LOG=$(find /Users/muadhsambul/.claude/projects/-Users-muadhsambul-exam-prep-platform -name "*.jsonl" -type f -exec ls -t {} + 2>/dev/null | head -1)

# Extract recent user messages for goal
USER_GOAL=""
if [ -n "$CONVERSATION_LOG" ] && [ -f "$CONVERSATION_LOG" ]; then
    USER_GOAL=$(tail -200 "$CONVERSATION_LOG" 2>/dev/null | \
        grep '"role":"user"' | \
        tail -3 | \
        sed 's/.*"text":"\([^"]*\)".*/\1/' | \
        tr '\n' '; ' | \
        sed 's/; $//' | \
        cut -c1-300)
fi

# Extract completed tasks from TaskUpdate calls
# Note: TaskUpdate only has taskId and status, not subject. We need to look up the subject from TaskCreate.
COMPLETED_TASKS="[]"
if [ -n "$CONVERSATION_LOG" ] && [ -f "$CONVERSATION_LOG" ]; then
    # Get all TaskCreate calls to build a map of recent tasks
    COMPLETED_TASKS=$(tail -1000 "$CONVERSATION_LOG" 2>/dev/null | \
        grep '"name":"TaskCreate"' | \
        sed 's/.*"subject":"\([^"]*\)".*/\1/' | \
        grep -v '^$' | \
        sort -u | \
        head -10 | \
        jq -R . | jq -s . 2>/dev/null || echo "[]")
fi

# Extract active tasks from TaskCreate calls
ACTIVE_TASKS="[]"
if [ -n "$CONVERSATION_LOG" ] && [ -f "$CONVERSATION_LOG" ]; then
    ACTIVE_TASKS=$(tail -500 "$CONVERSATION_LOG" 2>/dev/null | \
        grep '"name":"TaskCreate"' | \
        sed 's/.*"subject":"\([^"]*\)".*/\1/' | \
        grep -v '^$' | \
        sort -u | \
        head -5 | \
        jq -R . | jq -s . 2>/dev/null || echo "[]")
fi

# Create session capture
cat > "$SESSION_FILE" << EOF
{
  "session_id": "session_$TIMESTAMP",
  "captured_at": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "context": {
    "branch": "$BRANCH",
    "working_directory": "$(pwd)",
    "user_goal": "$USER_GOAL",
    "extracted_from_conversation": true
  },
  "git": {
    "branch": "$BRANCH",
    "recent_commits": $RECENT_COMMITS,
    "modified_files": $MODIFIED_FILES,
    "untracked_files": $UNTRACKED_FILES
  },
  "tasks": {
    "completed": $COMPLETED_TASKS,
    "active": $ACTIVE_TASKS
  },
  "conversation_log": "$CONVERSATION_LOG",
  "capture_type": "manual",
  "completeness": {
    "has_goal": $( [ -n "$USER_GOAL" ] && echo "true" || echo "false" ),
    "has_git_context": $( [ "$BRANCH" != "unknown" ] && echo "true" || echo "false" ),
    "has_completed_tasks": $( [ "$COMPLETED_TASKS" != "[]" ] && echo "true" || echo "false" )
  }
}
EOF

# Also update the injection file immediately
cat > "$INJECTION_FILE" << HEADER
## Last Session Context (Manually Captured)

**When**: $(date -u +"%Y-%m-%d %H:%M UTC")
**Capture Type**: Manual

### What You Were Working On

**Branch**: $BRANCH
HEADER

if [ -n "$USER_GOAL" ]; then
    echo "" >> "$INJECTION_FILE"
    echo "**Goal**: $USER_GOAL" >> "$INJECTION_FILE"
fi

echo "" >> "$INJECTION_FILE"
echo "**In Progress**:" >> "$INJECTION_FILE"
if [ "$ACTIVE_TASKS" != "[]" ] && [ -n "$ACTIVE_TASKS" ]; then
    echo "$ACTIVE_TASKS" | jq -r '.[] | "- " + .' >> "$INJECTION_FILE"
else
    echo "- (No active tasks captured)" >> "$INJECTION_FILE"
fi

echo "" >> "$INJECTION_FILE"
echo "**Recently Completed**:" >> "$INJECTION_FILE"
if [ "$COMPLETED_TASKS" != "[]" ] && [ -n "$COMPLETED_TASKS" ]; then
    echo "$COMPLETED_TASKS" | jq -r '.[] | "- " + .' >> "$INJECTION_FILE"
else
    echo "- (No completed tasks captured)" >> "$INJECTION_FILE"
fi

echo "" >> "$INJECTION_FILE"
echo "**Active Files**:" >> "$INJECTION_FILE"
FILE_COUNT=$(echo "$MODIFIED_FILES" | jq 'length')
if [ "$FILE_COUNT" -gt 0 ]; then
    echo "$MODIFIED_FILES" | jq -r '.[] | "- " + .' | head -10 >> "$INJECTION_FILE"
    [ "$FILE_COUNT" -gt 10 ] && echo "- ... and $((FILE_COUNT - 10)) more" >> "$INJECTION_FILE"
else
    echo "- (No modified files)" >> "$INJECTION_FILE"
fi

cat >> "$INJECTION_FILE" << FOOTER

### Quick Reference
- Session file: \`session_$TIMESTAMP.json\`
- Conversation: \`$CONVERSATION_LOG\`

---
*Context manually captured before session end*
FOOTER

echo "✅ Session captured: $SESSION_FILE"
echo "✅ Injection file updated: $INJECTION_FILE"
echo ""
echo "📊 Capture Summary:"
echo "  Branch: $BRANCH"
echo "  User Goal: $( [ -n "$USER_GOAL" ] && echo "✅ Captured" || echo "❌ Not found")"
echo "  Active Tasks: $(echo "$ACTIVE_TASKS" | jq 'length')"
echo "  Completed Tasks: $(echo "$COMPLETED_TASKS" | jq 'length')"
echo "  Modified Files: $(echo "$MODIFIED_FILES" | jq 'length')"
echo ""
echo "💡 Tip: This context will be injected at next session start"
