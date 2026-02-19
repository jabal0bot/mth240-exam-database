import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import SpotItGrid from '../components/technique-mastery/Phase1-Recognize/SpotItGrid';
import { transformContentToNewFormat } from '../pages/course/TechniqueMastery';
import separationContent from '../data/techniques/technique-separation_of_variables.json';

describe('technique mastery spot-it', () => {
  it('builds spot-it cards for separation_of_variables', () => {
    const transformed = transformContentToNewFormat(separationContent as any);
    expect(transformed.spotItItems.length).toBeGreaterThan(0);
  });

  it('shows selected-match count while preserving completion callback contract', () => {
    const onComplete = vi.fn();
    render(
      <SpotItGrid
        techniqueName="Test Technique"
        onComplete={onComplete}
        items={[
          { id: 'a', latex: '$x$', isMatch: true },
          { id: 'b', latex: '$y$', isMatch: false },
          { id: 'c', latex: '$z$', isMatch: false },
          { id: 'd', latex: '$w$', isMatch: false },
        ]}
      />
    );

    fireEvent.click(screen.getByTestId('tm-spot-card-0'));
    fireEvent.click(screen.getByTestId('tm-spot-check'));

    expect(screen.getByText(/You identified 1 matching card out of 4 cards/i)).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledWith(4, 4);
  });
});
