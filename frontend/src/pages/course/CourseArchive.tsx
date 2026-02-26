/**
 * CourseArchive Page - Three-Mode Unified Experience
 *
 * The redesigned exam archive with three distinct modes:
 * - Technique Mastery: Practice by problem type with progress tracking
 * - Exam Simulation: Full midterm practice with customizable weights
 * - Question Library: Browse and search all questions
 *
 * Design: "The Engineer's Study Desk" - premium utility, timeless craft
 */

import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Archive, GraduationCap } from 'lucide-react';
import { apiPost, apiGet, ApiError, publishCreditBalance } from '../../lib/api';
import ModeSelector, { type ModeId } from '../../components/archive/ModeSelector';
import { TechniqueGrid } from '../../components/archive/TechniqueGrid';
import ExamOptionCard from '../../components/archive/ExamOptionCard';
import { SavedConfigDropdown } from '../../components/archive/SavedConfigDropdown';
import { QuestionLibrary } from '../../components/archive/QuestionLibrary';
import { PatternWorkbenchTab } from '../../components/patterns/PatternWorkbenchTab';
import { ArchivePageSkeleton } from '../../components/archive/ArchiveSkeleton';
import { ArchiveErrorBoundary } from '../../components/archive/ArchiveErrorBoundary';
import { MidtermCustomizer } from '../../components/MidtermCustomizer';
import { SavedMidtermsPanel, type SavedMidtermItem } from '../../components/archive/SavedMidtermsPanel';
import { PastExamsSection } from '../../components/archive/PastExamsSection';
import { PRESETS } from '../../data/midtermPresets';
import type { PresetConfig, MidtermWeightingConfig } from '../../types/midterm';
import { EASING, DURATION, STAGGER } from '../../lib/animations';
import { hasPlanAccess, normalizeUserPlan, type UserPlan } from '../../lib/planAccess';
import LockedFeatureGate from '../../components/access/LockedFeatureGate';
import {
  getEntitlementError,
  isFeatureLocked,
  isInsufficientCredits,
} from '../../lib/entitlements';

const MODE_STORAGE_KEY = 'epp_archive_mode';
const DEFAULT_MODE: ModeId = 'technique';
const MAX_IN_PROGRESS_MIDTERMS = 3;

const parseArchiveMode = (value: string | null): ModeId | null => {
  if (value === 'technique' || value === 'patterns' || value === 'exam' || value === 'library') {
    return value;
  }
  return null;
};

// =============================================================================
// EXAM SIMULATION SECTION COMPONENT
// =============================================================================

// Readonly interfaces (react:components)
interface ExamSimulationSectionProps {
  readonly slug: string;
  readonly userCredits: number;
  readonly isUnlimited: boolean;
  readonly userPlan: UserPlan;
  readonly upgradePath: string;
  readonly isCreditLoading: boolean;
  readonly isStartingMidterm: boolean;
  readonly savedMidterms: SavedMidtermItem[];
  readonly savedMidtermsLoading: boolean;
  readonly onRefreshSavedMidterms: () => void;
  readonly onResumeMidterm: (id: string) => void;
  readonly onDeleteMidterm: (id: string) => void;
  readonly onStartPreset: (preset: PresetConfig) => void;
  readonly onStartCustom: (config: MidtermWeightingConfig) => void;
}

// Hoisted animation variants (vercel-react-best-practices: no inline objects)
const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const headerVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const gridContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
      staggerChildren: STAGGER.normal,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
    },
  },
};

const tipsVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.slow,
      ease: EASING.entrance,
      delay: 0.5,
    },
  },
};

