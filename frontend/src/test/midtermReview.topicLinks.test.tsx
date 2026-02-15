import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InlineTopicStamp from '../components/MidtermReview/InlineTopicStamp';
import QuestionDetail from '../components/MidtermReview/QuestionDetail';
import type { WorkedExample } from '../types/midtermReview';

vi.mock('../components/LatexRenderer', () => ({
  default: ({ tex }: { tex: string }) => <span>{tex}</span>,
}));

describe('Midterm Review topic links', () => {
  it('routes overview topic stamps to analysis detail routes', () => {
    render(
      <MemoryRouter>
        <InlineTopicStamp
          topicName="Integration by Parts (cyclic integrals)"
          courseSlug="mth240"
        />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', {
      name: /Integration by Parts \(cyclic integrals\)/i,
    });
    expect(link).toHaveAttribute('href', '/course/mth240/analysis/integration_by_parts');
  });

  it('falls back unknown overview topics to analysis home', () => {
    render(
      <MemoryRouter>
        <InlineTopicStamp topicName="Unknown Topic" courseSlug="mth240" />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: /Unknown Topic/i });
    expect(link).toHaveAttribute('href', '/course/mth240/analysis');
  });

  it('only links worked-example topics when a known route exists', () => {
    const activity: WorkedExample = {
      id: 'activity-2',
      activityNumber: 2,
      title: 'Test Activity',
      topics: ['Integration by Parts (cyclic)', 'Unknown Topic'],
      questionLatex: '\\int x dx',
      educationalNotes: {
        conceptDemonstrated: 'Concept',
        keyInsight: 'Insight',
        commonMisconception: 'Misconception',
        professorEmphasis: 'Emphasis',
      },
      solutionStrategy: 'Strategy',
      steps: [
        {
          stepNumber: 1,
          action: 'Integrate',
          latex: 'x^2/2',
          explanation: 'Apply power rule',
          keyConcept: 'Power rule',
          watchOutFor: 'Constants',
        },
      ],
      finalAnswerLatex: 'x^2/2 + C',
      commonPitfalls: [],
      professorSolution: 'Method',
      tricksToMakeItFaster: [],
    };

    render(
      <MemoryRouter>
        <QuestionDetail activity={activity} courseSlug="mth240" />
      </MemoryRouter>
    );

    const mappedLink = screen.getByRole('link', { name: /Integration by Parts \(cyclic\)/i });
    expect(mappedLink).toHaveAttribute('href', '/course/mth240/analysis/integration_by_parts');

    expect(screen.queryByRole('link', { name: /Unknown Topic/i })).toBeNull();
    expect(screen.getByText('Unknown Topic')).toBeInTheDocument();
  });
});
