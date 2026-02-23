#!/usr/bin/env node
/**
 * LaTeX Validation Script for JSON Data Files
 *
 * Checks all JSON files in the data folder for proper LaTeX formatting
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
const RESET = '\x1b[0m';

// Common math functions that need backslashes
const MATH_FUNCTIONS = [
  'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
  'ln', 'log', 'exp', 'sinh', 'cosh', 'tanh',
  'arcsin', 'arccos', 'arctan', 'sqrt', 'frac', 'lim', 'int', 'sum', 'prod'
];

// LaTeX commands that require specific handling
const PROBLEMATIC_COMMANDS = ['\\text{', '\\implies', '\\therefore', '\\because'];

let totalErrors = 0;
let totalWarnings = 0;

/**
 * Extract all LaTeX expressions from a string
 */
function extractLatexExpressions(text) {
  const expressions = [];

  // Match $$...$$ (display math)
  const displayRegex = /\$\$([\s\S]*?)\$\$/g;
  let match;
  while ((match = displayRegex.exec(text)) !== null) {
    expressions.push({ type: 'display', content: match[1], full: match[0] });
  }

  // Match $...$ (inline math) - be careful not to match $$...$$
  const inlineRegex = /(?<!\$)\$([^$]+?)\$(?!\$)/g;
  while ((match = inlineRegex.exec(text)) !== null) {
    expressions.push({ type: 'inline', content: match[1], full: match[0] });
  }

  return expressions;
}

/**
 * Check if LaTeX has balanced braces.
 *
 * Notes:
 * - We intentionally do NOT enforce [] / () pairing here, because interval notation
 *   like [1, \infty) is valid math and should not be flagged as an error.
 */
function hasBalancedBraces(latex) {
  const stack = [];

  for (let i = 0; i < latex.length; i++) {
    const char = latex[i];
    const prevChar = i > 0 ? latex[i - 1] : '';

    if (prevChar === '\\') continue;

    if (char === '{') {
      stack.push(char);
    } else if (char === '}') {
      if (stack.length === 0) {
        return { valid: false, error: `Unmatched } at position ${i}` };
      }
      stack.pop();
    }
  }

  if (stack.length > 0) {
    return { valid: false, error: 'Unclosed {' };
  }

  return { valid: true };
}

/**
 * Check for unescaped math functions
 */
function checkUnescapedFunctions(latex) {
  const issues = [];

  for (const func of MATH_FUNCTIONS) {
    // Check for unescaped function (not preceded by backslash)
    const regex = new RegExp(`(?<!\\\\)\\b${func}\\b`, 'g');
    if (regex.test(latex)) {
      issues.push(`Unescaped ${func} (should be \\\\${func})`);
    }
  }

  return issues;
}

/**
 * Check for problematic LaTeX commands
 */
function checkProblematicCommands(latex) {
  const issues = [];

  for (const cmd of PROBLEMATIC_COMMANDS) {
    if (latex.includes(cmd)) {
      issues.push(`Uses ${cmd} which may not render correctly (use \\\\mathrm{ instead of \\\\text{)`);
    }
  }

  return issues;
}

/**
 * Check if text has proper LaTeX delimiters
 */
function checkDelimiters(text, context = '') {
  const issues = [];

  // Count single and double dollars
  const singleDollars = (text.match(/(?<!\$)\$(?!\$)/g) || []).length;

  // Odd number of single dollars (not part of double) is a problem
  if (singleDollars % 2 !== 0) {
    issues.push(`Odd number of $ delimiters (${singleDollars})`);
  }

  return issues;
}

/**
 * Validate a single JSON file
 */
