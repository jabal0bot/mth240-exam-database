import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import lecture from '../data/midtermReviewLecture.json';
import quizzes from '../data/midtermReviewQuizzes.json';
import LatexRenderer from '../components/LatexRenderer';

const LATEX_KEY_PATTERN = /(latex|katex)$/i;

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
    if (typeof nestedValue === 'string' && LATEX_KEY_PATTERN.test(key)) {
      const trimmed = nestedValue.trim();
      if (trimmed) {
        bucket.add(trimmed);
      }
      return;
    }
    collectLatexStrings(nestedValue, bucket);
  });
};

describe('Math renderer full dataset contract', () => {
  it('renders every lecture and quiz latex string with KaTeX or fallback', { timeout: 30000 }, () => {
    const latexValues = new Set<string>();
    collectLatexStrings(lecture, latexValues);
    collectLatexStrings(quizzes, latexValues);

    const failures: string[] = [];
    latexValues.forEach((latex) => {
      const mode = latex.length > 90 || latex.includes('$$') ? 'display' : 'inline';
      const { container, unmount } = render(<LatexRenderer latex={latex} mode={mode} />);
      const katexOutput = container.querySelector('.katex, .katex-display');
      const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
      const textOutput = container.textContent?.trim() ?? '';

      if (!katexOutput && !fallbackOutput && textOutput.length === 0) {
        failures.push(latex);
      }
      unmount();
    });

    expect(latexValues.size).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });
});
