import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookMarked,
  CircleCheck,
  CircleDashed,
  Clock3,
  FolderArchive,
  GraduationCap,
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

interface CreditBalance {
  readonly credits: number;
  readonly plan: 'free' | 'starter' | 'unlimited';
}

interface UserStats {
  readonly midterms_generated: number;
}

interface TechniqueRecord {
  readonly mastery_status: number;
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
  readonly balance: CreditBalance | null;
  readonly courses: readonly Course[];
  readonly progress: StudyProgressSnapshot | null;
}

const initialState: DashboardState = {
  loading: true,
  error: null,
  user: null,
  balance: null,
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
        const [meRes, balanceRes, statsRes, courseRes, techniqueRes] = await Promise.all([
          apiGet<{ user: UserResponse }>('/api/auth/me'),
          apiGet<CreditBalance>('/api/credits/balance'),
          apiGet<UserStats>('/api/user/stats'),
          apiGet<{ courses: any[] }>('/api/courses'),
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
          const topicRes = await apiGet<{ topics: any[] }>(`/api/courses/${primaryCourseSlug}/topics`);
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
        });

        setState({
          loading: false,
          error: null,
          user: meRes.user,
          balance: balanceRes,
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

  if (state.loading) {
    return (
      <div className="min-h-screen bg-paper-cream">
        <Navbar credits={0} plan="free" userName="" />
        <main className="px-4 sm:px-8 lg:px-[8vw] py-12">
          <div className="index-card p-8 animate-pulse h-40" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper-cream paper-texture">
      <Navbar
        credits={state.balance?.credits ?? 0}
        plan={state.balance?.plan}
        userName={state.user?.name ?? state.user?.email}
      />

      <main className="px-4 sm:px-8 lg:px-[8vw] py-10 space-y-10">
        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-6">
            <article className="index-card p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                    Dashboard
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl text-ink-black">
                    Study Desk
                  </h1>
                </div>
                <span className="date-stamp">ARKIVED</span>
              </div>
              <p className="font-sans text-pencil-gray max-w-2xl">
                Track course readiness with clear milestones: briefings, techniques, patterns, midterm drills,
                and review analysis.
              </p>

              {state.error && (
                <p className="mt-4 font-sans text-sm text-stamp-red">{state.error}</p>
              )}
            </article>

            <article className="index-card p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <p className="font-condensed text-[11px] uppercase tracking-[0.16em] text-blueprint-navy/75">
                  Quick Actions
                </p>
                <Sparkles className="w-4 h-4 text-blueprint-navy/70" />
              </div>
              <div className="space-y-3">
                <Link
                  to="/upgrade"
                  className="group flex items-center justify-between border border-stamp-red/30 bg-stamp-red/10 hover:bg-stamp-red hover:text-paper-cream transition-colors px-4 py-3"
                >
                  <span className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest">
                    <Zap className="w-4 h-4" />
                    Upgrade Plan
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/profile"
                  className="group flex items-center justify-between border border-blueprint-navy/25 bg-blueprint-navy/10 hover:bg-blueprint-navy/20 transition-colors px-4 py-3"
                >
                  <span className="inline-flex items-center gap-2 font-condensed text-xs uppercase tracking-widest text-blueprint-navy">
                    <BookMarked className="w-4 h-4" />
                    View Progress
                  </span>
                  <ArrowRight className="w-4 h-4 text-blueprint-navy transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </article>
          </div>
        </motion.section>

        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-2xl text-ink-black">Course Desk</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-pencil-gray/70">
              Active + Coming Soon
            </span>
          </div>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
            initial="hidden"
            animate="visible"
            variants={listVariants}
          >
            {state.courses.map((course) => (
              <motion.article key={course.id} variants={cardVariants}>
                <Link
                  to={`/course/${course.slug}`}
                  className="group block h-full border border-pencil-gray/20 bg-paper-aged p-5 hover:border-blueprint-navy/40 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 border border-blueprint-navy/30 bg-blueprint-navy/10 flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-blueprint-navy" />
                    </div>
                    <span className="date-stamp">Live</span>
                  </div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-pencil-gray mb-1">
                    {toCourseCode(course)}
                  </p>
                  <h3 className="font-serif text-xl text-ink-black group-hover:text-blueprint-navy transition-colors">
                    {course.name}
                  </h3>
                  <p className="mt-2 font-sans text-sm text-pencil-gray">{course.description}</p>
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-pencil-gray/80">
                    {course.examCount} exams • {course.questionCount} questions
                  </p>
                </Link>
              </motion.article>
            ))}

            {upcomingCourses.map((course) => (
              <motion.article key={course.id} variants={cardVariants}>
                <div className="h-full border border-pencil-gray/20 bg-paper-cream p-5 opacity-95">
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
                </div>
              </motion.article>
            ))}
          </motion.div>
        </motion.section>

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
                  <p className="font-serif text-3xl text-ink-black">
                    {state.progress.completionPercent}%
                  </p>
                </div>
              </div>

              <div className="h-2 bg-paper-cream border border-pencil-gray/20 overflow-hidden mb-6">
                <motion.div
                  className="h-full bg-blueprint-navy"
                  initial={{ width: 0 }}
                  animate={{ width: `${state.progress.completionPercent}%` }}
                  transition={{ duration: 0.28, ease: EASING.entrance }}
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
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-blueprint-navy mt-2">{item.meta}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-2 text-pencil-gray">
                <Clock3 className="w-4 h-4" />
                <p className="font-sans text-sm">
                  Goals complete: {state.progress.goalsCompleted}/{state.progress.goalsTotal}
                </p>
              </div>
            </article>
          </motion.section>
        )}

        <motion.section initial="hidden" animate="visible" variants={sectionVariants}>
          <div className="border border-blueprint-navy/20 bg-blueprint-navy/7 p-4 sm:p-5 flex items-start gap-3">
            <FolderArchive className="w-5 h-5 text-blueprint-navy mt-0.5" />
            <p className="font-sans text-sm text-ink-black leading-relaxed">
              Keep your momentum by running one midterm session after every technique block. That keeps pattern recall
              and timing accuracy aligned.
            </p>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
