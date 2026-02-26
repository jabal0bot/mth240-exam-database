import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { apiGet, ApiError } from '../../lib/api';
import { normalizeQuestionRecord } from '../../lib/questionContentNormalizer';
import {
  buildInsufficientCreditsMessage,
  getEntitlementError,
  isFeatureLocked,
  isInsufficientCredits,
} from '../../lib/entitlements';
import { FilterPills } from './FilterPills';
import { QuestionCard } from './QuestionCard';
import { QuestionLibrarySkeleton } from './ArchiveSkeleton';
import {
  STAGGER,
  EASING,
  DURATION,
} from '../../lib/animations';

interface Question {
  readonly id: string;
  readonly text: string;
  readonly topicId: string;
  readonly topicName: string;
  readonly difficulty: 'Easy' | 'Medium' | 'Hard';
  readonly source: string;
  readonly year: number;
}

interface TopicOption {
  readonly id: string;
  readonly name: string;
}

interface QuestionApiRecord {
  readonly id: string;
  readonly question_text?: string;
  readonly text?: string;
  readonly topic_id?: string;
  readonly topic?: string;
  readonly topic_name?: string;
  readonly difficulty?: number;
  readonly source_exam_type?: string;
  readonly source_exam_year?: number;
}

interface TopicApiRecord {
  readonly id: string;
  readonly name: string;
}

type SortOption = 'newest' | 'difficulty' | 'topic';
type QuestionBrowseContext = { questionIds: string[]; index: number; loop?: boolean };

export interface QuestionLibraryProps {
  readonly courseId: string;
  readonly examId?: string | null;
  readonly onQuestionClick: (questionId: string, context?: QuestionBrowseContext) => void;
}

/**
 * useDebounce - Hook for debouncing a value
 */
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Pre-defined animation constants (vercel-react-best-practices: no inline objects)
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER.normal,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

/**
 * QuestionLibrary - Browse and filter question archive
 *
 * Features:
 * - Search bar with debounce
 * - Filter pills for topics and difficulty
 * - Sort dropdown: Newest, Difficulty, Topic
 * - Question grid using QuestionCard
 * - Empty state when no results
 * - Loading state using ArchiveSkeleton
 * - Staggered entrance animations
 */
