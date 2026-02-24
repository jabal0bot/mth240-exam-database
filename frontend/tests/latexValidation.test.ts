import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hasBalancedDelimiters, parseLatexText } from '../src/components/LatexRenderer';

const THIS_FILE = fileURLToPath(import.meta.url);
const FRONTEND_ROOT = path.resolve(path.dirname(THIS_FILE), '..');
const REPO_ROOT = path.resolve(FRONTEND_ROOT, '..');
const REPORT_PATH = path.join(REPO_ROOT, 'docs', 'latex-validation-failures.md');

const LATEX_KEYS = new Set([
  'latex',
  'katex',
  'canonical_form_latex',
  'question_text',
  'text',
  'solution',
  'solution_steps',
  'answer',
  'math',
  'example',
  'problem',
  'problem_latex',
  'preview_latex',
  'reasoning',
  'description',
  'formula',
  'promptLatex',
  'questionLatex',
  'finalAnswerLatex',
  'core_formula',
]);

function isLatexKey(key: string): boolean {
  if (LATEX_KEYS.has(key)) return true;
  if (/(latex|katex)$/i.test(key)) return true;
  return false;
}

function isMixedKey(key: string): boolean {
  return key === 'description' || key === 'reasoning';
}

export interface LatexCandidate {
  source: string;
  location: string;
  value: string;
}

function collectLatexFromObject(
  obj: unknown,
  source: string,
  keyPath: string,
  out: LatexCandidate[]
): void {
  if (typeof obj === 'string') {
    const trimmed = obj.trim();
    if (!trimmed) return;
    const lastKey = keyPath.split('.').pop() || '';
    if (isMixedKey(lastKey) && !/[$\\]/.test(trimmed)) return;
    if (keyPath.includes('[') && !/[$\\]/.test(trimmed)) return;
    out.push({ source, location: keyPath, value: trimmed });
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, i) =>
      collectLatexFromObject(item, source, `${keyPath}[${i}]`, out)
    );
    return;
  }
  if (obj && typeof obj === 'object') {
    for (const [key, val] of Object.entries(obj)) {
      const nextPath = keyPath ? `${keyPath}.${key}` : key;
      if (typeof val === 'string' && isLatexKey(key)) {
        const trimmed = (val as string).trim();
        if (!trimmed) continue;
        if (isMixedKey(key) && !/[$\\]/.test(trimmed)) continue;
        out.push({ source, location: nextPath, value: trimmed });
      } else {
        collectLatexFromObject(val, source, nextPath, out);
      }
    }
  }
}

function collectFromJsonFile(filePath: string): LatexCandidate[] {
  const out: LatexCandidate[] = [];
  const fullPath = path.isAbsolute(filePath) ? filePath : path.join(REPO_ROOT, filePath);
  if (!fs.existsSync(fullPath)) return out;
  const raw = fs.readFileSync(fullPath, 'utf-8');
  const data = JSON.parse(raw) as unknown;
  const source = path.relative(REPO_ROOT, fullPath);
  collectLatexFromObject(data, source, '', out);
  return out;
}

function extractMathSegments(str: string): string[] {
  const normalized = str.replace(/\\n/g, '\n');
  const parts = parseLatexText(normalized);
  const segments: string[] = [];
  for (const p of parts) {
    if (p.type === 'latex' || p.type === 'display') {
      segments.push(p.content);
    }
  }
  if (segments.length === 0 && /[$\\]/.test(normalized)) {
    segments.push(normalized.trim());
  }
  return segments;
}

export interface ValidationFailure {
  source: string;
  location: string;
  errorType: 'unbalanced';
  snippet: string;
}

function validateCandidate(c: LatexCandidate): ValidationFailure[] {
  const failures: ValidationFailure[] = [];
  const segments = extractMathSegments(c.value);
  for (const seg of segments) {
    if (!hasBalancedDelimiters(seg)) {
      failures.push({
        source: c.source,
        location: c.location,
        errorType: 'unbalanced',
        snippet: seg.length > 200 ? seg.slice(0, 200) + '...' : seg,
      });
    }
  }
  return failures;
}

const JSON_SOURCES: string[] = [
  'frontend/src/data/midtermReviewLecture.json',
  'frontend/src/data/midtermReviewQuizzes.json',
  'frontend/src/data/patterns.json',
  'worker/src/data/ibp-content.json',
  'Exam database/questions database - improved solutions.json',
  'Exam database/patterns.json',
];

function getTechniquePaths(): string[] {
  const techDir = path.join(REPO_ROOT, 'frontend/src/data/techniques');
  if (!fs.existsSync(techDir)) return [];
  return fs
    .readdirSync(techDir)
    .filter((f: string) => f.endsWith('.json'))
    .map((f: string) => `frontend/src/data/techniques/${f}`);
}

function getPatternTutorPaths(): string[] {
  const dir = path.join(REPO_ROOT, 'frontend/src/features/pattern-tutor/content/db');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f: string) => f.endsWith('.json'))
    .map((f: string) => `frontend/src/features/pattern-tutor/content/db/${f}`);
}

function getTopicAnalysisPaths(): string[] {
  const dir = path.join(REPO_ROOT, 'topic analysis data');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f: string) => f.endsWith('.json'))
    .map((f: string) => `topic analysis data/${f}`);
}

function writeReport(failures: ValidationFailure[]): void {
  const dir = path.dirname(REPORT_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const lines: string[] = [
    '# LaTeX validation failures',
    '',
    `Generated by latexValidation.test.ts. **${failures.length}** issue(s) found.`,
    '',
    '| Source | Location | Error type | Snippet |',
    '|--------|----------|------------|---------|',
  ];
  for (const f of failures) {
    const snippet = f.snippet.replace(/\|/g, '\\|').replace(/\n/g, ' ');
    lines.push(`| ${f.source} | ${f.location} | ${f.errorType} | ${snippet.slice(0, 80)}... |`);
  }
  fs.writeFileSync(REPORT_PATH, lines.join('\n'), 'utf-8');
}

describe('LaTeX validation (JSON and DB sources)', () => {
  it('validates all LaTeX in JSON files and writes report on failure', () => {
    const allCandidates: LatexCandidate[] = [];
    const paths = [
      ...JSON_SOURCES,
      ...getTechniquePaths(),
      ...getPatternTutorPaths(),
      ...getTopicAnalysisPaths(),
    ];
    const batch2 = path.join(REPO_ROOT, 'Exam database/batch 2 questions - improved solutions.json');
    if (fs.existsSync(batch2)) paths.push('Exam database/batch 2 questions - improved solutions.json');
    const batch2p = path.join(REPO_ROOT, 'Exam database/batch 2 patterns.json');
    if (fs.existsSync(batch2p)) paths.push('Exam database/batch 2 patterns.json');

    for (const p of paths) {
      allCandidates.push(...collectFromJsonFile(p));
    }

    const failures: ValidationFailure[] = [];
    for (const c of allCandidates) {
      failures.push(...validateCandidate(c));
    }

    if (failures.length > 0) {
      writeReport(failures);
      console.error(`LaTeX validation found ${failures.length} issues. See ${REPORT_PATH}`);
      expect(failures, `LaTeX validation found ${failures.length} issue(s). See ${REPORT_PATH}`).toEqual([]);
    }
  });
});
