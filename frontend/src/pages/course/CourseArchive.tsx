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
import { useParams, useNavigate } from 'react-router-dom';
import { Archive, GraduationCap } from 'lucide-react';
import { apiPost, apiGet } from '../../lib/api';
import ModeSelector, { type ModeId } from '../../components/archive/ModeSelector';
import { TechniqueGrid } from '../../components/archive/TechniqueGrid';
import ExamOptionCard from '../../components/archive/ExamOptionCard';
import { SavedConfigDropdown } from '../../components/archive/SavedConfigDropdown';
import { QuestionLibrary } from '../../components/archive/QuestionLibrary';
import { PatternGrid } from '../../components/patterns/PatternGrid';
import { ArchivePageSkeleton } from '../../components/archive/ArchiveSkeleton';
import { ArchiveErrorBoundary } from '../../components/archive/ArchiveErrorBoundary';
import { MidtermCustomizer } from '../../components/MidtermCustomizer';
import { PRESETS } from '../../data/midtermPresets';
import type { PresetConfig, MidtermWeightingConfig } from '../../types/midterm';

const MODE_STORAGE_KEY = 'epp_archive_mode';

// =============================================================================
// EXAM SIMULATION SECTION COMPONENT
// =============================================================================

interface ExamSimulationSectionProps {
  userCredits: number;
  onStartPreset: (preset: PresetConfig) => void;
  onStartCustom: (config: MidtermWeightingConfig) => void;
}

function ExamSimulationSection({
  userCredits,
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
    <div className="space-y-8">
      {/* Section Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-2 rounded bg-stamp-red/10">
            <GraduationCap className="w-6 h-6 text-stamp-red" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink-black">
              Exam Simulation
            </h2>
            <p className="font-sans text-pencil-gray">
              Practice under realistic exam conditions
            </p>
          </div>
        </div>
      </div>

      {/* Saved Configs Dropdown */}
      <div className="flex justify-end">
        <SavedConfigDropdown
          onSelectConfig={(config) => onStartCustom(config)}
          onConfigsChange={() => {}}
        />
      </div>

      {/* Preset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(PRESETS).map((preset) => (
          <ExamOptionCard
            key={preset.id}
            preset={preset}
            userCredits={userCredits}
            onStart={() => onStartPreset(preset)}
            onCustomize={() => handleCustomize(preset)}
          />
        ))}
      </div>

      {/* Customizer Modal */}
      {customizerOpen && customizerBase && (
        <MidtermCustomizer
          basePreset={customizerBase}
          onSave={handleSaveCustom}
          onCancel={() => setCustomizerOpen(false)}
        />
      )}

      {/* Tips Section */}
      <div className="mt-12 p-6 bg-paper-cream rounded-lg border border-stamp-red/20">
        <h3 className="font-serif text-base font-semibold text-ink-black mb-2">
          Exam Strategy Tips
        </h3>
        <ul className="font-sans text-sm text-pencil-gray space-y-1 list-disc list-inside">
          <li>Quick Review: Best for daily warm-up sessions (45 min)</li>
          <li>Standard Exam: Mimics actual exam conditions (90 min)</li>
          <li>Deep Dive: Thorough preparation with challenging problems (120 min)</li>
          <li>Customize any preset to adjust difficulty and topic focus</li>
        </ul>
      </div>
    </div>
  );
}

// =============================================================================
// MAIN COURSE ARCHIVE COMPONENT
// =============================================================================

export default function CourseArchive() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  // State
  const [activeMode, setActiveMode] = useState<ModeId>('technique');
  const [isLoading, setIsLoading] = useState(true);
  const [userCredits, setUserCredits] = useState(0);
  const [selectedTechnique, setSelectedTechnique] = useState<{ id: string; name: string } | null>(null);

  // Load saved mode preference and user data
  useEffect(() => {
    const loadInitialData = async () => {
      setIsLoading(true);

      // Load saved mode from localStorage
      const savedMode = localStorage.getItem(MODE_STORAGE_KEY) as ModeId | null;
      if (savedMode && ['technique', 'exam', 'library'].includes(savedMode)) {
        setActiveMode(savedMode);
      }

      // Load user credits from API
      try {
        const balance = await apiGet<{ credits: number }>('/api/credits/balance');
        setUserCredits(balance.credits);
      } catch (err) {
        console.error('Failed to load credits:', err);
        setUserCredits(0);
      }

      setIsLoading(false);
    };

    loadInitialData();
  }, []);

  // Persist mode changes
  const handleModeChange = useCallback((mode: ModeId) => {
    setActiveMode(mode);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  }, []);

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
    } catch (err: any) {
      console.error('Failed to start midterm:', err);
      if (err?.response?.status === 402) {
        navigate('/upgrade');
      }
    }
  };

  // Handle technique selection
  const handleSelectTechnique = (techniqueId: string, techniqueName: string) => {
    setSelectedTechnique({ id: techniqueId, name: techniqueName });
  };

  // Handle pattern selection
  const handleSelectPattern = (patternId: string) => {
    navigate(`/course/${slug}/pattern/${patternId}`);
  };

  // Handle back to techniques
  const handleBackToTechniques = () => {
    setSelectedTechnique(null);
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
              selectedTechnique ? (
                <PatternGrid
                  techniqueId={selectedTechnique.id}
                  techniqueName={selectedTechnique.name}
                  onSelectPattern={handleSelectPattern}
                  onBack={handleBackToTechniques}
                />
              ) : (
                <TechniqueGrid onSelectTechnique={handleSelectTechnique} />
              )
            )}

            {activeMode === 'exam' && (
              <ExamSimulationSection
                userCredits={userCredits}
                onStartPreset={startMidterm}
                onStartCustom={startMidterm}
              />
            )}

            {activeMode === 'library' && slug && (
              <QuestionLibrary
                courseId={slug}
                onQuestionClick={handleSelectQuestion}
              />
            )}
          </main>
        </ArchiveErrorBoundary>
      </div>
    </div>
  );
}
