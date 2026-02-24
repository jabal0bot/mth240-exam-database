import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import LatexRenderer from '../components/LatexRenderer';

const REPRESENTATIVE_LATEX_CASES: Array<{ label: string; latex: string; mode?: 'inline' | 'display' }> = [
  { label: 'improper integral prompt', latex: '\\int_{1}^{6} \\frac{1}{x-4}\\, dx', mode: 'display' },
  { label: 'nested left right', latex: '\\ln\\left|\\frac{x-1}{x+1}\\right|', mode: 'inline' },
  { label: 'fraction with trig power', latex: '\\frac{\\sin^3(x)}{1+\\cos^2(x)}', mode: 'display' },
  { label: 'absolute value template', latex: '\\int \\frac{1}{x-a}\\,dx=\\ln\\left|x-a\\right|+C', mode: 'display' },
  { label: 'limit with one-sided arrow', latex: '\\lim_{t\\to4^-}\\ln|t-4|=-\\infty', mode: 'display' },
  { label: 'weierstrass substitution', latex: 't=\\tan\\left(\\frac{x}{2}\\right)', mode: 'inline' },
  { label: 'multi-expression sentence', latex: 'Check $v(0)=0$ and $\\lim_{t\\to\\infty}v(t)=\\frac{mg}{c}$.', mode: 'inline' },
  { label: 'aligned style content', latex: '$$\\int_0^1 x^2\\,dx=\\left[\\frac{x^3}{3}\\right]_0^1=\\frac13$$', mode: 'inline' },
];

describe('Math renderer contract', () => {
  REPRESENTATIVE_LATEX_CASES.forEach((sample) => {
    it(`renders or falls back for ${sample.label}`, () => {
      const { container } = render(
        <LatexRenderer latex={sample.latex} mode={sample.mode ?? 'inline'} />
      );

      const katexOutput = container.querySelector('.katex, .katex-display');
      const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
      expect(katexOutput || fallbackOutput).not.toBeNull();
    });
  });

  it('never renders blank for malformed input', () => {
    const { container } = render(<LatexRenderer latex={'\\frac{1}{'} mode="display" />);
    const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
    expect(fallbackOutput).not.toBeNull();
    expect(container.textContent?.trim().length).toBeGreaterThan(0);
  });

  it('does not corrupt valid commands that start with \\n', () => {
    const { container } = render(<LatexRenderer latex={'$a \\neq b$, $\\nu = 2$'} mode="inline" />);
    const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
    const katexOutput = container.querySelector('.katex, .katex-display');
    expect(fallbackOutput).toBeNull();
    expect(katexOutput).not.toBeNull();
  });

  it('converts escaped newlines in plain text without forcing fallback', () => {
    const { container, getByText } = render(<LatexRenderer latex={'Line 1\\nLine 2'} mode="inline" />);
    const fallbackOutput = container.querySelector('[data-testid="math-render-fallback"]');
    expect(fallbackOutput).toBeNull();
    expect(getByText('Line 1')).toBeInTheDocument();
    expect(getByText('Line 2')).toBeInTheDocument();
  });
});
