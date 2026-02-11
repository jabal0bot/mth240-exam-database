#!/bin/bash
# Auto-generate INDEX.md from documentation frontmatter

set -e

DOCS_DIR="${1:-docs}"
OUTPUT_FILE="$DOCS_DIR/INDEX.md"
PROJECT_ROOT="$(pwd)"

echo "Generating documentation index..."

# Temporary files for categorization
REFERENCE_DOCS=$(mktemp)
GUIDE_DOCS=$(mktemp)
PLAN_DOCS=$(mktemp)
DECISION_DOCS=$(mktemp)
OTHER_DOCS=$(mktemp)

# Function to extract frontmatter field (macOS compatible)
get_field() {
    local file="$1"
    local field="$2"
    # Extract content between --- markers, excluding the markers themselves
    awk '/^---$/{if(!found){found=1;next}} /^---$/{exit} found' "$file" | yq eval ".$field" 2>/dev/null || echo "null"
}

# Scan all markdown files
find "$DOCS_DIR" -name "*.md" -type f | while read -r file; do
    # Skip INDEX.md itself
    if [[ "$(basename "$file")" == "INDEX.md" ]]; then
        continue
    fi

    # Skip README in docs root
    if [[ "$(basename "$file")" == "README.md" ]] && [[ "$(dirname "$file")" == "$DOCS_DIR" ]]; then
        continue
    fi

    category=$(get_field "$file" "category")
    title=$(get_field "$file" "title")
    description=$(get_field "$file" "description")
    status=$(get_field "$file" "status")

    # Use filename as fallback title
    if [[ "$title" == "null" ]] || [[ -z "$title" ]]; then
        title=$(basename "$file" .md)
    fi

    # Use empty description as fallback
    if [[ "$description" == "null" ]] || [[ -z "$description" ]]; then
        description=""
    fi

    # Get relative path from docs dir
    rel_path="${file#$DOCS_DIR/}"

    # Format entry
    entry="| [$title](./$rel_path) | $description | $status |"

    # Categorize
    case "$category" in
        "reference")
            echo "$entry" >> "$REFERENCE_DOCS"
            ;;
        "guide")
            echo "$entry" >> "$GUIDE_DOCS"
            ;;
        "plan")
            echo "$entry" >> "$PLAN_DOCS"
            ;;
        "decision")
            echo "$entry" >> "$DECISION_DOCS"
            ;;
        *)
            echo "$entry" >> "$OTHER_DOCS"
            ;;
    esac
done

# Generate INDEX.md
CURRENT_DATE=$(date +%Y-%m-%d)
TOTAL_DOCS=$(find "$DOCS_DIR" -name "*.md" -type f | wc -l)

cat > "$OUTPUT_FILE" << EOF
# Documentation Index

> **Auto-generated:** $CURRENT_DATE
> **Total Documents:** $TOTAL_DOCS

---

## Quick Navigation

- [Reference Documentation](#reference-documentation) - Technical specs and API docs
- [Guides](#guides) - How-to and tutorials
- [Implementation Plans](#implementation-plans) - Feature specifications
- [Architecture Decisions](#architecture-decisions) - ADRs

---

## Reference Documentation

| Document | Description | Status |
|----------|-------------|--------|
EOF

if [[ -s "$REFERENCE_DOCS" ]]; then
    sort "$REFERENCE_DOCS" >> "$OUTPUT_FILE"
else
    echo "| *No reference documents* | | |" >> "$OUTPUT_FILE"
fi

cat >> "$OUTPUT_FILE" << 'EOF'

---

## Guides

| Document | Description | Status |
|----------|-------------|--------|
EOF

if [[ -s "$GUIDE_DOCS" ]]; then
    sort "$GUIDE_DOCS" >> "$OUTPUT_FILE"
else
    echo "| *No guides* | | |" >> "$OUTPUT_FILE"
fi

cat >> "$OUTPUT_FILE" << 'EOF'

---

## Implementation Plans

| Document | Description | Status |
|----------|-------------|--------|
EOF

if [[ -s "$PLAN_DOCS" ]]; then
    sort -r "$PLAN_DOCS" >> "$OUTPUT_FILE"
else
    echo "| *No plans* | | |" >> "$OUTPUT_FILE"
fi

cat >> "$OUTPUT_FILE" << 'EOF'

---

## Architecture Decisions

| Document | Description | Status |
|----------|-------------|--------|
EOF

if [[ -s "$DECISION_DOCS" ]]; then
    sort -r "$DECISION_DOCS" >> "$OUTPUT_FILE"
else
    echo "| *No decisions* | | |" >> "$OUTPUT_FILE"
fi

if [[ -s "$OTHER_DOCS" ]]; then
    cat >> "$OUTPUT_FILE" << 'EOF'

---

## Other Documents

| Document | Description | Status |
|----------|-------------|--------|
EOF
    sort "$OTHER_DOCS" >> "$OUTPUT_FILE"
fi

cat >> "$OUTPUT_FILE" << 'EOF'

---

## Documentation by Role

### For New Developers
1. Start with [Quick Start](./guides/QUICK_START.md)
2. Review [Architecture](./reference/ARCHITECTURE.md)
3. Explore [API Reference](./reference/API_REFERENCE.md)

### For Backend Engineers
1. [Architecture](./reference/ARCHITECTURE.md)
2. [Database](./reference/DATABASE.md)
3. [API Reference](./reference/API_REFERENCE.md)

### For Frontend Engineers
1. [Frontend Guide](./reference/FRONTEND_GUIDE.md)
2. [API Reference](./reference/API_REFERENCE.md)
3. [Troubleshooting](./guides/TROUBLESHOOTING.md)

---

## Maintenance

This index is auto-generated. To update:
```bash
./docs/.scripts/generate-index.sh
```

Last updated: $CURRENT_DATE
EOF

# Cleanup
rm -f "$REFERENCE_DOCS" "$GUIDE_DOCS" "$PLAN_DOCS" "$DECISION_DOCS" "$OTHER_DOCS"

echo "✅ Index generated: $OUTPUT_FILE"
