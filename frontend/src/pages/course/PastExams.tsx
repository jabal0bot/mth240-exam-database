import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  ChevronRight,
  FileText,
  Award,
  ArrowLeft,
  BookOpen,
  Loader2,
  CheckSquare,
  Square,
  PlayCircle,
} from 'lucide-react';
import { apiGet, apiPost, ApiError, publishCreditBalance } from '../../lib/api';
import {
  buildInsufficientCreditsMessage,
  getEntitlementError,
  isFeatureLocked,
  isInsufficientCredits,
} from '../../lib/entitlements';
import ErrorApology from '../../components/ErrorApology';
import LatexRenderer from '../../components/LatexRenderer';
import { normalizeQuestionRecords } from '../../lib/questionContentNormalizer';

interface Exam {
  id: string;
  year: number;
  semester: string;
  exam_type: string;
  total_points: number;
  question_count: number;
}

interface Question {
  id: string;
  question_number: string;
  question_text: string;
  section: string;
  points: number;
  difficulty: number;
}

interface ExamSession {
  examId: string;
  midtermId?: string;
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string>;
  selectedQuestionIds?: string[];
}

const getStorageUserScope = (): string => {
  if (typeof window === 'undefined') return 'anonymous';
  const token = window.localStorage.getItem('session') || 'anonymous';
  return token.slice(0, 12) || 'anonymous';
};

const getPastExamSessionStorageKey = (courseSlug: string | undefined) =>
  `arkived:past-exam-session:${courseSlug ?? 'unknown'}:${getStorageUserScope()}`;

const getPastExamSelectionStorageKey = (courseSlug: string | undefined) =>
  `arkived:past-exam-selection:${courseSlug ?? 'unknown'}:${getStorageUserScope()}`;