export function QuestionLibrary({ courseId, examId = null, onQuestionClick }: QuestionLibraryProps) {
  // State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<TopicOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedDifficulties, setSelectedDifficulties] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [drawCursor, setDrawCursor] = useState(0);

  // Debounced search
  const debouncedSearch = useDebounce(searchQuery, 300);

  const toQuestion = (q: QuestionApiRecord): Question => {
    const normalized = normalizeQuestionRecord(q as unknown as Record<string, unknown>);
    return {
      id: String(normalized.id ?? q.id),
      text: normalized.question_text || 'Not available',
      topicId: normalized.topic_id || 'unknown',
      topicName: normalized.topic_name || 'Unknown Topic',
      difficulty: (q.difficulty ?? 3) >= 4 ? 'Hard' : (q.difficulty ?? 3) <= 2 ? 'Easy' : 'Medium',
      source: q.source_exam_type ?? 'Exam',
      year: q.source_exam_year ?? 2023,
    };
  };

  // Fetch data
  useEffect(() => {
    let canceled = false;

    const loadData = async () => {
      if (canceled) return;
      setIsLoading(true);
      setError(null);

      try {
        let questionRows: QuestionApiRecord[] = [];
        const params = new URLSearchParams({
          course_id: courseId,
          limit: '50',
        });
        if (examId) {
          params.set('exam_id', examId);
        }

        try {
          const questionsResp = await apiGet<{ questions: QuestionApiRecord[] }>(
            `/api/questions?${params.toString()}`
          );
          questionRows = questionsResp.questions ?? [];
        } catch (err) {
          const entitlement = getEntitlementError(err);
          if (isFeatureLocked(entitlement)) {
            const previewResp = await apiGet<{ questions: QuestionApiRecord[] }>(
              `/api/questions/public?${params.toString()}`
            );
            questionRows = previewResp.questions ?? [];
          } else if (isInsufficientCredits(entitlement)) {
            throw new ApiError(402, buildInsufficientCreditsMessage(entitlement), entitlement);
          } else {
            throw err;
          }
        }
        if (canceled) return;
        setQuestions(questionRows.map(toQuestion));

        // Fetch topics
        const topicsResp = await apiGet<{ topics: TopicApiRecord[] }>(`/api/courses/${courseId}/topics`);
        const mappedTopics: TopicOption[] = (topicsResp.topics ?? []).map((t) => ({
          id: t.id,
          name: t.name,
        }));

        if (canceled) return;
        setTopics(mappedTopics);
      } catch (err) {
        if (canceled) return;
        if (!(err instanceof ApiError && err.status === 401)) {
          console.error('Failed to load question library:', err);
        }
        setError('Failed to load questions. Please try again.');
      } finally {
        if (!canceled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      canceled = true;
    };
  }, [courseId, examId]);

  // Filter options
  const topicOptions = useMemo(
    () => topics.map((t) => ({ id: t.id, label: t.name })),
    [topics]
  );

  const difficultyOptions = [
    { id: 'Easy', label: 'Easy' },
    { id: 'Medium', label: 'Medium' },
    { id: 'Hard', label: 'Hard' },
  ];

  // Filter and sort questions
  const filteredQuestions = useMemo(() => {
    let result = [...questions];

    // Search filter
    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase();
      result = result.filter((q) => q.text.toLowerCase().includes(query));
    }

    // Topic filter
    if (selectedTopics.length > 0) {
      result = result.filter((q) => selectedTopics.includes(q.topicId));
    }

    // Difficulty filter
    if (selectedDifficulties.length > 0) {
      result = result.filter((q) => selectedDifficulties.includes(q.difficulty));
    }

      // Sort
      result.sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return b.year - a.year;
          case 'difficulty': {
            const diffOrder = { Easy: 1, Medium: 2, Hard: 3 };
            return diffOrder[a.difficulty] - diffOrder[b.difficulty];
          }
          case 'topic':
            return a.topicName.localeCompare(b.topicName);
          default:
            return 0;
        }
    });

    return result;
  }, [questions, debouncedSearch, selectedTopics, selectedDifficulties, sortBy]);

  const filteredQuestionIds = useMemo(
    () => filteredQuestions.map((question) => question.id),
    [filteredQuestions]
  );
  const allQuestionIds = useMemo(
    () => questions.map((question) => question.id),
    [questions]
  );
  const hasManualFilters = searchQuery.trim().length > 0 || selectedTopics.length > 0 || selectedDifficulties.length > 0;

  const getBrowseQuestionIds = useCallback(() => {
    const uniqueFiltered = [...new Set(filteredQuestionIds)];
    if (hasManualFilters) return uniqueFiltered;
    const uniqueAll = [...new Set(allQuestionIds)];
    return uniqueAll.length > 0 ? uniqueAll : uniqueFiltered;
  }, [allQuestionIds, filteredQuestionIds, hasManualFilters]);

  const browseQuestionIds = useMemo(() => getBrowseQuestionIds(), [getBrowseQuestionIds]);
  const browsePoolCount = browseQuestionIds.length;

  useEffect(() => {
    if (browsePoolCount === 0) {
      setDrawCursor(0);
      return;
    }
    if (drawCursor >= browsePoolCount) {
      setDrawCursor(0);
    }
  }, [browsePoolCount, drawCursor]);

  // Clear all filters
  const clearAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedTopics([]);
    setSelectedDifficulties([]);
  }, []);

  const hasActiveFilters = hasManualFilters;

  const handleDrawNext = useCallback(() => {
    const browseIds = browseQuestionIds;
    if (browseIds.length === 0) return;
    const nextIndex = drawCursor % browseIds.length;
    const nextQuestionId = browseIds[nextIndex];
    const nextQuestion = filteredQuestions.find((question) => question.id === nextQuestionId)
      ?? questions.find((question) => question.id === nextQuestionId);
    if (!nextQuestion) return;
    onQuestionClick(nextQuestion.id, {
      questionIds: browseIds,
      index: nextIndex,
      loop: true,
    });
    setDrawCursor((prev) => (prev + 1) % browseIds.length);
  }, [browseQuestionIds, drawCursor, filteredQuestions, onQuestionClick, questions]);

  const handleQuestionCardClick = useCallback((questionId: string) => {
    const browseIds = browseQuestionIds;
    const browseIndex = Math.max(0, browseIds.indexOf(questionId));
    onQuestionClick(questionId, {
      questionIds: browseIds,
      index: browseIndex,
      loop: true,
    });
  }, [browseQuestionIds, onQuestionClick]);

  // Loading state
  if (isLoading) {
    return <QuestionLibrarySkeleton />;
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-16 index-card">
        <p className="font-sans text-stamp-red mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-blueprint">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Sort Row */}
      <motion.div
        className="flex flex-col lg:flex-row gap-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.normal, ease: EASING.entrance }}
      >
        {/* Search bar */}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-pencil-gray" />
          <input
            type="text"
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="
              w-full pl-12 pr-4 py-3
              bg-paper-cream border border-pencil-gray/30
              font-sans text-sm
              focus:outline-none focus:border-blueprint-navy
              transition-colors duration-200
            "
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-pencil-gray hover:text-ink-black"
            >
              ×
            </button>
          )}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-pencil-gray" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="
              px-4 py-3
              bg-paper-cream border border-pencil-gray/30
              font-sans text-sm
              focus:outline-none focus:border-blueprint-navy
              cursor-pointer
            "
          >
            <option value="newest">Newest First</option>
            <option value="difficulty">Difficulty</option>
            <option value="topic">Topic</option>
          </select>
        </div>
      </motion.div>

      {/* Filter Pills */}
      <div className="space-y-4">
        {/* Topic filters */}
        {topicOptions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-pencil-gray">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="font-condensed text-xs uppercase tracking-wider">Topics</span>
            </div>
            <FilterPills options={topicOptions} selected={selectedTopics} onChange={setSelectedTopics} />
          </div>
        )}

        {/* Difficulty filters */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-pencil-gray">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="font-condensed text-xs uppercase tracking-wider">Difficulty</span>
          </div>
          <FilterPills
            options={difficultyOptions}
            selected={selectedDifficulties}
            onChange={setSelectedDifficulties}
          />
        </div>
      </div>

      {/* Active filters summary */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 text-sm text-pencil-gray">
          <span>
            Showing {filteredQuestions.length} of {questions.length} questions
          </span>
          <span className="text-pencil-gray/30">|</span>
          <button
            onClick={clearAllFilters}
            className="text-blueprint-navy hover:underline font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Infinite draw control */}
      {filteredQuestions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-blueprint-navy/20 bg-paper-aged/70 px-4 py-3">
          <div>
            <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy">
              Continuous Study Flow
            </p>
            <p className="font-sans text-sm text-pencil-gray">
              Keep drawing the next question continuously from your current filtered set.
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-pencil-gray">
              Pool: {browsePoolCount}/{hasManualFilters ? filteredQuestions.length : questions.length}
            </p>
          </div>
          <button
            onClick={handleDrawNext}
            className="btn-blueprint min-w-[180px]"
          >
            Next Drawing
          </button>
        </div>
      )}

      {/* Question Grid */}
      <motion.div
        className="space-y-4"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {filteredQuestions.map((question) => (
          <motion.div key={question.id} variants={itemVariants}>
            <QuestionCard
              question={question}
              onClick={() => handleQuestionCardClick(question.id)}
            />
          </motion.div>
        ))}

        {/* Empty state */}
        {filteredQuestions.length === 0 && (
          <motion.div
            className="text-center py-16 index-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION.normal, ease: EASING.entrance }}
          >
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-paper-cream border border-pencil-gray/20 flex items-center justify-center">
                <Search className="w-8 h-8 text-pencil-gray/40" />
              </div>
              <div>
                <p className="font-serif text-lg text-ink-black mb-2">No questions found</p>
                <p className="font-sans text-pencil-gray text-sm">
                  {hasActiveFilters
                    ? 'Try adjusting your filters or search query'
                    : 'No questions available for this course'}
                </p>
              </div>
              {hasActiveFilters && (
                <button onClick={clearAllFilters} className="btn-blueprint mt-4">
                  Clear Filters
                </button>
              )}
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Results count footer */}
      {filteredQuestions.length > 0 && (
        <div className="pt-4 border-t border-pencil-gray/20">
          <p className="font-sans text-sm text-pencil-gray text-center">
            Showing {filteredQuestions.length} question{filteredQuestions.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}

export default QuestionLibrary;
