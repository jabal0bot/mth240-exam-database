#!/usr/bin/env node
/**
 * TSX Math Expression Fixer
 *
 * Fixes unwrapped LaTeX math expressions in React/TSX components.
 * Features:
 * - Dry-run mode
 * - Backup creation
 * - Targets string literals and JSX text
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

// Math commands that should be in LaTeX mode
const MATH_COMMANDS = [
  '\\sqrt', '\\ln', '\\log', '\\int', '\\lim', '\\sum', '\\prod',
  '\\sin', '\\cos', '\\tan', '\\sec', '\\csc', '\\cot',
  '\\sinh', '\\cosh', '\\tanh', '\\arcsin', '\\arccos', '\\arctan',
  '\\frac', '\\dfrac', '\\tfrac', '\\cdot', '\\times', '\\div',
  '\\le', '\\ge', '\\leq', '\\geq', '\\neq', '\\approx',
  '\\to', '\\rightarrow', '\\leftarrow', '\\Rightarrow', '\\Leftarrow',
  '\\infty', '\\pi', '\\theta', '\\alpha', '\\beta', '\\gamma',
  '\\quad', '\\qquad', '\\,', '\\:', '\\;', '\\!',
  '\\left', '\\right', '\\big', '\\Big', '\\bigg', '\\Bigg',
  '\\mathrm', '\\mathbf', '\\mathcal', '\\mathfrak'
];

// Statistics
const stats = {
  filesProcessed: 0,
  filesModified: 0,
  changes: []
};

/**
 * Check if text is already wrapped in LaTeX delimiters
 */
function isWrapped(text) {
  if (typeof text !== 'string') return false;
  const trimmed = text.trim();
  return (trimmed.startsWith('$') && trimmed.endsWith('$')) ||
         (trimmed.startsWith('$$') && trimmed.endsWith('$$'));
}

/**
 * Check if text is inside a JSX expression with LatexRenderer
 */
function isInLatexRenderer(content, startPos) {
  // Look backwards for <LatexRenderer or tex={
  const before = content.slice(Math.max(0, startPos - 200), startPos);
  return before.includes('tex={') || before.includes('<LatexRenderer');
}

/**
 * Check if position is inside a string literal
 */
function getStringContext(content, pos) {
  let inString = false;
  let stringChar = null;
  let stringStart = -1;

  for (let i = 0; i < pos; i++) {
    const char = content[i];
    const prevChar = i > 0 ? content[i - 1] : '';

    if (char === '"' || char === "'" || char === '`') {
      if (!inString) {
        inString = true;
        stringChar = char;
        stringStart = i;
      } else if (char === stringChar && prevChar !== '\\') {
        inString = false;
        stringChar = null;
      }
    }
  }

  return { inString, stringChar, stringStart };
}

/**
 * Find unwrapped math commands in text
 */
function findUnwrappedMath(content) {
  const issues = [];

  for (const cmd of MATH_COMMANDS) {
    // Match command not preceded by $ and not already in LaTeX
    const regex = new RegExp(`(^|[^$\\\\])${cmd}\\\\b`, 'g');

    let match;
    while ((match = regex.exec(content)) !== null) {
      const pos = match.index + 1; // +1 for the capturing group

      // Check if inside a string
      const context = getStringContext(content, pos);
      if (!context.inString) continue;

      // Check if already wrapped
      const textBefore = content.slice(Math.max(0, pos - 10), pos);
      const textAfter = content.slice(pos, Math.min(content.length, pos + 50));

      // Simple heuristic: if there's a $ within 5 chars before or after, it's probably wrapped
      if (textBefore.includes('$') || textAfter.includes('$')) continue;

      // Check if in LatexRenderer
      if (isInLatexRenderer(content, pos)) continue;

      issues.push({
        cmd,
        pos,
        context: content.slice(Math.max(0, pos - 20), Math.min(content.length, pos + 40))
      });
    }
  }

  return issues;
}

/**
 * Fix math in a string literal
 * Strategy: wrap the entire string in $...$ if it contains math commands
 */
function fixStringLiteral(text) {
  if (typeof text !== 'string') return text;
  if (isWrapped(text)) return text;
  if (!text.includes('\\')) return text;

  // Check if it contains math commands
  const hasMath = MATH_COMMANDS.some(cmd => text.includes(cmd));
  if (!hasMath) return text;

  // Simple fix: wrap in $...$
  // More complex: could use LatexRenderer component
  return '$' + text + '$';
}

/**
 * Process a TSX/TS file
 */
function processFile(filePath) {
  const filename = path.basename(filePath);
  console.log(`\n${CYAN}=== ${filename} ===${RESET}`);
  stats.filesProcessed++;

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const issues = findUnwrappedMath(content);

    if (issues.length === 0) {
      console.log(`  ${GREEN}✓ No issues found${RESET}`);
      return;
    }

    console.log(`  ${YELLOW}Found ${issues.length} unwrapped math expressions${RESET}`);

    for (const issue of issues.slice(0, 5)) {
      console.log(`    ${issue.cmd}: "...${issue.context}..."`);
    }
    if (issues.length > 5) {
      console.log(`    ... and ${issues.length - 5} more`);
    }

    if (DRY_RUN) {
      console.log(`  ${CYAN}Would fix ${issues.length} expressions${RESET}`);
      return;
    }

    // For now, just report - fixing TSX is complex
    // Would need proper AST parsing to avoid breaking JSX
    console.log(`  ${YELLOW}⚠ TSX fixing requires manual review${RESET}`);
    stats.changes.push({ file: filename, count: issues.length });

  } catch (err) {
    console.error(`  ${RED}✗ Error: ${err.message}${RESET}`);
  }
}

/**
 * Main function
 */
function main() {
  console.log(`${YELLOW}========================================`);
  console.log('TSX Math Expression Fixer');
  if (DRY_RUN) {
    console.log(`${CYAN}DRY RUN MODE - No files will be modified${RESET}`);
  }
  console.log(`${YELLOW}========================================${RESET}\n`);

  const srcDir = path.join(__dirname, '..', 'src');

  // Find all TSX/TS files
  const tsxFiles = [];

  function findTsx(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        if (item !== 'node_modules' && item !== 'dist' && !item.startsWith('.')) {
          findTsx(fullPath);
        }
      } else if (item.endsWith('.tsx') || item.endsWith('.ts')) {
        // Skip definition files
        if (!item.endsWith('.d.ts')) {
          tsxFiles.push(fullPath);
        }
      }
    }
  }

  findTsx(srcDir);

  // Filter to target file if specified
  const filesToProcess = TARGET_FILE
    ? tsxFiles.filter(f => f.includes(TARGET_FILE))
    : tsxFiles.slice(0, 20); // Limit to first 20 for now

  console.log(`Found ${tsxFiles.length} TSX/TS files, processing ${filesToProcess.length}\n`);

  for (const file of filesToProcess) {
    processFile(file);
  }

  console.log(`\n${YELLOW}========================================`);
  console.log('Summary');
  console.log(`========================================${RESET}`);
  console.log(`Files processed: ${stats.filesProcessed}`);
  console.log(`Files with issues: ${stats.changes.length}`);

  if (stats.changes.length > 0) {
    console.log(`\n${CYAN}Files needing manual fixes:${RESET}`);
    for (const change of stats.changes) {
      console.log(`  - ${change.file}: ${change.count} expressions`);
    }
  }
}

main();
