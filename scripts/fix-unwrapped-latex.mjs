#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const write = args.includes('--write');
const roots = args.filter((a) => !a.startsWith('--'));

const defaultRoots = ['worker/scripts', 'docs', 'frontend/src'];
const targetRoots = roots.length > 0 ? roots : defaultRoots;
const allowedExt = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.sql', '.md', '.txt']);

const bareCommand = /\\?(sqrt|frac)\s*(\{[^{}]+\}|\([^()]+\))(\s*\{[^{}]+\})?/g;

const wrapBareLatex = (text) => {
  const segments = text.split(/((?<!\\)\$[^$]*(?<!\\)\$)/g);
  let changed = false;
  const next = segments
    .map((segment) => {
      if (segment.startsWith('$') && segment.endsWith('$')) return segment;
      return segment.replace(bareCommand, (full, cmd, partA, partB = '') => {
        changed = true;
        return `$\\${cmd}${partA}${partB}$`;
      });
    })
    .join('');
  return { text: next, changed };
};

const walk = (root, files) => {
  if (!fs.existsSync(root)) return;
  const stat = fs.statSync(root);
  if (stat.isFile()) {
    files.push(root);
    return;
  }
  for (const entry of fs.readdirSync(root)) {
    if (entry === 'node_modules' || entry === '.git' || entry === 'dist') continue;
    walk(path.join(root, entry), files);
  }
};

const files = [];
for (const root of targetRoots) walk(root, files);

let changedFiles = 0;
let changedMatches = 0;

for (const file of files) {
  const ext = path.extname(file);
  if (!allowedExt.has(ext)) continue;

  const original = fs.readFileSync(file, 'utf8');
  const beforeMatches = (original.match(bareCommand) || []).length;
  if (beforeMatches === 0) continue;

  const result = wrapBareLatex(original);
  if (!result.changed || result.text === original) continue;

  changedFiles += 1;
  changedMatches += beforeMatches;
  if (write) {
    fs.writeFileSync(file, result.text, 'utf8');
  }
  console.log(`${write ? 'FIXED' : 'FOUND'} ${file} (${beforeMatches} matches)`);
}

console.log(
  `Done. ${write ? 'Updated' : 'Detected'} ${changedFiles} file(s), ${changedMatches} potential bare sqrt/frac expression(s).`
);
