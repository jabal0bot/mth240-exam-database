import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Timer, Lightbulb, EyeOff, CheckCircle } from 'lucide-react';
import { apiPost, publishCreditBalance } from '../../lib/api';
import WorkbenchTextBlock from '../../components/pattern-workbench/WorkbenchTextBlock';
import { PRESETS } from '../../data/midtermPresets';
import type { MidtermWeightingConfig } from '../../types/midterm';
import { EASING, DURATION, STAGGER } from '../../lib/animations';
import { normalizeQuestionRecords } from '../../lib/questionContentNormalizer';
import { resolveDuahHintEntry, getMidtermLearningLinks } from '../../lib/midtermHinting';
import type { DuahHintStage } from '../../data/duahHintBank';
import { PremiumCoachingPanel } from '../../components/midterm/PremiumCoachingPanel';
import { resolveDecisionItem } from '../../lib/midtermDecisioning';
import { PremiumDecisionCheck } from '../../components/midterm/PremiumDecisionCheck';
import {
  getEntitlementError,
  isFeatureLocked,
  isInsufficientCredits,
} from '../../lib/entitlements';

// Readonly interfaces (react:components)
interface Question {
  readonly id: string;
  readonly question_text: string;
  readonly solution_steps: string;
  readonly answer?: string;
  readonly topic_id?: string;
  readonly topic_name?: string;
  readonly points?: number;
  readonly difficulty?: number;
  readonly question_number?: string;
  readonly source_exam_type?: string;
  readonly source_exam_year?: number;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
      staggerChildren: STAGGER.normal,
      delayChildren: 0.1,
    },
  },
};

const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const progressVariants = {
  hidden: { opacity: 0, scaleX: 0 },
  visible: {
    opacity: 1,
    scaleX: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const questionVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: DURATION.fast,
      ease: EASING.exit,
    },
  },
};

const solutionVariants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: {
      duration: DURATION.fast,
      ease: EASING.exit,
    },
  },
};

const completionVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.bounce,
    },
  },
};

const segmentVariants = {
  inactive: { scale: 1 },
  active: {
    scale: 1.05,
    transition: {
      type: 'spring' as const,
      stiffness: 400,
    },
  },
  completed: { scale: 1 },
};

function formatExamSourceStamp(question: Question | undefined): string {
  if (!question) return 'Source unavailable';
  const sourceType = question.source_exam_type?.trim() || 'Exam';
  const sourceYear = question.source_exam_year;
  return sourceYear && Number.isFinite(sourceYear)
    ? `${sourceType} ${sourceYear}`
    : sourceType;
}

