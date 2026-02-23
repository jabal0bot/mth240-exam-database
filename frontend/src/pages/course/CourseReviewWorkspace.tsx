import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import { apiGet } from '../../lib/api';
import OverviewTab from '../../components/MidtermReview/OverviewTab';
import WorkedExamplesTab from '../../components/MidtermReview/WorkedExamplesTab';
import AlgebraicTab from '../../components/MidtermReview/AlgebraicTab';
import QuizTab from '../../components/MidtermReview/QuizTab';
import LockedFeatureGate from '../../components/access/LockedFeatureGate';
import { useMidtermProgress } from '../../lib/midtermProgress';

interface TabButtonProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

const TabButton = ({ label, isActive, onClick, index }: TabButtonProps) => {
  const colors = [
    { bg: 'bg-paper-aged', border: 'border-ink-black/20' },
    { bg: 'bg-highlighter-yellow/30', border: 'border-highlighter-yellow/50' },
    { bg: 'bg-blueprint-navy/10', border: 'border-blueprint-navy/30' },
    { bg: 'bg-stamp-red/10', border: 'border-stamp-red/30' },
  ];
  const color = colors[index % colors.length];

  return (
    <button
      onClick={onClick}
      data-testid={`midterm-tab-${label.toLowerCase().replace(/\s+/g, '-')}`}
      className={`
        relative px-6 py-3 font-mono text-sm uppercase tracking-widest
        transition-all duration-200
        ${isActive ? `${color.bg} ${color.border} border-t-2 border-x-2` : 'hover:bg-paper-aged/50'}
      `}
      style={{
        transform: isActive ? 'translateY(0)' : 'translateY(4px)',
      }}
    >
      <span className={isActive ? 'text-ink-black' : 'text-pencil-gray'}>{label}</span>
      {isActive && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-paper-cream" />
      )}
    </button>
  );
};

type PlanId = 'free' | 'starter' | 'unlimited';

export interface CourseReviewWorkspaceProps {
  courseSlug: string;
  progressScopeId: string;
  howToStorageKey: string;
  titlePrimary: string;
  titleAccent: string;
  moduleLabel: string;
  moduleSummary: string;
  lectureData: MidtermReviewLecture;
  quizData: MidtermReviewQuiz;
}

const readHowToDismissed = (key: string): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
};

