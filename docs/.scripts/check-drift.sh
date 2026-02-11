#!/bin/bash
# Check for documentation drift - compare docs vs actual code

set -e

DOCS_DIR="${1:-docs}"
PROJECT_ROOT="$(pwd)"
DRIFT_REPORT="$DOCS_DIR/.scripts/drift-report.md"

echo "Checking for documentation drift..."

# Initialize report
cat > "$DRIFT_REPORT" << EOF
# Documentation Drift Report

**Generated:** $(date +%Y-%m-%d)
**Project:** Arkived

---

## Overview

This report identifies where documentation has drifted from the actual codebase.

---

## API Endpoint Drift

### Documented Endpoints
EOF

# Extract documented endpoints from API_REFERENCE.md
API_DOC="$DOCS_DIR/reference/API_REFERENCE.md"
if [[ -f "$API_DOC" ]]; then
    echo "" >> "$DRIFT_REPORT"
    echo "Checking API documentation..."

    # Extract endpoint patterns from API doc
    grep -E "^\s*(GET|POST|PUT|DELETE|PATCH)\s+/api" "$API_DOC" 2>/dev/null | while read -r line; do
        echo "- $line" >> "$DRIFT_REPORT"
    done
else
    echo "⚠️ API_REFERENCE.md not found" >> "$DRIFT_REPORT"
fi

# Find actual API endpoints in worker code
echo "" >> "$DRIFT_REPORT"
echo "### Actual Endpoints (from code)" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"

WORKER_FILE="$PROJECT_ROOT/worker/src/index.ts"
if [[ -f "$WORKER_FILE" ]]; then
    grep -E "\.(get|post|put|delete|patch)\(['\"]" "$WORKER_FILE" 2>/dev/null | \
        sed -E "s/.*\.(get|post|put|delete|patch)\(['\"]([^'\"]+).*/- \U\1 \2/i" | \
        sort -u >> "$DRIFT_REPORT" || true
else
    echo "⚠️ Worker index.ts not found" >> "$DRIFT_REPORT"
fi

# Check React components
echo "" >> "$DRIFT_REPORT"
echo "---" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "## Component Drift" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"

FRONTEND_DIR="$PROJECT_ROOT/frontend/src"
if [[ -d "$FRONTEND_DIR" ]]; then
    # Count components
    COMPONENT_COUNT=$(find "$FRONTEND_DIR" -name "*.tsx" -type f | wc -l)
    echo "**Total Components:** $COMPONENT_COUNT" >> "$DRIFT_REPORT"
    echo "" >> "$DRIFT_REPORT"

    # List recent components
    echo "### Recent Components (last 10 modified)" >> "$DRIFT_REPORT"
    echo "" >> "$DRIFT_REPORT"
    find "$FRONTEND_DIR" -name "*.tsx" -type f -exec ls -lt {} + 2>/dev/null | head -10 | \
        awk '{print "- " $NF}' | sed "s|$FRONTEND_DIR/||" >> "$DRIFT_REPORT" || true
else
    echo "⚠️ Frontend directory not found" >> "$DRIFT_REPORT"
fi

# Check database schema
echo "" >> "$DRIFT_REPORT"
echo "---" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "## Database Schema Drift" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"

DB_DOC="$DOCS_DIR/reference/DATABASE.md"
if [[ -f "$DB_DOC" ]]; then
    echo "**Database documentation exists:** $DB_DOC" >> "$DRIFT_REPORT"
    echo "" >> "$DRIFT_REPORT"
    echo "Tables documented:" >> "$DRIFT_REPORT"
    grep -E "^\s*-\s*\`[a-z_]+\`" "$DB_DOC" 2>/dev/null | head -20 >> "$DRIFT_REPORT" || true
else
    echo "⚠️ DATABASE.md not found" >> "$DRIFT_REPORT"
fi

# Check for outdated docs
echo "" >> "$DRIFT_REPORT"
echo "---" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "## Potentially Outdated Documentation" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "Files not updated in 60+ days:" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"

find "$DOCS_DIR" -name "*.md" -type f -mtime +60 2>/dev/null | while read -r file; do
    basename=$(basename "$file")
    mtime=$(stat -f "%Sm" -t "%Y-%m-%d" "$file" 2>/dev/null || stat -c "%y" "$file" 2>/dev/null | cut -d' ' -f1)
    echo "- $basename (last updated: $mtime)" >> "$DRIFT_REPORT"
done

# Summary
echo "" >> "$DRIFT_REPORT"
echo "---" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "## Recommendations" >> "$DRIFT_REPORT"
echo "" >> "$DRIFT_REPORT"
echo "1. Review API endpoints - ensure all are documented" >> "$DRIFT_REPORT"
echo "2. Update component documentation for new components" >> "$DRIFT_REPORT"
echo "3. Refresh outdated documentation (60+ days)" >> "$DRIFT_REPORT"
echo "4. Run validation: \`./docs/.scripts/validate-docs.sh\`" >> "$DRIFT_REPORT"

echo "✅ Drift report generated: $DRIFT_REPORT"
cat "$DRIFT_REPORT"
