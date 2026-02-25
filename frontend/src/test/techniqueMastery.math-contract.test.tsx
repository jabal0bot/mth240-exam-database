import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import cyclicContent from '../data/techniques/technique-cyclic_integration.json';
import LatexRenderer from '../components/LatexRenderer';
import { hasRenderableMathOutput } from '../features/technique-mastery/qualityGate';

describe('technique mastery math contract', () => {
  const realMathSamples = [
    cyclicContent.workedExamples[0].problem,
    cyclicContent.workedExamples[0].solution[0].math,
    cyclicContent.workedExamples[0].solution[6].math,
    cyclicContent.drillSets.recognitionDrill.questions[0].integral,
  ];

  it('renders all real page math samples with non-empty output', () => {
    realMathSamples.forEach((sample) => {
      const { container, unmount } = render(<LatexRenderer tex={sample} />);
      const renderedText = container.textContent ?? '';
      expect(hasRenderableMathOutput(sample, renderedText)).toBe(true);
      unmount();
    });
  });

  it('shows a visible render issue marker when math is malformed', () => {
    const { getByText } = render(<LatexRenderer tex={'Broken expression: $\\frac{1}{2$'} />);
    expect(getByText(/LaTeX render error|LaTeX delimiter mismatch/i)).toBeInTheDocument();
  });
});
