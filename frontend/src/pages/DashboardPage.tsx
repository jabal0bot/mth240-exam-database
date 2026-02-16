import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  CircleCheck,
  CircleDashed,
  Clock3,
  FolderArchive,
  GraduationCap,
  Library,
  Rocket,
  Sparkles,
  Zap,
} from 'lucide-react';
import { apiGet } from '../lib/api';
import Navbar from '../components/Navbar';
import { EASING } from '../lib/animations';
import { createStudyProgressSnapshot, type StudyProgressSnapshot } from '../lib/studyProgress';

interface UserResponse {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly plan: 'free' | 'starter' | 'unlimited';
}

interface UserStats {
  readonly midterms_generated: number;
  readonly questions_viewed: number;
}

interface TechniqueRecord {
  readonly mastery_status: number;
}

interface CourseApiRecord {
  readonly id?: string | number;
  readonly slug?: string;
  readonly name?: string;
  readonly description?: string;
  readonly exam_count?: number;
  readonly examCount?: number;
  readonly question_count?: number;
  readonly questionCount?: number;
}

interface Course {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly examCount: number;
  readonly questionCount: number;
}

interface DashboardState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly user: UserResponse | null;
  readonly courses: readonly Course[];
  readonly progress: StudyProgressSnapshot | null;
}

const initialState: DashboardState = {
  loading: true,
  error: null,
  user: null,
  courses: [],
  progress: null,
};

const upcomingCourses = [
  {
    id: 'physics-waves-fields',
    title: 'Physics Waves & Fields',
    code: 'PCS211',
    note: 'Signal analysis and electromagnetic field models',
  },
  {
    id: 'engineering-economics',
    title: 'Engineering Economics',
    code: 'ECN801',
    note: 'Cash-flow, depreciation, and decision frameworks',
  },
] as const;

const toCourseCode = (course: Course): string => {
  if (course.id === 'calc2' || course.slug === 'calc2') return 'MTH240';
  return (course.id || course.slug || 'COURSE').toUpperCase().replace(/[^A-Z0-9]/g, '');
};

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: EASING.entrance },
  },
};

const listVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.24, ease: EASING.entrance } },
};