export default function CourseReviewWorkspace({
  courseSlug,
  progressScopeId,
  howToStorageKey,
  titlePrimary,
  titleAccent,
  moduleLabel,
  moduleSummary,
  lectureData,
  quizData,
}: CourseReviewWorkspaceProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMidtermAnalysisAccess, setHasMidtermAnalysisAccess] = useState<boolean | null>(null);
  const [currentPlan, setCurrentPlan] = useState<PlanId>('free');
  const [isHowToDismissed, setIsHowToDismissed] = useState<boolean>(() => readHowToDismissed(howToStorageKey));
  const [isHowToExpanded, setIsHowToExpanded] = useState<boolean>(() => !readHowToDismissed(howToStorageKey));

  const { progress, markActivityViewed, setActivityMastered, recordQuizAttempt, resetProgress } =
    useMidtermProgress(courseSlug, progressScopeId);

  useEffect(() => {
    const load = async () => {
      try {
        const balance = await apiGet<{ user?: { plan?: string } }>('/api/auth/me');
        const resolvedPlan =
          balance.user?.plan === 'unlimited' ||
          balance.user?.plan === 'starter' ||
          balance.user?.plan === 'free'
            ? balance.user.plan
            : 'free';

        setCurrentPlan(resolvedPlan);
        setHasMidtermAnalysisAccess(resolvedPlan === 'unlimited');
      } catch (err) {
        console.error('Failed to verify plan access for review workspace:', err);
        setHasMidtermAnalysisAccess(false);
        setCurrentPlan('free');
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'worked-examples', label: 'Worked Examples' },
    { id: 'algebraic', label: 'Algebraic Manipulation' },
    { id: 'quiz', label: 'Quiz' },
  ];

  const activityTrapLatexMap = useMemo(
    () => {
      const activityByNumber = new Map(
        lectureData.workedExamples.map((activity) => [activity.activityNumber, activity.id])
      );

      return quizData.activitiesQuiz.quiz.questions.reduce<Record<string, string>>((acc, question) => {
        const trapOption = question.options.find(
          (option) => option.label !== question.correctOption && Boolean(option.latex)
        );
        if (trapOption) {
          const resolvedActivityId = activityByNumber.get(question.activity);
          if (resolvedActivityId) {
            acc[resolvedActivityId] = trapOption.latex;
          }
        }
        return acc;
      }, {});
    },
    [lectureData.workedExamples, quizData]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="font-mono text-pencil-gray animate-pulse">Loading study materials...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(var(--ink-black) 1px, transparent 1px),
            linear-gradient(90deg, var(--ink-black) 1px, transparent 1px)
          `,
          backgroundSize: '24px 24px',
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")",
        }}
      />

      <div className="relative z-10">
        <motion.header
          className="p-6 lg:p-12 border-b border-ink-black/10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="max-w-7xl mx-auto">
            <motion.div
              className="flex items-center gap-2 mb-6 font-mono text-xs uppercase tracking-widest text-pencil-gray"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="uppercase">{courseSlug}</span>
              <span className="text-pencil-gray/40">/</span>
              <Link to={`/course/${courseSlug}/analysis`} className="hover:text-ink-black transition-colors">
                Analysis
              </Link>
              <span className="text-pencil-gray/40">/</span>
              <span className="text-ink-black">{moduleLabel}</span>
            </motion.div>

            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <h1 className="font-serif text-4xl lg:text-6xl text-ink-black leading-[0.95] tracking-tight">
                  {titlePrimary}
                  <br />
                  <span className="text-blueprint-navy">{titleAccent}</span>
                </h1>
                <p className="mt-4 font-sans text-pencil-gray max-w-lg leading-relaxed">{moduleSummary}</p>
                <p className="mt-2 font-mono text-xs uppercase tracking-widest text-pencil-gray/70">
                  Progress: {progress.totals.viewedActivities} viewed · {progress.totals.masteredActivities} mastered ·{' '}
                  {progress.totals.attemptedQuestions} quiz questions completed
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.4 }}
              >
                <Link
                  to={`/course/${courseSlug}/analysis`}
                  className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-pencil-gray hover:text-ink-black transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Analysis
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.header>

        <LockedFeatureGate
          locked={hasMidtermAnalysisAccess === false}
          upgradePath="/upgrade"
          title="Unlimited required"
          description={`${moduleLabel} is available on Unlimited. Current plan: ${currentPlan}.`}
          className="pb-8"
        >
          <div className="border-b border-ink-black/10">
            <div className="max-w-7xl mx-auto px-6 lg:px-12">
              <div className="flex gap-1 -mb-px">
                {tabs.map((tab, index) => (
                  <TabButton
                    key={tab.id}
                    label={tab.label}
                    isActive={activeTab === index}
                    onClick={() => setActiveTab(index)}
                    index={index}
                  />
                ))}
              </div>
            </div>
          </div>

          <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-6" data-testid="midterm-how-to">
            {isHowToDismissed ? (
              <button
                type="button"
                onClick={() => {
                  setIsHowToDismissed(false);
                  setIsHowToExpanded(true);
                  try {
                    localStorage.setItem(howToStorageKey, 'false');
                  } catch {
                    // Ignore persistence issues.
                  }
                }}
                className="font-mono text-xs uppercase tracking-widest text-blueprint-navy hover:underline"
                data-testid="howto-reopen-button"
              >
                Show how to use this page
              </button>
            ) : (
              <div className="border border-ink-black/15 bg-paper-aged/40 rounded-sm p-4" data-testid="midterm-how-to-panel">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-lg text-ink-black">How to use this page</h2>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setIsHowToExpanded((prev) => !prev)}
                      className="font-mono text-xs uppercase tracking-widest text-blueprint-navy hover:underline"
                      data-testid="howto-toggle-button"
                    >
                      {isHowToExpanded ? 'Hide usage guide' : 'Show usage guide'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsHowToDismissed(true);
                        setIsHowToExpanded(false);
                        try {
                          localStorage.setItem(howToStorageKey, 'true');
                        } catch {
                          // Ignore persistence issues.
                        }
                      }}
                      className="font-mono text-xs uppercase tracking-widest text-pencil-gray hover:text-ink-black"
                      data-testid="howto-dismiss-button"
                    >
                      Dismiss guide
                    </button>
                  </div>
                </div>
                {isHowToExpanded && (
                  <div className="mt-3 grid gap-2 text-sm text-pencil-gray leading-relaxed" data-testid="howto-content">
                    <p>
                      Start in <strong className="text-ink-black">Overview</strong> to review prerequisites, concept map
                      links, and exam strategy notes.
                    </p>
                    <p>
                      Use <strong className="text-ink-black">Worked Examples</strong> for compact decision summaries, then
                      open labeled drawers for full reasoning and professor methods.
                    </p>
                    <p>
                      Finish in <strong className="text-ink-black">Quiz</strong>; select an option before submit, then use
                      “Show solution” or “Try again” as needed.
                    </p>
                  </div>
                )}
              </div>
            )}
          </section>

          <main className="p-6 lg:p-12">
            <motion.div
              className="max-w-7xl mx-auto"
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-paper-cream min-h-[600px] border border-ink-black/10 rounded-sm">
                {activeTab === 0 && (
                  <OverviewTab
                    data={lectureData}
                    quiz={quizData}
                    courseSlug={courseSlug}
                    progress={progress}
                    onRecordQuizAttempt={recordQuizAttempt}
                  />
                )}
                {activeTab === 1 && (
                  <WorkedExamplesTab
                    activities={lectureData.workedExamples}
                    courseSlug={courseSlug}
                    progress={progress}
                    activityTrapLatexMap={activityTrapLatexMap}
                    onActivityViewed={markActivityViewed}
                    onMarkMastered={setActivityMastered}
                  />
                )}
                {activeTab === 2 && <AlgebraicTab data={lectureData.algebraicManipulation} />}
                {activeTab === 3 && (
                  <QuizTab
                    quiz={quizData.activitiesQuiz.quiz}
                    progress={progress}
                    onRecordAttempt={recordQuizAttempt}
                  />
                )}
              </div>
            </motion.div>
          </main>

          <footer className="p-6 lg:p-12 border-t border-ink-black/10">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-pencil-gray/60">
              <div className="flex items-center gap-4">
                <span>Ref. {moduleLabel.toUpperCase().replace(/\s+/g, '-')}</span>
                <span className="text-pencil-gray/30">|</span>
                <span>{lectureData.workedExamples.length} Activities</span>
                <span className="text-pencil-gray/30">|</span>
                <button
                  type="button"
                  className="hover:text-ink-black"
                  onClick={resetProgress}
                  data-testid="midterm-reset-progress"
                >
                  Reset progress
                </button>
              </div>
              <div>{lectureData.metadata.document}</div>
            </div>
          </footer>
        </LockedFeatureGate>
      </div>
    </div>
  );
}