export default function PastExams() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [autoStarted, setAutoStarted] = useState(false);
  const [selectorExamId, setSelectorExamId] = useState<string | null>(null);
  const [selectorQuestions, setSelectorQuestions] = useState<Question[]>([]);
  const [selectorSelectedIds, setSelectorSelectedIds] = useState<string[]>([]);
  const [selectorSelectionByExam, setSelectorSelectionByExam] = useState<Record<string, string[]>>({});
  const [selectorLoading, setSelectorLoading] = useState(false);
  const [selectorError, setSelectorError] = useState<string | null>(null);

  // Load exams on mount
  useEffect(() => {
    const loadExams = async () => {
      try {
        setLoading(true);
        const response = await apiGet<{ exams: Exam[] }>(`/api/courses/${slug}/exams`);
        setExams(response.exams || []);
      } catch (err) {
        console.error('Failed to load exams:', err);
        if (err instanceof ApiError && err.status === 401) {
          setError('Please sign in to view past exams.');
        } else {
          setError('Failed to load exams. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadExams();
  }, [slug]);

  // Load saved session from localStorage
  useEffect(() => {
    const sessionKey = getPastExamSessionStorageKey(slug);
    const savedSession = localStorage.getItem(sessionKey);
    if (savedSession) {
      try {
        const parsed = JSON.parse(savedSession);
        setActiveSession(parsed);
      } catch {
        localStorage.removeItem(sessionKey);
      }
    }
  }, [slug]);

  // Load persisted selected-question snapshots scoped per exam.
  useEffect(() => {
    const selectionKey = getPastExamSelectionStorageKey(slug);
    const savedSelection = localStorage.getItem(selectionKey);
    if (!savedSelection) {
      setSelectorSelectionByExam({});
      return;
    }

    try {
      const parsed = JSON.parse(savedSelection) as Record<string, string[]>;
      const normalized = Object.entries(parsed ?? {}).reduce<Record<string, string[]>>(
        (acc, [examId, selectedIds]) => {
          if (!Array.isArray(selectedIds)) return acc;
          const uniqueIds = Array.from(new Set(selectedIds.filter((id) => typeof id === 'string' && id.length > 0)));
          acc[examId] = uniqueIds;
          return acc;
        },
        {}
      );
      setSelectorSelectionByExam(normalized);
    } catch {
      setSelectorSelectionByExam({});
      localStorage.removeItem(selectionKey);
    }
  }, [slug]);

  // Clear legacy unscoped keys so cross-account sessions do not leak forward.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const courseKey = slug ?? 'unknown';
    localStorage.removeItem(`arkived:past-exam-session:${courseKey}`);
    localStorage.removeItem(`arkived:past-exam-selection:${courseKey}`);
  }, [slug]);

  // Save session to localStorage when it changes
  useEffect(() => {
    if (activeSession) {
      localStorage.setItem(getPastExamSessionStorageKey(slug), JSON.stringify(activeSession));
    }
  }, [activeSession, slug]);

  // Persist selected-question snapshots scoped per exam.
  useEffect(() => {
    localStorage.setItem(
      getPastExamSelectionStorageKey(slug),
      JSON.stringify(selectorSelectionByExam)
    );
  }, [selectorSelectionByExam, slug]);

  const startExam = useCallback(async (examId: string, selectedQuestionIds?: string[]) => {
    try {
      setLoading(true);
      const exam = exams.find((item) => item.id === examId);
      const selectedIds = selectedQuestionIds ?? [];
      const requestedQuestionCount =
        selectedIds.length > 0
          ? selectedIds.length
          : Math.max(1, Number(exam?.question_count) || selectorQuestions.length || 1);

      const response = await apiPost<{
        questions: Question[];
        midterm_id?: string;
        credits_remaining?: number | null;
      }>('/api/midterm/generate', {
        course_id: slug,
        config: {
          id: 'past_exam',
          name: `${exam ? formatExamLabel(exam) : 'Past Exam'} Session`,
          description: 'Practice session from a specific past midterm exam.',
          questionCount: requestedQuestionCount,
          targetDuration: Math.max(45, requestedQuestionCount * 12),
          creditCost: 0,
          examId,
          selected_question_ids: selectedIds,
        },
        selected_question_ids: selectedIds,
      });

      const newSession: ExamSession = {
        examId,
        midtermId: response.midterm_id,
        questions: normalizeQuestionRecords(
          (response.questions || []) as unknown as Record<string, unknown>[]
        ) as unknown as Question[],
        currentIndex: 0,
        answers: {},
        selectedQuestionIds: selectedIds,
      };

      if (typeof response.credits_remaining === 'number' && Number.isFinite(response.credits_remaining)) {
        publishCreditBalance(response.credits_remaining);
      }

      if ((response.questions || []).length === 0) {
        setError('No questions were returned for this exam selection.');
        return;
      }

      setActiveSession(newSession);
      setSelectorExamId(null);
      setSelectorQuestions([]);
      setSelectorSelectedIds([]);
      setSelectorError(null);
      setSelectorSelectionByExam((prev) => ({
        ...prev,
        [examId]: selectedIds,
      }));
    } catch (err) {
      console.error('Failed to start exam:', err);
      const entitlement = getEntitlementError(err);
      if (isFeatureLocked(entitlement)) {
        setError(entitlement?.message || 'This exam flow is locked for your current plan. Upgrade to continue.');
      } else if (isInsufficientCredits(entitlement)) {
        setError(buildInsufficientCreditsMessage(entitlement, 'You need more credits to start this exam.'));
      } else if (err instanceof ApiError) {
        setError(err.message || 'Failed to load exam questions. Please try again.');
      } else {
        setError('Failed to load exam questions. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [exams, selectorQuestions.length, slug]);

  // Auto-start exam if exam ID is provided in query params
  useEffect(() => {
    const examId = searchParams.get('exam');
    if (examId && !autoStarted && !loading && exams.length > 0 && !activeSession) {
      // Verify the exam exists
      const examExists = exams.some(e => e.id === examId);
      if (examExists) {
        setAutoStarted(true);
        startExam(examId);
        // Clear the query param after starting
        const newParams = new URLSearchParams(searchParams);
        newParams.delete('exam');
        setSearchParams(newParams, { replace: true });
      }
    }
  }, [searchParams, exams, loading, autoStarted, activeSession, setSearchParams, startExam]);

  const openQuestionSelector = async (examId: string) => {
    try {
      setSelectorLoading(true);
      setSelectorError(null);
      setSelectorExamId(examId);
      const response = await apiGet<{ questions: Question[] }>(`/api/exams/${examId}/questions`);
      const loadedQuestions = response.questions || [];
      setSelectorQuestions(loadedQuestions);

      const selectedFromStorage = selectorSelectionByExam[examId] ?? [];
      const allowedIds = new Set(loadedQuestions.map((question) => question.id));
      const restoredSelection = selectedFromStorage.filter((questionId) => allowedIds.has(questionId));
      setSelectorSelectedIds(restoredSelection);
    } catch (err) {
      console.error('Failed to load exam questions for selection:', err);
      setSelectorError('Unable to load question list right now.');
    } finally {
      setSelectorLoading(false);
    }
  };

  const updateSelectorSelection = useCallback((updater: (previous: string[]) => string[]) => {
    setSelectorSelectedIds((previous) => {
      const next = updater(previous);
      if (selectorExamId) {
        setSelectorSelectionByExam((stored) => ({
          ...stored,
          [selectorExamId]: next,
        }));
      }
      return next;
    });
  }, [selectorExamId]);

  const toggleSelectedQuestion = (questionId: string) => {
    updateSelectorSelection((previous) =>
      previous.includes(questionId)
        ? previous.filter((id) => id !== questionId)
        : [...previous, questionId]
    );
  };

  const startSelectedExam = () => {
    if (!selectorExamId) return;
    if (selectorSelectedIds.length === 0) {
      setSelectorError('Select at least one question before starting this custom exam.');
      return;
    }
    void startExam(selectorExamId, selectorSelectedIds);
  };

  const exitExam = () => {
    if (confirm('Are you sure you want to exit? Your progress will be saved.')) {
      setActiveSession(null);
    }
  };

  const goToQuestion = (index: number) => {
    if (activeSession && index >= 0 && index < activeSession.questions.length) {
      setActiveSession({ ...activeSession, currentIndex: index });
    }
  };

  const submitAnswer = (questionId: string, answer: string) => {
    if (activeSession) {
      setActiveSession({
        ...activeSession,
        answers: { ...activeSession.answers, [questionId]: answer },
      });
    }
  };

  const formatExamLabel = (exam: Exam) => {
    if (exam.exam_type?.match(/^Midterm [12]$/)) {
      return `${exam.semester} ${exam.year}`;
    }
    return `${exam.semester} ${exam.year} ${exam.exam_type}`;
  };

  // Exam session view
  if (activeSession) {
    const currentQuestion = activeSession.questions[activeSession.currentIndex];
    const progress = ((activeSession.currentIndex + 1) / activeSession.questions.length) * 100;

    return (
      <div className="min-h-screen bg-paper-cream">
        {/* Header */}
        <header className="bg-paper-aged border-b border-pencil-gray sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={exitExam}
                aria-label="Exit Exam"
                className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="font-mono text-xs uppercase tracking-wider hidden sm:inline">
                  Exit Exam
                </span>
              </button>

              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-pencil-gray">
                  Question {activeSession.currentIndex + 1} of {activeSession.questions.length}
                </span>
                <div className="w-24 sm:w-32 h-2 bg-paper-cream border border-pencil-gray/30 rounded-sm overflow-hidden">
                  <div
                    className="h-full bg-blueprint-navy transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Question */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="index-card p-6 sm:p-8"
          >
            {/* Question Header */}
            <div className="flex items-start justify-between mb-6 pb-4 border-b border-pencil-gray/20">
              <div>
                <span className="font-mono text-xs text-pencil-gray uppercase tracking-wider">
                  Question {currentQuestion.question_number}
                </span>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs font-mono text-blueprint-navy">
                    Section {currentQuestion.section}
                  </span>
                  <span className="text-xs font-mono text-pencil-gray">
                    {currentQuestion.points} pts
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-2 h-2 rounded-full ${i < currentQuestion.difficulty
                        ? 'bg-blueprint-navy'
                        : 'bg-pencil-gray/20'
                      }`}
                  />
                ))}
              </div>
            </div>

            {/* Question Text */}
            <div className="mb-8">
              <LatexRenderer tex={currentQuestion.question_text} />
            </div>

            {/* Answer Input */}
            <div className="space-y-4">
              <label className="font-condensed text-xs uppercase tracking-wider text-pencil-gray">
                Your Answer
              </label>
              <textarea
                value={activeSession.answers[currentQuestion.id] || ''}
                onChange={(e) => submitAnswer(currentQuestion.id, e.target.value)}
                placeholder="Write your solution here. Show all work — just like on the real exam..."
                className="w-full h-40 p-4 bg-paper-cream border border-pencil-gray/30 rounded-sm font-mono text-sm resize-none focus:outline-none focus:border-blueprint-navy transition-colors"
              />
            </div>
          </motion.div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6">
            <button
              onClick={() => goToQuestion(activeSession.currentIndex - 1)}
              disabled={activeSession.currentIndex === 0}
              className="px-4 py-2 bg-paper-aged text-ink-black font-mono text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed hover:bg-pencil-gray/10 transition-colors"
            >
              Previous
            </button>

            {/* Question Navigator */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-[50vw] sm:max-w-none px-1 py-1">
              {activeSession.questions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => goToQuestion(idx)}
                  className={`w-8 h-8 text-xs font-mono transition-colors ${idx === activeSession.currentIndex
                      ? 'bg-blueprint-navy text-white'
                      : activeSession.answers[q.id]
                        ? 'bg-paper-aged text-blueprint-navy border border-blueprint-navy/30'
                        : 'bg-paper-cream text-pencil-gray border border-pencil-gray/20 hover:border-pencil-gray/40'
                    }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => goToQuestion(activeSession.currentIndex + 1)}
              disabled={activeSession.currentIndex === activeSession.questions.length - 1}
              className="px-4 py-2 bg-blueprint-navy text-white font-mono text-xs uppercase tracking-wider disabled:opacity-30 disabled:cursor-not-allowed hover:bg-blueprint-navy/90 transition-colors"
            >
              Next
            </button>
          </div>
        </main>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-blueprint-navy" />
          <span className="font-mono text-sm text-pencil-gray">Loading exams...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-paper-cream p-8">
        <ErrorApology
          title="Couldn't load exams"
          message={error}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  // Exam list view
  return (
    <div className="min-h-screen bg-paper-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Link
              to={`/course/${slug}`}
              className="flex items-center gap-1 text-pencil-gray hover:text-ink-black transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="font-mono text-xs uppercase tracking-wider">Back to Course</span>
            </Link>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink-black mb-2">Past Exams</h1>
          <p className="font-sans text-pencil-gray">
            The best way to prepare is to practice with the exact questions your professor has used. Select a full exam or pick specific questions to target your weak areas.
          </p>
        </div>

        {/* Question Selector */}
        {selectorExamId && (
          <div className="mb-8 index-card p-5 sm:p-6 border-blueprint-navy/25">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="font-serif text-xl text-ink-black">Pick your practice questions</h2>
              <button
                onClick={() => {
                  setSelectorExamId(null);
                  setSelectorQuestions([]);
                  setSelectorSelectedIds([]);
                  setSelectorError(null);
                }}
                className="font-mono text-xs uppercase tracking-wider text-pencil-gray hover:text-ink-black"
              >
                Close
              </button>
            </div>

            {selectorLoading ? (
              <div className="flex items-center gap-2 text-pencil-gray">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="font-sans text-sm">Loading questions...</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() =>
                      updateSelectorSelection(() => selectorQuestions.map((q) => q.id))
                    }
                    className="px-3 py-2 border border-pencil-gray/30 font-mono text-xs uppercase tracking-wider hover:border-blueprint-navy"
                  >
                    Select all
                  </button>
                  <button
                    onClick={() => updateSelectorSelection(() => [])}
                    className="px-3 py-2 border border-pencil-gray/30 font-mono text-xs uppercase tracking-wider hover:border-blueprint-navy"
                  >
                    Clear
                  </button>
                  <span className="font-mono text-xs uppercase tracking-wider text-blueprint-navy">
                    {selectorSelectedIds.length} selected
                  </span>
                </div>

                <div className="max-h-72 overflow-auto border border-pencil-gray/20 divide-y divide-pencil-gray/10">
                  {selectorQuestions.map((question) => {
                    const isSelected = selectorSelectedIds.includes(question.id);
                    return (
                      <button
                        key={question.id}
                        onClick={() => toggleSelectedQuestion(question.id)}
                        className={`w-full text-left p-3 transition-colors ${isSelected ? 'bg-blueprint-navy/5' : 'bg-paper-cream hover:bg-paper-aged/45'
                          }`}
                      >
                        <div className="flex items-start gap-3">
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 mt-0.5 text-blueprint-navy" />
                          ) : (
                            <Square className="w-4 h-4 mt-0.5 text-pencil-gray" />
                          )}
                          <div className="space-y-1 min-w-0">
                            <p className="font-mono text-xs uppercase tracking-wider text-pencil-gray">
                              Question {question.question_number}
                            </p>
                            <div className="font-serif text-sm text-ink-black line-clamp-2">
                              <LatexRenderer tex={question.question_text} />
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectorError && (
                  <p className="font-sans text-sm text-stamp-red">{selectorError}</p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={startSelectedExam}
                    className="inline-flex items-center gap-2 px-4 py-3 bg-blueprint-navy text-paper-cream font-mono text-xs uppercase tracking-wider hover:bg-ink-black"
                  >
                    <PlayCircle className="w-4 h-4" />
                    Start selected ({selectorSelectedIds.length})
                  </button>
                  <button
                    onClick={() => void startExam(selectorExamId)}
                    className="px-4 py-3 border border-pencil-gray/30 font-mono text-xs uppercase tracking-wider hover:border-blueprint-navy"
                  >
                    Start full exam
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Exam Grid */}
        {exams.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((exam) => (
              <motion.div
                key={exam.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.99 }}
                className="text-left index-card p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-blueprint-navy" />
                  </div>
                  <span className="font-mono text-xs text-pencil-gray uppercase">
                    {exam.year}
                  </span>
                </div>

                <h3 className="font-serif font-semibold text-ink-black text-lg mb-1">
                  {formatExamLabel(exam)}
                </h3>

                <div className="flex items-center gap-4 mt-4 text-xs text-pencil-gray font-mono">
                  <span className="flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {exam.question_count} questions
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3 h-3" />
                    {exam.total_points} pts
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-pencil-gray/10 flex items-center gap-2">
                  <button
                    onClick={() => void startExam(exam.id)}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-blueprint-navy text-paper-cream font-mono text-xs uppercase tracking-wider hover:bg-ink-black"
                  >
                    Start exam
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => void openQuestionSelector(exam.id)}
                    className="flex-1 px-3 py-2.5 border border-pencil-gray/30 font-mono text-xs uppercase tracking-wider hover:border-blueprint-navy"
                  >
                    Select questions
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-paper-aged/50 border border-pencil-gray/20">
            <BookOpen className="w-12 h-12 text-pencil-gray/30 mx-auto mb-4" />
            <h3 className="font-serif text-lg text-ink-black mb-2">No Exams Available</h3>
            <p className="font-sans text-pencil-gray text-sm">
              Check back later for past exam content.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
