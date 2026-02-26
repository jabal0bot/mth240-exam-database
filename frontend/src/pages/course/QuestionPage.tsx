import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Lock, Compass, Ruler, Eye, EyeOff, Bookmark, Check } from 'lucide-react';
import { apiGet, ApiError } from '../../lib/api';
import WorkbenchTextBlock from '../../components/pattern-workbench/WorkbenchTextBlock';
import { normalizeEscapedNewlines, normalizeQuestionRecord } from '../../lib/questionContentNormalizer';

const splitSolutionSteps = (rawSolution: string): string[] => {
  const normalized = normalizeEscapedNewlines(rawSolution).trim();
  if (!normalized) {
    return [];
  }

  const numberedStepPattern = /(?:^|\n)\s*Step\s+\d+[:.)-]?\s*/i;
  const hasNumberedSteps = numberedStepPattern.test(normalized);

  if (hasNumberedSteps) {
    const parts = normalized
      .split(/(?:^|\n)\s*Step\s+\d+[:.)-]?\s*/i)
      .map((part: string) => part.trim())
      .filter((part: string) => part.length > 0);

    if (parts.length > 0) {
      return parts;
    }
  }

  const paragraphChunks = normalized
    .split(/\n{2,}/)
    .map((chunk: string) => chunk.trim())
    .filter((chunk: string) => chunk.length > 0);

  if (paragraphChunks.length > 0) {
    return paragraphChunks;
  }

  return [normalized];
};

type BrowseContext = {
  questionIds: string[];
  index: number;
  loop?: boolean;
  examId?: string | null;
  courseId?: string;
  source?: 'library';
};

