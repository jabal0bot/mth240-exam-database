#!/bin/bash
# Post-Session Learning Hook
# Captures learnings from the session for permanent memory

SESSION_ID="${1:-$(date +%s)}"
MEMORY_DIR=".claude/memory"
SESSION_FILE="$MEMORY_DIR/sessions/session_${SESSION_ID}.json"

# Only run if there was a session file created
if [ ! -f "$SESSION_FILE" ]; then
  exit 0
fi

# Extract patterns from git diff
echo "🔍 Analyzing session for learnings..."

# Count files modified
FILES_MODIFIED=$(git diff --name-only HEAD | wc -l)

# Check for TypeScript errors
TS_ERRORS=$(cd frontend && npx tsc --noEmit 2>&1 | grep -c "error TS" || echo "0")

# Update session file with end time and summary
node -e "
const fs = require('fs');
const session = JSON.parse(fs.readFileSync('$SESSION_FILE', 'utf8'));
session.end_time = new Date().toISOString();
session.files_modified_count = $FILES_MODIFIED;
session.ts_errors_at_end = $TS_ERRORS;

// Extract learnings from git log
const lastCommit = require('child_process').execSync('git log -1 --pretty=%B').toString();
if (lastCommit.includes('fix:') || lastCommit.includes('bugfix:')) {
  session.learnings.push({
    type: 'fix',
    description: lastCommit.split('\n')[0],
    date: new Date().toISOString()
  });
}

fs.writeFileSync('$SESSION_FILE', JSON.stringify(session, null, 2));
"

# Consolidate if it's been a week since last consolidation
LAST_CONSOLIDATION=$(cat "$MEMORY_DIR/consolidated/knowledge_graph.json" | grep -o '"last_consolidated": "[^"]*"' | cut -d'"' -f4)
if [ -n "$LAST_CONSOLIDATION" ]; then
  LAST_EPOCH=$(date -j -f "%Y-%m-%dT%H:%M:%SZ" "$LAST_CONSOLIDATION" "+%s" 2>/dev/null || echo "0")
  CURRENT_EPOCH=$(date +%s)
  WEEK_SECONDS=$((7 * 24 * 60 * 60))

  if [ $((CURRENT_EPOCH - LAST_EPOCH)) -gt $WEEK_SECONDS ]; then
    echo "🧠 Running memory consolidation..."
    # Trigger consolidation via compound-engineering workflow if available
    # This is where you'd call a consolidation script
  fi
fi

echo "✅ Session learning captured"
