#!/usr/bin/env node
/**
 * JSON Math Expression Fixer
 *
 * Fixes unwrapped LaTeX math expressions in JSON data files.
 * Features:
 * - AST-based parsing (preserves JSON structure)
 * - Context-aware fixes (handles trig exponents, nested expressions)
 * - Dry-run mode
 * - Backup creation
 * - Idempotent (running twice produces same result)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Parse command line args
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const TARGET_FILE = args.find(arg => !arg.startsWith('--'));

// Colors for output
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';

// Configuration: which fields to fix by file pattern
const CONFIG = {
  targetFields: {
    'patterns.json': ['identification_signal', 'strategy.*'],
    'technique-*.json': [
      'recognition.visual_signals.*.formula',
      'algorithm.steps.*.latex',
      'algorithm.steps.*.explanation',
      'examples.*.problem_statement',
      'examples.*.solution_steps.*.latex',
      'examples.*.solution_steps.*.explanation',
      'common_errors.*.incorrect_formula',
      'common_errors.*.correct_formula',
      'common_errors.*.explanation',
      'drills.execution.problems.*.problem',
      'drills.execution.problems.*.solution',
      'cheat_sheet.formula',
      'cheat_sheet.when_to_use',
      'cheat_sheet.quick_check'
    ],
    'questions*.json': ['text', 'solution', 'answer', 'subparts.*.text', 'subparts.*.solution']
  }
};

// Statistics
const stats = {
  filesProcessed: 0,
  filesModified: 0,
  fieldsFixed: 0,
  changes: []
};

/**
 * Check if text is already wrapped in LaTeX delimiters
 */
function isWrapped(text) {
  if (typeof text !== 'string') return false;
  const trimmed = text.trim();
  // Check for $...$ or $$...$$
  return (trimmed.startsWith('$') && trimmed.endsWith('$')) ||
         (trimmed.startsWith('$$') && trimmed.endsWith('$$'));
}

/**
 * Find math expressions that need wrapping
 * Returns array of { start, end, text, type }
 */
function findMathExpressions(text) {
  const expressions = [];

  // Pattern definitions: [regex, type]
  const patterns = [
    // Fractions: \frac{num}{den}
    [/\\frac\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, 'frac'],
    // Square roots: \sqrt{...} or \sqrt[n]{...}
    [/\\sqrt(?:\[[^\]]*\])?\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, 'sqrt'],
    // Integrals: \int_{...}^{...} or \int ... \, dx
    [/\\int(?:_{[^}]+})?(?:\^{[^}]+})?[^\\]*(?:\\,\s*d[xtyu])?/g, 'int'],
    // Limits: \lim_{...}
    [/\\lim_[{\(][^}\)]+[}\)]/g, 'lim'],
    // Trig with exponents and parens: \tan^4(x), \sin^2(x)
    [/\\(?:tan|sin|cos|sec|csc|cot)\^?\d*\([^)]+\)/g, 'trig_exp'],
    // Trig without parens: \tan x (word boundary, requires space before next word)
    // This avoids matching \sec in "\sec^2 part" - it would need to be "\sec^2 x"
    [/\\(?:tan|sin|cos|sec|csc|cot)\^?\d*(?:\s+[a-zA-Z](?![a-zA-Z])|\b(?!\w))/g, 'trig'],
    // Natural log: \ln(x)
    [/\\ln\([^)]+\)/g, 'ln'],
    // Differentials after expressions: \, dx, \, dy
    [/\\,\s*d[xtyu]\b/g, 'diff']
  ];

  for (const [regex, type] of patterns) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      // Check if this match overlaps with existing expressions
      const overlaps = expressions.some(e =>
        (match.index >= e.start && match.index < e.end) ||
        (match.index + match[0].length > e.start && match.index + match[0].length <= e.end)
      );

      if (!overlaps) {
        expressions.push({
          start: match.index,
          end: match.index + match[0].length,
          text: match[0],
          type
        });
      }
    }
  }

  // Sort by start position
  expressions.sort((a, b) => a.start - b.start);

  return expressions;
}

/**
 * Apply fixes to text - wrap math expressions in $...$
 */
function fixText(text) {
  if (typeof text !== 'string') return text;
  if (isWrapped(text)) return text; // Already wrapped
  if (!text.includes('\\')) return text; // No LaTeX commands

  const expressions = findMathExpressions(text);
  if (expressions.length === 0) return text;

  // Build result by wrapping expressions
  let result = '';
  let lastEnd = 0;

  for (const expr of expressions) {
    // Add text before this expression
    result += text.slice(lastEnd, expr.start);

    // Check if already wrapped by looking at surrounding context
    const before = text.slice(Math.max(0, expr.start - 2), expr.start);
    const after = text.slice(expr.end, Math.min(text.length, expr.end + 2));

    if (before.includes('$') && after.includes('$')) {
      // Already wrapped, just add as-is
      result += expr.text;
    } else {
      // Wrap in $...$
      result += '$' + expr.text + '$';
    }

    lastEnd = expr.end;
  }

  // Add remaining text
  result += text.slice(lastEnd);

  return result;
}

/**
 * Check if field path matches target pattern
 */
