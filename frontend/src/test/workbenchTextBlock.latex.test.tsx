import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import WorkbenchTextBlock from '../components/pattern-workbench/WorkbenchTextBlock';

describe('WorkbenchTextBlock latex rendering', () => {
  it('renders inline and block latex in mixed content', () => {
    const { container, getByText } = render(
      <WorkbenchTextBlock
        text={'Let w=\\sqrt{x} and solve.\\n$$\\int_0^1 x^2 \\, dx = \\frac{1}{3}$$'}
      />
    );

    expect(getByText(/Let/)).toBeTruthy();
    expect(container.querySelectorAll('.katex').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('.katex-display').length).toBeGreaterThan(0);
  });

  it('falls back without crashing on invalid latex', () => {
    const { container } = render(<WorkbenchTextBlock text={'$\\frac{1}{2$ broken'} />);
    expect(container.textContent).toBeTruthy();
  });
});
