#!/bin/bash
set -e

echo "=== Documentation Validation ==="

# Check documentation freshness
echo "Checking documentation freshness..."
find docs -name "*.md" -mtime +30 -exec echo "WARNING: {} is stale (>30 days)" \;

# Verify TECH_STACK.md versions
echo "Checking TECH_STACK.md versions..."
node docs/.scripts/check-versions.js

echo "Validation complete!"
