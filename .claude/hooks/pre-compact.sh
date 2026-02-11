#!/bin/bash
# Pre-Compact Hook
# Captures critical context before compaction and creates condensed memory injection

COMPACT_DIR=".claude/memory/compactions"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
COMPACT_FILE="$COMPACT_DIR/compact_$TIMESTAMP.json"
INJECTION_FILE=".claude/memory/last_session_context.md"

mkdir -p "$COMPACT_DIR"

# Function to extract key information
extract_context() {
    cat << 'EXTRACTION_SCRIPT'
const fs = require('fs');

// Read recent session if exists
const sessionFiles = fs.readdirSync('.claude/memory/sessions')
    .filter(f => f.startsWith('session_') && f.endsWith('.json'))
    .sort()
    .reverse();

let sessionContext = {};
if (sessionFiles.length > 0) {
    const lastSession = JSON.parse(fs.readFileSync(`.claude/memory/sessions/${sessionFiles[0]}`, 'utf8'));
    sessionContext = {
        goal: lastSession.context?.user_goal || 'Unknown',
        branch: lastSession.context?.branch,
        tasks_completed: lastSession.tasks_completed || [],
        decisions_made: lastSession.decisions_made || [],
        learnings: lastSession.learnings || []
    };
}

// Extract recent git activity
const { execSync } = require('child_process');
let recentCommits = [];
try {
    recentCommits = execSync('git log --oneline -5 2>/dev/null').toString().trim().split('\n');
} catch(e) {}

// Get current files being worked on
let modifiedFiles = [];
try {
    modifiedFiles = execSync('git diff --name-only HEAD 2>/dev/null').toString().trim().split('\n').filter(f => f);
} catch(e) {}

const compactContext = {
    timestamp: new Date().toISOString(),
    session: sessionContext,
    recent_commits: recentCommits,
    files_in_progress: modifiedFiles,
    extracted_patterns: [],
    key_decisions: sessionContext.decisions_made || []
};

console.log(JSON.stringify(compactContext, null, 2));
EXTRACTION_SCRIPT
}

# Run extraction
node -e "$(extract_context)" > "$COMPACT_FILE"

# Create condensed injection file (token-efficient)
cat > "$INJECTION_FILE" << EOF
## Last Session Context (Auto-Injected)

**When**: $(date -u +"%Y-%m-%d %H:%M UTC")

### Current Work
EOF

# Extract and condense key info
node -e "
const fs = require('fs');
const compact = JSON.parse(fs.readFileSync('$COMPACT_FILE', 'utf8'));

let output = '';

// Goal (most important)
if (compact.session.goal && compact.session.goal !== 'Unknown') {
    output += '\n**Goal**: ' + compact.session.goal + '\n';
}

// Active files
if (compact.files_in_progress && compact.files_in_progress.length > 0) {
    output += '\n**Active Files**: ' + compact.files_in_progress.slice(0, 5).join(', ') + '\n';
}

// Recent commits (condensed)
if (compact.recent_commits && compact.recent_commits.length > 0) {
    output += '\n**Recent Work**: ';
    const commitMsgs = compact.recent_commits.slice(0, 3).map(c => c.replace(/^\w+\s*/, '')).join('; ');
    output += commitMsgs + '\n';
}

// Key decisions
if (compact.key_decisions && compact.key_decisions.length > 0) {
    output += '\n**Decisions**: ';
    output += compact.key_decisions.slice(0, 2).map(d => d.title || d).join('; ') + '\n';
}

// Tasks completed
if (compact.session.tasks_completed && compact.session.tasks_completed.length > 0) {
    output += '\n**Completed**: ' + compact.session.tasks_completed.slice(0, 3).join(', ') + '\n';
}

fs.appendFileSync('$INJECTION_FILE', output);
console.log(output);
"

# Append relevant patterns from memory
cat >> "$INJECTION_FILE" << 'EOF'

### Relevant Patterns
EOF

# Extract patterns that match current work
node -e "
const fs = require('fs');
const patterns = JSON.parse(fs.readFileSync('.claude/memory/patterns/component_patterns.json', 'utf8'));
const recentFiles = fs.readFileSync('.git/HEAD', 'utf8');

let relevantPatterns = [];

// Simple relevance matching
patterns.patterns.forEach(p => {
    if (p.success_rate > 0.9) {
        relevantPatterns.push('- ' + p.name + ': ' + p.description.substring(0, 80));
    }
});

if (relevantPatterns.length > 0) {
    fs.appendFileSync('$INJECTION_FILE', relevantPatterns.slice(0, 3).join('\n') + '\n');
} else {
    fs.appendFileSync('$INJECTION_FILE', 'No high-confidence patterns yet.\n');
}
"

# Append decisions that might be relevant
cat >> "$INJECTION_FILE" << 'EOF'

### Key Architecture Decisions
EOF

node -e "
const fs = require('fs');
const decisions = JSON.parse(fs.readFileSync('.claude/memory/decisions/architecture_decisions.json', 'utf8'));

decisions.decisions.slice(0, 3).forEach(d => {
    const line = '- ' + d.title + ' (' + d.status + ')';
    fs.appendFileSync('$INJECTION_FILE', line + '\n');
});
"

echo "✅ Context compacted and injection file created: $INJECTION_FILE"
