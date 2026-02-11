/**
 * TechniqueMastery Page
 *
 * Comprehensive learning page for a single technique.
 * Displays recognition training, algorithm, worked examples,
 * common errors, and drill sets.
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  AlertTriangle,
  CheckCircle,
  ChevronLeft,
  Clock,
  Target,
  Lightbulb,
  Zap,
  GraduationCap,
  CheckSquare,
  List,
  Award,
  ArrowRight,
  Wrench,
  ExternalLink,
} from 'lucide-react';
import LatexRenderer from '../../components/LatexRenderer';
import LoadingState from '../../components/LoadingState';
import ErrorApology from '../../components/ErrorApology';
import type { TechniqueContent, TechniqueProgress } from '../../types/technique';
import {
  loadTechniqueContent,
  getTechniqueProgress,
  saveTechniqueProgress,
  calculateMasteryLevel,
  type TechniqueId,
} from '../../data/techniques';
import {
  scoreRecognitionAnswer,
  scoreExecutionAssessment,
  finalizeDrillScore,
} from '../../features/technique-mastery/scoring';
import ExamStyleDrillSession from '../../components/technique/ExamStyleDrillSession';
import TechniqueConnectionsPanel from '../../components/technique/TechniqueConnectionsPanel';
import { buildTechniquePracticeRoute } from '../../data/techniques/routing';

// =============================================================================
// TYPES
// =============================================================================

type TabId =
  | 'overview'
  | 'algorithm'
  | 'toolbox'
  | 'examples'
  | 'errors'
  | 'drills'
  | 'cheat-sheet';

interface TabDef {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function TechniqueMastery() {
  const { slug, techniqueId } = useParams<{ slug: string; techniqueId: string }>();
  const navigate = useNavigate();

  // State
  const [content, setContent] = useState<TechniqueContent | null>(null);
  const [progress, setProgress] = useState<TechniqueProgress | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load content and progress
  useEffect(() => {
    const loadData = async () => {
      if (!techniqueId) return;

      setIsLoading(true);
      setError(null);

      try {
        // Load technique content
        const techniqueContent = await loadTechniqueContent(techniqueId as TechniqueId);
        setContent(techniqueContent);

        // Load user progress
        const techniqueProgress = getTechniqueProgress(techniqueId);
        setProgress(techniqueProgress);
      } catch (err) {
        console.error('Failed to load technique:', err);
        setError('Failed to load technique content. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [techniqueId]);

  // Handle viewing worked example
  const handleViewExample = (difficulty: 'Easy' | 'Medium' | 'Hard') => {
    if (!progress) return;

    const updatedProgress: TechniqueProgress = {
      ...progress,
      workedExamplesViewed: [...new Set([...progress.workedExamplesViewed, difficulty])],
      lastPracticedAt: new Date().toISOString(),
      masteryLevel: calculateMasteryLevel({
        ...progress,
        workedExamplesViewed: [...progress.workedExamplesViewed, difficulty],
      }),
    };

    saveTechniqueProgress(updatedProgress);
    setProgress(updatedProgress);
  };

  // Handle viewing cheat sheet
  const handleViewCheatSheet = () => {
    if (!progress) return;

    const updatedProgress: TechniqueProgress = {
      ...progress,
      cheatSheetViewed: true,
      lastPracticedAt: new Date().toISOString(),
    };

    saveTechniqueProgress(updatedProgress);
    setProgress(updatedProgress);
  };

  // Loading state
  if (isLoading) {
    return <LoadingState message="Loading technique mastery content..." />;
  }

  // Error state
  if (error || !content) {
    return (
      <ErrorApology
        title="Couldn't load technique"
        message={error || 'Technique content not found.'}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream">
      {/* Header */}
      <TechniqueHeader
        content={content}
        progress={progress}
        onBack={() => navigate(`/course/${slug}/archive`)}
      />

      {/* Tab Navigation */}
      <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewTab
            content={content}
            slug={slug || ''}
            onViewCheatSheet={handleViewCheatSheet}
            onStartLibraryPractice={() => {
              if (!slug) return;
              navigate(buildTechniquePracticeRoute(slug, content.id));
            }}
          />
        )}

        {activeTab === 'algorithm' && <AlgorithmTab content={content} />}

        {activeTab === 'toolbox' && <ManipulationToolboxTab content={content} />}

        {activeTab === 'examples' && (
          <ExamplesTab content={content} onViewExample={handleViewExample} />
        )}

        {activeTab === 'errors' && <ErrorsTab content={content} />}

        {activeTab === 'drills' && (
          <DrillsTab
            content={content}
            progress={progress}
            onUpdateProgress={setProgress}
          />
        )}

        {activeTab === 'cheat-sheet' && (
          <CheatSheetTab content={content} onView={handleViewCheatSheet} />
        )}
      </main>
    </div>
  );
}

