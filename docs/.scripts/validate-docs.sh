#!/bin/bash
# Documentation Validation Script
# Validates all documentation files for compliance with standards

set -e

DOCS_DIR="${1:-docs}"
PROJECT_ROOT="$(pwd)"

# Colors for output
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
NC='\033[0m' # No Color

echo "=========================================="
echo "Documentation Validation"
echo "=========================================="
echo ""

# Check if yq is installed
if ! command -v yq &> /dev/null; then
    echo -e "${YELLOW}⚠️  yq not installed. Installing...${NC}"
    # Try to install yq
    if command -v brew &> /dev/null; then
        brew install yq
    else
        echo -e "${RED}❌ Please install yq: https://github.com/mikefarah/yq${NC}"
        exit 1
    fi
fi

# Create temp files for counting
ERRORS_FILE=$(mktemp)
WARNINGS_FILE=$(mktemp)
FILES_FILE=$(mktemp)
echo 0 > "$ERRORS_FILE"
echo 0 > "$WARNINGS_FILE"
echo 0 > "$FILES_FILE"

increment_count() {
    local file="$1"
    local current=$(cat "$file")
    echo $((current + 1)) > "$file"
}

# Function to validate frontmatter
validate_frontmatter() {
    local file="$1"
    local basename=$(basename "$file")

    # Check if file has frontmatter
    if ! head -1 "$file" | grep -q "^---"; then
        echo -e "${RED}❌ $basename: Missing frontmatter${NC}"
        increment_count "$ERRORS_FILE"
        return 1
    fi

    # Extract frontmatter (macOS compatible)
    local frontmatter=$(sed -n '/^---$/,/^---$/p' "$file" | sed '$d' | tail -n +2)

    # Check required fields
    local required_fields=("title" "description" "category" "status" "created" "updated" "version")
    for field in "${required_fields[@]}"; do
        if ! echo "$frontmatter" | yq eval ".$field" - &> /dev/null || [ "$(echo "$frontmatter" | yq eval ".$field" -)" = "null" ]; then
            echo -e "${RED}❌ $basename: Missing required field '$field'${NC}"
            increment_count "$ERRORS_FILE"
        fi
    done

    # Check valid category
    local category=$(echo "$frontmatter" | yq eval '.category' -)
    if [ "$category" != "null" ] && [ "$category" != "reference" ] && [ "$category" != "guide" ] && [ "$category" != "plan" ] && [ "$category" != "decision" ]; then
        echo -e "${RED}❌ $basename: Invalid category '$category'${NC}"
        increment_count "$ERRORS_FILE"
    fi

    # Check valid status
    local status=$(echo "$frontmatter" | yq eval '.status' -)
    if [ "$status" != "null" ] && [ "$status" != "current" ] && [ "$status" != "draft" ] && [ "$status" != "deprecated" ]; then
        echo -e "${YELLOW}⚠️  $basename: Invalid status '$status'${NC}"
        increment_count "$WARNINGS_FILE"
    fi

    # Check date format
    local created=$(echo "$frontmatter" | yq eval '.created' -)
    local updated=$(echo "$frontmatter" | yq eval '.updated' -)

    if [ "$created" != "null" ] && ! [[ "$created" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
        echo -e "${RED}❌ $basename: Invalid created date format '$created'${NC}"
        increment_count "$ERRORS_FILE"
    fi

    if [ "$updated" != "null" ] && ! [[ "$updated" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
        echo -e "${RED}❌ $basename: Invalid updated date format '$updated'${NC}"
        increment_count "$ERRORS_FILE"
    fi

    # Check if updated is recent (within 90 days)
    if [ "$updated" != "null" ]; then
        local updated_epoch=$(date -j -f "%Y-%m-%d" "$updated" "+%s" 2>/dev/null || date -d "$updated" "+%s" 2>/dev/null)
        local current_epoch=$(date "+%s")
        local days_diff=$(( (current_epoch - updated_epoch) / 86400 ))

        if [ $days_diff -gt 90 ]; then
            echo -e "${YELLOW}⚠️  $basename: Not updated in $days_diff days${NC}"
            increment_count "$WARNINGS_FILE"
        fi
    fi

    return 0
}

# Function to validate file naming
validate_naming() {
    local file="$1"
    local basename=$(basename "$file")
    local dir=$(dirname "$file")
    local parent_dir=$(basename "$dir")

    case "$parent_dir" in
        "reference"|"guides")
            # Should be UPPER_SNAKE_CASE.md
            if ! [[ "$basename" =~ ^[A-Z][A-Z0-9_]*\.md$ ]]; then
                echo -e "${RED}❌ $basename: Reference/guide docs must use UPPER_SNAKE_CASE.md${NC}"
                increment_count "$ERRORS_FILE"
            fi
            ;;
        "plans"|"decisions")
            # Should be YYYY-MM-DD-kebab-case.md
            if ! [[ "$basename" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9-]+\.md$ ]]; then
                echo -e "${RED}❌ $basename: Plans/decisions must use YYYY-MM-DD-kebab-case.md${NC}"
                increment_count "$ERRORS_FILE"
            fi
            ;;
        "standards")
            # Should be UPPER_SNAKE_CASE.md
            if ! [[ "$basename" =~ ^[A-Z][A-Z0-9_]*\.md$ ]]; then
                echo -e "${YELLOW}⚠️  $basename: Standards should use UPPER_SNAKE_CASE.md${NC}"
                increment_count "$WARNINGS_FILE"
            fi
            ;;
    esac
}

