import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import LatexRenderer, { LatexDisplay } from '../components/LatexRenderer';

describe('LatexRenderer auto wrapping', () => {
  it('renders command-led expressions without explicit $ delimiters', () => {
    const { container } = render(
      <LatexRenderer tex={'Use \\int_1^\\infty \\frac{1}{x^2} \\, dx to test convergence.'} />
    );

    expect(screen.getByText(/Use/)).toBeInTheDocument();
    expect(container.querySelectorAll('.katex').length).toBeGreaterThan(0);
  });

  it('keeps plain text content as plain text when no math is present', () => {
    const { container } = render(
      <LatexRenderer tex={'Practice with short daily reviews and timed checkpoints.'} />
    );

    expect(screen.getByText(/Practice with short daily reviews/)).toBeInTheDocument();
    expect(container.querySelector('.katex')).toBeNull();
  });

  it('preserves explicit display math blocks without leaking delimiter text', () => {
    const { container } = render(
      <LatexDisplay tex={'$$\\sin^2 x + \\cos^2 x = 1$$'} />
    );

    expect(container.querySelectorAll('.katex-display').length).toBe(1);
    expect(container.textContent).not.toContain('$$');
  });
});
