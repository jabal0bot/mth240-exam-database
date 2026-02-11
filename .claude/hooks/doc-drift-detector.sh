#!/bin/bash
# Doc Drift Detector
# Runs before compaction to detect code changes that need doc updates

DRIFT_LOG=".claude/memory/docs/drift-detection.json"
mkdir -p ".claude/memory/docs"

# Get files changed in this session
CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null | grep -E '\.(tsx?|jsx?|py|rb|go)$' || echo "")

# Get recently modified docs
RECENT_DOCS=$(find docs/ -type f -mtime -1 2>/dev/null | head -20 || echo "")

# Detect potential drift
echo "🔍 Checking for documentation drift..."

echo "{" > "$DRIFT_LOG"
echo "  \"detected_at\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"," >> "$DRIFT_LOG"
echo "  \"session_changes\": [" >> "$DRIFT_LOG"

FIRST=true
for file in $CHANGED_FILES; do
  # Skip if corresponding doc was updated
  base=$(basename "$file" | sed 's/\.[^.]*$//')
  doc_pattern="$base"

  # Check if doc exists and was updated
  doc_updated=$(echo "$RECENT_DOCS" | grep -i "$doc_pattern" || echo "")

  if [ -n "$doc_updated" ]; then
    status="synced"
  elif [ -f "docs/$doc_pattern.md" ] || [ -f "docs/${doc_pattern}.md" ]; then
    status="needs_update"
  else
    status="undocumented"
  fi

  if [ "$FIRST" = true ]; then
    FIRST=false
  else
    echo "," >> "$DRIFT_LOG"
  fi

  echo -n "    {\"file\": \"$file\", \"status\": \"$status\"}" >> "$DRIFT_LOG"
done

echo "" >> "$DRIFT_LOG"
echo "  ]," >> "$DRIFT_LOG"
echo "  \"recommendations\": []" >> "$DRIFT_LOG"
echo "}" >> "$DRIFT_LOG"

# Count issues needing attention
NEEDS_UPDATE=$(grep -c "needs_update" "$DRIFT_LOG" || echo "0")
UNDOCUMENTED=$(grep -c "undocumented" "$DRIFT_LOG" || echo "0")

if [ "$NEEDS_UPDATE" -gt 0 ] || [ "$UNDOCUMENTED" -gt 0 ]; then
  echo "⚠️  Doc drift detected:"
  echo "   - $NEEDS_UPDATE files need doc updates"
  echo "   - $UNDOCUMENTED files are undocumented"
  echo "   Run: @docs-maintainer to fix"
fi