// =============================================================================
// HEADER COMPONENT
// =============================================================================

interface TechniqueHeaderProps {
  content: TechniqueContent;
  progress: TechniqueProgress | null;
  onBack: () => void;
}

function TechniqueHeader({ content, progress, onBack }: TechniqueHeaderProps) {
  const masteryLevel = progress?.masteryLevel || 'not-started';

  const masteryConfig = {
    'not-started': { color: 'bg-gray-400', label: 'Not Started' },
    learning: { color: 'bg-amber-400', label: 'Learning' },
    practicing: { color: 'bg-blue-400', label: 'Practicing' },
    mastered: { color: 'bg-green-500', label: 'Mastered' },
  };

  const config = masteryConfig[masteryLevel];

  return (
    <header className="bg-paper-aged border-b border-pencil-gray/20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-pencil-gray hover:text-ink-black transition-colors mb-4"
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Archive</span>
        </button>

        {/* Title Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl font-bold text-ink-black mb-2">
              {content.displayName}
            </h1>
            <p className="text-pencil-gray max-w-2xl">
              Master this technique through recognition training, worked examples, and practice drills.
            </p>
          </div>

          {/* Mastery Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-paper-cream border border-pencil-gray/20">
            <div className={`w-2.5 h-2.5 rounded-full ${config.color}`} />
            <span className="text-sm font-medium text-ink-black">{config.label}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

// =============================================================================
// TAB NAVIGATION
// =============================================================================

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

function TabNavigation({ activeTab, onTabChange }: TabNavigationProps) {
  const tabs: TabDef[] = [
    { id: 'overview', label: 'Overview', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'algorithm', label: 'Algorithm', icon: <List className="w-4 h-4" /> },
    { id: 'toolbox', label: 'Manipulation Toolbox', icon: <Wrench className="w-4 h-4" /> },
    { id: 'examples', label: 'Examples', icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'errors', label: 'Common Errors', icon: <AlertTriangle className="w-4 h-4" /> },
    { id: 'drills', label: 'Practice Drills', icon: <Target className="w-4 h-4" /> },
    { id: 'cheat-sheet', label: 'Cheat Sheet', icon: <Zap className="w-4 h-4" /> },
  ];

  return (
    <nav className="bg-paper-cream border-b border-pencil-gray/20 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap
                border-b-2 transition-colors
                ${activeTab === tab.id
                  ? 'border-blueprint-navy text-blueprint-navy'
                  : 'border-transparent text-pencil-gray hover:text-ink-black hover:border-pencil-gray/30'
                }
              `}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// =============================================================================
// OVERVIEW TAB
// =============================================================================

interface OverviewTabProps {
  content: TechniqueContent;
  slug: string;
  onViewCheatSheet: () => void;
  onStartLibraryPractice: () => void;
}

function OverviewTab({ content, slug, onViewCheatSheet, onStartLibraryPractice }: OverviewTabProps) {
  const { recognition, masteryCriteria } = content;

  return (
    <div className="space-y-8">
      {/* Recognition Training */}
      <section className="index-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded bg-blueprint-navy/10">
            <Target className="w-5 h-5 text-blueprint-navy" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-ink-black">
            Recognition Training
          </h2>
        </div>

        <p className="text-pencil-gray mb-6">
          Learn to identify when to use this technique. Speed matters — you should recognize
          this within <strong>{masteryCriteria.recognitionSpeed}</strong>.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Visual Signals */}
          <div>
            <h3 className="font-medium text-ink-black mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              Visual Signals
            </h3>
            <ul className="space-y-2">
              {recognition.visualSignals.map((signal, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-pencil-gray">
                  <span className="text-green-600 mt-0.5">•</span>
                  <LatexRenderer tex={signal} className="inline" />
                </li>
              ))}
            </ul>
          </div>

          {/* Non-Examples */}
          <div>
            <h3 className="font-medium text-ink-black mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-stamp-red" />
              Not For
            </h3>
            <ul className="space-y-2">
              {recognition.nonExamples.map((example, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-pencil-gray">
                  <span className="text-stamp-red mt-0.5">×</span>
                  <LatexRenderer tex={example} className="inline" />
                </li>
              ))}
            </ul>
          </div>
        </div>

        {recognition.verbalTriggers.length > 0 && (
          <div className="mt-6 pt-6 border-t border-pencil-gray/20">
            <h3 className="font-medium text-ink-black mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-600" />
              Verbal Triggers
            </h3>
            <ul className="space-y-2">
              {recognition.verbalTriggers.map((trigger, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-pencil-gray">
                  <span className="text-amber-600 mt-0.5">•</span>
                  <LatexRenderer tex={trigger} className="inline" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Time Estimate & Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-paper-aged p-4 rounded-lg border border-pencil-gray/20">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-blueprint-navy" />
            <div>
              <p className="text-sm text-pencil-gray">Execution Time</p>
              <p className="font-medium text-ink-black">{content.algorithm.timeEstimate}</p>
            </div>
          </div>
        </div>

        <button
          onClick={onViewCheatSheet}
          className="bg-highlighter-yellow/20 p-4 rounded-lg border border-highlighter-yellow/40 hover:bg-highlighter-yellow/30 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-amber-600" />
            <div>
              <p className="text-sm text-amber-700">Quick Reference</p>
              <p className="font-medium text-ink-black">View Cheat Sheet</p>
            </div>
          </div>
        </button>

        <button
          onClick={onStartLibraryPractice}
          className="bg-blueprint-navy text-paper-cream p-4 rounded-lg border border-blueprint-navy/70 hover:bg-blueprint-navy/90 transition-colors text-left"
        >
          <div className="flex items-center gap-3">
            <ExternalLink className="w-5 h-5 text-paper-cream/90" />
            <div>
              <p className="text-xs uppercase tracking-wide text-paper-cream/70">
                Question Library
              </p>
              <p className="font-medium text-paper-cream">Start Topic-Sorted Practice</p>
            </div>
          </div>
        </button>
      </div>

      {/* Mastery Criteria */}
      <section className="bg-paper-cream p-6 rounded-lg border border-pencil-gray/20">
        <h2 className="font-serif text-lg font-semibold text-ink-black mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-blueprint-navy" />
          Mastery Criteria
        </h2>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="text-center p-4 bg-paper-aged rounded-lg">
            <p className="text-2xl font-bold text-blueprint-navy">{masteryCriteria.recognitionSpeed}</p>
            <p className="text-sm text-pencil-gray">Recognition Speed</p>
          </div>
          <div className="text-center p-4 bg-paper-aged rounded-lg">
            <p className="text-2xl font-bold text-blueprint-navy">{masteryCriteria.executionSpeed}</p>
            <p className="text-sm text-pencil-gray">Execution Speed</p>
          </div>
          <div className="text-center p-4 bg-paper-aged rounded-lg">
            <p className="text-2xl font-bold text-blueprint-navy">{masteryCriteria.accuracyTarget}</p>
            <p className="text-sm text-pencil-gray">Accuracy Target</p>
          </div>
        </div>

        <h3 className="font-medium text-ink-black mb-2">Self-Check Questions</h3>
        <ul className="space-y-2">
          {masteryCriteria.selfCheckQuestions.map((question, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-pencil-gray">
              <CheckSquare className="w-4 h-4 text-blueprint-navy flex-shrink-0 mt-0.5" />
              <LatexRenderer tex={question} className="inline" />
            </li>
          ))}
        </ul>
      </section>

      <TechniqueConnectionsPanel slug={slug} connections={content.patternConnections} />
    </div>
  );
}

// =============================================================================
// ALGORITHM TAB
// =============================================================================

function AlgorithmTab({ content }: { content: TechniqueContent }) {
  const { algorithm } = content;

  return (
    <div className="space-y-8">
      {/* Decision Tree */}
      <section className="index-card p-6">
        <h2 className="font-serif text-xl font-semibold text-ink-black mb-4 flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          Decision Tree
        </h2>
        <p className="text-pencil-gray mb-6">
          Answer these questions to determine if this technique applies:
        </p>

        <div className="space-y-4">
          {algorithm.decisionTree.map((node, i) => (
            <div key={i} className="bg-paper-cream p-4 rounded-lg">
              <p className="font-medium text-ink-black mb-3">
                <LatexRenderer tex={node.question} className="inline" />
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="flex items-start gap-2 text-sm">
                  <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">YES</span>
                  <span className="text-pencil-gray">
                    <LatexRenderer tex={node.ifYes} className="inline" />
                  </span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded text-xs font-medium">NO</span>
                  <span className="text-pencil-gray">
                    <LatexRenderer tex={node.ifNo} className="inline" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-Step Algorithm */}
      <section>
        <h2 className="font-serif text-xl font-semibold text-ink-black mb-4 flex items-center gap-2">
          <List className="w-5 h-5 text-blueprint-navy" />
          Step-by-Step Algorithm
        </h2>

        <div className="space-y-4">
          {algorithm.steps.map((step) => (
            <div
              key={step.stepNumber}
              className="bg-paper-aged p-5 rounded-lg border border-pencil-gray/20"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blueprint-navy text-white flex items-center justify-center font-medium text-sm">
                  {step.stepNumber}
                </div>
                <div className="flex-1">
                  <p className="text-ink-black font-medium mb-2">
                    <LatexRenderer tex={step.instruction} className="inline" />
                  </p>

                  {step.pitfall && (
                    <div className="flex items-start gap-2 text-sm text-stamp-red bg-red-50 p-2 rounded mb-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Pitfall:</strong>{' '}
                        <LatexRenderer tex={step.pitfall} className="inline" />
                      </span>
                    </div>
                  )}

                  {step.check && (
                    <div className="flex items-start gap-2 text-sm text-green-700 bg-green-50 p-2 rounded">
                      <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <strong>Check:</strong>{' '}
                        <LatexRenderer tex={step.check} className="inline" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// =============================================================================
// MANIPULATION TOOLBOX TAB
// =============================================================================

function ManipulationToolboxTab({ content }: { content: TechniqueContent }) {
  const tools = content.manipulationToolbox ?? [];

  if (tools.length === 0) {
    return (
      <section className="index-card p-6">
        <h2 className="font-serif text-xl font-semibold text-ink-black mb-3 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-blueprint-navy" />
          Manipulation Toolbox
        </h2>
        <p className="text-pencil-gray">
          No manipulation tools are attached to this technique yet.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="index-card p-6">
        <h2 className="font-serif text-xl font-semibold text-ink-black mb-2 flex items-center gap-2">
          <Wrench className="w-5 h-5 text-blueprint-navy" />
          Manipulation Toolbox
        </h2>
        <p className="text-pencil-gray text-sm">
          Use these algebraic rewrites before committing to the primary technique. They are the
          highest-yield setup moves from lecture notes and exam error patterns.
        </p>
      </section>

      <div className="space-y-5">
        {tools.map((tool, index) => (
          <article
            key={tool.id}
            className="index-card p-6 border-l-4 border-l-blueprint-navy/70"
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-blueprint-navy/70 mb-1">
                  Tool {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="font-serif text-lg font-semibold text-ink-black">{tool.label}</h3>
              </div>
              {tool.duahAnchor ? (
                <span className="px-2 py-1 rounded border border-blueprint-navy/30 text-xs text-blueprint-navy bg-blueprint-navy/5">
                  {tool.duahAnchor}
                </span>
              ) : null}
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="rounded-lg border border-pencil-gray/20 bg-paper-aged/60 p-4">
                <p className="text-xs uppercase tracking-wide text-pencil-gray mb-2">Trigger</p>
                <LatexRenderer tex={tool.trigger} className="text-sm text-ink-black" />
              </div>
              <div className="rounded-lg border border-pencil-gray/20 bg-paper-aged/60 p-4">
                <p className="text-xs uppercase tracking-wide text-pencil-gray mb-2">Move</p>
                <LatexRenderer tex={tool.move} className="text-sm text-ink-black" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div className="rounded-lg border border-pencil-gray/20 bg-paper-cream p-4">
                <p className="text-xs uppercase tracking-wide text-pencil-gray mb-2">Before</p>
                <LatexRenderer tex={tool.before} className="text-base" />
              </div>
              <div className="rounded-lg border border-pencil-gray/20 bg-paper-cream p-4">
                <p className="text-xs uppercase tracking-wide text-pencil-gray mb-2">After</p>
                <LatexRenderer tex={tool.after} className="text-base" />
              </div>
            </div>

            <div className="rounded-lg border border-highlighter-yellow/40 bg-highlighter-yellow/10 p-4">
              <p className="text-xs uppercase tracking-wide text-amber-700 mb-2">Why it Works</p>
              <LatexRenderer tex={tool.whyItWorks} className="text-sm text-ink-black" />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

// =============================================================================
// EXAMPLES TAB
// =============================================================================

interface ExamplesTabProps {
  content: TechniqueContent;
  onViewExample: (difficulty: 'Easy' | 'Medium' | 'Hard') => void;
}

function ExamplesTab({ content, onViewExample }: ExamplesTabProps) {
  const [expandedExample, setExpandedExample] = useState<number | null>(null);

  const difficultyColors = {
    Easy: 'bg-green-100 text-green-700',
    Medium: 'bg-amber-100 text-amber-700',
    Hard: 'bg-red-100 text-red-700',
  };

  return (
    <div className="space-y-6">
      <p className="text-pencil-gray">
        Work through these examples from Easy to Hard. Click an example to see the full solution.
      </p>

      {content.workedExamples.map((example, index) => (
        <div
          key={index}
          className="bg-paper-aged rounded-lg border border-pencil-gray/20 overflow-hidden"
        >
          {/* Example Header */}
          <button
            onClick={() => {
              setExpandedExample(expandedExample === index ? null : index);
              onViewExample(example.difficulty);
            }}
            className="w-full p-5 text-left flex items-center justify-between hover:bg-paper-cream/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className={`px-2 py-1 rounded text-xs font-medium ${difficultyColors[example.difficulty]}`}>
                {example.difficulty}
              </span>
              <LatexRenderer tex={example.problem} className="text-lg" />
            </div>
            <ArrowRight
              className={`w-5 h-5 text-pencil-gray transition-transform ${
                expandedExample === index ? 'rotate-90' : ''
              }`}
            />
          </button>

          {/* Expanded Solution */}
          {expandedExample === index && (
            <div className="border-t border-pencil-gray/20 p-5 bg-paper-cream/30">
              {/* Solution Steps */}
              <div className="space-y-4 mb-6">
                {example.solution.map((step) => (
                  <div key={step.step} className="flex gap-4">
                    <span className="text-blueprint-navy font-medium">{step.step}.</span>
                    <div>
                      <LatexRenderer tex={step.math} className="mb-1" />
                      <p className="text-sm text-pencil-gray">{step.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Key Insight */}
              <div className="bg-highlighter-yellow/20 p-4 rounded-lg border border-highlighter-yellow/40">
                <div className="flex items-start gap-2">
                  <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-ink-black text-sm">Key Insight</p>
                    <p className="text-sm text-pencil-gray">
                      <LatexRenderer tex={example.keyInsight} className="inline" />
                    </p>
                  </div>
                </div>
              </div>

              {/* Time Estimate */}
              <div className="mt-4 flex items-center gap-2 text-sm text-pencil-gray">
                <Clock className="w-4 h-4" />
                <span>Expected time: {example.timeEstimate}</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// =============================================================================
// ERRORS TAB
// =============================================================================

function ErrorsTab({ content }: { content: TechniqueContent }) {
  return (
    <div className="space-y-6">
      <p className="text-pencil-gray">
        These are the most common mistakes students make. Learn to recognize the symptoms
        and how to fix them.
      </p>

      {content.commonErrors.map((error, index) => (
        <div
          key={index}
          className="bg-paper-aged rounded-lg border border-pencil-gray/20 overflow-hidden"
        >
          {/* Symptom */}
          <div className="p-5 border-b border-red-100 bg-red-50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-stamp-red flex-shrink-0" />
              <div>
                <p className="font-medium text-stamp-red text-sm uppercase tracking-wide">Symptom</p>
                <p className="text-ink-black mt-1">
                  <LatexRenderer tex={error.symptom} className="inline" />
                </p>
              </div>
            </div>
          </div>

          {/* Diagnosis & Fix */}
          <div className="p-5 grid md:grid-cols-2 gap-4">
            <div>
              <p className="font-medium text-ink-black text-sm mb-1">Diagnosis</p>
              <p className="text-sm text-pencil-gray">
                <LatexRenderer tex={error.diagnosis} className="inline" />
              </p>
            </div>
            <div>
              <p className="font-medium text-green-700 text-sm mb-1">Fix</p>
              <p className="text-sm text-pencil-gray">
                <LatexRenderer tex={error.fix} className="inline" />
              </p>
            </div>
          </div>

          {/* Example */}
          <div className="px-5 pb-5">
            <p className="font-medium text-ink-black text-sm mb-2">Example</p>
            <div className="bg-paper-cream p-3 rounded border border-pencil-gray/20">
              <LatexRenderer tex={error.example} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// =============================================================================
// DRILLS TAB
// =============================================================================

interface DrillsTabProps {
  content: TechniqueContent;
  progress: TechniqueProgress | null;
  onUpdateProgress: (progress: TechniqueProgress) => void;
}

function DrillsTab({ content, progress, onUpdateProgress }: DrillsTabProps) {
  const [activeDrill, setActiveDrill] = useState<'recognition' | 'execution' | 'exam-style' | null>(null);

  if (activeDrill === 'recognition') {
    return (
      <RecognitionDrill
        content={content}
        onComplete={(score) => {
          const updated: TechniqueProgress = {
            ...progress!,
            recognitionDrillCompleted: true,
            recognitionDrillScore: score,
            lastPracticedAt: new Date().toISOString(),
            masteryLevel: calculateMasteryLevel({
              ...progress!,
              recognitionDrillCompleted: true,
              recognitionDrillScore: score,
            }),
          };
          saveTechniqueProgress(updated);
          onUpdateProgress(updated);
          setActiveDrill(null);
        }}
        onExit={() => setActiveDrill(null)}
      />
    );
  }

  if (activeDrill === 'execution') {
    return (
      <ExecutionDrill
        content={content}
        onComplete={(score) => {
          const updated: TechniqueProgress = {
            ...progress!,
            executionDrillCompleted: true,
            executionDrillScore: score,
            lastPracticedAt: new Date().toISOString(),
            masteryLevel: calculateMasteryLevel({
              ...progress!,
              executionDrillCompleted: true,
              executionDrillScore: score,
            }),
          };
          saveTechniqueProgress(updated);
          onUpdateProgress(updated);
          setActiveDrill(null);
        }}
        onExit={() => setActiveDrill(null)}
      />
    );
  }

  if (activeDrill === 'exam-style') {
    return (
      <ExamStyleDrillSession
        problems={content.drillSets.examStyleDrill.problems}
        onComplete={(score) => {
          const updated: TechniqueProgress = {
            ...progress!,
            examStyleDrillCompleted: true,
            examStyleDrillScore: score,
            lastPracticedAt: new Date().toISOString(),
            masteryLevel: calculateMasteryLevel({
              ...progress!,
              examStyleDrillCompleted: true,
              examStyleDrillScore: score,
            }),
          };
          saveTechniqueProgress(updated);
          onUpdateProgress(updated);
          setActiveDrill(null);
        }}
        onExit={() => setActiveDrill(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Recognition Drill Card */}
      <div className="index-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
              {content.drillSets.recognitionDrill.title}
            </h3>
            <p className="text-pencil-gray text-sm mb-4">
              Test your ability to recognize when to use this technique.
            </p>

            {progress?.recognitionDrillCompleted ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Completed — Score: {progress.recognitionDrillScore}/
                  {content.drillSets.recognitionDrill.questions.length}
                </span>
              </div>
            ) : (
              <p className="text-sm text-pencil-gray">
                {content.drillSets.recognitionDrill.questions.length} questions • ~5 minutes
              </p>
            )}
          </div>

          <button
            onClick={() => setActiveDrill('recognition')}
            className="px-4 py-2 bg-blueprint-navy text-white rounded-lg hover:bg-blueprint-navy/90 transition-colors"
          >
            {progress?.recognitionDrillCompleted ? 'Retake' : 'Start'}
          </button>
        </div>
      </div>

      {/* Execution Drill Card */}
      <div className="index-card p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
              {content.drillSets.executionDrill.title}
            </h3>
            <p className="text-pencil-gray text-sm mb-4">
              Practice executing this technique on real problems.
            </p>

            {progress?.executionDrillCompleted ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Completed — Score: {progress.executionDrillScore}/
                  {content.drillSets.executionDrill.problems.length}
                </span>
              </div>
            ) : (
              <p className="text-sm text-pencil-gray">
                {content.drillSets.executionDrill.problems.length} problems • ~10 minutes
              </p>
            )}
          </div>

          <button
            onClick={() => setActiveDrill('execution')}
            className="px-4 py-2 bg-blueprint-navy text-white rounded-lg hover:bg-blueprint-navy/90 transition-colors"
          >
            {progress?.executionDrillCompleted ? 'Retake' : 'Start'}
          </button>
        </div>
      </div>

      {/* Exam-Style Drill Card */}
      <div className="index-card p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink-black mb-2">
              {content.drillSets.examStyleDrill.title}
            </h3>
            <p className="text-pencil-gray text-sm mb-4">
              Simulate exam pressure with guided strategy checks and multi-technique contexts.
            </p>

            {progress?.examStyleDrillCompleted ? (
              <div className="flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Completed — Score: {progress.examStyleDrillScore}/
                  {content.drillSets.examStyleDrill.problems.length}
                </span>
              </div>
            ) : (
              <p className="text-sm text-pencil-gray">
                {content.drillSets.examStyleDrill.problems.length} problems • ~15 minutes
              </p>
            )}
          </div>

          <button
            onClick={() => setActiveDrill('exam-style')}
            className="px-4 py-2 bg-stamp-red text-white rounded-lg hover:bg-stamp-red/90 transition-colors"
          >
            {progress?.examStyleDrillCompleted ? 'Retake' : 'Start'}
          </button>
        </div>

        <div className="mt-5 space-y-2">
          {content.drillSets.examStyleDrill.problems.slice(0, 2).map((problem, i) => (
            <div key={i} className="bg-paper-cream p-3 rounded border border-pencil-gray/20">
              <LatexRenderer tex={problem.problem} className="text-sm mb-1" />
              <p className="text-xs text-pencil-gray">{problem.context}</p>
            </div>
          ))}
          {content.drillSets.examStyleDrill.problems.length > 2 && (
            <p className="text-xs text-pencil-gray">
              +{content.drillSets.examStyleDrill.problems.length - 2} more problems in full session
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// RECOGNITION DRILL
// =============================================================================

interface RecognitionDrillProps {
  content: TechniqueContent;
  onComplete: (score: number) => void;
  onExit: () => void;
}

function RecognitionDrill({ content, onComplete, onExit }: RecognitionDrillProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);

  const questions = content.drillSets.recognitionDrill.questions;
  const currentQuestion = questions[currentIndex];

  const handleAnswer = (index: number) => {
    if (showExplanation) return;
    setSelectedAnswer(index);
    setShowExplanation(true);
    setScore(scoreRecognitionAnswer(score, index, currentQuestion.correctAnswer));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      onComplete(finalizeDrillScore(score));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-pencil-gray mb-2">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 bg-pencil-gray/20 rounded-full">
          <div
            className="h-full bg-blueprint-navy rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-paper-aged p-6 rounded-lg border border-pencil-gray/20 mb-6">
        <p className="text-pencil-gray text-sm mb-4">Which technique should you use?</p>
        <div className="bg-paper-cream p-4 rounded-lg mb-6">
          <LatexRenderer tex={currentQuestion.integral} className="text-xl" />
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, i) => {
            const isCorrect = i === currentQuestion.correctAnswer;
            const isSelected = i === selectedAnswer;
            const showResult = showExplanation;

            let buttonClass = 'w-full p-4 text-left rounded-lg border transition-all ';
            if (showResult) {
              if (isCorrect) {
                buttonClass += 'bg-green-50 border-green-500 text-green-800';
              } else if (isSelected) {
                buttonClass += 'bg-red-50 border-red-500 text-red-800';
              } else {
                buttonClass += 'bg-paper-aged border-pencil-gray/20 text-pencil-gray';
              }
            } else {
              buttonClass += 'bg-paper-aged border-pencil-gray/20 hover:border-blueprint-navy/50 hover:bg-paper-cream';
            }

            return (
              <button
                key={i}
                onClick={() => handleAnswer(i)}
                disabled={showExplanation}
                className={buttonClass}
              >
                <div className="flex items-center justify-between">
                  <span>
                    <LatexRenderer tex={option} className="inline" />
                  </span>
                  {showResult && isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                  {showResult && isSelected && !isCorrect && <AlertTriangle className="w-5 h-5 text-red-600" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div className="mt-4 p-4 bg-blueprint-navy/5 rounded-lg border border-blueprint-navy/20">
            <p className="text-sm text-ink-black">
              <LatexRenderer tex={currentQuestion.explanation} className="inline" />
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={onExit}
          className="px-4 py-2 text-pencil-gray hover:text-ink-black transition-colors"
        >
          Exit
        </button>
        {showExplanation && (
          <button
            onClick={handleNext}
            className="px-6 py-2 bg-blueprint-navy text-white rounded-lg hover:bg-blueprint-navy/90 transition-colors"
          >
            {currentIndex < questions.length - 1 ? 'Next' : 'Finish'}
          </button>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// EXECUTION DRILL
// =============================================================================

interface ExecutionDrillProps {
  content: TechniqueContent;
  onComplete: (score: number) => void;
  onExit: () => void;
}

function ExecutionDrill({ content, onComplete, onExit }: ExecutionDrillProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [selfAssessed, setSelfAssessed] = useState<boolean | null>(null);

  const problems = content.drillSets.executionDrill.problems;
  const currentProblem = problems[currentIndex];

  const handleSelfAssess = (correct: boolean) => {
    setScore(scoreExecutionAssessment(score, correct));
    setSelfAssessed(correct);
  };

  const handleNext = () => {
    if (currentIndex < problems.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
      setSelfAssessed(null);
    } else {
      onComplete(finalizeDrillScore(score));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm text-pencil-gray mb-2">
          <span>Problem {currentIndex + 1} of {problems.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="h-2 bg-pencil-gray/20 rounded-full">
          <div
            className="h-full bg-blueprint-navy rounded-full transition-all"
            style={{ width: `${((currentIndex + 1) / problems.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Problem */}
      <div className="bg-paper-aged p-6 rounded-lg border border-pencil-gray/20 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
            currentProblem.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
            currentProblem.difficulty === 'Medium' ? 'bg-amber-100 text-amber-700' :
            'bg-red-100 text-red-700'
          }`}>
            {currentProblem.difficulty}
          </span>
        </div>

        <p className="text-pencil-gray text-sm mb-4">Solve this integral:</p>
        <div className="bg-paper-cream p-6 rounded-lg mb-6 text-center">
          <LatexRenderer tex={currentProblem.problem} className="text-2xl" />
        </div>

        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            className="w-full py-3 bg-paper-cream border border-pencil-gray/30 rounded-lg text-ink-black font-medium hover:bg-paper-aged transition-colors"
          >
            Show Hint & Answer
          </button>
        ) : (
          <div className="space-y-4">
            <div className="p-4 bg-highlighter-yellow/20 rounded-lg border border-highlighter-yellow/40">
              <p className="text-sm font-medium text-amber-700 mb-1">Hint</p>
              <p className="text-sm text-ink-black">
                <LatexRenderer tex={currentProblem.hint} className="inline" />
              </p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm font-medium text-green-700 mb-1">Answer</p>
              <LatexRenderer tex={currentProblem.answer} />
            </div>

            {selfAssessed === null ? (
              <div className="flex gap-3">
                <button
                  onClick={() => handleSelfAssess(false)}
                  className="flex-1 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                >
                  Got it Wrong
                </button>
                <button
                  onClick={() => handleSelfAssess(true)}
                  className="flex-1 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                >
                  Got it Right
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={onExit}
          className="px-4 py-2 text-pencil-gray hover:text-ink-black transition-colors"
        >
          Exit
        </button>
        {selfAssessed !== null && (
          <button
            onClick={handleNext}
            className="px-6 py-2 bg-blueprint-navy text-white rounded-lg hover:bg-blueprint-navy/90 transition-colors"
          >
            {currentIndex < problems.length - 1 ? 'Next' : 'Finish'}
          </button>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// CHEAT SHEET TAB
// =============================================================================

interface CheatSheetTabProps {
  content: TechniqueContent;
  onView: () => void;
}

function CheatSheetTab({ content, onView }: CheatSheetTabProps) {
  useEffect(() => {
    onView();
  }, [onView]);

  const { cheatSheet } = content;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* One-Liner */}
      <div className="bg-highlighter-yellow/20 p-6 rounded-lg border-2 border-highlighter-yellow/40">
        <p className="text-lg font-medium text-ink-black leading-relaxed">
          <LatexRenderer tex={cheatSheet.oneLiner} className="inline" />
        </p>
      </div>

      {/* When to Use */}
      <section className="index-card p-6">
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blueprint-navy" />
          When to Use
        </h3>
        <ul className="space-y-2">
          {cheatSheet.whenToUse.map((situation, i) => (
            <li key={i} className="flex items-start gap-2 text-pencil-gray">
              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
              <LatexRenderer tex={situation} className="inline" />
            </li>
          ))}
        </ul>
      </section>

      {/* Formula */}
      <section className="index-card p-6">
        <h3 className="font-serif text-lg font-semibold text-ink-black mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" />
          Formula to Remember
        </h3>
        <div className="bg-paper-cream p-6 rounded-lg text-center">
          <LatexRenderer tex={cheatSheet.formula} className="text-xl" />
        </div>
      </section>

      {/* Quick Check */}
      <section className="bg-green-50 p-6 rounded-lg border border-green-200">
        <h3 className="font-serif text-lg font-semibold text-green-800 mb-2 flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          Quick Check
        </h3>
        <p className="text-green-700">
          <LatexRenderer tex={cheatSheet.quickCheck} className="inline" />
        </p>
      </section>

      {/* Print Button */}
      <button
        onClick={() => window.print()}
        className="w-full py-3 bg-paper-aged border border-pencil-gray/30 rounded-lg text-ink-black font-medium hover:bg-paper-cream transition-colors"
      >
        Print Cheat Sheet
      </button>
    </div>
  );
}
