#!/bin/bash
# Context-Aware Insights Trigger
# Automatically runs /insights (usage report) when context hits 5% or lower
# Also triggers /arkived:compound for knowledge capture

set -e

# Configuration
CONTEXT_THRESHOLD=5  # Trigger at 5% remaining

# Get context usage from Claude Code (if available via environment)
# This is a placeholder - actual implementation depends on Claude Code's API
# For now, we use a heuristic based on conversation log size

CONVERSATION_LOG=$(find /Users/muadhsambul/.claude/projects/-Users-muadhsambul-exam-prep-platform -name "*.jsonl" -type f -exec ls -t {} + 2>/dev/null | head -1)

if [ -z "$CONVERSATION_LOG" ] || [ ! -f "$CONVERSATION_LOG" ]; then
    echo "⚠️ No conversation log found, skipping insights trigger"
    exit 0
fi

# Estimate context usage based on conversation log size
# This is a rough heuristic - 1MB ≈ 20% context for typical usage
LOG_SIZE=$(stat -f%z "$CONVERSATION_LOG" 2>/dev/null || stat -c%s "$CONVERSATION_LOG" 2>/dev/null || echo "0")
LOG_SIZE_MB=$((LOG_SIZE / 1024 / 1024))

# Rough estimate: 5MB = 100% context
ESTIMATED_PERCENT=$((LOG_SIZE_MB * 20))

if [ "$ESTIMATED_PERCENT" -gt 100 ]; then
    ESTIMATED_PERCENT=100
fi

REMAINING_PERCENT=$((100 - ESTIMATED_PERCENT))

echo "📊 Context estimate: ${ESTIMATED_PERCENT}% used, ${REMAINING_PERCENT}% remaining"

# Check if we should trigger insights
if [ "$REMAINING_PERCENT" -le "$CONTEXT_THRESHOLD" ]; then
    echo "🚨 Context at ${REMAINING_PERCENT}% (threshold: ${CONTEXT_THRESHOLD}%)"
    echo "🔄 Triggering automatic insights capture..."

    # Create marker file to trigger /arkived:insights
    # (which runs both /insights usage report AND /arkived:compound)
    touch ".claude/memory/.arkived_insights_pending"

    echo "✅ Auto-trigger marker created"
    echo "📝 Next session will auto-run: /arkived:insights (usage report + knowledge capture)"
else
    echo "✅ Context healthy (${REMAINING_PERCENT}% remaining), no action needed"
fi
