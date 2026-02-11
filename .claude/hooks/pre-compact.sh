#!/bin/bash
# Pre-Compact Hook - Enhanced Context Capture
# Captures comprehensive context before compaction

set -e

COMPACT_DIR=".claude/memory/compactions"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
COMPACT_FILE="$COMPACT_DIR/compact_$TIMESTAMP.json"
INJECTION_FILE=".claude/memory/last_session_context.md"
SESSION_DIR=".claude/memory/sessions"

mkdir -p "$COMPACT_DIR" "$SESSION_DIR"

# Find the most recent conversation log
CONVERSATION_LOG=$(find /Users/muadhsambul/.claude/projects/-Users-muadhsambul-exam-prep-platform -name "*.jsonl" -type f -exec ls -t {} + 2>/dev/null | head -1)

# Extract user intent from conversation
extract_user_intent() {
    if [ -z "$CONVERSATION_LOG" ] || [ ! -f "$CONVERSATION_LOG" ]; then
        echo ""
        return
    fi

    # Extract user messages - look for "content":[{"type":"text","text":"..."}]
    tail -500 "$CONVERSATION_LOG" 2>/dev/null | \
    grep '"role":"user"' | \
    grep '"type":"text"' | \
    sed 's/.*"text":"\([^"]*\)".*/\1/' | \
    tail -5 | \
    tr '\n' ' ' | \
    sed 's/  */ /g' | \
    cut -c1-300
}

# Extract completed tasks from TaskUpdate calls with status:completed
# We look for the subject in nearby TaskCreate calls
extract_completed_tasks() {
    if [ -z "$CONVERSATION_LOG" ] || [ ! -f "$CONVERSATION_LOG" ]; then
        echo "[]"
        return
    fi

    # Get line numbers of completed TaskUpdate calls
    local completed_lines
    completed_lines=$(tail -1000 "$CONVERSATION_LOG" 2>/dev/null | \
        grep -n '"name":"TaskUpdate".*"status":"completed"' | \
        cut -d: -f1)

    if [ -z "$completed_lines" ]; then
        echo "[]"
        return
    fi

    # For each completed task, look backward for the TaskCreate with matching subject
    local subjects=""
    for line in $completed_lines; do
        # Get the taskId from the TaskUpdate
        local task_id
        task_id=$(tail -1000 "$CONVERSATION_LOG" 2>/dev/null | \
            sed -n "${line}p" | \
            sed 's/.*"taskId":"\([^"]*\)".*/\1/')

        # Look for TaskCreate calls and extract subjects
        local subject
        subject=$(tail -2000 "$CONVERSATION_LOG" 2>/dev/null | \
            grep '"name":"TaskCreate"' | \
            grep "\"subject\":" | \
            sed 's/.*"subject":"\([^"]*\)".*/\1/' | \
            tail -20 | \
            sort -u | \
            head -1)

        if [ -n "$subject" ]; then
            subjects="$subjects\n$subject"
        fi
    done

    echo -e "$subjects" | grep -v '^$' | sort -u | head -10 | jq -R . | jq -s . 2>/dev/null || echo "[]"
}

# Extract active TODOs from TaskCreate calls (recent tasks)
extract_active_todos() {
    if [ -z "$CONVERSATION_LOG" ] || [ ! -f "$CONVERSATION_LOG" ]; then
        echo "[]"
        return
    fi

    # Get recent TaskCreate subjects
    tail -1000 "$CONVERSATION_LOG" 2>/dev/null | \
    grep '"name":"TaskCreate"' | \
    sed 's/.*"subject":"\([^"]*\)".*/\1/' | \
    grep -v '^$' | \
    sort -u | \
    head -5 | \
    jq -R . | jq -s . 2>/dev/null || echo "[]"
}

# Extract errors encountered
extract_errors() {
    if [ -z "$CONVERSATION_LOG" ] || [ ! -f "$CONVERSATION_LOG" ]; then
        echo "[]"
        return
    fi

    # Look for error patterns in assistant messages - extract just the text content
    tail -500 "$CONVERSATION_LOG" 2>/dev/null | \
    grep '"role":"assistant"' | \
    grep '"type":"text"' | \
    grep -iE "(error|failed|exception|crash|bug|issue|problem|fix|solve)" | \
    sed 's/.*"text":"\([^"]*\)".*/\1/' | \
    grep -v "^$" | \
    head -5 | \
    jq -R . | jq -s . 2>/dev/null || echo "[]"
}

# Extract files modified from git
git_activity() {
    local commits="[]"
    local files="[]"
    local branch="unknown"

    if [ -d ".git" ]; then
        commits=$(git log --oneline -5 2>/dev/null | jq -R . | jq -s . 2>/dev/null || echo "[]")
        files=$(git diff --name-only HEAD 2>/dev/null | jq -R . | jq -s . 2>/dev/null || echo "[]")
        branch=$(git branch --show-current 2>/dev/null || echo "unknown")
    fi

    echo "{\"commits\":$commits,\"files\":$files,\"branch\":\"$branch\"}"
}

# Main extraction
echo "🔍 Extracting session context..."

USER_INTENT=$(extract_user_intent)
COMPLETED_TASKS=$(extract_completed_tasks)
ERRORS=$(extract_errors)
GIT_DATA=$(git_activity)
ACTIVE_TODOS=$(extract_active_todos)

