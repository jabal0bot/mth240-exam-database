import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TopicHero from '../components/TopicBriefing/TopicHero';

describe('TopicHero latex rendering', () => {
  it('renders core formula without leaking $$ delimiters', () => {
    const { container } = render(
      <MemoryRouter>
        <TopicHero
          courseId="calc2"
          topicId="trig_integrals"
          meta={{
            display_name: 'Trigonometric Integrals',
            description: 'desc',
            core_formula: '\\sin^2 x + \\cos^2 x = 1, \\quad \\tan^2 x + 1 = \\sec^2 x',
            course_context: 'ctx',
            professor_methodology: 'method',
          }}
        />
      </MemoryRouter>
    );

    expect(container.querySelectorAll('.katex').length).toBeGreaterThan(0);
    expect(container.textContent).not.toContain('$$');
  });
});

