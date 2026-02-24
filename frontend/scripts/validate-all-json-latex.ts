#!/usr/bin/env tsx
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

type ValidationKind = 'json-parse' | 'delimiter' | 'katex';

interface ValidationIssue {
  kind: ValidationKind;
  file: string;
  jsonPath: string;
  message: string;
  snippet: string;
}

interface LatexCandidate {
  file: string;
  jsonPath: string;
  value: string;
  fromLatexField: boolean;
}

interface MathSegment {
  content: string;
  mode: 'inline' | 'display';
}

interface SegmentParseResult {
  segments: MathSegment[];
  delimiterIssues: string[];
}

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const SCRIPT_DIR = path.dirname(SCRIPT_PATH);
const FRONTEND_ROOT = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(FRONTEND_ROOT, '..');
const REPORT_DIR = path.join(FRONTEND_ROOT, 'test-results', 'latex', 'latest');
const JSON_REPORT_PATH = path.join(REPORT_DIR, 'report.json');
const SUMMARY_REPORT_PATH = path.join(REPORT_DIR, 'SUMMARY.md');

const EXCLUDED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.wrangler',
  '.next',
  '.turbo',
  '.cache',
  '.playwright',
  '.playwright-cli',
  '.playwright-mcp',
  'test-results',
  'tmp',
  'output',
  '.claude',
  '.worktrees',
  '.agents',
  '.codex',
]);

const SCAN_ROOTS = [
  path.join(REPO_ROOT, 'frontend', 'src'),
  path.join(REPO_ROOT, 'worker', 'src'),
  path.join(REPO_ROOT, 'Exam database'),
  path.join(REPO_ROOT, 'topic analysis data'),
];

const MATH_COMMAND_RE = /\\(frac|sqrt|int|sum|prod|lim|sin|cos|tan|cot|sec|csc|ln|log|exp|theta|phi|pi|alpha|beta|gamma|delta|epsilon|mu|nu|sigma|omega|to|infty|left|right|cdot|times|leq|geq|neq|pm|partial|begin|end|text|mathrm|operatorname|quad|qquad|overline|underline|hat|bar|vec|arctan|arcsin|arccos|sinh|cosh|tanh|Big|big|bigg|Bigg)\b/i;

const LATEX_KEY_RE = /(latex|katex|formula|equation|canonical_form|math|tex)$/i;

function isEscaped(source: string, index: number): boolean {
  let backslashes = 0;
  for (let i = index - 1; i >= 0 && source[i] === '\\'; i -= 1) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
}

function looksLikeLatexFieldName(key: string): boolean {
  return LATEX_KEY_RE.test(key);
}

function looksLikeLatexValue(value: string): boolean {
  if (MATH_COMMAND_RE.test(value)) return true;
  if (/(\^|_|\\\{|\\\}|\\left|\\right|\\cdot|\\to|\\infty)/.test(value)) return true;
  if (/\$\$[\s\S]+\$\$/.test(value)) return true;
  if (/(?<!\\)\$[^\n$]+(?<!\\)\$/.test(value)) return true;
  return false;
}

function looksLikeMathSegment(content: string): boolean {
  const trimmed = content.trim();
  if (!trimmed) return false;
  if (MATH_COMMAND_RE.test(trimmed)) return true;
  if (/(\^|_|=|\\frac|\\sqrt|\\int|\\sum|\\prod|\\lim|[a-zA-Z]\s*[+\-*/^_=<>])/.test(trimmed)) return true;
  if (/^[a-zA-Z0-9(){}\[\].,+\-*/^_=<>|\\\s]+$/.test(trimmed) && /[a-zA-Z]/.test(trimmed)) {
    return true;
  }
  return false;
}