export default function QuestionPage() {
  const { id, slug } = useParams<{ id: string; slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const browseContext = (location.state as { browseContext?: BrowseContext })?.browseContext;
  const browseStorageKey = useMemo(
    () => `arkived:question-browse:${slug ?? 'unknown'}`,
    [slug]
  );
  const [persistedBrowseContext, setPersistedBrowseContext] = useState<BrowseContext | null>(null);
  const effectiveBrowseContext = browseContext ?? persistedBrowseContext;
  const [showSolution, setShowSolution] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(Number(searchParams.get('i') ?? 0));
  const [isLoggedIn] = useState(() => !!localStorage.getItem('session'));
  const solutionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!browseContext && !searchParams.has('i')) {
      setPersistedBrowseContext(null);
      return;
    }
    const cached = sessionStorage.getItem(browseStorageKey);
    if (!cached) {
      setPersistedBrowseContext(null);
      return;
    }
    try {
      const parsed = JSON.parse(cached) as BrowseContext;
      const matchesCourse = !parsed.courseId || !slug || parsed.courseId === slug;
      if (
        parsed.source === 'library' &&
        matchesCourse &&
        Array.isArray(parsed.questionIds) &&
        parsed.questionIds.length > 0
      ) {
        setPersistedBrowseContext(parsed);
      } else {
        sessionStorage.removeItem(browseStorageKey);
        setPersistedBrowseContext(null);
      }
    } catch {
      sessionStorage.removeItem(browseStorageKey);
      setPersistedBrowseContext(null);
    }
  }, [browseContext, browseStorageKey, searchParams]);

  useEffect(() => {
    if (!browseContext) return;
    setPersistedBrowseContext(browseContext);
    sessionStorage.setItem(browseStorageKey, JSON.stringify(browseContext));
  }, [browseContext, browseStorageKey]);

  useEffect(() => {
    const loadFromCache = () => {
      const cached = sessionStorage.getItem('question_set');
      if (!cached) return null;
      try {
        const parsed = JSON.parse(cached);
        if (!Array.isArray(parsed)) {
          sessionStorage.removeItem('question_set');
          return null;
        }
        const normalized = parsed.map((row) => normalizeQuestionRecord(row as Record<string, unknown>));
        if (id) {
          const matching = normalized.find((row) => String(row.id) === id);
          if (matching) return matching;
        }
        const i = Number(searchParams.get('i') ?? 0);
        if (Number.isFinite(i) && i >= 0 && i < normalized.length) {
          return normalized[i];
        }
        return normalized[0] ?? null;
      } catch {
        sessionStorage.removeItem('question_set');
        return null;
      }
    };

    const loadSingle = async () => {
      if (!id) return;

      try {
        const resp = await apiGet<{ question: any }>(`/api/questions/${id}`);
        setQuestions([normalizeQuestionRecord(resp.question as Record<string, unknown>)]);
      } catch (err) {
        if (!(err instanceof ApiError && err.status === 401)) {
          console.error(err);
        }
      }
    };

    if (effectiveBrowseContext?.questionIds?.length) {
      void loadSingle();
      return;
    }

    const cachedQuestion = loadFromCache();
    if (cachedQuestion) {
      setQuestions([cachedQuestion]);
      return;
    }

    void loadSingle();
  }, [effectiveBrowseContext, id, searchParams, slug]);

  // Sync currentIndex from URL when browsing from library
  useEffect(() => {
    const i = Number(searchParams.get('i') ?? 0);
    if (!effectiveBrowseContext?.questionIds?.length) {
      if (Number.isFinite(i) && i >= 0 && i !== currentIndex) {
        setCurrentIndex(i);
      }
      return;
    }

    const indexFromId = id ? effectiveBrowseContext.questionIds.indexOf(id) : -1;
    if (indexFromId >= 0 && indexFromId !== currentIndex) {
      setCurrentIndex(indexFromId);
      return;
    }

    if (Number.isFinite(i) && i >= 0 && i < effectiveBrowseContext.questionIds.length && i !== currentIndex) {
      setCurrentIndex(i);
    }
  }, [currentIndex, effectiveBrowseContext, id, searchParams]);


  const question = questions[0] ?? {};
  const questionIds = effectiveBrowseContext?.questionIds ?? questions.map((q: any) => q.id);
  const totalQuestions = questionIds.length;
  const clampedIndex = totalQuestions > 0 ? Math.min(Math.max(currentIndex, 0), totalQuestions - 1) : 0;
  const currentQuestionNum = totalQuestions > 0 ? clampedIndex + 1 : 0;
  const loopNavigation = Boolean(effectiveBrowseContext?.loop && totalQuestions > 1);
  const isAtLastQuestion = totalQuestions > 0 && clampedIndex >= totalQuestions - 1;
  const hasLibraryContext = Boolean(effectiveBrowseContext?.source === 'library');

  useEffect(() => {
    if (totalQuestions === 0) return;
    if (currentIndex < 0 || currentIndex >= totalQuestions) {
      setCurrentIndex(clampedIndex);
    }
  }, [clampedIndex, currentIndex, totalQuestions]);

  const handleToggleSolution = () => {
    setShowSolution(!showSolution);
  };

  const handlePrevious = () => {
    if (totalQuestions === 0) return;
    const prevIndex = loopNavigation
      ? (clampedIndex - 1 + totalQuestions) % totalQuestions
      : Math.max(0, clampedIndex - 1);
    const prevId = questionIds[prevIndex];
    if (!prevId) return;
    setCurrentIndex(prevIndex);
    setShowSolution(false);
    const nextContext = effectiveBrowseContext ? { ...effectiveBrowseContext, index: prevIndex } : null;
    if (nextContext) {
      sessionStorage.setItem(browseStorageKey, JSON.stringify(nextContext));
    }
    const opts = nextContext ? { state: { browseContext: nextContext } } : undefined;
    navigate(`/course/${slug}/question/${prevId}?i=${prevIndex}`, opts);
  };

  const handleNext = () => {
    if (totalQuestions === 0) return;
    const nextIndex = loopNavigation
      ? (clampedIndex + 1) % totalQuestions
      : Math.min(questionIds.length - 1, clampedIndex + 1);
    const nextId = questionIds[nextIndex];
    if (!nextId) return;
    setCurrentIndex(nextIndex);
    setShowSolution(false);
    const nextContext = effectiveBrowseContext ? { ...effectiveBrowseContext, index: nextIndex } : null;
    if (nextContext) {
      sessionStorage.setItem(browseStorageKey, JSON.stringify(nextContext));
    }
    const opts = nextContext ? { state: { browseContext: nextContext } } : undefined;
    navigate(`/course/${slug}/question/${nextId}?i=${nextIndex}`, opts);
  };

  // Parse solution steps
  const rawSolution = question.solution_steps ?? question.solution ?? '';
  const hasPlaceholder =
    typeof rawSolution === 'string' &&
    (rawSolution.toLowerCase().includes('parent with subparts') || rawSolution.toLowerCase().includes('see solution'));

  let steps: string[] = [];
  if (!hasPlaceholder && rawSolution) {
    steps = splitSolutionSteps(String(rawSolution));
  }
  if ((steps.length === 0 || hasPlaceholder) && question.subparts_json) {
    try {
      const subparts = JSON.parse(question.subparts_json);
      if (Array.isArray(subparts)) {
        steps = subparts
          .map((part: any) => `Part ${part.number ?? part.num ?? ''}: ${part.solution ?? part.text ?? ''}`.trim())
          .filter((s: string) => s.length > 0);
      }
    } catch {
      // fallback
    }
  }

  const previewSteps = steps.slice(0, 2);
  const remainingCount = Math.max(0, steps.length - 2);

  // Get question text with unescaped newlines
  const questionText = normalizeEscapedNewlines(question.question_text ?? question.text ?? 'Not available');

  return (
    <div className="min-h-screen bg-paper-cream relative overflow-hidden">
      {/* Blueprint Grid Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(30, 58, 95, 0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(30, 58, 95, 0.04) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
        }}
      />

      {/* Corner Registration Marks */}
      <svg className="absolute top-6 left-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M0 16 L0 0 L16 0" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="8" cy="8" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute top-6 right-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M32 0 L48 0 L48 16" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="40" cy="8" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute bottom-6 left-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M0 32 L0 48 L16 48" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="8" cy="40" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>
      <svg className="absolute bottom-6 right-6 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <path d="M32 48 L48 48 L48 32" fill="none" stroke="#1E3A5F" strokeWidth="1" opacity="0.3" />
        <circle cx="40" cy="40" r="2" fill="#1E3A5F" opacity="0.2" />
      </svg>

      <div className="relative z-10 p-6 lg:p-10 max-w-5xl mx-auto">
        {/* Drawing Title Block */}
        <div className="mb-8 border-2 border-blueprint-navy/20 bg-paper-cream">
          <div className="flex flex-col lg:flex-row">
            {/* Main Title Area */}
            <div className="flex-1 p-6 border-b lg:border-b-0 lg:border-r border-blueprint-navy/20">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-blueprint-navy/60" />
                <span className="font-mono text-[10px] text-blueprint-navy/60 uppercase tracking-widest">
                  Drawing No. {question.id?.slice(-6) ?? '000000'}
                </span>
              </div>
              <h1 className="font-serif text-3xl lg:text-4xl text-ink-black mb-2">
                Problem {currentQuestionNum}
                {totalQuestions > 1 && (
                  <span className="text-pencil-gray text-xl"> / {totalQuestions}</span>
                )}
              </h1>
              <p className="font-sans text-pencil-gray">
                {question.topic_name ?? question.topic ?? 'Mathematical Analysis'}
              </p>
            </div>

            {/* Technical Data Grid */}
            <div className="lg:w-72 grid grid-cols-2 text-xs">
              <div className="p-3 border-b border-r border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Source</span>
                <span className="font-sans text-ink-black">
                  {question.source_exam_type?.match(/^Midterm [12]$/)
                    ? String(question.source_exam_year ?? '')
                    : `${question.source_exam_type ?? 'Exam'} ${question.source_exam_year ?? ''}`}
                </span>
              </div>
              <div className="p-3 border-b border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Difficulty</span>
                <span className="font-sans text-ink-black">
                  {question.source_difficulty_label ?? (question.difficulty ? `Level ${question.difficulty}` : '—')}
                </span>
              </div>
              <div className="p-3 border-r border-blueprint-navy/20">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Points</span>
                <span className="font-sans text-ink-black">{question.points ?? question.source_points ?? '—'}</span>
              </div>
              <div className="p-3">
                <span className="font-mono text-pencil-gray/60 uppercase block mb-1">Pattern</span>
                <span className="font-sans text-ink-black">
                  {question.pattern_id ? `#${question.pattern_id.slice(-4)}` : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Drawing Area - The Question */}
        <div className="relative mb-6">
          {/* Drawing Border with Dimension Lines */}
          <div className="absolute -left-4 top-0 bottom-0 w-px bg-blueprint-navy/20">
            <div className="absolute top-1/2 -left-1.5 -translate-y-1/2">
              <Ruler className="w-3 h-3 text-blueprint-navy/40 rotate-90" />
            </div>
          </div>

          <div className="bg-paper-aged border-2 border-dashed border-blueprint-navy/20 p-8 lg:p-12 relative">
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
              <span className="font-serif text-[200px] text-blueprint-navy rotate-[-15deg]">&sect;</span>
            </div>

            {/* Question Content */}
            <div className="relative">
              <div className="font-serif text-xl lg:text-2xl text-ink-black leading-relaxed">
                <WorkbenchTextBlock text={questionText} />
              </div>
            </div>
          </div>
        </div>

        {/* Solution Toggle - Technical Control */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={handleToggleSolution}
            data-testid="solution-reveal-button"
            className={`
              group flex items-center gap-3 px-6 py-3 font-condensed text-sm uppercase tracking-widest
              transition-all duration-300 border-2
              ${showSolution
                ? 'bg-blueprint-navy text-paper-cream border-blueprint-navy'
                : 'bg-transparent text-blueprint-navy border-blueprint-navy/30 hover:border-blueprint-navy'
              }
            `}
          >
            {showSolution ? (
              <>
                <EyeOff className="w-4 h-4" />
                Hide Solution
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Reveal Solution
              </>
            )}
          </button>

          {steps.length > 0 && (
            <span className="font-mono text-xs text-pencil-gray">
              {steps.length} step{steps.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Solution Panel - Blueprint Unfold */}
        <div
          ref={solutionRef}
          data-testid="solution-panel"
          className={`
            relative overflow-hidden transition-all duration-500 ease-out origin-top
            ${showSolution ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}
          `}
          style={{
            transform: showSolution ? 'perspective(1000px) rotateX(0deg)' : 'perspective(1000px) rotateX(-5deg)',
          }}
        >
          <div className="bg-blueprint-navy/5 border border-blueprint-navy/20 p-6 lg:p-8 relative">
            {/* Solution Header Stamp */}
            <div className="absolute top-4 right-4">
              <div className="border-2 border-stamp-red/40 px-3 py-1 rotate-[-8deg]">
                <span className="font-mono text-[10px] text-stamp-red/60 uppercase tracking-widest">Solution</span>
              </div>
            </div>

            <h3 className="font-serif text-lg text-blueprint-navy mb-6 flex items-center gap-2">
              <Bookmark className="w-4 h-4" />
              Step-by-Step Solution
            </h3>

            {steps.length > 0 ? (
              <div className="space-y-0">
                {previewSteps.map((step: string, idx: number) => {
                  const stepContent = step.replace(/^Step \d+[:.]?\s*/, '');
                  return (
                    <div
                      key={idx}
                      className="relative pl-12 py-4 border-b border-blueprint-navy/10 last:border-b-0 group"
                      style={{
                        animationDelay: `${idx * 100}ms`,
                      }}
                    >
                      {/* Step Number - Technical Callout */}
                      <div className="absolute left-0 top-4 w-8 h-8 bg-blueprint-navy flex items-center justify-center">
                        <span className="font-mono text-xs text-paper-cream font-bold">{idx + 1}</span>
                      </div>

                      {/* Step Content */}
                      <div className="font-sans text-ink-black leading-relaxed">
                        <WorkbenchTextBlock text={stepContent} />
                      </div>

                      {/* Leader Line */}
                      <div className="absolute left-8 top-6 w-3 h-px bg-blueprint-navy/20" />
                    </div>
                  );
                })}

                {/* Locked Remaining Steps */}
                {!isLoggedIn && remainingCount > 0 && (
                  <div className="relative mt-6">
                    {/* Blurred Preview */}
                    <div className="blur-[4px] opacity-50 select-none space-y-0">
                      {steps.slice(2, 4).map((step: string, idx: number) => {
                        const stepContent = step.replace(/^Step \d+[:.]?\s*/, '');
                        return (
                          <div key={idx} className="relative pl-12 py-4 border-b border-blueprint-navy/10">
                            <div className="absolute left-0 top-4 w-8 h-8 bg-blueprint-navy/30 flex items-center justify-center">
                              <span className="font-mono text-xs text-paper-cream/70 font-bold">{idx + 3}</span>
                            </div>
                            <p className="font-sans text-ink-black/50 text-sm truncate">
                              {stepContent.substring(0, 80)}...
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Lock Overlay */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-transparent via-paper-cream/80 to-paper-cream">
                      <div className="w-16 h-16 rounded-full bg-blueprint-navy/10 flex items-center justify-center mb-4">
                        <Lock className="w-6 h-6 text-blueprint-navy" strokeWidth={1.5} />
                      </div>
                      <p className="font-serif text-lg text-ink-black mb-2">
                        {remainingCount} more step{remainingCount > 1 ? 's' : ''} hidden
                      </p>
                      <p className="font-sans text-pencil-gray text-sm mb-4 text-center max-w-xs">
                        Sign up to see every step of the worked solution — including the reasoning behind each move and common pitfalls to avoid.
                      </p>
                      <Link
                        to="/signup"
                        className="bg-blueprint-navy text-paper-cream px-6 py-3 font-condensed text-xs uppercase tracking-widest hover:bg-highlighter-yellow hover:text-blueprint-navy transition-colors"
                      >
                        Create Free Account
                      </Link>
                    </div>
                  </div>
                )}

                {/* All Steps for Logged In Users */}
                {isLoggedIn &&
                  steps.slice(2).map((step: string, idx: number) => {
                    const stepContent = step.replace(/^Step \d+[:.]?\s*/, '');
                    const actualIdx = idx + 2;
                    return (
                      <div
                        key={actualIdx}
                        className="relative pl-12 py-4 border-b border-blueprint-navy/10 last:border-b-0"
                        style={{
                          animation: 'fadeInUp 0.4s ease-out forwards',
                          animationDelay: `${actualIdx * 100}ms`,
                          opacity: 0,
                        }}
                      >
                        <div className="absolute left-0 top-4 w-8 h-8 bg-blueprint-navy flex items-center justify-center">
                          <span className="font-mono text-xs text-paper-cream font-bold">{actualIdx + 1}</span>
                        </div>
                        <div className="absolute left-8 top-6 w-3 h-px bg-blueprint-navy/20" />
                        <div className="font-sans text-ink-black leading-relaxed">
                          <WorkbenchTextBlock text={stepContent} />
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="font-sans text-pencil-gray">
                  The full worked solution for this problem is being prepared. Check back soon or try another question.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Drawing Navigation - Technical Tools */}
        <div className="mt-10 flex items-center justify-between pt-6 border-t border-blueprint-navy/10">
          <button
            onClick={handlePrevious}
            disabled={!loopNavigation && currentIndex === 0}
            className="group flex items-center gap-3 font-sans text-pencil-gray hover:text-blueprint-navy disabled:opacity-30 disabled:hover:text-pencil-gray transition-colors"
          >
            <div className="w-10 h-10 border border-blueprint-navy/20 flex items-center justify-center group-hover:border-blueprint-navy group-hover:bg-blueprint-navy/5 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </div>
            <div className="text-left hidden sm:block">
              <span className="font-mono text-[10px] uppercase tracking-widest block">Previous</span>
              <span className="text-sm">Drawing</span>
            </div>
          </button>

          {/* Progress + Exit */}
          <div className="flex flex-col items-center gap-3">
            {hasLibraryContext && (
              <button
                type="button"
                onClick={() => {
                  const examQ = effectiveBrowseContext?.examId ? `&exam=${encodeURIComponent(effectiveBrowseContext.examId)}` : '';
                  navigate(`/course/${slug}/archive?mode=library${examQ}`);
                }}
                className="border border-blueprint-navy/35 bg-paper-aged px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-blueprint-navy hover:bg-blueprint-navy/5"
              >
                Exit to Question Library
              </button>
            )}
            {totalQuestions > 1 && (
              <div className="flex items-center gap-2">
                {questionIds.map((qId, idx) => (
                  <button
                    key={qId}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowSolution(false);
                      const opts = effectiveBrowseContext
                        ? { state: { browseContext: { ...effectiveBrowseContext, index: idx } } }
                        : undefined;
                      navigate(`/course/${slug}/question/${qId}?i=${idx}`, opts);
                    }}
                    className={`
                      w-2 h-2 rounded-full transition-all duration-300
                      ${idx === currentIndex
                        ? 'bg-blueprint-navy w-6'
                        : idx < currentIndex
                          ? 'bg-blueprint-navy/40'
                          : 'bg-blueprint-navy/10'
                      }
                    `}
                  />
                ))}
              </div>
            )}
          </div>

          {!loopNavigation && isAtLastQuestion ? (
            <button
              onClick={() => {
                sessionStorage.removeItem('question_set');
                if (effectiveBrowseContext?.courseId) {
                  const examQ = effectiveBrowseContext.examId ? `&exam=${encodeURIComponent(effectiveBrowseContext.examId)}` : '';
                  navigate(`/course/${slug}/archive?mode=library${examQ}`);
                } else {
                  navigate(`/course/${slug}/practice`);
                }
              }}
              className="group flex items-center gap-3 font-sans text-blueprint-navy hover:text-stamp-red transition-colors"
            >
              <div className="text-right hidden sm:block">
                <span className="font-mono text-[10px] uppercase tracking-widest block">
                  {effectiveBrowseContext ? 'Back to Library' : 'Finish'}
                </span>
                <span className="text-sm">{effectiveBrowseContext ? 'Library' : 'Practice'}</span>
              </div>
              <div className="w-10 h-10 border border-blueprint-navy flex items-center justify-center group-hover:border-stamp-red group-hover:bg-stamp-red/5 transition-all">
                <Check className="w-5 h-5" />
              </div>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="group flex items-center gap-3 font-sans text-pencil-gray hover:text-blueprint-navy transition-colors"
            >
              <div className="text-right hidden sm:block">
                <span className="font-mono text-[10px] uppercase tracking-widest block">Next</span>
                <span className="text-sm">Drawing</span>
              </div>
              <div className="w-10 h-10 border border-blueprint-navy/20 flex items-center justify-center group-hover:border-blueprint-navy group-hover:bg-blueprint-navy/5 transition-all">
                <ChevronRight className="w-5 h-5" />
              </div>
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
