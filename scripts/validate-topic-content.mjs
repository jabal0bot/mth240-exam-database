#!/usr/bin/env node
/**
 * Validate topic content JSON files for LaTeX issues
 */

import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOPIC_DATA_DIR = join(__dirname, '..', 'topic analysis data');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  gray: '\x1b[90m',
};

const MATH_COMMANDS = [
  'sqrt', 'frac', 'int', 'lim', 'sum', 'prod', 'partial',
  'alpha', 'beta', 'theta', 'pi', 'gamma', 'delta',
  'leq', 'geq', 'neq', 'approx'
];

const COMMON_TYPOS = [
  { pattern: /\\implies\b/g, correct: '\\Rightarrow', name: '\\implies' },
];

const issues = [];

function addIssue(file, path, type, message, suggestion = null) {
  issues.push({ file, path, type, message, suggestion });
}

function hasBalancedDelimiters(text) {
  const stack = [];
  const pairs = { '}': '{', ']': '[', ')': '(' };

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const prevChar = i > 0 ? text[i - 1] : '';
    if (prevChar === '\\') continue;

    if (['{', '[', '('].includes(char)) {
      stack.push(char);
    } else if (['}', ']', ')'].includes(char)) {
      if (stack.length === 0 || stack[stack.length - 1] !== pairs[char]) {
        return false;
      }
      stack.pop();
    }
  }
  return stack.length === 0;
}

function validateString(str, filePath, jsonPath) {
  if (!str.includes('\\') && !str.includes('$')) return;

  // Check for bare LaTeX commands
  const segments = str.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
  segments.forEach((segment, idx) => {
    if (idx % 2 === 0) {
      MATH_COMMANDS.forEach(cmd => {
        const regex = new RegExp(`(?<!\\\\)\\\\${cmd}\\b`, 'g');
        if (regex.test(segment)) {
          addIssue(filePath, jsonPath, 'error', `Bare \\\${cmd} found outside math mode`);
        }
      });
    }
  });

  // Check for typos
  COMMON_TYPOS.forEach(({ pattern, correct, name }) => {
    if (pattern.test(str)) {
      addIssue(filePath, jsonPath, 'warning', `Found ${name}, use ${correct} instead`);
    }
  });

  // Check balanced delimiters
  if (!hasBalancedDelimiters(str)) {
    addIssue(filePath, jsonPath, 'error', 'Unbalanced delimiters');
  }
}

function traverse(obj, filePath, currentPath) {
  if (typeof obj === 'string') {
    validateString(obj, filePath, currentPath);
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => traverse(item, filePath, `${currentPath}[${idx}]`));
  } else if (typeof obj === 'object' && obj !== null) {
    Object.entries(obj).forEach(([key, val]) => {
      traverse(val, filePath, `${currentPath}.${key}`);
    });
  }
}

function validate() {
  console.log(`${colors.blue}Validating topic content...${colors.reset}\n`);

  try {
    const files = readdirSync(TOPIC_DATA_DIR).filter(f => f.endsWith('.json'));

    files.forEach(file => {
      const filePath = join(TOPIC_DATA_DIR, file);
      try {
        const content = readFileSync(filePath, 'utf-8');
        const json = JSON.parse(content);
        traverse(json, file, 'root');
      } catch (e) {
        addIssue(file, 'root', 'error', `Parse error: ${e.message}`);
      }
    });

    if (issues.length === 0) {
      console.log(`${colors.green}No issues found!${colors.reset}`);
      process.exit(0);
    }

    let currentFile = '';
    issues.forEach(issue => {
      if (issue.file !== currentFile) {
        currentFile = issue.file;
        console.log(`\n${colors.blue}${currentFile}${colors.reset}`);
      }
      const color = issue.type === 'error' ? colors.red : colors.yellow;
      console.log(`  ${color}[${issue.type}]${colors.reset} ${issue.path}: ${issue.message}`);
    });

    const errors = issues.filter(i => i.type === 'error').length;
    console.log(`\n${colors.red}${errors} errors${colors.reset}`);
    process.exit(errors > 0 ? 1 : 0);

  } catch (error) {
    console.error(`${colors.red}Error: ${error.message}${colors.reset}`);
    process.exit(1);
  }
}

validate();