function hasBalancedBraces(value: string): boolean {
  let depth = 0;
  for (let i = 0; i < value.length; i += 1) {
    const c = value[i];
    if (isEscaped(value, i)) continue;
    if (c === '{') depth += 1;
    if (c === '}') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

function isCurrencyLike(content: string): boolean {
  const trimmed = content.trim();
  return /^\d{1,3}(,\d{3})*(\.\d{1,2})?$/.test(trimmed);
}

function extractDelimitedMathSegments(value: string): SegmentParseResult {
  const segments: MathSegment[] = [];
  const delimiterIssues: string[] = [];
  let i = 0;
  let open: { delim: '$' | '$$'; start: number } | null = null;

  while (i < value.length) {
    const char = value[i];
    if (char !== '$' || isEscaped(value, i)) {
      i += 1;
      continue;
    }

    const delim: '$' | '$$' = value[i + 1] === '$' ? '$$' : '$';
    const step = delim === '$$' ? 2 : 1;

    if (open === null) {
      open = { delim, start: i };
      i += step;
      continue;
    }

    if (open.delim === delim) {
      const raw = value.slice(open.start + open.delim.length, i);
      segments.push({
        content: raw.trim(),
        mode: delim === '$$' ? 'display' : 'inline',
      });
      open = null;
      i += step;
      continue;
    }

    i += step;
  }

  if (open) {
    delimiterIssues.push(`Unclosed ${open.delim} delimiter`);
  }

  return { segments, delimiterIssues };
}

function safeSnippet(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, 180);
}

function validateLatexExpression(math: string, mode: 'inline' | 'display'): string | null {
  let normalizedMath = math
    .replace(/\f/g, '\\f')
    .replace(/\t/g, '\\t')
    .replace(/\r/g, '\\r')
    .replace(/\v/g, '\\v')
    .replace(/\\\\([A-Za-z]+)/g, '\\$1')
    .trim();
  normalizedMath = normalizedMath
    .replace(/^\\\[\s*([\s\S]*?)\s*\\\]$/m, '$1')
    .replace(/^\\\(\s*([\s\S]*?)\s*\\\)$/m, '$1')
    .replace(/^\$\$\s*([\s\S]*?)\s*\$\$$/m, '$1')
    .replace(/^\$\s*([\s\S]*?)\s*\$$/m, '$1')
    .trim();
  if (!normalizedMath) return null;
  if (!hasBalancedBraces(normalizedMath)) return 'Unbalanced braces';

  try {
    katex.renderToString(normalizedMath, {
      throwOnError: true,
      displayMode: mode === 'display',
      strict: false,
      trust: false,
      output: 'html',
    });
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return message;
  }
}

function collectCandidates(
  value: unknown,
  file: string,
  jsonPath: string,
  parentKey: string,
  out: LatexCandidate[]
): void {
  if (typeof value === 'string') {
    const text = value.trim();
    if (!text) return;

    const fromLatexField = looksLikeLatexFieldName(parentKey);
    if (fromLatexField || looksLikeLatexValue(text)) {
      out.push({ file, jsonPath, value: text, fromLatexField });
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      collectCandidates(item, file, `${jsonPath}[${index}]`, parentKey, out);
    });
    return;
  }

  if (value && typeof value === 'object') {
    for (const [key, nested] of Object.entries(value)) {
      const nextPath = jsonPath ? `${jsonPath}.${key}` : key;
      collectCandidates(nested, file, nextPath, key, out);
    }
  }
}

function walkJsonFiles(root: string): string[] {
  const files: string[] = [];

  function walk(dir: string): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.DS_Store')) continue;
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) continue;
        walk(full);
        continue;
      }

      if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) {
        files.push(full);
      }
    }
  }

  walk(root);
  return files.sort((a, b) => a.localeCompare(b));
}

function ensureCleanReportDir(): void {
  fs.rmSync(REPORT_DIR, { recursive: true, force: true });
  fs.mkdirSync(REPORT_DIR, { recursive: true });
}

