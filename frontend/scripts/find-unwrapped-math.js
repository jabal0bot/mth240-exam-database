#!/usr/bin/env node
/**
 * Find Unwrapped Math Script
 *
 * Searches the codebase for math expressions that should be in LaTeX.
 * Focuses on specific math terms like tan, sin, cos, ln, etc.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Colors for output
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const RESET = '\x1b[0m';

// Specific math terms that should be in LaTeX mode
const MATH_TERMS = [
  // Trig functions (standalone, not part of words)
  { pattern: /\btan\^?\d*\s*\(/g, term: 'tan' },
  { pattern: /\bsin\^?\d*\s*\(/g, term: 'sin' },
  { pattern: /\bcos\^?\d*\s*\(/g, term: 'cos' },
  { pattern: /\bsec\^?\d*\s*\(/g, term: 'sec' },
  { pattern: /\bcsc\^?\d*\s*\(/g, term: 'csc' },
  { pattern: /\bcot\^?\d*\s*\(/g, term: 'cot' },
  // Log functions
  { pattern: /\bln\s*\(/g, term: 'ln' },
  { pattern: /\blog\s*\(/g, term: 'log' },
  // Other math notation
  { pattern: /\bsqrt\s*\{/g, term: 'sqrt' },
  { pattern: /\bint\s*(?:_{|\^\{|\s)/g, term: 'int' },
  { pattern: /\blim\s*_/g, term: 'lim' },
  { pattern: /\bdx\b|\bdy\b|\bdt\b|\bdu\b/g, term: 'differential' },
  // Fraction patterns
  { pattern: /\frac\s*\{/g, term: 'frac' },
  // Arrows and symbols (when written as words)
  { pattern: /\bleq\s*\d|\bgeq\s*\d/g, term: 'leq/geq' },
];

// File extensions to check
const EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.json'];

// Directories to exclude
const EXCLUDE_DIRS = ['node_modules', 'dist', '.git', 'scripts', '.worktrees'];

let totalIssues = 0;

/**
 * Check if position is inside LaTeX delimiters
 */
function isInsideLatex(text, position) {
  let inLatex = false;
  let i = 0;

  while (i < position) {
    if (text.slice(i, i + 2) === '$$') {
      inLatex = !inLatex;
      i += 2;
    } else if (text[i] === '$' && text[i - 1] !== '\\' && text[i + 1] !== '$') {
      inLatex = !inLatex;
      i += 1;
    } else {
      i += 1;
    }
  }

  return inLatex;
}

/**
 * Check if line is a comment
 */
function isComment(line) {
  const trimmed = line.trim();
  return trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*') || trimmed.startsWith('#');
}

/**
 * Find unwrapped math in content
 */
function findUnwrappedMath(content, filePath) {
  const issues = [];
  const lines = content.split('\n');

  for (let lineNum = 0; lineNum < lines.length; lineNum++) {
    const line = lines[lineNum];

    // Skip comments and import statements
    if (isComment(line) || line.trim().startsWith('import ')) {
      continue;
    }

    for (const { pattern, term } of MATH_TERMS) {
      // Reset regex
      pattern.lastIndex = 0;

      let match;
      while ((match = pattern.exec(line)) !== null) {
        const pos = match.index;

        // Check if it's escaped (preceded by backslash in source, meaning \tan, etc.)
        const isEscaped = line[pos - 1] === '\\' && line[pos - 2] !== '\\';

        if (isEscaped) {
          // It's \tan, \sin, etc. - check if inside LaTeX
          const globalPos = content.split('\n').slice(0, lineNum).join('\n').length + lineNum + pos;

          if (!isInsideLatex(content, globalPos)) {
            // Skip if it's inside a string that looks like a file path or code
            const context = line.substring(Math.max(0, pos - 20), Math.min(line.length, pos + 40));
            if (context.includes('import ') || context.includes('from ') || context.includes('className=')) {
              continue;
            }

            issues.push({
              term,
              line: lineNum + 1,
              context: line.trim().slice(0, 100),
              raw: match[0]
            });
          }
        }
      }
    }
  }

  return issues;
}

/**
 * Recursively find files
 */
function findFiles(dir, files = []) {
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!EXCLUDE_DIRS.includes(item) && !item.startsWith('.')) {
        findFiles(fullPath, files);
      }
    } else {
      const ext = path.extname(item);
      if (EXTENSIONS.includes(ext)) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

/**
 * Main function
 */
function main() {
  const targetDir = process.argv[2] || path.join(__dirname, '..', 'src');

  console.log(`${YELLOW}========================================`);
  console.log('Find Unwrapped Math Commands');
  console.log(`========================================${RESET}\n`);

  console.log(`Searching in: ${targetDir}\n`);

  const files = findFiles(targetDir);
  console.log(`Checking ${files.length} files...\n`);

  for (const file of files) {
    try {
      const content = fs.readFileSync(file, 'utf8');
      const issues = findUnwrappedMath(content, file);

      if (issues.length > 0) {
        console.log(`${CYAN}=== ${path.relative(path.dirname(targetDir), file)} ===${RESET}`);

        // Group by line
        const byLine = {};
        for (const issue of issues) {
          const key = `${issue.line}`;
          if (!byLine[key]) {
            byLine[key] = [];
          }
          byLine[key].push(issue);
        }

        for (const [line, lineIssues] of Object.entries(byLine)) {
          const terms = [...new Set(lineIssues.map(i => i.term))].join(', ');
          console.log(`  ${YELLOW}Line ${line}:${RESET} \\${terms}`);
          console.log(`    ${lineIssues[0].context}`);
          totalIssues++;
        }
        console.log();
      }
    } catch (err) {
      // Skip files that can't be read
    }
  }

  console.log(`${YELLOW}========================================`);
  console.log('Summary');
  console.log(`========================================${RESET}`);

  if (totalIssues === 0) {
    console.log(`${GREEN}✓ No unwrapped math commands found!${RESET}`);
  } else {
    console.log(`${RED}Found ${totalIssues} lines with unwrapped math commands${RESET}`);
    console.log(`\n${CYAN}These LaTeX commands need to be inside $...$ delimiters${RESET}`);
  }
}

main();
