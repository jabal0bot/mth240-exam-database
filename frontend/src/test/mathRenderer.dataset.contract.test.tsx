import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import LatexRenderer from '../components/LatexRenderer';

const LATEX_KEY_PATTERN = /(latex|katex)$/i;
const CONTENT_KEY_PATTERN = /^(question_text|solution_steps|answer|text|solution|prompt|explanation)$/i;
const MATH_LIKE_PATTERN = /\\[A-Za-z]+|\$|\^|_|\\left|\\right|\\frac|\\sqrt|\\int|\\lim|\\sum|\\prod/;
const IGNORED_FILES = new Set(['rendererSpec.json']);

const collectLatexStrings = (value: unknown, bucket: Set<string>): void => {
  if (typeof value === 'string') {
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectLatexStrings(item, bucket));
    return;
  }

  if (!value || typeof value !== 'object') {
    return;
  }

  Object.entries(value).forEach(([key, nestedValue]) => {
    if (
      typeof nestedValue === 'string' &&
      (LATEX_KEY_PATTERN.test(key) || CONTENT_KEY_PATTERN.test(key))
    ) {
      const trimmed = nestedValue.trim();
      if (trimmed && MATH_LIKE_PATTERN.test(trimmed)) {
        bucket.add(trimmed);
      }
      return;
    }
    collectLatexStrings(nestedValue, bucket);
  });
};

const getDataFiles = (): string[] => {
  const testFilePath = fileURLToPath(import.meta.url);
  const root = path.resolve(path.dirname(testFilePath), '../data');
  const stack = [root];
  const files: string[] = [];

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolute);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
      if (IGNORED_FILES.has(entry.name)) continue;
      files.push(absolute);
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
};

describe('Math renderer full dataset contract', () => {
  it('renders full frontend data latex and avoids fallback for valid math-like content', { timeout: 90000 }, () => {
    const latexValues = new Set<string>();
    const dataFiles = getDataFiles();
    dataFiles.forEach((filePath) => {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as unknown;
      collectLatexStrings(parsed, latexValues);
    });

    const failures: string[] = [];
    const fallbackFailures: string[] = [];
    latexValues.forEach((latex) => {
      const mode = latex.length > 90 || latex.includes('$$') ? 'display' : 'inline';
      const { container, unmount } = render(<LatexRenderer latex={latex} mode={mode} />);
      const katexOutput = container.querySelector('.katex, .katex-display');
      const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
      const textOutput = container.textContent?.trim() ?? '';
      const isMathLike = MATH_LIKE_PATTERN.test(latex);

      if (!katexOutput && !fallbackOutput && textOutput.length === 0) {
        failures.push(latex);
      }
      if (isMathLike && fallbackOutput) {
        fallbackFailures.push(latex);
      }
      unmount();
    });

    expect(dataFiles.length).toBeGreaterThan(0);
    expect(latexValues.size).toBeGreaterThan(0);
    expect(failures).toEqual([]);
    expect(fallbackFailures).toEqual([]);
  });
});
