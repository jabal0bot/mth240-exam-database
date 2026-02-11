#!/bin/bash
# Capture Pattern Hook
# Identifies and stores successful code patterns

FILE="$1"

# Only capture TypeScript/React files
if [[ ! "$FILE" =~ \.(tsx?|jsx?)$ ]]; then
  exit 0
fi

MEMORY_DIR=".claude/memory"
PATTERNS_FILE="$MEMORY_DIR/patterns/auto_captured.json"

# Ensure patterns file exists
if [ ! -f "$PATTERNS_FILE" ]; then
  echo '{"patterns": []}' > "$PATTERNS_FILE"
fi

# Analyze file for patterns
node -e "
const fs = require('fs');
const path = require('path');

const file = '$FILE';
const content = fs.readFileSync(file, 'utf8');
const patternsFile = '$PATTERNS_FILE';
const patterns = JSON.parse(fs.readFileSync(patternsFile, 'utf8'));

// Pattern: Framer Motion Animation
if (content.includes('framer-motion') && content.includes('motion.')) {
  const match = content.match(/motion\.\w+\s*=[\s\S]{0,200}/);
  if (match) {
    patterns.patterns.push({
      id: 'auto_' + Date.now(),
      type: 'framer_motion',
      source_file: file,
      snippet: match[0].substring(0, 100),
      captured_at: new Date().toISOString(),
      confidence: 'medium'
    });
  }
}

// Pattern: API Hook Pattern
if (content.includes('apiGet') || content.includes('apiPost')) {
  const match = content.match(/(apiGet|apiPost)\s*\(\s*['\"][^'\"]+['\"]/);
  if (match) {
    patterns.patterns.push({
      id: 'auto_' + Date.now(),
      type: 'api_call',
      source_file: file,
      snippet: match[0],
      captured_at: new Date().toISOString(),
      confidence: 'high'
    });
  }
}

// Pattern: Error Boundary Usage
if (content.includes('ErrorBoundary')) {
  patterns.patterns.push({
    id: 'auto_' + Date.now(),
    type: 'error_boundary',
    source_file: file,
    snippet: 'ErrorBoundary wrapper detected',
    captured_at: new Date().toISOString(),
    confidence: 'high'
  });
}

fs.writeFileSync(patternsFile, JSON.stringify(patterns, null, 2));
"