export default function CourseMidterm() {
  const { slug, difficulty } = useParams<{ slug: string; difficulty: string }>();
  const navigate = useNavigate();
  const [currentQuestion, setCurrentQuestion] = useState(1);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showSolution, setShowSolution] = useState(false);
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [configMeta, setConfigMeta] = useState<{ name: string; questionCount: number } | null>(null);
  const [activeHintStage, setActiveHintStage] = useState<DuahHintStage>('recognition');
  const [midtermId, setMidtermId] = useState<string | null>(null);
  const currentQuestionRef = useRef(1);
  const timeElapsedRef = useRef(0);

  // Get question count from config, presets, or default
  const getDefaultQuestionCount = () => {
    // Handle old difficulty-based presets
    if (difficulty === 'easy') return 6;
    if (difficulty === 'hard') return 10;
    if (difficulty === 'medium') return 8;
    // Handle new preset IDs
    if (difficulty === 'quick') return 5;
    if (difficulty === 'deep') return 10;
    // Default for 'standard' or any other
    return 7;
  };

  const totalQuestions =
    questions.length ||
    configMeta?.questionCount ||
    getDefaultQuestionCount();

  // Load questions on mount
  useEffect(() => {
    const storedMidtermId = sessionStorage.getItem('midterm_id');
    if (storedMidtermId) {
      setMidtermId(storedMidtermId);
      const storedIndex = Number(sessionStorage.getItem('midterm_progress_index') || '0');
      if (Number.isFinite(storedIndex) && storedIndex > 0) {
        setCurrentQuestion(storedIndex + 1);
      }
      const storedTime = Number(sessionStorage.getItem('midterm_time_spent') || '0');
      if (Number.isFinite(storedTime) && storedTime > 0) {
        setTimeElapsed(storedTime);
      }
    }

    const cached = sessionStorage.getItem('question_set');
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as Record<string, unknown>[];
        setQuestions(normalizeQuestionRecords(parsed) as unknown as Question[]);
        const storedConfig = sessionStorage.getItem('midterm_config');
        if (storedConfig) {
          try {
            const parsed = JSON.parse(storedConfig);
            if (parsed?.name && parsed?.questionCount) {
              setConfigMeta({ name: parsed.name, questionCount: parsed.questionCount });
            }
          } catch {
            sessionStorage.removeItem('midterm_config');
          }
        }
        return;
      } catch {
        sessionStorage.removeItem('question_set');
      }
    }

    const load = async () => {
      try {
        let config: MidtermWeightingConfig | null = null;
        const storedConfig = sessionStorage.getItem('midterm_config');

        if (storedConfig) {
          try {
            const parsed = JSON.parse(storedConfig);
            const matchesRoute = !difficulty || parsed?.id === difficulty;
            if (matchesRoute) config = parsed;
          } catch {
            sessionStorage.removeItem('midterm_config');
          }
        }

        if (!config && difficulty && PRESETS[difficulty]) {
          config = PRESETS[difficulty];
        }

        if (!config && storedConfig) {
          try {
            config = JSON.parse(storedConfig);
          } catch {
            config = null;
          }
        }

        if (!config && !['easy', 'medium', 'hard'].includes(difficulty || '')) {
          config = PRESETS.standard;
        }

        const requestBody = config
          ? { course_id: slug, config }
          : { course_id: slug, difficulty };

        const resp = await apiPost<{ questions: Question[]; midterm_id?: string; credits_remaining?: number | null }>(
          '/api/midterm/generate',
          requestBody
        );
        const normalizedQuestions = normalizeQuestionRecords(
          (resp.questions ?? []) as unknown as Record<string, unknown>[]
        ) as unknown as Question[];
        setQuestions(normalizedQuestions);
        if (typeof resp.credits_remaining === 'number' && Number.isFinite(resp.credits_remaining)) {
          publishCreditBalance(resp.credits_remaining);
        }
        sessionStorage.setItem('question_set', JSON.stringify(normalizedQuestions));
        if (resp.midterm_id) {
          setMidtermId(resp.midterm_id);
          sessionStorage.setItem('midterm_id', resp.midterm_id);
        }
        if (config) {
          sessionStorage.setItem('midterm_config', JSON.stringify(config));
          setConfigMeta({ name: config.name, questionCount: config.questionCount });
        }
      } catch (err: unknown) {
        console.error(err);
        const entitlement = getEntitlementError(err);
        if (isFeatureLocked(entitlement)) {
          navigate(entitlement?.upgrade_path || '/upgrade');
          return;
        }
        if (isInsufficientCredits(entitlement)) {
          navigate(`${entitlement?.upgrade_path || '/upgrade'}?reason=credits`);
          return;
        }
        if (err instanceof Error) {
          alert(err.message || 'Unable to load this midterm right now.');
        }
      }
    };
    if (slug && difficulty) load();
  }, [slug, difficulty, navigate]);

  const saveProgress = useCallback(async (updates?: Partial<{ current_question_index: number; time_spent_seconds: number; status: 'in_progress' | 'completed' }>) => {
    if (!midtermId) return;
    try {
      const payload = {
        current_question_index: currentQuestionRef.current - 1,
        time_spent_seconds: timeElapsedRef.current,
        status: 'in_progress' as const,
        ...(updates || {}),
      };
      await apiPost(`/api/midterm/${midtermId}/progress`, payload);
    } catch (err) {
      console.error('Failed to save midterm progress:', err);
    }
  }, [midtermId]);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);

  useEffect(() => {
    timeElapsedRef.current = timeElapsed;
  }, [timeElapsed]);

  useEffect(() => {
    if (!midtermId) return;
    const handle = window.setInterval(() => {
      saveProgress();
    }, 20000);
    return () => window.clearInterval(handle);
  }, [midtermId, saveProgress]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const current = questions[currentQuestion - 1];
  const sourceStamp = formatExamSourceStamp(current);
  const hintEntry = current ? resolveDuahHintEntry(slug, current) : null;
  const decisionItem = current ? resolveDecisionItem(slug, current) : null;
  const learningLinks = current ? getMidtermLearningLinks(slug, current) : {};

  useEffect(() => {
    setActiveHintStage('recognition');
  }, [currentQuestion]);

  const handleNext = () => {
    if (currentQuestion < totalQuestions) {
      setCurrentQuestion(prev => prev + 1);
      setShowSolution(false);
      saveProgress({ current_question_index: currentQuestion });
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 1) {
      setCurrentQuestion(prev => prev - 1);
      setShowSolution(false);
      saveProgress({ current_question_index: currentQuestion - 2 });
    }
  };

  const markCompleted = () => {
    setCompleted(prev => new Set([...prev, currentQuestion]));
    setShowSolution(true);
    if (completed.size + 1 >= totalQuestions) {
      saveProgress({ status: 'completed', current_question_index: currentQuestion - 1 });
    } else {
      saveProgress();
    }
  };

  const getDifficultyColor = (diff?: number) => {
    if (!diff) return 'bg-pencil-gray';
    if (diff <= 2) return 'bg-green-500';
    if (diff <= 3) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <motion.div
      className="p-8 lg:p-12 max-w-5xl mx-auto"
      initial="hidden"
      animate="visible"
      variants={pageVariants}
    >
      {/* Header */}
      <motion.div
        className="flex items-center justify-between mb-8"
        variants={headerVariants}
      >
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="font-serif font-semibold text-ink-black text-3xl capitalize">
              {configMeta?.name || (difficulty === 'quick' ? 'Quick Review' : difficulty === 'deep' ? 'Deep Dive' : difficulty === 'standard' ? 'Standard Exam' : `${difficulty} Midterm`)}
            </h1>
            <AnimatePresence>
              {completed.has(currentQuestion) && (
                <motion.div
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <p className="font-sans text-pencil-gray">
            {totalQuestions} questions • Question {currentQuestion} of {totalQuestions}
          </p>
        </div>
        <motion.div
          className="flex items-center gap-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: DURATION.slow, ease: EASING.entrance, delay: 0.2 }}
        >
          <div className="flex items-center gap-2 text-ink-black bg-gold/20 border border-gold/40 px-3 py-1.5 rounded shadow-sm">
            <Timer className="w-4 h-4 text-blueprint-navy" />
            <motion.span
              className="font-mono text-sm font-semibold text-blueprint-navy"
              key={timeElapsed}
              initial={{ opacity: 0.5, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {formatTime(timeElapsed)}
            </motion.span>
          </div>
        </motion.div>
      </motion.div>

      {/* Progress Bar */}
      <motion.div
        className="flex items-center gap-1 mb-6 overflow-x-auto py-1"
        variants={progressVariants}
        style={{ originX: 0 }}
      >
        {Array.from({ length: totalQuestions }, (_, i) => (
          <motion.button
            key={i}
            onClick={() => {
              setCurrentQuestion(i + 1);
              setShowSolution(false);
            }}
            className={`flex-1 h-3 min-w-[24px] rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blueprint-navy ${
              i + 1 === currentQuestion
                ? 'bg-blueprint-navy'
                : completed.has(i + 1)
                ? 'bg-green-400'
                : 'bg-pencil-gray/20'
            }`}
            aria-label={`Go to question ${i + 1}`}
            aria-current={i + 1 === currentQuestion ? 'true' : undefined}
            variants={segmentVariants}
            animate={
              i + 1 === currentQuestion
                ? 'active'
                : completed.has(i + 1)
                ? 'completed'
                : 'inactive'
            }
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, scaleX: 0 }}
            custom={i}
          />
        ))}
      </motion.div>

      {/* Question Card */}
      <div className="index-card p-6 lg:p-8 mb-6">
        {/* Question Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-pencil-gray/10">
          <div className="flex items-center gap-3">
            <motion.span
              className="font-mono text-sm text-pencil-gray"
              key={currentQuestion}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DURATION.fast }}
            >
              Q{current?.question_number || currentQuestion}
            </motion.span>
            {current?.topic_name && (
              <motion.span
                className="topic-tag text-[10px]"
                key={current.topic_name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
              >
                {current.topic_name}
              </motion.span>
            )}
            <motion.span
              className="library-stamp text-[9px]"
              key={sourceStamp}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.12 }}
              title="Question source exam"
            >
              {sourceStamp}
            </motion.span>
          </div>
          <div className="flex items-center gap-3">
            {current?.points && (
              <motion.span
                className="font-mono text-xs text-pencil-gray"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {current.points} pts
              </motion.span>
            )}
            {current?.difficulty && (
              <motion.div
                className="flex items-center gap-1"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
              >
                <div className={`w-2 h-2 rounded-full ${getDifficultyColor(current.difficulty)}`} />
                <span className="font-condensed text-[10px] uppercase text-pencil-gray">
                  Difficulty {current.difficulty}/5
                </span>
              </motion.div>
            )}
          </div>
        </div>

        {/* Question Text with AnimatePresence */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            className="mb-8 font-serif text-ink-black text-lg leading-relaxed"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={questionVariants}
          >
            {current?.question_text ? (
              <WorkbenchTextBlock text={current.question_text} />
            ) : (
              <div className="space-y-4 animate-pulse">
                <div className="h-6 bg-pencil-gray/20 rounded w-3/4" />
                <div className="h-6 bg-pencil-gray/20 rounded w-1/2" />
                <div className="h-8 bg-pencil-gray/30 rounded w-2/3" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Solution Section with AnimatePresence */}
        <AnimatePresence>
          {showSolution && current?.solution_steps && (
            <motion.div
              className="bg-paper-aged/50 border-l-4 border-blueprint-navy p-6 mb-6 overflow-hidden"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={solutionVariants}
            >
              <h3 className="font-condensed text-blueprint-navy text-xs uppercase tracking-widest mb-4">
                Guided Solution
              </h3>
              <div className="font-sans text-ink-black text-sm leading-relaxed whitespace-pre-line">
                <WorkbenchTextBlock text={current.solution_steps} />
              </div>
              {current.answer && (
                <motion.div
                  className="mt-4 pt-4 border-t border-pencil-gray/20"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <span className="font-condensed text-[10px] uppercase tracking-widest text-pencil-gray">
                    Final answer check:{' '}
                  </span>
                  <span className="font-mono text-ink-black">
                    <WorkbenchTextBlock text={current.answer} />
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          {!showSolution ? (
            <>
              <motion.button
                onClick={markCompleted}
                className="btn-blueprint flex items-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <CheckCircle className="w-4 h-4" />
                Mark Completed
              </motion.button>
              <motion.button
                onClick={() => setShowSolution(true)}
                className="flex items-center gap-2 font-sans text-pencil-gray hover:text-blueprint-navy transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Lightbulb className="w-4 h-4" />
                Show Guided Solution
              </motion.button>
            </>
          ) : (
            <motion.button
              onClick={() => setShowSolution(false)}
              className="flex items-center gap-2 font-sans text-pencil-gray hover:text-blueprint-navy transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <EyeOff className="w-4 h-4" />
              Hide Solution
            </motion.button>
          )}
        </div>
      </div>

      {/* Navigation */}
      <motion.div
        className="flex items-center justify-between"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <motion.button
          disabled={currentQuestion === 1}
          onClick={handlePrevious}
          className="flex items-center gap-2 font-sans text-pencil-gray hover:text-ink-black disabled:opacity-30 transition-colors"
          whileHover={currentQuestion > 1 ? { x: -4 } : {}}
          whileTap={currentQuestion > 1 ? { scale: 0.95 } : {}}
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </motion.button>

        <motion.button
          className="font-sans text-pencil-gray hover:text-ink-black"
          onClick={() => {
            if (confirm('Exit midterm? Your progress will be saved.')) {
              saveProgress();
              navigate(`/course/${slug}/archive`);
            }
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Exit Midterm
        </motion.button>

        <motion.button
          disabled={currentQuestion >= totalQuestions}
          onClick={handleNext}
          className="flex items-center gap-2 font-sans text-pencil-gray hover:text-ink-black disabled:opacity-30 transition-colors"
          whileHover={currentQuestion < totalQuestions ? { x: 4 } : {}}
          whileTap={currentQuestion < totalQuestions ? { scale: 0.95 } : {}}
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </motion.div>

      {/* Completion Summary */}
      <AnimatePresence>
        {completed.size > 0 && (
          <motion.div
            className="mt-8 p-4 bg-green-50 border border-green-200 rounded"
            initial="hidden"
            animate="visible"
            exit="exit"
            variants={completionVariants}
          >
            <p className="font-sans text-green-800 text-sm">
              Progress: {completed.size} of {totalQuestions} questions completed
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <PremiumDecisionCheck
        key={current?.id ?? currentQuestion}
        decisionItem={decisionItem}
      />

      <PremiumCoachingPanel
        hintEntry={hintEntry}
        activeHintStage={activeHintStage}
        onHintStageChange={setActiveHintStage}
        links={learningLinks}
        onOpenTopicAnalysis={() => {
          if (learningLinks.topicAnalysisPath) {
            navigate(learningLinks.topicAnalysisPath);
          }
        }}
        onOpenPatternWorkbench={() => {
          if (learningLinks.patternPath) {
            navigate(learningLinks.patternPath);
          }
        }}
      />
    </motion.div>
  );
}
