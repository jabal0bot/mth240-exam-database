#!/bin/bash
# Update documentation timestamp when markdown files are edited
# Called by PreToolUse hook

file_path=$(cat)

# Check if it's a markdown file
if echo "$file_path" | grep -qE '\.md$'; then
    # Check if file has frontmatter
    if head -1 "$file_path" | grep -q "^---"; then
        # Update the updated field
        today=$(date +%Y-%m-%d)
        sed -i.bak "s/^updated: .*/updated: $today/" "$file_path" 2>/dev/null && rm -f "$file_path.bak" || true
    fi
fi
