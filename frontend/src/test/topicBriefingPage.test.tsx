import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TopicBriefingPage from '../components/TopicBriefing/TopicBriefingPage';
import type { TopicContent } from '../components/TopicBriefing/types';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Mock window.scrollTo
window.scrollTo = vi.fn();

// Mock window.print
window.print = vi.fn();

// Mock the child components
vi.mock('../components/TopicBriefing/TopicHero', () => ({
  default: ({ meta }: { meta: { display_name: string } }) => (
    <div data-testid="topic-hero">{meta.display_name}</div>
  ),
}));

vi.mock('../components/TopicBriefing/TopicTabNavigation', () => ({
  default: ({ activeTab, onTabChange }: { activeTab: string; onTabChange: (tab: string) => void }) => (
    <div data-testid="tab-navigation">
      <button onClick={() => onTabChange('overview')}>Overview</button>
      <button onClick={() => onTabChange('pattern-1')}>Pattern 1</button>
    </div>
  ),
}));

vi.mock('../components/TopicBriefing/TopicOverviewTab', () => ({
  default: ({ onPatternSelect }: { onPatternSelect: (id: string) => void }) => (
    <div data-testid="overview-tab">
      <button onClick={() => onPatternSelect('pattern-1')}>Select Pattern</button>
    </div>
  ),
}));

vi.mock('../components/TopicBriefing/TopicPatternTab', () => ({
  default: ({ pattern }: { pattern: { name: string } }) => (
    <div data-testid="pattern-tab">{pattern.name}</div>
  ),
}));

vi.mock('../components/TopicBriefing/TopicDecisionTreeTab', () => ({
  default: () => <div data-testid="decision-tree-tab">Decision Tree</div>,
}));

vi.mock('../components/TopicBriefing/TopicTOC', () => ({
  default: ({ onSectionClick }: { onSectionClick: (id: string) => void }) => (
    <div data-testid="topic-toc">
      <button onClick={() => onSectionClick('overview')}>TOC Overview</button>
    </div>
  ),
}));

describe('TopicBriefingPage', () => {
  const mockContent: TopicContent = {
    topic_id: 'test_topic',
    meta: {
      display_name: 'Test Topic',
      course_context: 'Test course context',
      professor_methodology: 'Test methodology',
      core_formula: '\\int x dx',
      description: 'Test description',
    },
    patterns: [
      {
        id: 'pattern-1',
        name: 'Pattern One',
        recognition_signal: 'Look for this',
        canonical_forms: ['x^2'],
        logic: 'The logic',
      },
    ],
    confidence_checklist: ['Can do this', 'Can do that'],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockLocalStorage.getItem.mockReturnValue(null);
  });

  describe('rendering', () => {
    it('renders the hero section with topic name', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByTestId('topic-hero')).toHaveTextContent('Test Topic');
    });

    it('renders tab navigation', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByTestId('tab-navigation')).toBeInTheDocument();
    });

    it('renders TOC sidebar', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByTestId('topic-toc')).toBeInTheDocument();
    });

    it('shows overview tab by default', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByTestId('overview-tab')).toBeInTheDocument();
    });
  });

  describe('bookmark functionality', () => {
    it('shows bookmark button when not bookmarked', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByText('Bookmark')).toBeInTheDocument();
    });

    it('shows saved state when bookmarked', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(['test_topic']));

      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByText('Saved')).toBeInTheDocument();
    });

    it('toggles bookmark on click', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Bookmark'));

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'arkived-topic-bookmarks',
        JSON.stringify(['test_topic'])
      );
    });

    it('removes bookmark when already saved', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(['test_topic']));

      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Saved'));

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        'arkived-topic-bookmarks',
        JSON.stringify([])
      );
    });

    it('handles localStorage errors gracefully', () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('Storage error');
      });

      // Should not throw
      expect(() => {
        render(
          <MemoryRouter>
            <TopicBriefingPage content={mockContent} courseId="calc2" />
          </MemoryRouter>
        );
      }).not.toThrow();
    });
  });

  describe('TOC visibility toggle', () => {
    it('toggles TOC visibility when Contents button clicked', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByTestId('topic-toc')).toBeInTheDocument();

      // Click to hide TOC
      fireEvent.click(screen.getByText('Contents'));
      expect(screen.queryByTestId('topic-toc')).not.toBeInTheDocument();

      // Click to show TOC
      fireEvent.click(screen.getByText('Contents'));
      expect(screen.getByTestId('topic-toc')).toBeInTheDocument();
    });
  });

  describe('print functionality', () => {
    it('calls window.print when Print button clicked', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Print'));
      expect(window.print).toHaveBeenCalled();
    });
  });

  describe('tab switching', () => {
    it('switches to pattern tab when pattern selected', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      // Initially shows overview
      expect(screen.getByTestId('overview-tab')).toBeInTheDocument();

      // Switch to pattern via navigation
      fireEvent.click(screen.getByText('Pattern 1'));

      // Should show pattern tab
      expect(screen.getByTestId('pattern-tab')).toBeInTheDocument();
      expect(screen.getByText('Pattern One')).toBeInTheDocument();
    });

    it('scrolls to top on tab change', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('Overview'));
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    });
  });

  describe('footer', () => {
    it('renders document ID footer', () => {
      render(
        <MemoryRouter>
          <TopicBriefingPage content={mockContent} courseId="calc2" />
        </MemoryRouter>
      );

      expect(screen.getByText(/DOC-ID: TEST_TOPIC-CALC2-2024-001/)).toBeInTheDocument();
      expect(screen.getByText('Engineering Library Archive - arkived.org')).toBeInTheDocument();
    });
  });
});