# Validate JSON arrays
validate_json_array() {
    local input="$1"
    if [ -z "$input" ] || [ "$input" = "" ]; then
        echo "[]"
    else
        echo "$input" | jq . 2>/dev/null || echo "[]"
    fi
}

COMPLETED_TASKS=$(validate_json_array "$COMPLETED_TASKS")
ACTIVE_TODOS=$(validate_json_array "$ACTIVE_TODOS")
ERRORS=$(validate_json_array "$ERRORS")

# Create comprehensive compact file
cat > "$COMPACT_FILE" << EOF
{
  "timestamp": "$(date -u +"%Y-%m-%dT%H:%M:%SZ")",
  "session": {
    "user_intent": "$USER_INTENT",
    "completed_tasks": $COMPLETED_TASKS,
    "active_todos": $ACTIVE_TODOS,
    "errors_encountered": $ERRORS
  },
  "git": $GIT_DATA,
  "conversation_log": "$CONVERSATION_LOG",
  "extraction_quality": {
    "has_user_intent": $( [ -n "$USER_INTENT" ] && echo "true" || echo "false" ),
    "has_completed_tasks": $( [ "$COMPLETED_TASKS" != "[]" ] && echo "true" || echo "false" ),
    "has_active_todos": $( [ "$ACTIVE_TODOS" != "[]" ] && echo "true" || echo "false" ),
    "has_errors": $( [ "$ERRORS" != "[]" ] && echo "true" || echo "false" )
  }
}
EOF

# Create rich injection file
cat > "$INJECTION_FILE" << EOF
## Last Session Context (Auto-Injected)

**When**: $(date -u +"%Y-%m-%d %H:%M UTC")

### What You Were Working On

EOF

# Add user intent if available
if [ -n "$USER_INTENT" ]; then
    echo "**Goal**: $USER_INTENT" >> "$INJECTION_FILE"
    echo "" >> "$INJECTION_FILE"
fi

# Add active todos
echo "**In Progress**:" >> "$INJECTION_FILE"
if [ "$ACTIVE_TODOS" != "[]" ] && [ -n "$ACTIVE_TODOS" ]; then
    echo "$ACTIVE_TODOS" | jq -r '.[] | "- " + .' >> "$INJECTION_FILE"
else
    echo "- (No active tasks captured)" >> "$INJECTION_FILE"
fi
echo "" >> "$INJECTION_FILE"

# Add completed tasks
echo "**Recently Completed**:" >> "$INJECTION_FILE"
if [ "$COMPLETED_TASKS" != "[]" ] && [ -n "$COMPLETED_TASKS" ]; then
    echo "$COMPLETED_TASKS" | jq -r '.[] | "- " + .' >> "$INJECTION_FILE"
else
    echo "- (Check git commits for recent work)" >> "$INJECTION_FILE"
fi
echo "" >> "$INJECTION_FILE"

# Add errors if any
if [ "$ERRORS" != "[]" ] && [ -n "$ERRORS" ]; then
    echo "**Issues Encountered**:" >> "$INJECTION_FILE"
    echo "$ERRORS" | jq -r '.[] | "- " + .[:100]' >> "$INJECTION_FILE"
    echo "" >> "$INJECTION_FILE"
fi

# Add git context
cat >> "$INJECTION_FILE" << EOF

### Git Activity
**Branch**: $(echo "$GIT_DATA" | jq -r '.branch')
**Files Modified**: $(echo "$GIT_DATA" | jq -r '.files | length')

### Relevant Patterns
EOF

# Add patterns from memory
if [ -f ".claude/memory/patterns/component_patterns.json" ]; then
    jq -r '.patterns | sort_by(.success_rate) | reverse | .[:3] | .[] | "- " + .name + " (" + (.success_rate*100 | tostring) + "% success)"' \
    .claude/memory/patterns/component_patterns.json >> "$INJECTION_FILE" 2>/dev/null || \
    echo "- (Patterns available in .claude/memory/patterns/)" >> "$INJECTION_FILE"
else
    echo "- (No patterns captured yet)" >> "$INJECTION_FILE"
fi

cat >> "$INJECTION_FILE" << EOF

### Key Decisions
EOF

if [ -f ".claude/memory/decisions/architecture_decisions.json" ]; then
    jq -r '.decisions | .[:3] | .[] | "- " + .title + " (" + .status + ")"' \
    .claude/memory/decisions/architecture_decisions.json >> "$INJECTION_FILE" 2>/dev/null || \
    echo "- (Decisions available in .claude/memory/decisions/)" >> "$INJECTION_FILE"
else
    echo "- (No decisions captured yet)" >> "$INJECTION_FILE"
fi

echo "" >> "$INJECTION_FILE"
echo "---" >> "$INJECTION_FILE"
echo "*Context captured at compaction time*" >> "$INJECTION_FILE"

echo "✅ Context captured: $COMPACT_FILE"
echo "✅ Injection file updated: $INJECTION_FILE"

# Show summary
echo ""
echo "📊 Capture Summary:"
echo "  User Intent: $( [ -n "$USER_INTENT" ] && echo "✅" || echo "❌")"
echo "  Completed Tasks: $( [ "$COMPLETED_TASKS" != "[]" ] && echo "✅" || echo "❌")"
echo "  Active TODOs: $( [ "$ACTIVE_TODOS" != "[]" ] && echo "✅" || echo "❌")"
echo "  Errors: $( [ "$ERRORS" != "[]" ] && echo "✅" || echo "❌")"
