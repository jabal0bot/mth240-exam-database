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
import { apiPost, apiGet, ApiError } from '../../lib/api';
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
import { PRESETS } from '../../data/midtermPresets';
import type { PresetConfig, MidtermWeightingConfig } from '../../types/midterm';
import { EASING, DURATION, STAGGER } from '../../lib/animations';
import { normalizeLibrarySort } from '../../lib/topic-routing';

const MODE_STORAGE_KEY = 'epp_archive_mode';

// =============================================================================
// EXAM SIMULATION SECTION COMPONENT
// =============================================================================

// Readonly interfaces (react:components)
interface ExamSimulationSectionProps {
  readonly userCredits: number;
  readonly isUnlimited: boolean;
  readonly isCreditLoading: boolean;
  readonly savedMidterms: SavedMidtermItem[];
  readonly savedMidtermsLoading: boolean;
  readonly onRefreshSavedMidterms: () => void;
  readonly onResumeMidterm: (id: string) => void;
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
  userCredits,
  isUnlimited,
  isCreditLoading,
  savedMidterms,
  savedMidtermsLoading,
  onRefreshSavedMidterms,
  onResumeMidterm,
  onStartPreset,
  onStartCustom,
}: ExamSimulationSectionProps) {
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [customizerBase, setCustomizerBase] = useState<PresetConfig | null>(null);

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
              Practice under realistic exam conditions
            </p>
          </div>
        </div>
      </motion.div>

      {/* Saved Configs Dropdown */}
      <motion.div className="flex justify-end" variants={headerVariants}>
        <SavedConfigDropdown
          onSelectConfig={(config) => onStartCustom(config)}
          onConfigsChange={() => {}}
        />
      </motion.div>

      <SavedMidtermsPanel
        sessions={savedMidterms}
        isLoading={savedMidtermsLoading}
        onResume={onResumeMidterm}
        onRefresh={onRefreshSavedMidterms}
      />

      {/* Preset Cards Grid with staggered animations */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        variants={gridContainerVariants}
        initial="hidden"
        animate="visible"
      >
        {Object.values(PRESETS).map((preset) => (
          <motion.div key={preset.id} variants={cardVariants}>
            <ExamOptionCard
              preset={preset}
              userCredits={userCredits}
              isUnlimited={isUnlimited}
              isCreditLoading={isCreditLoading}
              onStart={() => onStartPreset(preset)}
              onCustomize={() => handleCustomize(preset)}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Customizer Modal */}
      {customizerOpen && customizerBase && (
        <MidtermCustomizer
          basePreset={customizerBase}
          onSave={handleSaveCustom}
          onCancel={() => setCustomizerOpen(false)}
        />
      )}

      {/* Tips Section */}
      <motion.div
        className="mt-12 p-6 bg-paper-cream rounded-lg border border-stamp-red/20"
        variants={tipsVariants}
      >
        <h3 className="font-serif text-base font-semibold text-ink-black mb-2">
          Exam Strategy Tips
        </h3>
        <ul className="font-sans text-sm text-pencil-gray space-y-1 list-disc list-inside">
          <li>Quick Review: Best for daily warm-up sessions (45 min)</li>
          <li>Standard Exam: Mimics actual exam conditions (90 min)</li>
          <li>Deep Dive: Thorough preparation with challenging problems (120 min)</li>
          <li>Customize any preset to adjust difficulty and topic focus</li>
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

  // State
  const [activeMode, setActiveMode] = useState<ModeId>('technique');
  const [isLoading, setIsLoading] = useState(true);
  const [userCredits, setUserCredits] = useState(0);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [isCreditLoading, setIsCreditLoading] = useState(true);
  const [savedMidterms, setSavedMidterms] = useState<SavedMidtermItem[]>([]);
  const [savedMidtermsLoading, setSavedMidtermsLoading] = useState(true);

  const requestedMode = searchParams.get('mode');
  const queryMode: ModeId | null = requestedMode && ['technique', 'exam', 'library', 'patterns'].includes(requestedMode)
    ? (requestedMode as ModeId)
    : null;
  const queryTopic = searchParams.get('topic');
  const querySort = normalizeLibrarySort(searchParams.get('sort'), Boolean(queryTopic));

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

      // Load saved mode from localStorage
      if (queryMode) {
        setActiveMode(queryMode);
      } else {
        const savedMode = localStorage.getItem(MODE_STORAGE_KEY) as ModeId | null;
        if (savedMode && ['technique', 'exam', 'library', 'patterns'].includes(savedMode)) {
          setActiveMode(savedMode);
        }
      }

      // Load user credits from API
      try {
        const balance = await apiGet<{ credits: number; has_unlimited?: number; plan?: string }>('/api/credits/balance');
        setUserCredits(Number(balance.credits) || 0);
        setIsUnlimited(Boolean(balance.has_unlimited) || balance.plan === 'unlimited');
      } catch (err) {
        console.error('Failed to load credits:', err);
        setUserCredits(0);
        setIsUnlimited(false);
      } finally {
        setIsCreditLoading(false);
      }

      await loadSavedMidterms();
      setIsLoading(false);
    };

    loadInitialData();
  }, [loadSavedMidterms, queryMode]);

  useEffect(() => {
    if (queryMode && queryMode !== activeMode) {
      setActiveMode(queryMode);
    }
  }, [activeMode, queryMode]);

  // Persist mode changes
  const handleModeChange = useCallback((mode: ModeId) => {
    setActiveMode(mode);
    localStorage.setItem(MODE_STORAGE_KEY, mode);

    const next = new URLSearchParams(searchParams);
    next.set('mode', mode);
    if (mode === 'library' && !next.get('sort')) {
      next.set('sort', normalizeLibrarySort(null, Boolean(next.get('topic'))));
    }
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  // Handle starting a midterm (preset or custom)
  const startMidterm = async (config: PresetConfig | MidtermWeightingConfig) => {
    try {
      const resp = await apiPost<{ questions: any[]; midterm_id?: string }>(
        '/api/midterm/generate',
        {
          course_id: slug,
          config,
        }
      );

      sessionStorage.setItem('question_set', JSON.stringify(resp.questions ?? []));
      sessionStorage.setItem('midterm_config', JSON.stringify(config));

      if (resp.midterm_id) {
        sessionStorage.setItem('midterm_id', resp.midterm_id);
      }

      navigate(`/course/${slug}/archive/midterm/${config.id}`);
    } catch (err: unknown) {
      console.error('Failed to start midterm:', err);
      if (err instanceof ApiError && err.status === 402) {
        navigate('/upgrade');
        return;
      }
      if (err instanceof ApiError) {
        alert(err.message || 'Unable to start midterm right now.');
        return;
      }
      alert('Unable to start midterm right now.');
    }
  };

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

  // Handle technique selection - navigate to technique mastery page
  const handleSelectTechnique = (techniqueId: string) => {
    navigate(`/course/${slug}/technique/${techniqueId}`);
  };

  // Handle pattern selection from Pattern Workbench tab
  const handleSelectPattern = (patternId: string) => {
    navigate(`/course/${slug}/pattern/${patternId}`);
  };

  // Handle question selection
  const handleSelectQuestion = (questionId: string) => {
    navigate(`/course/${slug}/question/${questionId}`);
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
                  Master techniques, simulate exams, and browse the complete question library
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
                userCredits={userCredits}
                isUnlimited={isUnlimited}
                isCreditLoading={isCreditLoading}
                savedMidterms={savedMidterms}
                savedMidtermsLoading={savedMidtermsLoading}
                onRefreshSavedMidterms={loadSavedMidterms}
                onResumeMidterm={resumeMidterm}
                onStartPreset={startMidterm}
                onStartCustom={startMidterm}
              />
            )}

            {activeMode === 'library' && slug && (
              <QuestionLibrary
                courseId={slug}
                onQuestionClick={handleSelectQuestion}
                initialTopicId={queryTopic ?? undefined}
                initialSort={querySort}
              />
            )}
          </main>
        </ArchiveErrorBoundary>
      </div>
    </div>
  );
}
