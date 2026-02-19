import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import lectureDataSource from '../../data/midtermReviewLecture.json';
import quizDataSource from '../../data/midtermReviewQuizzes.json';
import { apiGet } from '../../lib/api';
import OverviewTab from '../../components/MidtermReview/OverviewTab';
import WorkedExamplesTab from '../../components/MidtermReview/WorkedExamplesTab';
import AlgebraicTab from '../../components/MidtermReview/AlgebraicTab';
import QuizTab from '../../components/MidtermReview/QuizTab';
import LockedFeatureGate from '../../components/access/LockedFeatureGate';
import { useMidtermProgress } from '../../lib/midtermProgress';

// File divider tab component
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

const HOW_TO_STORAGE_KEY = 'arkived:midterm-how-to-dismissed:v1';

type PlanId = 'free' | 'starter' | 'unlimited';

const readHowToDismissed = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    return localStorage.getItem(HOW_TO_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export default function CourseMidtermReview() {
  const { slug } = useParams<{ slug: string }>();
  const courseSlug = slug ?? 'mth240';
  const [activeTab, setActiveTab] = useState(0);
  const [lectureData, setLectureData] = useState<MidtermReviewLecture | null>(null);
  const [quizData, setQuizData] = useState<MidtermReviewQuiz | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasMidtermAnalysisAccess, setHasMidtermAnalysisAccess] = useState<boolean | null>(null);
  const [currentPlan, setCurrentPlan] = useState<PlanId>('free');
  const [isHowToDismissed, setIsHowToDismissed] = useState<boolean>(() => readHowToDismissed());
  const [isHowToExpanded, setIsHowToExpanded] = useState<boolean>(() => !readHowToDismissed());
  const { progress, markActivityViewed, setActivityMastered, recordQuizAttempt, resetProgress } =
    useMidtermProgress(courseSlug);

  // Load data from JSON files
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        let currentResolvedPlan: PlanId = 'free';
        const balance = await apiGet<{ user?: { plan?: string } }>('/api/auth/me');
        currentResolvedPlan =
          balance.user?.plan === 'unlimited' || balance.user?.plan === 'starter' || balance.user?.plan === 'free'
            ? balance.user.plan
            : 'free';
        setCurrentPlan(currentResolvedPlan);
        setHasMidtermAnalysisAccess(currentResolvedPlan === 'unlimited');
      } catch (err) {
        console.error('Failed to verify plan access for midterm review:', err);
        setHasMidtermAnalysisAccess(false);
        setCurrentPlan('free');
      }

      setLectureData(lectureDataSource as MidtermReviewLecture);
      setQuizData(quizDataSource as MidtermReviewQuiz);
      setIsLoading(false);
    };

    void loadData();
  }, [courseSlug]);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'worked-examples', label: 'Worked Examples' },
    { id: 'algebraic', label: 'Algebraic Manipulation' },
    { id: 'quiz', label: 'Quiz' },
  ];

  const activityTrapLatexMap = useMemo(() => {
    if (!quizData) return {};
    return quizData.activitiesQuiz.quiz.questions.reduce<Record<string, string>>((acc, question) => {
      const trapOption = question.options.find((option) => option.label !== question.correctOption && Boolean(option.latex));
      if (trapOption) {
        const activityId = question.id.replace(/^q-/, '');
        acc[activityId] = trapOption.latex;
      }
      return acc;
    }, {});
  }, [quizData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="font-mono text-pencil-gray animate-pulse">Loading study materials...</div>
      </div>
    );
  }

  if (error || !lectureData || !quizData) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-xl text-stamp-red mb-4">Error</p>
          <p className="font-sans text-pencil-gray">{error || 'Failed to load data'}</p>
          <Link
            to={`/course/${courseSlug}/analysis`}
            className="inline-block mt-6 font-mono text-sm text-blueprint-navy hover:underline"
          >
            ← Back to Analysis
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream relative overflow-hidden">
      {/* Graph paper background */}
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

      {/* Paper grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.015] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10">
        {/* Header */}
        <motion.header
          className="p-6 lg:p-12 border-b border-ink-black/10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb */}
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
              <span className="text-ink-black">Midterm Review</span>
            </motion.div>

            {/* Title Row */}
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <h1 className="font-serif text-4xl lg:text-6xl text-ink-black leading-[0.95] tracking-tight">
                  Midterm
                  <br />
                  <span className="text-blueprint-navy">Review</span>
                </h1>
                <p className="mt-4 font-sans text-pencil-gray max-w-lg leading-relaxed">
                  Comprehensive study materials with {lectureData.workedExamples.length} worked activities,
                  algebraic techniques, and practice quizzes.
                </p>
                <p className="mt-2 font-mono text-xs uppercase tracking-widest text-pencil-gray/70">
                  Progress: {progress.totals.viewedActivities} viewed · {progress.totals.masteredActivities} mastered ·{' '}
                  {progress.totals.attemptedQuestions} quiz questions completed
                </p>
              </motion.div>

              {/* Back button */}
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
          description={`Midterm analysis is available on Unlimited. Current plan: ${currentPlan}.`}
          className="pb-8"
        >
          {/* File Divider Tabs */}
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

          {/* How-To Panel */}
          <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-6" data-testid="midterm-how-to">
            {isHowToDismissed ? (
              <button
                type="button"
                onClick={() => {
                  setIsHowToDismissed(false);
                  setIsHowToExpanded(true);
                  try {
                    localStorage.setItem(HOW_TO_STORAGE_KEY, 'false');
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
                          localStorage.setItem(HOW_TO_STORAGE_KEY, 'true');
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

          {/* Tab Content */}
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

          {/* Footer */}
          <footer className="p-6 lg:p-12 border-t border-ink-black/10">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-4 font-mono text-xs uppercase tracking-widest text-pencil-gray/60">
              <div className="flex items-center gap-4">
                <span>Ref. MIDTERM-REVIEW-2025</span>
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