function validateJsonFile(filePath) {
  console.log(`\n${YELLOW}=== ${path.basename(filePath)} ===${RESET}`);

  let errors = [];
  let warnings = [];

  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(content);

    // Recursively find all string values
    function scanObject(obj, path = '') {
      if (typeof obj === 'string') {
        const pathKey = path.split('.').pop() || '';
        const looksLikeLatexField = /(latex|math|formula|canonical_form)/i.test(pathKey);

        // Validate inline/display math content wrapped with $...$ or $$...$$
        if (obj.includes('$')) {
          const delimiterIssues = checkDelimiters(obj, path);
          if (delimiterIssues.length > 0) {
            errors.push(`${path}: ${delimiterIssues.join(', ')}`);
          }

          // Extract and validate each LaTeX expression
          const expressions = extractLatexExpressions(obj);
          for (const expr of expressions) {
            const balanceCheck = hasBalancedBraces(expr.content);
            if (!balanceCheck.valid) {
              errors.push(`${path}: ${balanceCheck.error} in "${expr.full.substring(0, 50)}..."`);
            }

            const unescapedIssues = checkUnescapedFunctions(expr.content);
            if (unescapedIssues.length > 0) {
              warnings.push(`${path}: ${unescapedIssues.join(', ')}`);
            }

            const commandIssues = checkProblematicCommands(expr.content);
            if (commandIssues.length > 0) {
              warnings.push(`${path}: ${commandIssues.join(', ')}`);
            }
          }
          return;
        }

        // Validate dedicated latex/math fields that are raw expressions (no $ delimiters).
        if (looksLikeLatexField) {
          const balanceCheck = hasBalancedBraces(obj);
          if (!balanceCheck.valid) {
            errors.push(`${path}: ${balanceCheck.error}`);
          }

          const unescapedIssues = checkUnescapedFunctions(obj);
          if (unescapedIssues.length > 0) {
            warnings.push(`${path}: ${unescapedIssues.join(', ')}`);
          }

          const commandIssues = checkProblematicCommands(obj);
          if (commandIssues.length > 0) {
            warnings.push(`${path}: ${commandIssues.join(', ')}`);
          }
        }
      } else if (Array.isArray(obj)) {
        obj.forEach((item, index) => scanObject(item, `${path}[${index}]`));
      } else if (typeof obj === 'object' && obj !== null) {
        for (const [key, value] of Object.entries(obj)) {
          scanObject(value, path ? `${path}.${key}` : key);
        }
      }
    }

    scanObject(data);

  } catch (err) {
    errors.push(`Failed to parse JSON: ${err.message}`);
  }

  // Report results
  if (errors.length === 0 && warnings.length === 0) {
    console.log(`${GREEN}✓ No issues found${RESET}`);
  } else {
    errors.forEach(e => {
      console.log(`${RED}✗ ERROR: ${e}${RESET}`);
      totalErrors++;
    });
    warnings.forEach(w => {
      console.log(`${YELLOW}⚠ WARNING: ${w}${RESET}`);
      totalWarnings++;
    });
  }

  return { errors, warnings };
}

/**
 * Main function
 */
function main() {
  console.log(`${YELLOW}========================================`);
  console.log('LaTeX Validation for JSON Data Files');
  console.log(`========================================${RESET}\n`);

  const dataDir = path.join(__dirname, '..', 'src', 'data');
  const patternTutorDir = path.join(__dirname, '..', 'src', 'features', 'pattern-tutor', 'content');

  // Find all JSON files
  const jsonFiles = [];

  function findJsonFiles(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        findJsonFiles(fullPath);
      } else if (item.endsWith('.json')) {
        jsonFiles.push(fullPath);
      }
    }
  }

  [dataDir, patternTutorDir].forEach((dir) => {
    if (fs.existsSync(dir)) {
      findJsonFiles(dir);
    }
  });

  console.log(`Found ${jsonFiles.length} JSON files to validate\n`);

  for (const file of jsonFiles) {
    validateJsonFile(file);
  }

  console.log(`\n${YELLOW}========================================`);
  console.log('Summary');
  console.log(`========================================${RESET}`);
  console.log(`Total Errors: ${totalErrors > 0 ? RED + totalErrors + RESET : GREEN + totalErrors + RESET}`);
  console.log(`Total Warnings: ${totalWarnings > 0 ? YELLOW + totalWarnings + RESET : GREEN + totalWarnings + RESET}`);

  if (totalErrors > 0) {
    process.exit(1);
  }
}

main();
