import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TopicPatternTab from '../components/TopicBriefing/TopicPatternTab';
import type { TopicPattern, ColorScheme } from '../components/TopicBriefing/types';

// Mock the LatexDisplay component
vi.mock('../components/LatexRenderer', () => ({
  default: ({ tex }: { tex: string }) => <span data-testid="latex">{tex}</span>,
  LatexDisplay: ({ tex }: { tex: string }) => <span data-testid="latex">{tex}</span>,
}));

describe('TopicPatternTab', () => {
  const mockColorScheme: ColorScheme = {
    id: 'navy',
    color: 'text-blueprint-navy',
    borderColor: 'border-blueprint-navy',
    bgColor: 'bg-blue-50',
    bgLight: 'bg-blue-50/80',
    iconColor: 'text-blueprint-navy',
  };

  const createMockPattern = (overrides?: Partial<TopicPattern>): TopicPattern => ({
    id: 'test_pattern',
    name: 'Test Pattern',
    recognition_signal: 'Look for x squared',
    canonical_forms: ['x^2', 'x^3'],
    logic: 'The logic is simple',
    ...overrides,
  });

  describe('basic rendering', () => {
    it('renders pattern name and recognition signal', () => {
      const pattern = createMockPattern();
      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('Test Pattern')).toBeInTheDocument();
      expect(screen.getByText('Look for x squared')).toBeInTheDocument();
    });

    it('renders canonical forms', () => {
      const pattern = createMockPattern();
      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('Canonical Forms')).toBeInTheDocument();
    });

    it('renders the logic section', () => {
      const pattern = createMockPattern();
      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('The Logic')).toBeInTheDocument();
      expect(screen.getByText('The logic is simple')).toBeInTheDocument();
    });
  });

  describe('worked example progressive disclosure', () => {
    it('shows problem initially but no steps', () => {
      const pattern = createMockPattern({
        worked_example: {
          title: 'Example Problem',
          problem_latex: '\\int x^2 dx',
          solution_steps: [
            { action: 'Apply power rule', latex: '\\frac{x^3}{3}' },
            { action: 'Add constant', latex: '\\frac{x^3}{3} + C' },
          ],
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('Example Problem')).toBeInTheDocument();
      expect(screen.getByText('Problem')).toBeInTheDocument();
      expect(screen.getByText('Start Solution')).toBeInTheDocument();
      expect(screen.queryByText('Apply power rule')).not.toBeInTheDocument();
    });

    it('reveals steps progressively when clicking Next Step', () => {
      const pattern = createMockPattern({
        worked_example: {
          title: 'Example Problem',
          problem_latex: '\\int x^2 dx',
          solution_steps: [
            { action: 'Apply power rule', latex: '\\frac{x^3}{3}' },
            { action: 'Add constant', latex: '\\frac{x^3}{3} + C' },
          ],
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      // Click to show first step
      fireEvent.click(screen.getByText('Start Solution'));
      expect(screen.getByText('Apply power rule')).toBeInTheDocument();
      expect(screen.queryByText('Add constant')).not.toBeInTheDocument();

      // Click for second step
      fireEvent.click(screen.getByText('Next Step'));
      expect(screen.getByText('Add constant')).toBeInTheDocument();
    });

    it('shows progress indicator', () => {
      const pattern = createMockPattern({
        worked_example: {
          title: 'Example Problem',
          problem_latex: '\\int x^2 dx',
          solution_steps: [
            { action: 'Step 1', latex: 'x' },
            { action: 'Step 2', latex: 'y' },
            { action: 'Step 3', latex: 'z' },
          ],
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Start Solution'));
      expect(screen.getByText('1/3')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Next Step'));
      expect(screen.getByText('2/3')).toBeInTheDocument();
    });

    it('allows showing all steps at once', () => {
      const pattern = createMockPattern({
        worked_example: {
          title: 'Example Problem',
          problem_latex: '\\int x^2 dx',
          solution_steps: [
            { action: 'Step 1', latex: 'x' },
            { action: 'Step 2', latex: 'y' },
            { action: 'Step 3', latex: 'z' },
          ],
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Start Solution'));
      fireEvent.click(screen.getByText('Show All Steps'));

      expect(screen.getByText('Step 1')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
      expect(screen.getByText('Step 3')).toBeInTheDocument();
    });

    it('allows resetting the solution', () => {
      const pattern = createMockPattern({
        worked_example: {
          title: 'Example Problem',
          problem_latex: '\\int x^2 dx',
          solution_steps: [
            { action: 'Step 1', latex: 'x' },
            { action: 'Step 2', latex: 'y' },
          ],
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      // Show all steps then reset
      fireEvent.click(screen.getByText('Start Solution'));
      fireEvent.click(screen.getByText('Show All Steps'));
      expect(screen.getByText('Step 2')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Reset Solution'));
      expect(screen.queryByText('Step 1')).not.toBeInTheDocument();
      expect(screen.getByText('Start Solution')).toBeInTheDocument();
    });
  });

  describe('pitfalls rendering', () => {
    it('renders pitfalls when provided', () => {
      const pattern = createMockPattern({
        pitfalls: [
          { name: 'Common Mistake', description: 'Forgetting the constant' },
        ],
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('Common Pitfalls')).toBeInTheDocument();
      expect(screen.getByText('Common Mistake')).toBeInTheDocument();
      expect(screen.getByText('Forgetting the constant')).toBeInTheDocument();
    });

    it('does not render pitfalls section when empty', () => {
      const pattern = createMockPattern({
        pitfalls: [],
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.queryByText('Common Pitfalls')).not.toBeInTheDocument();
    });
  });

  describe('efficiency trick', () => {
    it('renders efficiency trick when provided', () => {
      const pattern = createMockPattern({
        efficiency_trick: {
          name: 'Quick Method',
          trigger: 'When you see x^2',
          steps: ['Step 1', 'Step 2'],
          description: 'A fast way to solve',
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText('Efficiency Trick: Quick Method')).toBeInTheDocument();
      expect(screen.getByText('A fast way to solve')).toBeInTheDocument();
      expect(screen.getByText('Step 1')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
    });

    it('shows trigger badge when provided', () => {
      const pattern = createMockPattern({
        efficiency_trick: {
          name: 'Quick Method',
          trigger: 'When you see x^2',
        },
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.getByText(/Trigger:/)).toHaveTextContent('Trigger: When you see x^2');
    });
  });

  describe('related questions', () => {
    it('renders related questions when provided with courseId', () => {
      const pattern = createMockPattern({
        related_questions: [
          {
            question_id: 'q1',
            exam_year: '2024',
            question_number: 1,
            preview_latex: '\\int x dx',
            difficulty: 2,
          },
        ],
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByText('Related Exam Questions')).toBeInTheDocument();
      // Year is rendered with exam info like "2024 • Q1"
      expect(screen.getByText(/2024/)).toBeInTheDocument();
    });

    it('does not render related questions without courseId', () => {
      const pattern = createMockPattern({
        related_questions: [
          {
            question_id: 'q1',
            exam_year: '2024',
            question_number: 1,
            preview_latex: '\\int x dx',
            difficulty: 2,
          },
        ],
      });

      render(
        <MemoryRouter>
          <TopicPatternTab pattern={pattern} colorScheme={mockColorScheme} />
        </MemoryRouter>
      );

      expect(screen.queryByText('Related Exam Questions')).not.toBeInTheDocument();
    });
  });
});
