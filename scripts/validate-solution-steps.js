#!/usr/bin/env node
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const targets = [
  'worker/scripts/seed-full.sql',
  'worker/scripts/seed-mth240.sql',
  'docs/data questions.md',
  'worker/src/index.ts',
];

const repoRoot = path.resolve(__dirname, '..');

const placeholderRegex = /(Parent with subparts|See solution)/i;

let hadPlaceholders = false;

for (const relPath of targets) {
  const filePath = path.resolve(repoRoot, relPath);
  if (!fs.existsSync(filePath)) {
    console.warn(`[skip] Missing file: ${relPath}`);
    continue;
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  const matches = [];
  lines.forEach((line, idx) => {
    if (placeholderRegex.test(line)) {
      matches.push({ line: idx + 1, text: line.trim() });
    }
  });

  const step1Count = (content.match(/Step 1:/g) || []).length;
  const solutionCount = (content.match(/solution_steps|solution_text|solution:/g) || []).length;

  console.log(`\n[${relPath}]`);
  console.log(`  solution markers: ${solutionCount}`);
  console.log(`  "Step 1:" count: ${step1Count}`);

  if (matches.length > 0) {
    hadPlaceholders = true;
    console.log(`  placeholders: ${matches.length}`);
    matches.slice(0, 10).forEach((m) => {
      console.log(`    line ${m.line}: ${m.text}`);
    });
    if (matches.length > 10) {
      console.log(`    ... ${matches.length - 10} more`);
    }
  } else {
    console.log('  placeholders: 0');
  }
}

if (hadPlaceholders) {
  console.error('\nValidation failed: placeholder solutions detected.');
  process.exit(1);
}

console.log('\nValidation passed: no placeholder solutions found.');