# Function to validate internal links
validate_links() {
    local file="$1"
    local basename=$(basename "$file")
    local file_dir=$(dirname "$file")

    # Extract markdown links
    grep -oE '\[([^]]+)\]\(([^)]+\.md)\)' "$file" 2>/dev/null | while read -r match; do
        # Extract the link path
        local link=$(echo "$match" | sed -E 's/\[([^]]+)\]\(([^)]+)\)/\2/')

        # Skip external links
        if [[ "$link" =~ ^https?:// ]]; then
            continue
        fi

        # Resolve relative path
        local target_path
        if [[ "$link" =~ ^/ ]]; then
            target_path="${PROJECT_ROOT}${link}"
        else
            target_path="${file_dir}/${link}"
        fi

        # Check if file exists
        if [ ! -f "$target_path" ]; then
            echo -e "${RED}❌ $basename: Broken link to '$link'${NC}"
        fi
    done
}

# Main validation loop
echo "Scanning documentation files..."
echo ""

# Find all markdown files
while IFS= read -r file; do
    increment_count "$FILES_FILE"
    basename=$(basename "$file")

    echo "Checking: $basename"

    # Skip certain files
    if [[ "$basename" == "README.md" ]] && [[ "$(dirname "$file")" == "$DOCS_DIR" ]]; then
        echo -e "${GREEN}✅ $basename: README (skipped detailed checks)${NC}"
        continue
    fi

    # Run validations (don't exit on error)
    validate_frontmatter "$file" || true
    validate_naming "$file" || true
    validate_links "$file" || true
done < <(find "$DOCS_DIR" -name "*.md" -type f)

# Read final counts
ERRORS=$(cat "$ERRORS_FILE")
WARNINGS=$(cat "$WARNINGS_FILE")
TOTAL_FILES=$(cat "$FILES_FILE")
rm -f "$ERRORS_FILE" "$WARNINGS_FILE" "$FILES_FILE"

echo ""
echo "=========================================="
echo "Validation Summary"
echo "=========================================="
echo -e "${RED}Errors: $ERRORS${NC}"
echo -e "${YELLOW}Warnings: $WARNINGS${NC}"
echo "Total files checked: $TOTAL_FILES"
echo ""

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✅ All documentation passed validation!${NC}"
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠️  Documentation has warnings but no errors${NC}"
    exit 0
else
    echo -e "${RED}❌ Documentation has errors that need to be fixed${NC}"
    exit 1
fi