function shouldFixField(fieldPath, patterns) {
  for (const pattern of patterns) {
    // Convert pattern like "strategy.*" to regex
    const regexPattern = pattern
      .replace(/\./g, '\\.')
      .replace(/\*\*/g, '.*')
      .replace(/\*/g, '[^.]+');

    const regex = new RegExp(`^(?:${regexPattern})$|^(?:${regexPattern})\\.|\\.(?:${regexPattern})$|\\.(?:${regexPattern})\\.`);

    if (regex.test(fieldPath)) {
      return true;
    }
  }
  return false;
}

/**
 * Recursively traverse and fix JSON structure
 */
function traverseAndFix(obj, fieldPath, targetPatterns, filePath) {
  if (typeof obj === 'string') {
    if (shouldFixField(fieldPath, targetPatterns)) {
      const fixed = fixText(obj);
      if (fixed !== obj) {
        stats.fieldsFixed++;
        stats.changes.push({
          file: filePath,
          field: fieldPath,
          before: obj,
          after: fixed
        });
        if (DRY_RUN) {
          console.log(`  ${CYAN}Would fix:${RESET} ${fieldPath}`);
          console.log(`    ${YELLOW}Before:${RESET} ${obj.slice(0, 60)}${obj.length > 60 ? '...' : ''}`);
          console.log(`    ${GREEN}After:${RESET}  ${fixed.slice(0, 60)}${fixed.length > 60 ? '...' : ''}`);
        }
        return fixed;
      }
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item, index) =>
      traverseAndFix(item, `${fieldPath}[${index}]`, targetPatterns, filePath)
    );
  }

  if (typeof obj === 'object' && obj !== null) {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      const newPath = fieldPath ? `${fieldPath}.${key}` : key;
      result[key] = traverseAndFix(value, newPath, targetPatterns, filePath);
    }
    return result;
  }

  return obj;
}

/**
 * Get target patterns for a filename
 */
function getTargetPatterns(filename) {
  // Check exact matches
  if (CONFIG.targetFields[filename]) {
    return CONFIG.targetFields[filename];
  }

  // Check pattern matches
  for (const [pattern, fields] of Object.entries(CONFIG.targetFields)) {
    if (pattern.includes('*')) {
      const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
      if (regex.test(filename)) {
        return fields;
      }
    }
  }

  return null;
}

/**
 * Process a single JSON file
 */
function processFile(filePath) {
  const filename = path.basename(filePath);
  const targetPatterns = getTargetPatterns(filename);

  if (!targetPatterns) {
    return;
  }

  console.log(`\n${CYAN}=== ${filename} ===${RESET}`);
  stats.filesProcessed++;

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(content);

    const fixed = traverseAndFix(data, '', targetPatterns, filename);

    // Check if anything changed
    const changed = JSON.stringify(data) !== JSON.stringify(fixed);

    if (changed) {
      if (DRY_RUN) {
        console.log(`  ${YELLOW}Would modify:${RESET} ${stats.changes.filter(c => c.file === filename).length} fields`);
      } else {
        // Create backup
        const backupPath = `${filePath}.backup`;
        if (!fs.existsSync(backupPath)) {
          fs.writeFileSync(backupPath, content);
        }

        // Write fixed version
        fs.writeFileSync(filePath, JSON.stringify(fixed, null, 2));

        stats.filesModified++;
        console.log(`  ${GREEN}✓ Fixed and saved${RESET} (backup: ${backupPath})`);
      }
    } else {
      console.log(`  ${GREEN}✓ No changes needed${RESET}`);
    }
  } catch (err) {
    console.error(`  ${RED}✗ Error: ${err.message}${RESET}`);
  }
}

/**
 * Main function
 */
function main() {
  console.log(`${YELLOW}========================================`);
  console.log('JSON Math Expression Fixer');
  if (DRY_RUN) {
    console.log(`${CYAN}DRY RUN MODE - No files will be modified${RESET}`);
  }
  console.log(`${YELLOW}========================================${RESET}\n`);

  const dataDir = path.join(__dirname, '..', 'src', 'data');

  // Find all JSON files
  const jsonFiles = [];

  function findJson(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        findJson(fullPath);
      } else if (item.endsWith('.json')) {
        jsonFiles.push(fullPath);
      }
    }
  }

  findJson(dataDir);

  // Filter to target file if specified
  const filesToProcess = TARGET_FILE
    ? jsonFiles.filter(f => f.includes(TARGET_FILE))
    : jsonFiles;

  console.log(`Found ${filesToProcess.length} JSON files to process\n`);

  for (const file of filesToProcess) {
    processFile(file);
  }

  console.log(`\n${YELLOW}========================================`);
  console.log('Summary');
  console.log(`========================================${RESET}`);
  console.log(`Files processed: ${stats.filesProcessed}`);
  console.log(`Files ${DRY_RUN ? 'would be ' : ''}modified: ${stats.filesModified}`);
  console.log(`Fields ${DRY_RUN ? 'would be ' : ''}fixed: ${stats.fieldsFixed}`);

  if (DRY_RUN && stats.changes.length > 0) {
    console.log(`\n${CYAN}Run without --dry-run to apply these changes${RESET}`);
  }
}

main();