function ExamSimulationSection({
  slug,
  userCredits,
  isUnlimited,
  userPlan,
  upgradePath,
  isCreditLoading,
  isStartingMidterm,
  savedMidterms,
  savedMidtermsLoading,
  onRefreshSavedMidterms,
  onResumeMidterm,
  onDeleteMidterm,
  onStartPreset,
  onStartCustom,
}: ExamSimulationSectionProps) {
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customizerBase, setCustomizerBase] = useState<PresetConfig | null>(null);
  const canCustomize = hasPlanAccess(userPlan, 'unlimited');
  const canAccessAllPresets = hasPlanAccess(userPlan, 'starter');

  const handleCustomize = (preset: PresetConfig) => {
    setCustomizerBase(preset);
    setCustomizerOpen(true);
  };

  const handleSaveCustom = (config: MidtermWeightingConfig) => {
    setCustomizerOpen(false);
    onStartCustom(config);
  };

  return (
    <motion.div
      className="space-y-8"
      initial="hidden"
      animate="visible"
      variants={sectionVariants}
    >
      {/* Section Header */}
      <motion.div className="mb-8" variants={headerVariants}>
        <div className="flex items-center gap-3 mb-3">
          <motion.div
            className="p-2 rounded bg-stamp-red/10"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <GraduationCap className="w-6 h-6 text-stamp-red" />
          </motion.div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink-black">
              Exam Simulation
            </h2>
            <p className="font-sans text-pencil-gray">
              Build exam-day muscle memory with timed practice and real past-midterm questions
            </p>
          </div>
        </div>
      </motion.div>

      {/* Saved Configs Dropdown */}
      <motion.div className="flex justify-end" variants={headerVariants}>
        <LockedFeatureGate
          locked={!canCustomize}
          upgradePath={upgradePath}
          title="Unlimited required"
          description="Custom weighting profiles unlock on the Unlimited plan."
        >
          <SavedConfigDropdown
            onSelectConfig={(config) => onStartCustom(config)}
            onConfigsChange={() => { }}
          />
        </LockedFeatureGate>
      </motion.div>
      {!canCustomize && (
        <p className="font-sans text-sm text-pencil-gray">
          Custom midterm weighting is available on the Unlimited plan.
        </p>
      )}

      <SavedMidtermsPanel
        sessions={savedMidterms}
        isLoading={savedMidtermsLoading}
        onResume={onResumeMidterm}
        onRefresh={onRefreshSavedMidterms}
        onDelete={onDeleteMidterm}
      />

      {/* Preset Cards Grid with staggered animations */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={gridContainerVariants}
        initial="hidden"
        animate="visible"
      >
        {Object.values(PRESETS).map((preset, index) => {
          const presetLocked = !canAccessAllPresets && index > 0;

          return (
            <motion.div key={preset.id} variants={cardVariants}>
              <LockedFeatureGate
                locked={presetLocked}
                upgradePath={upgradePath}
                title="Starter required"
                description="Additional exam presets unlock on Starter and Unlimited."
              >
                <ExamOptionCard
                  preset={preset}
                  userCredits={userCredits}
                  isUnlimited={isUnlimited}
                  isCreditLoading={isCreditLoading || isStartingMidterm}
                  onStart={() => onStartPreset(preset)}
                  onCustomize={() => {
                    if (!canCustomize) {
                      return;
                    }
                    handleCustomize(preset);
                  }}
                />
              </LockedFeatureGate>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Customizer Modal */}
      {customizerOpen && customizerBase && (
        <MidtermCustomizer
          basePreset={customizerBase}
          onSave={handleSaveCustom}
          onCancel={() => setCustomizerOpen(false)}
        />
      )}

      {/* Full Past Exams Section */}
      <motion.div className="mt-12" variants={tipsVariants}>
        <PastExamsSection
          courseId={slug || ''}
          userCredits={userCredits}
          isUnlimited={isUnlimited}
          onStartExam={(exam) => {
            onStartPreset({
              id: 'past_exam',
              name: `${exam.semester} ${exam.year} Exam Simulation`,
              description: 'Timed simulation using all questions from the selected archived exam.',
              weights: { recency: 0, repetition: 0, coverage: 100, difficulty: 0 },
              difficultyDistribution: { easy: 34, medium: 33, hard: 33 },
              filters: {
                includeSections: [],
                focusTechniques: [],
                excludeTechniques: [],
                minExamFrequency: 0,
              },
              questionCount: Math.max(1, Number(exam.question_count) || 1),
              targetDuration: Math.max(45, Math.round(Math.max(1, Number(exam.question_count) || 1) * 12)),
              creditCost: 0,
              icon: 'Calendar',
              color: 'bg-blueprint-navy',
              accentColor: 'navy',
              shortDescription: 'Simulate one archived exam in timed mode.',
              bestFor: 'Real exam rehearsal',
              examId: exam.id,
              examIds: exam.exam_ids,
            });
          }}
        />
      </motion.div>

      {/* Tips Section */}
      <motion.div
        className="mt-12 p-6 bg-paper-cream rounded-lg border border-stamp-red/20"
        variants={tipsVariants}
      >
        <h3 className="font-serif text-base font-semibold text-ink-black mb-2">
          Exam Strategy Tips
        </h3>
        <ul className="font-sans text-sm text-pencil-gray space-y-1 list-disc list-inside">
          <li>Quick Review (45 min): Daily warm-up — fast-win questions to build pattern fluency</li>
          <li>Standard Exam (90 min): Full midterm simulation — matches real exam pacing at ~12 min/question</li>
          <li>Deep Dive (120 min): Extended practice with the hardest problems for thorough preparation</li>
          <li>Custom presets (Unlimited plan): Adjust topic weights and difficulty to target your weak spots</li>
          <li>Past exams: Practice with the exact questions from previous midterms — the best predictor of what you’ll see</li>
        </ul>
      </motion.div>
    </motion.div>
  );
}

// =============================================================================
// MAIN COURSE ARCHIVE COMPONENT
// =============================================================================

export default function CourseArchive() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const examIdParam = searchParams.get('exam')?.trim() || null;
  const pastExamIdParam = searchParams.get('pastExam')?.trim() || null;
  const questionBrowseStorageKey = `arkived:question-browse:${slug ?? 'unknown'}`;

  // State
  const [activeMode, setActiveMode] = useState<ModeId>('technique');
  const [isLoading, setIsLoading] = useState(true);
  const [userPlan, setUserPlan] = useState<UserPlan>('free');
  const [userCredits, setUserCredits] = useState(0);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [isCreditLoading, setIsCreditLoading] = useState(true);
  const [isStartingMidterm, setIsStartingMidterm] = useState(false);
  const [savedMidterms, setSavedMidterms] = useState<SavedMidtermItem[]>([]);
  const [savedMidtermsLoading, setSavedMidtermsLoading] = useState(true);
  const [pastExamAutoStarted, setPastExamAutoStarted] = useState(false);

  const loadSavedMidterms = useCallback(async () => {
    if (!slug) return;
    setSavedMidtermsLoading(true);
    try {
      const resp = await apiGet<{ sessions?: SavedMidtermItem[] }>(
        `/api/midterm/saved?course_id=${encodeURIComponent(slug)}&status=in_progress&limit=10`
      );
      setSavedMidterms(resp.sessions ?? []);
    } catch (err) {
      console.error('Failed to load saved midterms:', err);
      setSavedMidterms([]);
    } finally {
      setSavedMidtermsLoading(false);
    }
  }, [slug]);

  // Load saved mode preference and user data
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);

      const queryMode = parseArchiveMode(modeParam);
      const savedMode = parseArchiveMode(localStorage.getItem(MODE_STORAGE_KEY));
      const initialMode = examIdParam ? 'library' : (pastExamIdParam ? 'exam' : (queryMode ?? savedMode ?? DEFAULT_MODE));
      setActiveMode(initialMode);
      localStorage.setItem(MODE_STORAGE_KEY, initialMode);

      // Load user plan and credits from API
      try {
        const me = await apiGet<{
          user?: {
            credits?: number;
            has_unlimited?: number;
            plan?: string;
          };
        }>('/api/auth/me');
        const resolvedPlan = normalizeUserPlan(me.user?.plan);
        setUserCredits(Number(me.user?.credits) || 0);
        setUserPlan(resolvedPlan);
        setIsUnlimited(Boolean(me.user?.has_unlimited) || resolvedPlan === 'unlimited');
      } catch (err) {
        console.error('Failed to load credits:', err);
        setUserCredits(0);
        setUserPlan('free');
        setIsUnlimited(false);
      } finally {
        setIsCreditLoading(false);
      }

      await loadSavedMidterms();
      setIsLoading(false);
    };

    loadInitialData();
  }, [examIdParam, loadSavedMidterms, modeParam, pastExamIdParam]);

  useEffect(() => {
    if (examIdParam) {
      if (activeMode !== 'library') {
        setActiveMode('library');
        localStorage.setItem(MODE_STORAGE_KEY, 'library');
      }
      return;
    }
    if (pastExamIdParam) {
      if (activeMode !== 'exam') {
        setActiveMode('exam');
        localStorage.setItem(MODE_STORAGE_KEY, 'exam');
      }
      return;
    }
    const queryMode = parseArchiveMode(modeParam);
    if (!queryMode || queryMode === activeMode) return;
    setActiveMode(queryMode);
    localStorage.setItem(MODE_STORAGE_KEY, queryMode);
  }, [activeMode, examIdParam, modeParam, pastExamIdParam]);

  // Persist mode changes
  const handleModeChange = useCallback((mode: ModeId) => {
    setActiveMode(mode);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('mode', mode);
    if (mode !== 'library') {
      nextParams.delete('exam');
    }
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const upgradePath = '/upgrade';

  // Handle starting a midterm (preset or custom)
  const startMidterm = useCallback(async (config: PresetConfig | MidtermWeightingConfig) => {
    if (isStartingMidterm) {
      return;
    }

    const inProgressCount = savedMidterms.filter((session) => session.status === 'in_progress').length;
    if (inProgressCount >= MAX_IN_PROGRESS_MIDTERMS) {
      alert('You already have 3 midterms in progress. Resume or delete one before starting a new session.');
      return;
    }

    try {
      setIsStartingMidterm(true);
      const resp = await apiPost<{ questions: any[]; midterm_id?: string; credits_remaining?: number | null }>(
        '/api/midterm/generate',
        {
          course_id: slug,
          config,
        }
      );

      if (typeof resp.credits_remaining === 'number' && Number.isFinite(resp.credits_remaining)) {
        setUserCredits(resp.credits_remaining);
        publishCreditBalance(resp.credits_remaining);
      }

      sessionStorage.setItem('question_set', JSON.stringify(resp.questions ?? []));
      sessionStorage.setItem('midterm_config', JSON.stringify(config));

      if (resp.midterm_id) {
        sessionStorage.setItem('midterm_id', resp.midterm_id);
      }

      navigate(`/course/${slug}/archive/midterm/${config.id}`);
    } catch (err: unknown) {
      console.error('Failed to start midterm:', err);
      const entitlement = getEntitlementError(err);
      if (isFeatureLocked(entitlement)) {
        navigate(entitlement?.upgrade_path || '/upgrade');
        return;
      }
      if (isInsufficientCredits(entitlement)) {
        navigate(`${entitlement?.upgrade_path || '/upgrade'}?reason=credits`);
        return;
      }
      if (err instanceof ApiError) {
        alert(err.message || 'Unable to start midterm right now.');
        return;
      }
      alert('Unable to start midterm right now.');
    } finally {
      setIsStartingMidterm(false);
    }
  }, [isStartingMidterm, navigate, savedMidterms, slug]);

  useEffect(() => {
    if (!slug || !pastExamIdParam || isLoading || isStartingMidterm || pastExamAutoStarted) {
      return;
    }

    setPastExamAutoStarted(true);
    void startMidterm({
      id: 'past_exam',
      name: 'Past Exam Simulation',
      description: 'Timed simulation using all questions from the selected archived exam.',
      weights: { recency: 0, repetition: 0, coverage: 100, difficulty: 0 },
      difficultyDistribution: { easy: 34, medium: 33, hard: 33 },
      filters: {
        includeSections: [],
        focusTechniques: [],
        excludeTechniques: [],
        minExamFrequency: 0,
      },
      questionCount: 7,
      targetDuration: 84,
      creditCost: 0,
      examId: pastExamIdParam,
      examIds: [pastExamIdParam],
    });

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('pastExam');
    nextParams.set('mode', 'exam');
    setSearchParams(nextParams, { replace: true });
  }, [
    isLoading,
    isStartingMidterm,
    pastExamAutoStarted,
    pastExamIdParam,
    searchParams,
    setSearchParams,
    slug,
    startMidterm,
  ]);

  const resumeMidterm = async (midtermId: string) => {
    try {
      const resp = await apiGet<{
        session: { id: string; template_type: string; config?: MidtermWeightingConfig | null; current_question_index?: number; time_spent_seconds?: number };
        questions: any[];
      }>(`/api/midterm/${midtermId}`);

      sessionStorage.setItem('question_set', JSON.stringify(resp.questions ?? []));
      sessionStorage.setItem('midterm_id', resp.session.id);
      sessionStorage.setItem('midterm_progress_index', String(resp.session.current_question_index ?? 0));
      sessionStorage.setItem('midterm_time_spent', String(resp.session.time_spent_seconds ?? 0));
      if (resp.session.config) {
        sessionStorage.setItem('midterm_config', JSON.stringify(resp.session.config));
      }

      const routeId = resp.session.config?.id || resp.session.template_type || 'saved';
      navigate(`/course/${slug}/archive/midterm/${routeId}`);
    } catch (err) {
      console.error('Failed to resume midterm:', err);
      alert('Unable to load this saved midterm right now.');
    }
  };

  const deleteMidterm = async (midtermId: string) => {
    if (!confirm('Are you sure you want to delete this midterm? This action cannot be undone.')) {
      return;
    }
    try {
      await apiPost(`/api/midterm/${midtermId}/delete`, {});
      setSavedMidterms(prev => prev.filter(m => m.id !== midtermId));
    } catch (err) {
      console.error('Failed to delete midterm:', err);
      alert('Failed to delete midterm. Please try again.');
    }
  };

  // Handle technique selection - navigate to technique mastery page
  const handleSelectTechnique = (techniqueId: string) => {
    void (async () => {
      try {
        await apiPost('/api/usage/track', {
          feature_type: 'technique',
          feature_id: techniqueId,
        });
        navigate(`/course/${slug}/technique/${techniqueId}`);
      } catch (err) {
        const entitlement = getEntitlementError(err);
        if (isFeatureLocked(entitlement)) {
          navigate(entitlement?.upgrade_path || '/upgrade?reason=usage-limit');
          return;
        }
        console.error('Failed to track technique usage:', err);
        navigate(`/course/${slug}/technique/${techniqueId}`);
      }
    })();
  };

  // Handle pattern selection from Pattern Workbench tab
  const handleSelectPattern = (patternId: string) => {
    void (async () => {
      try {
        await apiPost('/api/usage/track', {
          feature_type: 'pattern',
          feature_id: patternId,
        });
        navigate(`/course/${slug}/pattern/${patternId}`);
      } catch (err) {
        const entitlement = getEntitlementError(err);
        if (isFeatureLocked(entitlement)) {
          navigate(entitlement?.upgrade_path || '/upgrade?reason=usage-limit');
          return;
        }
        console.error('Failed to track pattern usage:', err);
        navigate(`/course/${slug}/pattern/${patternId}`);
      }
    })();
  };

  // Handle question selection (pass browse context for prev/next navigation)
  const handleSelectQuestion = (
    questionId: string,
    context?: { questionIds: string[]; index: number; loop?: boolean }
  ) => {
    if (context) {
      const persistedContext = {
        questionIds: context.questionIds,
        index: context.index,
        loop: Boolean(context.loop),
        source: 'library' as const,
        examId: examIdParam,
        courseId: slug,
      };
      sessionStorage.setItem(questionBrowseStorageKey, JSON.stringify(persistedContext));
      navigate(`/course/${slug}/question/${questionId}?i=${context.index}`, {
        state: {
          browseContext: persistedContext,
        },
      });
    } else {
      sessionStorage.removeItem(questionBrowseStorageKey);
      navigate(`/course/${slug}/question/${questionId}`);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <ArchivePageSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream relative">
      {/* Subtle grid background pattern */}
      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(rgba(30, 58, 95, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(30, 58, 95, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
        }}
      />

      {/* Main Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <ArchiveErrorBoundary>
          {/* Page Header */}
          <header className="mb-10">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 rounded-lg bg-blueprint-navy/10">
                <Archive className="w-8 h-8 text-blueprint-navy" />
              </div>
              <div>
                <h1 className="font-serif text-4xl font-bold text-ink-black tracking-tight">
                  Exam Archive
                </h1>
                <p className="font-sans text-pencil-gray mt-1 max-w-2xl">
                  Practice techniques by topic, simulate full midterms under timed conditions, or browse the complete question library from real past exams
                </p>
              </div>
            </div>
          </header>

          {/* Mode Selector */}
          <section className="mb-10">
            <ModeSelector activeMode={activeMode} onModeChange={handleModeChange} />
          </section>

          {/* Mode Content */}
          <main className="animate-mode-enter">
            {activeMode === 'technique' && (
              <TechniqueGrid onSelectTechnique={handleSelectTechnique} />
            )}

            {activeMode === 'patterns' && (
              <PatternWorkbenchTab onSelectPattern={handleSelectPattern} />
            )}

            {activeMode === 'exam' && (
              <ExamSimulationSection
                slug={slug || ''}
                userCredits={userCredits}
                isUnlimited={isUnlimited}
                userPlan={userPlan}
                upgradePath={upgradePath}
                isCreditLoading={isCreditLoading}
                isStartingMidterm={isStartingMidterm}
                savedMidterms={savedMidterms}
                savedMidtermsLoading={savedMidtermsLoading}
                onRefreshSavedMidterms={loadSavedMidterms}
                onResumeMidterm={resumeMidterm}
                onDeleteMidterm={deleteMidterm}
                onStartPreset={startMidterm}
                onStartCustom={startMidterm}
              />
            )}

            {activeMode === 'library' && slug && (
              <LockedFeatureGate
                locked={!hasPlanAccess(userPlan, 'starter')}
                upgradePath={upgradePath}
                title="Starter required"
                description="Question Library is available on Starter and Unlimited plans."
              >
                <QuestionLibrary
                  courseId={slug}
                  examId={examIdParam}
                  onQuestionClick={handleSelectQuestion}
                />
              </LockedFeatureGate>
            )}
          </main>
        </ArchiveErrorBoundary>
      </div>
    </div>
  );
}