function buildSummary(filesScanned: number, candidates: number, issues: ValidationIssue[]): string {
  const totalFailures = issues.length;
  const byKind = issues.reduce<Record<string, number>>((acc, issue) => {
    acc[issue.kind] = (acc[issue.kind] ?? 0) + 1;
    return acc;
  }, {});

  const top = issues.slice(0, 50);
  const lines: string[] = [
    '# LaTeX JSON Validation Summary',
    '',
    `- Files scanned: **${filesScanned}**`,
    `- Candidate fields/segments checked: **${candidates}**`,
    `- Total issues: **${totalFailures}**`,
    '',
    '## Issue Breakdown',
    '',
    `- JSON parse issues: ${byKind['json-parse'] ?? 0}`,
    `- Delimiter issues: ${byKind.delimiter ?? 0}`,
    `- KaTeX parse issues: ${byKind.katex ?? 0}`,
    '',
  ];

  if (top.length > 0) {
    lines.push('## First 50 Issues', '');
    top.forEach((issue, index) => {
      lines.push(
        `${index + 1}. [${issue.kind}] ${issue.file} :: ${issue.jsonPath || '<root>'}`,
        `   - ${issue.message}`,
        `   - Snippet: \`${issue.snippet}\``
      );
    });
  } else {
    lines.push('No LaTeX issues found.');
  }

  return lines.join('\n');
}

function main(): void {
  ensureCleanReportDir();

  const jsonFiles = SCAN_ROOTS.filter((root) => fs.existsSync(root)).flatMap((root) =>
    walkJsonFiles(root)
  );
  const issues: ValidationIssue[] = [];
  let totalCandidates = 0;

  for (const absolutePath of jsonFiles) {
    const relativeFile = path.relative(REPO_ROOT, absolutePath);
    let parsed: unknown;

    try {
      parsed = JSON.parse(fs.readFileSync(absolutePath, 'utf-8')) as unknown;
    } catch (error) {
      issues.push({
        kind: 'json-parse',
        file: relativeFile,
        jsonPath: '<root>',
        message: error instanceof Error ? error.message : String(error),
        snippet: '',
      });
      continue;
    }

    const candidates: LatexCandidate[] = [];
    collectCandidates(parsed, relativeFile, '', '', candidates);

    for (const candidate of candidates) {
      totalCandidates += 1;
      const { segments, delimiterIssues } = extractDelimitedMathSegments(candidate.value);

      for (const issue of delimiterIssues) {
        issues.push({
          kind: 'delimiter',
          file: candidate.file,
          jsonPath: candidate.jsonPath,
          message: issue,
          snippet: safeSnippet(candidate.value),
        });
      }

      if (segments.length === 0) {
        if (!candidate.fromLatexField) continue;

        const expressionError = validateLatexExpression(candidate.value, 'display');
        if (expressionError) {
          issues.push({
            kind: 'katex',
            file: candidate.file,
            jsonPath: candidate.jsonPath,
            message: expressionError,
            snippet: safeSnippet(candidate.value),
          });
        }
        continue;
      }

      for (const segment of segments) {
        if (!candidate.fromLatexField && !looksLikeMathSegment(segment.content)) continue;
        if (isCurrencyLike(segment.content)) continue;

        const expressionError = validateLatexExpression(segment.content, segment.mode);
        if (expressionError) {
          issues.push({
            kind: 'katex',
            file: candidate.file,
            jsonPath: candidate.jsonPath,
            message: expressionError,
            snippet: safeSnippet(segment.content),
          });
        }
      }
    }
  }

  const report = {
    generatedAt: new Date().toISOString(),
    repoRoot: REPO_ROOT,
    filesScanned: jsonFiles.length,
    candidatesChecked: totalCandidates,
    issueCount: issues.length,
    issues,
  };

  fs.writeFileSync(JSON_REPORT_PATH, JSON.stringify(report, null, 2), 'utf-8');
  fs.writeFileSync(SUMMARY_REPORT_PATH, buildSummary(jsonFiles.length, totalCandidates, issues), 'utf-8');

  if (issues.length > 0) {
    console.error(`LaTeX validation failed: ${issues.length} issue(s).`);
    console.error(`Report: ${JSON_REPORT_PATH}`);
    console.error(`Summary: ${SUMMARY_REPORT_PATH}`);
    process.exit(1);
  }

  console.log(`LaTeX validation passed. Scanned ${jsonFiles.length} JSON file(s), ${totalCandidates} candidate string(s).`);
  console.log(`Report: ${JSON_REPORT_PATH}`);
}

main();