export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>(initialState);

  useEffect(() => {
    const load = async () => {
      try {
        const [meRes, statsRes, courseRes, techniqueRes] = await Promise.all([
          apiGet<{ user: UserResponse }>('/api/auth/me'),
          apiGet<UserStats>('/api/user/stats'),
          apiGet<{ courses: CourseApiRecord[] }>('/api/courses'),
          apiGet<{ techniques: TechniqueRecord[] }>('/api/user/technique-mastery'),
        ]);

        const courses: Course[] = (courseRes.courses ?? []).map((course) => ({
          id: String(course.id),
          slug: String(course.slug ?? course.id),
          name: String(course.name ?? 'Course'),
          description: String(course.description ?? 'Exam practice archive'),
          examCount: Number(course.exam_count ?? course.examCount ?? 0),
          questionCount: Number(course.question_count ?? course.questionCount ?? 0),
        }));

        const primaryCourseSlug = courses[0]?.slug ?? 'calc2';

        let topicCount = 0;
        try {
          const topicRes = await apiGet<{ topics: unknown[] }>(`/api/courses/${primaryCourseSlug}/topics`);
          topicCount = topicRes.topics?.length ?? 0;
        } catch {
          topicCount = 0;
        }

        const techniquesMastered = (techniqueRes.techniques ?? []).filter(
          (item) => Number(item.mastery_status) === 1
        ).length;

        const progress = createStudyProgressSnapshot({
          courseSlug: primaryCourseSlug,
          topicBriefingsTotal: topicCount,
          techniquesMastered,
          midtermsGenerated: statsRes.midterms_generated ?? 0,
          questionsAnswered: statsRes.questions_viewed ?? 0,
        });

        setState({
          loading: false,
          error: null,
          user: meRes.user,
          courses,
          progress,
        });
      } catch (error) {
        console.error('Dashboard load failed:', error);
        setState((prev) => ({
          ...prev,
          loading: false,
          error: 'Unable to load dashboard right now.',
        }));
      }
    };

    void load();
  }, []);

  const readinessItems = useMemo(() => {
    if (!state.progress) return [];
    return [
      {
        id: 'topics',
        label: 'Read all topic briefings',
        complete: state.progress.topicBriefingsCompleted,
        meta: `${state.progress.topicBriefingsRead}/${state.progress.topicBriefingsTotal}`,
      },
      {
        id: 'techniques',
        label: 'Complete all techniques',
        complete: state.progress.techniquesCompleted,
        meta: `${state.progress.techniquesMastered}/${state.progress.techniquesTotal}`,
      },
      {
        id: 'patterns',
        label: 'Complete all patterns',
        complete: state.progress.patternsCompleted,
        meta: `${state.progress.patternsMastered}/${state.progress.patternsTotal}`,
      },
      {
        id: 'midterm',
        label: 'Complete at least one midterm',
        complete: state.progress.hasMidtermGenerated,
        meta: `${state.progress.midtermsGenerated} generated`,
      },
      {
        id: 'analysis',
        label: 'Complete midterm analysis module',
        complete: state.progress.midtermAnalysisCompleted,
        meta: `${state.progress.midtermReview.attemptedQuestions}/${state.progress.midtermReview.totalQuestions} quiz`,
      },
    ];
  }, [state.progress]);

  const primaryCourse = state.courses[0];
  const userPlan = state.user?.plan ?? 'free';
  const hasUnlimited = userPlan === 'unlimited';

  if (state.loading) {
    return (
      <div className="min-h-screen bg-paper-cream">
        <Navbar plan="free" userName="" />
        <main className="px-4 sm:px-8 lg:px-[8vw] py-12">
          <div className="index-card p-8 animate-pulse h-40" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream paper-texture">
      <Navbar plan={userPlan} userName={state.user?.name ?? state.user?.email} />

      <main className="px-4 sm:px-8 lg:px-[8vw] py-10 space-y-10">
        {/* Header Section */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <article className="index-card p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                  Dashboard
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl text-ink-black">Study Desk</h1>
              </div>
              <span className="date-stamp">ARKIVED</span>
            </div>
            <p className="font-sans text-pencil-gray max-w-2xl">
              Track course readiness with clear milestones: briefings, techniques, patterns, midterm drills, and
              review analysis.
            </p>

            {state.error && <p className="mt-4 font-sans text-sm text-stamp-red">{state.error}</p>}

            {/* Plan Status Bar */}
            <div className="mt-6 border border-pencil-gray/20 bg-paper-aged px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-2">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Current Plan</p>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-blueprint-navy">{userPlan}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">Access Level</p>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-blueprint-navy">
                  {hasUnlimited ? 'Full Archive' : userPlan === 'starter' ? 'Extended' : 'Essential'}
                </p>
              </div>
              {!hasUnlimited && (
                <Link
                  to="/upgrade"
                  className="ml-auto inline-flex items-center gap-1.5 font-condensed text-[10px] uppercase tracking-widest text-stamp-red hover:text-stamp-red/80 transition-colors"
                >
                  <Zap className="w-3 h-3" />
                  Upgrade
                </Link>
              )}
            </div>
          </article>
        </motion.section>

        {/* MTH240 Hero Card */}
        {primaryCourse && (
          <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
            <article className="index-card p-6 sm:p-8 border-blueprint-navy/20">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blueprint-navy">
                      {toCourseCode(primaryCourse)}
                    </p>
                    <span className="date-stamp">Live</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-ink-black">{primaryCourse.name}</h2>
                  <p className="font-sans text-pencil-gray mt-1">{primaryCourse.description}</p>
                </div>
                <div className="w-12 h-12 border border-blueprint-navy/30 bg-blueprint-navy/10 flex items-center justify-center shrink-0">
                  <Library className="w-6 h-6 text-blueprint-navy" />
                </div>
              </div>

              {/* Stats Grid */}
              {state.progress && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                  <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                      Questions
                    </p>
                    <p className="font-serif text-2xl text-ink-black">{state.progress.questionsAnswered}</p>
                    <p className="font-mono text-[10px] text-pencil-gray/70 mt-1">
                      {primaryCourse.questionCount} available
                    </p>
                  </div>
                  <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                      Techniques
                    </p>
                    <p className="font-serif text-2xl text-ink-black">
                      {state.progress.techniquesMastered}/{state.progress.techniquesTotal}
                    </p>
                    <p className="font-mono text-[10px] text-pencil-gray/70 mt-1">
                      {state.progress.techniquesCompleted ? 'Complete' : 'In Progress'}
                    </p>
                  </div>
                  <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                      Patterns
                    </p>
                    <p className="font-serif text-2xl text-ink-black">
                      {state.progress.patternsMastered}/{state.progress.patternsTotal}
                    </p>
                    <p className="font-mono text-[10px] text-pencil-gray/70 mt-1">
                      {state.progress.patternsCompleted ? 'Complete' : 'In Progress'}
                    </p>
                  </div>
                  <div className="border border-pencil-gray/15 bg-paper-aged px-4 py-3">
                    <p className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                      Readiness
                    </p>
                    <p className="font-serif text-2xl text-ink-black">{state.progress.completionPercent}%</p>
                    <p className="font-mono text-[10px] text-pencil-gray/70 mt-1">
                      {state.progress.completionPercent >= 80 ? 'Midterm Ready' : 'Building'}
                    </p>
                  </div>
                </div>
              )}

              {/* CTA Button */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  to={`/course/${primaryCourse.slug}`}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 border border-blueprint-navy bg-blueprint-navy text-paper-cream hover:bg-ink-black transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="font-condensed text-xs uppercase tracking-widest">Start Study Session</span>
                </Link>
                <Link
                  to={`/course/${primaryCourse.slug}/archive`}
                  className="flex items-center justify-center gap-2 px-6 py-4 border border-pencil-gray/25 hover:border-blueprint-navy/40 hover:text-blueprint-navy transition-colors"
                >
                  <span className="font-condensed text-xs uppercase tracking-widest">Browse Archive</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Quick Links */}
              <div className="mt-4 pt-4 border-t border-pencil-gray/10 flex flex-wrap gap-x-6 gap-y-2">
                <Link
                  to={`/course/${primaryCourse.slug}/techniques`}
                  className="font-sans text-sm text-pencil-gray hover:text-blueprint-navy transition-colors"
                >
                  Technique Mastery →
                </Link>
                <Link
                  to={`/course/${primaryCourse.slug}/patterns`}
                  className="font-sans text-sm text-pencil-gray hover:text-blueprint-navy transition-colors"
                >
                  Pattern Workbench →
                </Link>
                <Link
                  to={`/course/${primaryCourse.slug}/midterm`}
                  className="font-sans text-sm text-pencil-gray hover:text-blueprint-navy transition-colors"
                >
                  Midterm Generator →
                </Link>
              </div>
            </article>
          </motion.section>
        )}

        {/* Quick Actions + Study Streak */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <article className="index-card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                  Quick Access
                </p>
                <Sparkles className="w-4 h-4 text-blueprint-navy/70" />
              </div>
              <div className="space-y-2">
                <Link
                  to={primaryCourse ? `/course/${primaryCourse.slug}/archive` : '/dashboard'}
                  className="group flex items-center justify-between border border-pencil-gray/15 bg-paper-aged hover:bg-paper-cream px-4 py-3 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <FolderArchive className="w-4 h-4 text-blueprint-navy" />
                    Browse Archive
                  </span>
                  <ArrowRight className="w-4 h-4 text-pencil-gray transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to={primaryCourse ? `/course/${primaryCourse.slug}/patterns` : '/dashboard'}
                  className="group flex items-center justify-between border border-pencil-gray/15 bg-paper-aged hover:bg-paper-cream px-4 py-3 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <Zap className="w-4 h-4 text-blueprint-navy" />
                    Pattern Workbench
                  </span>
                  <ArrowRight className="w-4 h-4 text-pencil-gray transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to={primaryCourse ? `/course/${primaryCourse.slug}/midterm` : '/dashboard'}
                  className="group flex items-center justify-between border border-pencil-gray/15 bg-paper-aged hover:bg-paper-cream px-4 py-3 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <BookMarked className="w-4 h-4 text-blueprint-navy" />
                    Midterm Generator
                  </span>
                  <ArrowRight className="w-4 h-4 text-pencil-gray transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to={primaryCourse ? `/course/${primaryCourse.slug}/techniques` : '/dashboard'}
                  className="group flex items-center justify-between border border-pencil-gray/15 bg-paper-aged hover:bg-paper-cream px-4 py-3 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 font-sans text-sm text-ink-black">
                    <GraduationCap className="w-4 h-4 text-blueprint-navy" />
                    Technique Mastery
                  </span>
                  <ArrowRight className="w-4 h-4 text-pencil-gray transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>

            <article className="index-card p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                  Study Streak
                </p>
                <Clock3 className="w-4 h-4 text-blueprint-navy/70" />
              </div>
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 h-3 bg-paper-cream border border-pencil-gray/20 overflow-hidden">
                  <motion.div
                    className="h-full bg-blueprint-navy"
                    initial={{ width: 0 }}
                    animate={{ width: '40%' }}
                    transition={{ duration: 0.6, ease: EASING.entrance }}
                  />
                </div>
                <span className="font-mono text-sm text-blueprint-navy">12 days</span>
              </div>
              <p className="font-sans text-sm text-pencil-gray">
                Next milestone: <span className="text-ink-black font-medium">15 days</span> for consistency bonus
              </p>
              <div className="mt-4 pt-4 border-t border-pencil-gray/10">
                <div className="flex items-center gap-2 text-pencil-gray">
                  <CircleCheck className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-sans text-sm">Session completed today</span>
                </div>
              </div>
            </article>
          </div>
        </motion.section>

        {/* Coming Soon Courses */}
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-ink-black">Coming Soon</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil-gray/70">
              Notify when live
            </span>
          </div>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            initial="hidden"
            animate="visible"
            variants={listVariants}
          >
            {upcomingCourses.map((course) => (
              <motion.article key={course.id} variants={cardVariants}>
                <div className="h-full border border-pencil-gray/20 bg-paper-cream p-5 opacity-90">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 border border-pencil-gray/25 bg-paper-aged flex items-center justify-center">
                      <Rocket className="w-5 h-5 text-pencil-gray" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stamp-red border border-stamp-red/30 px-2 py-1">
                      Coming Soon
                    </span>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-pencil-gray mb-1">
                    {course.code}
                  </p>
                  <h3 className="font-serif text-xl text-ink-black">{course.title}</h3>
                  <p className="mt-2 font-sans text-sm text-pencil-gray">{course.note}</p>
                  <button className="mt-4 w-full py-2 border border-pencil-gray/20 text-pencil-gray font-condensed text-[10px] uppercase tracking-widest hover:border-blueprint-navy/30 hover:text-blueprint-navy transition-colors">
                    Notify Me
                  </button>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </motion.section>

        {/* Exam Readiness Tracker */}
        {state.progress && (
          <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
            <article className="index-card p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-serif text-2xl text-ink-black">Exam Readiness Tracker</h2>
                  <p className="font-sans text-sm text-pencil-gray mt-1">
                    Complete all five checkpoints to unlock full midterm readiness.
                  </p>
                </div>
                <div className="text-left lg:text-right">
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-pencil-gray/70">Overall Completion</p>
                  <p className="font-serif text-3xl text-ink-black">{state.progress.completionPercent}%</p>
                </div>
              </div>

              <div className="h-2 bg-paper-cream border border-pencil-gray/20 overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-blueprint-navy"
                  initial={{ width: 0 }}
                  animate={{ width: `${state.progress.completionPercent}%` }}
                  transition={{ duration: 0.6, ease: EASING.entrance }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                {readinessItems.map((item) => (
                  <div key={item.id} className="border border-pencil-gray/15 bg-paper-aged p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {item.complete ? (
                        <CircleCheck className="w-4 h-4 text-blueprint-navy" />
                      ) : (
                        <CircleDashed className="w-4 h-4 text-pencil-gray" />
                      )}
                      <span className="font-condensed text-[10px] uppercase tracking-[0.14em] text-pencil-gray/80">
                        {item.complete ? 'Complete' : 'In Progress'}
                      </span>
                    </div>
                    <p className="font-sans text-sm text-ink-black leading-tight min-h-10">{item.label}</p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blueprint-navy mt-2">
                      {item.meta}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </motion.section>
        )}
      </main>
    </div>
  );
}
