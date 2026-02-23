import { useRef, useLayoutEffect, useState, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Loader2, Lightbulb, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../lib/api';
import ErrorApology from '../components/ErrorApology';
import LatexRenderer from '../components/LatexRenderer';

gsap.registerPlugin(ScrollTrigger);

interface TopicDeepDiveProps {
  className?: string;
}

interface QuickQuestion {
  id: string;
  question_text: string;
  solution_steps: string;
  estimated_time: number;
  topic_name: string;
}

interface ExamQuestion {
  id: string;
  question_text: string;
  solution_steps: string;
  source_points: number;
  difficulty: number;
  source_exam_year: number;
  source_exam_type: string;
  has_subparts: number;
  subparts_json: string | null;
}

export default function TopicDeepDive({ className = '' }: TopicDeepDiveProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgWordRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);

  const [quickQuestion, setQuickQuestion] = useState<QuickQuestion | null>(null);
  const [examQuestion, setExamQuestion] = useState<ExamQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showQuickSolution, setShowQuickSolution] = useState(false);
  const [showExamSolution, setShowExamSolution] = useState(false);

  // Fetch two real questions on mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        // Fetch a single featured question and use for both cards
        const res = await fetch(`${API_URL}/api/featured-question`);
        if (res.ok) {
          const data = await res.json();
          setQuickQuestion(data.question);
          setExamQuestion(data.question);
        }
      } catch (err) {
        console.error('Failed to load questions:', err);
        setError(err instanceof Error ? err.message : 'Failed to load questions');
        setQuickQuestion(null);
        setExamQuestion(null);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || loading) return;

    const ctx = gsap.context(() => {
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: true,
          anticipatePin: 1,
          fastScrollEnd: true,
        },
      });

      // ENTRANCE (0% - 30%)
      // Background topic word
      scrollTl.fromTo(
        bgWordRef.current,
        { x: '-20vw', opacity: 0 },
        { x: 0, opacity: 1, ease: 'power2.out' },
        0
      );

      // Left card
      scrollTl.fromTo(
        leftCardRef.current,
        { x: '-60vw', rotate: -5, opacity: 0 },
        { x: 0, rotate: 0, opacity: 1, ease: 'power2.out' },
        0.08
      );

      // Right card
      scrollTl.fromTo(
        rightCardRef.current,
        { x: '70vw', rotate: 5, opacity: 0 },
        { x: 0, rotate: 0, opacity: 1, ease: 'power2.out' },
        0.1
      );

      // Caption
      scrollTl.fromTo(
        captionRef.current,
        { y: '10vh', opacity: 0 },
        { y: 0, opacity: 1, ease: 'power2.out' },
        0.18
      );

      // EXIT (70% - 100%)
      scrollTl.fromTo(
        leftCardRef.current,
        { opacity: 1 },
        { opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(
        rightCardRef.current,
        { opacity: 1 },
        { opacity: 0, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(
        bgWordRef.current,
        { opacity: 1 },
        { opacity: 0.1, ease: 'power2.in' },
        0.7
      );

      scrollTl.fromTo(
        captionRef.current,
        { opacity: 1 },
        { opacity: 0, ease: 'power2.in' },
        0.75
      );
    }, section);

    return () => ctx.revert();
  }, [loading]);

  const getDifficultyLabel = (diff: number) => {
    if (diff <= 2) return 'Easy';
    if (diff <= 3) return 'Medium';
    if (diff <= 4) return 'Medium-Hard';
    return 'Hard';
  };


  const parseSubparts = (json: string | null) => {
    if (!json) return [];
    try {
      return JSON.parse(json);
    } catch {
      return [];
    }
  };

  /**
   * Preprocess text to wrap LaTeX expressions in $ delimiters
   * Handles cases where LaTeX syntax exists but isn't wrapped in $
   */
  const preprocessLatex = (text: string): string => {
    if (!text) return '';

    // If already has $ delimiters, return as-is
    if (text.includes('$')) return text;

    // Patterns that indicate LaTeX math:
    // 1. \command (LaTeX commands like \int, \pi, etc.)
    // 2. _{ or ^{ (subscripts/superscripts with braces)
    // 3. ^ or _ followed by a single char (simple sub/superscripts)

    // Wrap the entire text in $ if it contains LaTeX patterns
    const hasLatexPatterns = /\\[a-zA-Z]+|[_^]\{/.test(text);

    if (hasLatexPatterns) {
      return `$${text}$`;
    }

    return text;
  };

  const normalizeQuestionForDisplay = (text: string): string => {
    if (!text) return '';
    const normalized = text.replace(/\r\n/g, '\n').trim();
    const lines = normalized
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length < 2) return normalized;

    const prompt = lines[0];
    const mergedMath = lines
      .slice(1)
      .join(' ')
      .replace(/\$\s+\$/g, ',\\; ')
      .replace(/^\$+/, '')
      .replace(/\$+$/, '')
      .trim();

    if (!mergedMath) return prompt;
    return `${prompt}\n$$${mergedMath}$$`;
  };

  return (
    <section
      ref={sectionRef}
      id="deep-dive"
      className={`section-pinned flex items-center bg-paper-cream ${className}`}
    >
      {/* Solid background to cover previous section */}
      <div className="absolute inset-0 bg-paper-cream" />

      {/* Graph paper background */}
      <div className="absolute inset-0 graph-paper" />

      <div className="w-full px-8 lg:px-[8vw] relative z-10">
        {/* Background topic word */}
        <div
          ref={bgWordRef}
          className="absolute top-1/2 left-[8vw] -translate-y-1/2 pointer-events-none select-none z-0 will-change-transform"
        >
          <span
            className="font-serif font-semibold text-[12vw] lg:text-[14vw] tracking-tighter"
            style={{ color: 'rgba(30, 58, 95, 0.06)' }}
          >
            INTEGRATION
          </span>
        </div>

        {loading ? (
          <div className="relative z-10 flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-blueprint-navy" />
          </div>
        ) : error ? (
          <div className="relative z-10">
            <ErrorApology
              title="We're sorry, something went wrong"
              message="We couldn't load the questions. This might be a temporary issue."
              errorDetails={error}
              onRetry={() => window.location.reload()}
            />
          </div>
        ) : (
          <>
            {/* Cards */}
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 lg:gap-8">
              {/* Left card - quick practice */}
              <div
                ref={leftCardRef}
                className="index-card p-6 lg:p-8 lg:w-[34vw] lg:h-[40vh] flex flex-col justify-center will-change-transform"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="topic-tag text-[10px]">Quick Practice</span>
                  <span className="date-stamp text-[9px]">{quickQuestion?.estimated_time || 2} min</span>
                </div>

                <p className="font-sans text-pencil-gray text-sm mb-4">
                  Evaluate:
                </p>

                <div className="font-mono text-xl lg:text-2xl text-ink-black text-center py-4">
                  <LatexRenderer tex={quickQuestion?.question_text || '∫ eˣ cos(x) dx'} />
                </div>

                {/* Hint - constrained with max-height and LaTeX rendering */}
                <div className={`mt-4 overflow-hidden transition-all duration-300 ${showQuickSolution ? 'max-h-32 opacity-100' : 'max-h-0 opacity-0'}`}>
                  {quickQuestion?.solution_steps && (
                    <div className="p-3 bg-paper-aged/50 rounded border-l-2 border-blueprint-navy overflow-y-auto max-h-28">
                      <p className="font-condensed text-[10px] uppercase tracking-widest text-blueprint-navy mb-2">
                        Hint
                      </p>
                      <div className="font-sans text-ink-black text-xs leading-relaxed">
                        <LatexRenderer tex={quickQuestion.solution_steps.split(/\r?\n/)[0] || ''} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-end mt-4">
                  <button
                    onClick={() => setShowQuickSolution(!showQuickSolution)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-paper-aged rounded transition-colors"
                    aria-label={showQuickSolution ? 'Hide solution' : 'Show solution hint'}
                  >
                    <Lightbulb className={`w-4 h-4 transition-colors ${showQuickSolution ? 'text-highlighter-yellow' : 'text-blueprint-navy'}`} />
                    <span className="font-condensed text-[10px] uppercase tracking-widest text-pencil-gray">
                      {showQuickSolution ? 'Hide hint' : 'Show hint'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Right card - exam problem */}
              <div
                ref={rightCardRef}
                className="index-card p-6 lg:p-10 lg:w-[46vw] lg:min-h-[64vh] flex flex-col will-change-transform"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="topic-tag text-[10px]">Exam Problem</span>
                  <div className="flex items-center gap-3">
                    <span className="date-stamp text-[9px]">
                      {examQuestion?.source_exam_type?.match(/^Midterm [12]$/)
                        ? String(examQuestion?.source_exam_year || '')
                        : `${examQuestion?.source_exam_type || 'Final'} ${examQuestion?.source_exam_year || '2023'}`}
                    </span>
                    <span className="font-mono text-xs text-pencil-gray">{examQuestion?.source_points || 10} pts</span>
                  </div>
                </div>

                <div className="font-sans text-ink-black text-sm lg:text-base leading-relaxed mb-4">
                  <LatexRenderer
                    tex={normalizeQuestionForDisplay(
                      examQuestion?.question_text || 'Consider the region bounded by y = \\sqrt{x}, y = 0, and x = 4.'
                    )}
                  />
                </div>

                {Boolean(examQuestion?.has_subparts) && examQuestion?.subparts_json && (
                  <div className="space-y-4 font-sans text-ink-black text-sm mb-6">
                    {parseSubparts(examQuestion.subparts_json).map((sub: any, idx: number) => (
                      <p key={idx}>
                        ({sub.number?.replace(/\D/g, '') || idx + 1}) {' '}
                        <LatexRenderer tex={preprocessLatex(sub.text)} />
                        {' '}
                        <span className="font-mono text-pencil-gray text-xs">({sub.points} pts)</span>
                      </p>
                    ))}
                  </div>
                )}

                {/* Solution Preview - fills empty space, marketing tool */}
                <div className="mt-auto">
                  {!showExamSolution ? (
                    <button
                      onClick={() => setShowExamSolution(true)}
                      className="w-full py-4 border-2 border-dashed border-pencil-gray/30 rounded flex items-center justify-center gap-2 text-pencil-gray hover:border-blueprint-navy hover:text-blueprint-navy transition-colors group"
                    >
                      <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" strokeWidth={1.5} />
                      <span className="font-condensed text-xs uppercase tracking-widest">View Solution Preview</span>
                    </button>
                  ) : (
                    <div className="bg-paper-aged/30 rounded border border-pencil-gray/20 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <p className="font-condensed text-[10px] uppercase tracking-widest text-blueprint-navy">
                          Step-by-Step Solution
                        </p>
                        <button
                          onClick={() => setShowExamSolution(false)}
                          className="text-pencil-gray hover:text-blueprint-navy transition-colors"
                        >
                          <span className="sr-only">Hide solution</span>
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Parse and display solution steps with blur effect */}
                      {(() => {
                        const steps = examQuestion?.solution_steps
                          ? examQuestion.solution_steps.split(/\r?\n/).map((s: string) => s.trim()).filter((s: string) => s.length > 0)
                          : ['Start by identifying the integration technique needed', 'Apply the formula and simplify', 'Evaluate the final expression'];

                        const firstStep = steps[0];
                        const remainingSteps = steps.slice(1, 3);

                        return (
                          <div className="space-y-3">
                            {/* First step - clearly visible */}
                            <div className="bg-paper-cream p-3 rounded border border-blueprint-navy/20">
                              <span className="font-mono text-blueprint-navy text-xs font-bold mr-2">Step 1:</span>
                              <div className="font-sans text-ink-black text-sm leading-relaxed inline">
                                <LatexRenderer
                                  tex={
                                    preprocessLatex(
                                      firstStep?.replace(/^Step \d+[:.]?\s*/, '') ||
                                      'Identify the appropriate integration technique for this problem.'
                                    )
                                  }
                                />
                              </div>
                            </div>

                            {/* Remaining steps - blurred behind signup wall */}
                            {remainingSteps.length > 0 && (
                              <div className="relative">
                                <div className="blur-[3px] opacity-60 select-none space-y-2">
                                  {remainingSteps.map((step: string, idx: number) => (
                                    <div key={idx} className="bg-paper-cream/50 p-3 rounded">
                                      <span className="font-mono text-blueprint-navy/50 text-xs font-bold mr-2">
                                        Step {idx + 2}:
                                      </span>
                                      <div className="font-sans text-ink-black/50 text-sm leading-relaxed inline">
                                        <LatexRenderer tex={preprocessLatex(step?.replace(/^Step \d+[:.]?\s*/, '') || 'Continue solving...')} />
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Sign up CTA overlay */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <Link
                                    to="/signup"
                                    className="bg-blueprint-navy text-paper-cream px-4 py-2.5 rounded-sm font-condensed text-xs uppercase tracking-widest hover:bg-highlighter-yellow hover:text-blueprint-navy transition-colors shadow-lg"
                                  >
                                    Sign Up for Full Solution
                                  </Link>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-pencil-gray/20">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-2 bg-pencil-gray/10 rounded-sm overflow-hidden">
                      <div
                        className="h-full rounded-sm"
                        style={{
                          width: `${(examQuestion?.difficulty || 3) / 5 * 100}%`,
                          backgroundColor: '#1E3A5F'
                        }}
                      />
                    </div>
                    <span className="font-condensed text-[10px] uppercase tracking-widest text-pencil-gray">
                      Difficulty: {getDifficultyLabel(examQuestion?.difficulty || 3)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Caption */}
            <p
              ref={captionRef}
              className="relative z-10 font-condensed text-pencil-gray text-[10px] uppercase tracking-widest mt-8 lg:mt-12"
            >
              3–4 integration problems per midterm on average.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
