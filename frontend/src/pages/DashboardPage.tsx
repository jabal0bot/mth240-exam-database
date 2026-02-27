import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookMarked,
  CircleCheck,
  CircleDashed,
  FolderArchive,
  GraduationCap,
  Library,
  Zap,
  Lock,
  ArrowRight,
  FileText,
  Target,
  Flame,
  Copy,
  Gift,
  Users,
} from 'lucide-react';
import { apiGet } from '../lib/api';
import { Logo } from '../components/Logo';
import DashboardNavbar from '../components/DashboardNavbar';
import { createStudyProgressSnapshot, type StudyProgressSnapshot } from '../lib/studyProgress';
import { SECTION_METADATA } from '../data/techniqueMetadata';

interface UserResponse {
  readonly id: string;
  readonly email: string;
  readonly name?: string;
  readonly plan: 'free' | 'starter' | 'unlimited';
  readonly credits: number;
  readonly created_at: string;
  readonly is_admin?: boolean;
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
  readonly isAvailable: boolean;
  readonly ref: string;
}

interface DashboardState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly user: UserResponse | null;
  readonly courses: readonly Course[];
  readonly progress: StudyProgressSnapshot | null;
}

interface ActivityItem {
  readonly id: string;
  readonly type: 'question' | 'briefing' | 'midterm' | 'pattern' | 'mastery';
  readonly title: string;
  readonly subtitle: string;
  readonly timestamp: string;
  readonly isRecent: boolean;
}

interface StreakData {
  readonly currentStreak: number;
  readonly longestStreak: number;
  readonly lastActiveDate: string | null;
  readonly streakGoal: number;
  readonly reward: string;
}

const initialState: DashboardState = {
  loading: true,
  error: null,
  user: null,
  courses: [],
  progress: null,
};

// Hardcoded coming soon courses
const upcomingCourses: Course[] = [
  {
    id: 'physics-waves-fields',
    slug: 'pcs125',
    name: 'PCS125',
    description: 'Physics Waves & Fields',
    examCount: 0,
    questionCount: 0,
    isAvailable: false,
    ref: 'PCS-125-A',
  },
  {
    id: 'engineering-economics',
    slug: 'ecn801',
    name: 'ECN801',
    description: 'Engineering Economics',
    examCount: 0,
    questionCount: 0,
    isAvailable: false,
    ref: 'ECN-801-A',
  },
];


// Get last viewed topic from localStorage
const getLastViewedTopic = (courseSlug: string): { id: string; name: string; sectionNum: string } | null => {
  if (typeof window === 'undefined') return null;
  try {
    const key = `arkived:last-topic:${courseSlug}`;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as { id: string; name: string; sectionNum: string };
  } catch {
    return null;
  }
};

// Get study streak from localStorage
const getStudyStreak = (): StreakData => {
  if (typeof window === 'undefined') {
    return { currentStreak: 0, longestStreak: 0, lastActiveDate: null, streakGoal: 7, reward: 'Bonus credits' };
  }
  try {
    const raw = localStorage.getItem('arkived:study-streak');
    if (raw) {
      return JSON.parse(raw) as StreakData;
    }
  } catch {
    // Fall through to default
  }
  return { currentStreak: 0, longestStreak: 0, lastActiveDate: null, streakGoal: 7, reward: '+5 bonus credits' };
};

// Update study streak
const updateStudyStreak = (): StreakData => {
  const today = new Date().toISOString().split('T')[0];
  const current = getStudyStreak();

  if (current.lastActiveDate === today) {
    return current;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  let newStreak = 1;
  if (current.lastActiveDate === yesterdayStr) {
    newStreak = current.currentStreak + 1;
  }

  const updated: StreakData = {
    currentStreak: newStreak,
    longestStreak: Math.max(newStreak, current.longestStreak),
    lastActiveDate: today,
    streakGoal: 7,
    reward: newStreak >= 7 ? '+10 bonus credits' : '+5 bonus credits',
  };

  localStorage.setItem('arkived:study-streak', JSON.stringify(updated));
  return updated;
};

// Generate activity log from localStorage
const generateActivityLog = (courseSlug: string): ActivityItem[] => {
  if (typeof window === 'undefined') return [];

  const activities: ActivityItem[] = [];

  // Get last viewed questions
  try {
    const questionsKey = `arkived:viewed-questions:${courseSlug}`;
    const questionsRaw = localStorage.getItem(questionsKey);
    if (questionsRaw) {
      const questions = JSON.parse(questionsRaw) as Array<{ id: string; timestamp: number }>;
      const recent = questions.slice(-2).reverse();
      recent.forEach((q, i) => {
        activities.push({
          id: `q-${q.id}`,
          type: 'question',
          title: 'Practiced Exam Question',
          subtitle: `Question from archive`,
          timestamp: i === 0 ? 'Today' : 'Yesterday',
          isRecent: i === 0,
        });
      });
    }
  } catch {
    // Ignore
  }

  // Get topic briefings viewed
  try {
    const briefingsKey = `arkived:topic-briefings:v1:${courseSlug}`;
    const briefingsRaw = localStorage.getItem(briefingsKey);
    if (briefingsRaw) {
      const briefings = JSON.parse(briefingsRaw) as string[];
      const lastBriefing = briefings[briefings.length - 1];
      if (lastBriefing) {
        const section = Object.values(SECTION_METADATA).find(s => s.id === lastBriefing);
        activities.push({
          id: `b-${lastBriefing}`,
          type: 'briefing',
          title: 'Reviewed Topic Briefing',
          subtitle: section?.name || 'Study material',
          timestamp: briefings.length === 1 ? 'Today' : 'Recently',
          isRecent: false,
        });
      }
    }
  } catch {
    // Ignore
  }

  // Get midterm activity
  try {
    const midtermKey = `arkived:midterm-progress:${courseSlug}`;
    const midtermRaw = localStorage.getItem(midtermKey);
    if (midtermRaw) {
      const midterm = JSON.parse(midtermRaw) as { updatedAt?: number };
      if (midterm.updatedAt) {
        const daysAgo = Math.floor((Date.now() - midterm.updatedAt) / (1000 * 60 * 60 * 24));
        activities.push({
          id: `m-${midtermRaw.slice(-20)}`,
          type: 'midterm',
          title: 'Completed Midterm Session',
          subtitle: 'Practice exam generated',
          timestamp: daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo} days ago`,
          isRecent: daysAgo === 0,
        });
      }
    }
  } catch {
    // Ignore
  }

  // Sort by recency and take top 3
  return activities.slice(0, 3);
};

const isValidIdentifier = (value: unknown): value is string | number => {
  if (value === null || value === undefined) return false;
  const normalized = String(value).trim().toLowerCase();
  return normalized !== '' && normalized !== 'undefined' && normalized !== 'null';
};

const normalizeCourseRecord = (course: CourseApiRecord): Course | null => {
  const rawId = course.id ?? course.slug;
  const rawSlug = course.slug ?? course.id;
  if (!isValidIdentifier(rawId) || !isValidIdentifier(rawSlug)) return null;

  return {
    id: String(rawId),
    slug: String(rawSlug),
    name: String(course.name ?? 'Course'),
    description: String(course.description ?? 'Exam practice archive'),
    examCount: Number(course.exam_count ?? course.examCount ?? 0),
    questionCount: Number(course.question_count ?? course.questionCount ?? 0),
    isAvailable: true,
    ref: 'MATH-202-B',
  };
};

const pickPrimaryCourse = (courses: readonly Course[]): Course | null => {
  return courses.find((course) => course.id === 'calc2' || course.slug === 'calc2') ?? courses[0] ?? null;
};

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.32, ease: [0.25, 0.1, 0.25, 1] as const },
  },
};

// Maintenance Overlay Component
const MaintenanceOverlay: React.FC<{ courseName: string; courseRef: string }> = ({
  courseName,
  courseRef,
}) => {
  const courseData: Record<string, { title: string; subtitle: string }> = {
    PCS125: { title: 'PCS125: WAVES AND FIELDS', subtitle: 'Physics Archive' },
    ECN801: { title: 'ECN801: ENGINEERING ECONOMICS', subtitle: 'Economic Analysis' },
  };
  const data = courseData[courseName] || { title: courseName.toUpperCase(), subtitle: '' };

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col items-center justify-center text-center"
      style={{
        background: 'rgba(248, 243, 232, 0.65)',
        backdropFilter: 'blur(1.5px)',
      }}
    >
      <div className="stamp-maintenance mb-10 animate-float-stamp">
        ARCHIVE UNDER
        <br />
        MAINTENANCE
      </div>
      <div
        className="max-w-xl w-full p-10 shadow-lg relative"
        style={{
          backgroundColor: '#F8F3E8',
          border: '1px solid #1B2233',
        }}
      >
        <div
          className="absolute -top-1 -left-1 w-4 h-4 border-t border-l"
          style={{ borderColor: '#1B2233' }}
        ></div>
        <div
          className="absolute -top-1 -right-1 w-4 h-4 border-t border-r"
          style={{ borderColor: '#1B2233' }}
        ></div>
        <div
          className="absolute -bottom-1 -left-1 w-4 h-4 border-b border-l"
          style={{ borderColor: '#1B2233' }}
        ></div>
        <div
          className="absolute -bottom-1 -right-1 w-4 h-4 border-b border-r"
          style={{ borderColor: '#1B2233' }}
        ></div>
        <p className="font-mono text-xs mb-3 tracking-wider" style={{ color: '#5A657A' }}>
          {courseRef}
        </p>
        <h2 className="font-serif font-bold text-xl mb-1 tracking-tight" style={{ color: '#1B2233' }}>
          {data.title}
        </h2>
        {data.subtitle && (
          <p className="font-sans text-sm mb-4" style={{ color: '#5A657A' }}>
            {data.subtitle}
          </p>
        )}
        <div className="h-px w-20 mx-auto mb-4" style={{ backgroundColor: '#D9B45A' }}></div>
        <p
          className="font-sans uppercase tracking-widest text-xs font-medium leading-relaxed"
          style={{ color: '#5A657A' }}
        >
          Digitization in progress.
          <br />
          Access restricted until archival review is complete.
        </p>
      </div>
    </div>
  );
};

// Locked Content Component
const LockedContent: React.FC<{ courseName: string }> = ({ courseName }) => (
  <>
    <div className="lg:col-span-7 flex flex-col gap-10 opacity-30 pointer-events-none select-none">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
          <h2 className="text-base font-serif font-bold text-ink-black">Current Module</h2>
          <span className="text-xs font-mono text-pencil-gray">
            REF: {courseName === 'PCS125' ? 'PCS-125-A' : 'EC-801-A'}
          </span>
        </div>
        <div className="relative bg-paper-aged border border-pencil-gray p-6">
          <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
            <div className="w-full md:w-32 h-32 bg-paper-cream border border-pencil-gray flex items-center justify-center shrink-0">
              <span className="text-5xl text-pencil-gray/20">
                {courseName === 'PCS125' ? '🔬' : '📊'}
              </span>
            </div>
            <div className="flex-grow">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-2 py-0.5 border border-pencil-gray text-pencil-gray text-xs font-bold font-sans uppercase">
                  {courseName === 'PCS125' ? 'Unit 1' : 'Module 1'}
                </span>
              </div>
              <h3 className="text-3xl font-serif font-bold text-ink-black mb-2">
                {courseName === 'PCS125' ? 'Waves & Modern Physics' : 'Economic Principles'}
              </h3>
              <div className="h-1 w-24 bg-gold-stamp mb-4"></div>
              <p className="text-pencil-gray text-sm font-sans mb-6 max-w-md leading-relaxed">
                {courseName === 'PCS125'
                  ? 'Study of wave phenomena and introductory modern physics concepts.'
                  : 'Economic analysis principles for engineering decision-making and project evaluation.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
    <div className="lg:col-span-5 flex flex-col gap-10">
      <section>
        <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
          <h2 className="text-base font-serif font-bold text-ink-black">Asset Status</h2>
          <span className="text-xs font-mono text-pencil-gray">STORAGE</span>
        </div>
        <div className="bg-paper-aged border border-pencil-gray p-8 shadow-sm overflow-hidden flex flex-col items-center justify-center text-center h-[320px] relative group cursor-pointer">
          <div className="absolute top-4 left-4 text-[10px] font-mono text-pencil-gray/40 border border-pencil-gray/20 px-1">
            ARCHIVE REF: 092A
          </div>
          <div className="absolute bottom-4 right-4 text-[10px] font-mono text-pencil-gray/40 border border-pencil-gray/20 px-1">
            SCALE 1:5
          </div>
          <Library className="w-24 h-24 text-pencil-gray mb-4 opacity-40" />
          <div className="space-y-2 relative z-10">
            <h3 className="font-serif font-bold text-lg text-ink-black">Pending Digitization</h3>
            <p className="text-xs font-mono text-pencil-gray">ESTIMATED COMPLETION: TBD</p>
          </div>
        </div>
      </section>
    </div>
  </>
);

interface TodoItem {
  id: string;
  label: string;
  time: string;
  checked: boolean;
  highlight?: boolean;
  urgent?: boolean;
}

const defaultTodos: TodoItem[] = [
  { id: '1', label: 'Review Integration by Parts briefing', time: '15m', checked: false },
  { id: '2', label: 'Practice 3 questions from archive', time: '30m', checked: false },
  { id: '3', label: 'Complete Pattern Workbench exercise', time: 'DONE', checked: true, highlight: true },
  { id: '4', label: 'Generate practice midterm', time: 'URGENT', checked: false, urgent: true },
];

export default function DashboardPage() {
  const [state, setState] = useState<DashboardState>(initialState);
  const [activeCourseId, setActiveCourseId] = useState<string>('calc2');
  const [todos, setTodos] = useState<TodoItem[]>(defaultTodos);
  const [newTodoLabel, setNewTodoLabel] = useState('');
  const [isAddingTodo, setIsAddingTodo] = useState(false);
  const [streak, setStreak] = useState<StreakData>(getStudyStreak());
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [lastTopic, setLastTopic] = useState<{ id: string; name: string; sectionNum: string } | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralLink, setReferralLink] = useState('');
  const [referralStats, setReferralStats] = useState<{ count: number; totalCredits: number }>({ count: 0, totalCredits: 0 });
  const [copiedCode, setCopiedCode] = useState(false);

  // Load todos from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('arkived-dashboard-todos');
    if (savedTodos) {
      try {
        const parsed = JSON.parse(savedTodos);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTodos(parsed);
        }
      } catch {
        // Fallback to defaults if parsing fails
      }
    }
  }, []);

  // Save todos to localStorage when they change
  useEffect(() => {
    localStorage.setItem('arkived-dashboard-todos', JSON.stringify(todos));
  }, [todos]);

  // Update streak on mount
  useEffect(() => {
    const updated = updateStudyStreak();
    setStreak(updated);
  }, []);

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? { ...todo, checked: !todo.checked, time: !todo.checked ? 'DONE' : todo.time === 'DONE' ? '' : todo.time }
          : todo
      )
    );
  };

  const addTodo = () => {
    if (!newTodoLabel.trim()) return;
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      label: newTodoLabel.trim(),
      time: '',
      checked: false,
    };
    setTodos((prev) => [...prev, newTodo]);
    setNewTodoLabel('');
    setIsAddingTodo(false);
  };

  const copyReferralCode = () => {
    if (referralLink) {
      navigator.clipboard.writeText(referralLink);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  useEffect(() => {
    const load = async () => {
      const coursesResult = await apiGet<{ courses: CourseApiRecord[] }>('/api/courses').catch(() => ({
        courses: [],
      }));
      const normalizedCourses = (coursesResult.courses ?? [])
        .map(normalizeCourseRecord)
        .filter((course): course is Course => Boolean(course));

      // Add hardcoded upcoming courses
      const allCourses = [...normalizedCourses, ...upcomingCourses];

      const primaryCourse = pickPrimaryCourse(normalizedCourses);

      // Get last viewed topic
      if (primaryCourse) {
        const last = getLastViewedTopic(primaryCourse.slug);
        setLastTopic(last);
        // Generate activity log
        setActivities(generateActivityLog(primaryCourse.slug));
      }

      const [meResult, statsResult, techniquesResult, referralResult] = await Promise.allSettled([
        apiGet<{ user: UserResponse }>('/api/auth/me'),
        apiGet<UserStats>('/api/user/stats'),
        apiGet<{ techniques: TechniqueRecord[] }>('/api/user/technique-mastery'),
        apiGet<{ referral_code: string; referral_link?: string; referrals_count: number; total_credits_earned: number }>('/api/user/referral-code').catch(() => ({ referral_code: '', referral_link: '', referrals_count: 0, total_credits_earned: 0 })),
      ]);

      let topicCount = 0;
      if (primaryCourse) {
        try {
          const topicRes = await apiGet<{ topics: unknown[] }>(`/api/courses/${primaryCourse.slug}/topics`);
          topicCount = topicRes.topics?.length ?? 0;
        } catch {
          topicCount = 0;
        }
      }

      const user = meResult.status === 'fulfilled' ? meResult.value.user : null;
      const stats = statsResult.status === 'fulfilled'
        ? statsResult.value
        : { midterms_generated: 0, questions_viewed: 0 };
      const techniques = techniquesResult.status === 'fulfilled'
        ? techniquesResult.value.techniques ?? []
        : [];
      const techniquesMastered = techniques.filter((item) => Number(item.mastery_status) === 1).length;

      const progress = createStudyProgressSnapshot({
        courseSlug: primaryCourse?.slug ?? 'unknown',
        topicBriefingsTotal: topicCount,
        techniquesMastered,
        midtermsGenerated: stats.midterms_generated ?? 0,
        questionsAnswered: stats.questions_viewed ?? 0,
      });

      const hasPartialFailure = [meResult, statsResult, techniquesResult].some((result) => result.status === 'rejected');
      if (hasPartialFailure) {
        console.error('Dashboard loaded with partial data', {
          me: meResult.status,
          stats: statsResult.status,
          techniques: techniquesResult.status,
        });
      }

      setState({
        loading: false,
        error: hasPartialFailure ? 'Some dashboard metrics are temporarily unavailable.' : null,
        user,
        courses: allCourses,
        progress,
      });

      // Set referral info
      if (referralResult.status === 'fulfilled' && referralResult.value.referral_code) {
        setReferralCode(referralResult.value.referral_code);
        const fallbackLink = `${window.location.origin}/signup?ref=${encodeURIComponent(referralResult.value.referral_code)}`;
        setReferralLink(referralResult.value.referral_link || fallbackLink);
        setReferralStats({
          count: referralResult.value.referrals_count,
          totalCredits: referralResult.value.total_credits_earned,
        });
      }
    };

    void load();
  }, []);

  const activeCourse = state.courses.find((c) => c.id === activeCourseId) || state.courses[0];
  const isActiveAvailable = activeCourse?.isAvailable ?? false;

  const primaryCourse = pickPrimaryCourse(state.courses.filter((c) => c.isAvailable));
  const courseHomePath = primaryCourse
    ? `/course/${primaryCourse.slug}`
    : '/dashboard';
  const archivePath = (mode: 'technique' | 'patterns' | 'exam' | 'library') =>
    primaryCourse
      ? `/course/${primaryCourse.slug}/archive?mode=${mode}`
      : '/dashboard';

  // Get continue path based on last viewed topic
  const continuePath = useMemo(() => {
    if (lastTopic && primaryCourse) {
      return `/course/${primaryCourse.slug}/analysis/${lastTopic.id}`;
    }
    return courseHomePath;
  }, [lastTopic, primaryCourse, courseHomePath]);

  // Calculate progress as average of performance ledger
  const ledgerProgress = useMemo(() => {
    if (!state.progress) return 0;
    const items = [
      state.progress.topicBriefingsTotal > 0
        ? state.progress.topicBriefingsRead / state.progress.topicBriefingsTotal
        : 0,
      state.progress.techniquesTotal > 0
        ? state.progress.techniquesMastered / state.progress.techniquesTotal
        : 0,
      state.progress.patternsTotal > 0
        ? state.progress.patternsMastered / state.progress.patternsTotal
        : 0,
      state.progress.hasMidtermGenerated ? 1 : 0,
      state.progress.midtermReview.totalQuestions > 0
        ? state.progress.midtermReview.attemptedQuestions / state.progress.midtermReview.totalQuestions
        : 0,
    ];
    return Math.round((items.reduce((a, b) => a + b, 0) / items.length) * 100);
  }, [state.progress]);

  const readinessItems = useMemo(() => {
    if (!state.progress) return [];
    return [
      {
        id: 'topics',
        label: 'Read all topic briefings',
        complete: state.progress.topicBriefingsCompleted,
        meta: `${state.progress.topicBriefingsRead}/${state.progress.topicBriefingsTotal}`,
        percent: state.progress.topicBriefingsTotal > 0
          ? Math.round((state.progress.topicBriefingsRead / state.progress.topicBriefingsTotal) * 100)
          : 0,
      },
      {
        id: 'techniques',
        label: 'Complete all techniques',
        complete: state.progress.techniquesCompleted,
        meta: `${state.progress.techniquesMastered}/${state.progress.techniquesTotal}`,
        percent: state.progress.techniquesTotal > 0
          ? Math.round((state.progress.techniquesMastered / state.progress.techniquesTotal) * 100)
          : 0,
      },
      {
        id: 'patterns',
        label: 'Complete all patterns',
        complete: state.progress.patternsCompleted,
        meta: `${state.progress.patternsMastered}/${state.progress.patternsTotal}`,
        percent: state.progress.patternsTotal > 0
          ? Math.round((state.progress.patternsMastered / state.progress.patternsTotal) * 100)
          : 0,
      },
      {
        id: 'midterm',
        label: 'Complete at least one midterm',
        complete: state.progress.hasMidtermGenerated,
        meta: `${state.progress.midtermsGenerated} generated`,
        percent: state.progress.hasMidtermGenerated ? 100 : 0,
      },
      {
        id: 'analysis',
        label: 'Complete midterm analysis module',
        complete: state.progress.midtermAnalysisCompleted,
        meta: `${state.progress.midtermReview.attemptedQuestions}/${state.progress.midtermReview.totalQuestions} quiz`,
        percent: state.progress.midtermReview.totalQuestions > 0
          ? Math.round((state.progress.midtermReview.attemptedQuestions / state.progress.midtermReview.totalQuestions) * 100)
          : 0,
      },
    ];
  }, [state.progress]);

  // Get activity icon based on type
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'question': return <FileText className="w-4 h-4" />;
      case 'briefing': return <BookMarked className="w-4 h-4" />;
      case 'midterm': return <Target className="w-4 h-4" />;
      case 'pattern': return <Zap className="w-4 h-4" />;
      case 'mastery': return <GraduationCap className="w-4 h-4" />;
      default: return <CircleCheck className="w-4 h-4" />;
    }
  };

  if (state.loading) {
    return (
      <div className="min-h-screen graph-paper-bg">
        <header className="w-full bg-paper-cream/95 backdrop-blur-sm border-b border-pencil-gray/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Logo size="sm" />
          </div>
        </header>
        <main className="px-4 sm:px-8 lg:px-[8vw] py-12">
          <div className="index-card p-8 animate-pulse h-40" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen graph-paper-bg paper-texture">
      {/* Standardized Dashboard Navbar */}
      <DashboardNavbar
        userName={state.user?.name}
        userEmail={state.user?.email}
        plan={state.user?.plan}
        credits={state.user?.credits}
        isAdmin={Boolean(state.user?.is_admin)}
      />

      <main className="flex-grow lg:ml-[var(--dashboard-sidebar-width)] max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 transition-[margin] duration-300">
        {state.user?.plan !== 'unlimited' && (
          <section className="mb-6">
            <Link
              to="/upgrade"
              className="group flex items-center justify-between gap-3 bg-white border border-blueprint-navy/20 hover:border-blueprint-navy/40 px-4 py-3 transition-colors"
            >
              <div>
                <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy/80">
                  Upgrade Available
                </p>
                <p className="font-serif text-base text-ink-black">
                  Unlock full archive access, starter presets, and Unlimited analysis tools.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-blueprint-navy font-mono text-xs uppercase tracking-wider">
                Upgrade
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </section>
        )}

        {state.user?.is_admin && (
          <section className="mb-6">
            <Link
              to="/admin"
              className="group flex items-center justify-between gap-3 bg-paper-aged border border-blueprint-navy/25 hover:border-blueprint-navy/45 px-4 py-3 transition-colors"
            >
              <div>
                <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy/80">
                  Admin Access
                </p>
                <p className="font-serif text-base text-ink-black">
                  Open the admin dashboard for user, content, and launch operations.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-blueprint-navy font-mono text-xs uppercase tracking-wider">
                Open Admin
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </section>
        )}

        {/* First Week Promo & Referral Section */}
        {referralCode && (
          <section className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* First Week Promo */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                <Gift className="w-4 h-4 text-green-600" />
                <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-green-700">
                  First Week Special
                </p>
              </div>
              <p className="font-serif text-sm text-green-800">
                Get 10 free credits & free analysis this week!
              </p>
            </div>

            {/* Referral Section */}
            <div className="bg-white border border-blueprint-navy/20 px-4 py-3">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-blueprint-navy" />
                <p className="font-condensed text-[10px] uppercase tracking-[0.16em] text-blueprint-navy/80">
                  Invite Friends
                </p>
              </div>
              <div className="flex items-center gap-2">
                <code className="font-mono text-sm bg-paper-aged px-2 py-1">{referralCode}</code>
                <button
                  onClick={copyReferralCode}
                  className="p-1 hover:bg-paper-aged transition-colors"
                  title="Copy referral link"
                >
                  {copiedCode ? (
                    <CircleCheck className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-pencil-gray" />
                  )}
                </button>
              </div>
              <p className="font-mono text-[10px] text-pencil-gray mt-2 truncate">
                {referralLink}
              </p>
              <p className="font-sans text-xs text-pencil-gray mt-1">
                Each successful referral adds +10 credits for you and +10 for your friend.
              </p>
              {referralStats.count > 0 && (
                <p className="font-sans text-xs text-pencil-gray mt-1">
                  {referralStats.count} friends joined • {referralStats.totalCredits} credits earned
                </p>
              )}
            </div>
          </section>
        )}

        {/* Folder Tabs */}
        <div className="flex items-end gap-1 px-4 relative z-20 overflow-x-auto no-scrollbar">
          {state.courses.map((course) => (
            <button
              key={course.id}
              onClick={() => setActiveCourseId(course.id)}
              aria-pressed={activeCourseId === course.id}
              className={`
                ${activeCourseId === course.id ? 'folder-tab-active' : 'folder-tab-inactive'}
                ${activeCourseId === course.id ? 'w-48 h-12' : 'w-40 h-10'}
                flex items-center justify-center transition-all hover:bg-paper-aged/50
                ${activeCourseId === course.id ? 'translate-y-[1px] shadow-sm' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`
                    font-serif ${activeCourseId === course.id ? 'font-bold text-lg' : 'font-medium text-sm'}
                    ${activeCourseId === course.id ? 'text-ink-black' : 'text-pencil-gray'}
                  `}
                >
                  {course.name}
                </span>
                {!course.isAvailable && activeCourseId === course.id && (
                  <Lock className="w-4 h-4 text-stamp-red ml-1" />
                )}
              </div>
            </button>
          ))}
          <button className="folder-tab-inactive w-16 h-10 flex items-center justify-center transition-all hover:bg-paper-aged/50">
            <span className="text-lg text-pencil-gray">+</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-paper-aged border border-pencil-gray shadow-sm relative z-10 p-8 min-h-[600px] overflow-hidden blueprint-container">
          {/* Blueprint Marks */}
          <div className="blueprint-mark absolute top-2 left-2"></div>
          <div className="blueprint-mark vertical absolute top-2 left-2"></div>
          <div className="blueprint-mark absolute top-2 right-2"></div>
          <div className="blueprint-mark vertical absolute top-2 right-2"></div>
          <div className="blueprint-mark absolute bottom-2 left-2"></div>
          <div className="blueprint-mark vertical absolute bottom-2 left-2"></div>
          <div className="blueprint-mark absolute bottom-2 right-2"></div>
          <div className="blueprint-mark vertical absolute bottom-2 right-2"></div>

          {/* Binder Rings */}
          <div className="absolute left-4 top-0 bottom-0 w-8 flex flex-col justify-start gap-12 pt-12 border-r border-pencil-gray/10 hidden md:flex">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-full bg-paper-cream border border-pencil-gray/30 shadow-[inset_1px_1px_2px_rgba(0,0,0,0.1)]"
              ></div>
            ))}
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 md:pl-12 relative">
            {isActiveAvailable && activeCourse ? (
              <>
                {/* Left Column - Current Module & Today's Plan */}
                <div className="lg:col-span-7 flex flex-col gap-10">
                  {/* Current Module Section */}
                  <section>
                    <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
                      <h2 className="text-base font-serif font-bold text-ink-black">Current Module</h2>
                      <span className="text-xs font-mono text-pencil-gray">REF: {activeCourse.ref}</span>
                    </div>
                    <div className="relative bg-paper-cream border border-pencil-gray p-6 index-card">
                      <div
                        className="absolute -top-[1px] -right-[1px] w-8 h-8 bg-paper-cream border-b border-l border-pencil-gray z-10"
                        style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }}
                      ></div>
                      <div className="absolute -top-[1px] -right-[1px] w-[33px] h-[33px] bg-paper-cream z-0"></div>
                      <div className="absolute top-3 left-3 w-3 h-3 border-t border-l border-pencil-gray"></div>
                      <div className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-pencil-gray"></div>
                      <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-pencil-gray"></div>
                      <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start">
                        <div className="w-full md:w-32 h-32 bg-paper-aged border border-pencil-gray flex items-center justify-center shrink-0">
                          <Library className="w-10 h-10 text-pencil-gray/40" />
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center gap-3 mb-3">
                            <span className="px-2 py-0.5 border border-blueprint-navy text-blueprint-navy text-xs font-bold font-sans uppercase">
                              {lastTopic ? `Section ${lastTopic.sectionNum}` : 'Continue Learning'}
                            </span>
                            <span className="text-xs text-pencil-gray font-mono">
                              {lastTopic ? 'RESUME WHERE YOU LEFT OFF' : 'START YOUR JOURNEY'}
                            </span>
                          </div>
                          <h3 className="text-2xl font-serif font-bold text-ink-black mb-2">
                            {lastTopic?.name || 'Integration by Parts'}
                          </h3>
                          <div className="h-1 w-24 bg-gold-stamp mb-4"></div>
                          <p className="text-pencil-gray text-sm font-sans mb-6 max-w-md leading-relaxed">
                            {lastTopic
                              ? 'Continue your study session where you left off. Pick up right where you stopped to maintain momentum.'
                              : 'Mastering techniques for integrating products of functions by applying the integration by parts formula.'}
                          </p>
                          <div className="flex items-center gap-6">
                            <Link
                              to={continuePath}
                              className="continue-btn bg-ink-black hover:bg-ink-black/90 text-paper-cream px-6 py-2.5 font-bold font-sans border border-transparent shadow-[2px_2px_0px_rgba(0,0,0,0.2)] inline-flex items-center gap-2"
                            >
                              <span>CONTINUE</span>
                              <motion.span
                                className="arrow-icon inline-block"
                                whileHover={{ x: 4 }}
                                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                              >
                                <ArrowRight className="w-4 h-4" />
                              </motion.span>
                            </Link>
                            <div className="flex-grow max-w-[140px] min-w-[100px]">
                              <div className="flex justify-between text-xs mb-1 font-mono text-ink-black">
                                <span className="hidden sm:inline">Progress</span>
                                <span className="sm:hidden">Prog</span>
                                <span>{ledgerProgress}%</span>
                              </div>
                              <div className="h-2 w-full bg-paper-aged border border-pencil-gray/20 flex gap-px">
                                {[...Array(5)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`h-full flex-1 transition-all duration-300 ${
                                      i < Math.ceil(ledgerProgress / 20)
                                        ? 'bg-blueprint-navy'
                                        : 'bg-transparent'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Today's Plan Section - Notebook Style */}
                  <section className="flex-grow flex flex-col">
                    <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
                      <h2 className="text-base font-serif font-bold text-ink-black">Today&apos;s Plan</h2>
                      <span className="text-xs font-mono text-pencil-gray">
                        DATE: {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
                      </span>
                    </div>
                    <div className="bg-paper-cream border border-pencil-gray shadow-[4px_4px_0px_rgba(27,34,51,0.05)] relative min-h-[300px] flex-grow notebook-red-margin">
                      <div className="absolute inset-0 notebook-ruled z-0 pointer-events-none opacity-60"></div>
                      <div className="relative z-10 py-2 px-4 pl-12 sm:pl-16 space-y-0">
                        <div className="h-10 flex items-center">
                          <h3 className="font-mono text-pencil-gray text-sm uppercase tracking-wider">To-Do List:</h3>
                        </div>
                        {todos.map((task) => (
                          <div key={task.id} className="min-h-10 py-1 flex items-start group">
                            <label className="grid w-full cursor-pointer grid-cols-[auto_1fr_auto_auto] items-start gap-2 sm:items-center sm:gap-3 group">
                              <input
                                type="checkbox"
                                checked={task.checked}
                                onChange={() => toggleTodo(task.id)}
                                className="task-checkbox mt-1 sm:mt-0"
                              />
                              <span className="text-ink-black font-sans font-medium task-label min-w-0 break-words leading-snug pr-1">
                                {task.label}
                              </span>
                              <span
                                className={`font-mono text-[10px] sm:text-xs px-2 py-0.5 rounded-sm whitespace-nowrap mt-1 sm:mt-0 ${
                                  task.checked
                                    ? 'todo-time-done'
                                    : task.urgent
                                      ? 'todo-time-urgent'
                                      : 'todo-time-normal'
                                }`}
                              >
                                {task.time}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  deleteTodo(task.id);
                                }}
                                className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity text-pencil-gray hover:text-stamp-red min-w-[36px] min-h-[36px] sm:min-w-[44px] sm:min-h-[44px] flex items-center justify-center -mt-1 sm:mt-0"
                                title="Delete"
                                type="button"
                                aria-label={`Delete ${task.label}`}
                              >
                                ×
                              </button>
                            </label>
                          </div>
                        ))}
                        {isAddingTodo ? (
                          <div className="h-10 flex items-center gap-2 mt-2">
                            <input
                              type="text"
                              value={newTodoLabel}
                              onChange={(e) => setNewTodoLabel(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') addTodo();
                                if (e.key === 'Escape') {
                                  setIsAddingTodo(false);
                                  setNewTodoLabel('');
                                }
                              }}
                              placeholder="Enter task..."
                              className="flex-1 bg-transparent border-b border-pencil-gray py-1 text-ink-black font-sans text-sm focus:outline-none focus:border-ink-black"
                              autoFocus
                            />
                            <button
                              onClick={addTodo}
                              className="text-xs font-mono text-ink-black hover:text-blueprint-navy"
                            >
                              ADD
                            </button>
                            <button
                              onClick={() => {
                                setIsAddingTodo(false);
                                setNewTodoLabel('');
                              }}
                              className="text-xs font-mono text-pencil-gray hover:text-ink-black"
                            >
                              CANCEL
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setIsAddingTodo(true)}
                            className="mt-6 flex items-center gap-2 text-pencil-gray hover:text-ink-black text-sm font-medium transition-colors border border-dashed border-pencil-gray/40 px-3 py-1 hover:border-pencil-gray hover:bg-paper-aged"
                          >
                            <span className="text-base">+</span>
                            Add Entry
                          </button>
                        )}
                      </div>
                    </div>
                  </section>
                </div>

                {/* Right Column - Performance Ledger & Review Stack */}
                <div className="lg:col-span-5 flex flex-col gap-10">
                  {/* Performance Ledger - Notebook Style */}
                  <section>
                    <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
                      <h2 className="text-base font-serif font-bold text-ink-black">Performance Ledger</h2>
                      <span className="text-xs font-mono text-pencil-gray">WINTER SEMESTER</span>
                    </div>
                    <div className="bg-paper-cream border border-pencil-gray shadow-sm overflow-hidden ledger-notebook">
                      <div className="border-b border-pencil-gray/20 py-3 px-4 flex justify-between items-center bg-paper-aged">
                        <span className="font-mono text-xs uppercase text-ink-black font-bold tracking-wider pl-10">Checkpoint</span>
                        <span className="font-mono text-xs uppercase text-ink-black font-bold tracking-wider">Status</span>
                      </div>
                      <div>
                        {readinessItems.map((item, index) => (
                          <div
                            key={item.id}
                            className={`ledger-row py-3 px-4 flex items-center justify-between ${
                              item.complete ? 'ledger-row-complete' : ''
                            }`}
                          >
                            <div className="flex items-center gap-3 pl-10">
                              <span className="font-mono text-xs text-pencil-gray/50 w-5">{index + 1}.</span>
                              <div className="flex flex-col">
                                <span className="text-sm font-bold font-serif text-ink-black">{item.label}</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] text-pencil-gray font-mono uppercase">{item.meta}</span>
                                  <span className="text-[10px] text-pencil-gray/60 font-mono">({item.percent}%)</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              {item.complete ? (
                                <>
                                  <CircleCheck className="w-4 h-4 text-blueprint-navy" />
                                  <span className="text-xs font-mono text-blueprint-navy font-bold uppercase">Complete</span>
                                </>
                              ) : (
                                <>
                                  <CircleDashed className="w-4 h-4 text-pencil-gray" />
                                  <span className="text-xs font-mono text-pencil-gray uppercase">In Progress</span>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {/* Ledger Summary */}
                      <div className="border-t border-pencil-gray/20 py-3 px-4 bg-paper-aged flex justify-between items-center">
                        <span className="font-mono text-xs text-pencil-gray uppercase pl-10">Average Progress</span>
                        <span className="font-mono text-sm font-bold text-blueprint-navy">{ledgerProgress}%</span>
                      </div>
                    </div>
                  </section>

                  {/* Review Stack */}
                  <section className="flex-grow">
                    <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
                      <h2 className="text-base font-serif font-bold text-ink-black">Review Stack</h2>
                      <Link
                        to={archivePath('library')}
                        className="text-xs font-bold text-ink-black hover:text-gold-stamp transition-colors font-mono"
                      >
                        VIEW ALL
                      </Link>
                    </div>
                    <div className="relative">
                      <div className="index-card p-5 relative z-20 bg-paper-cream">
                        <div className="flex justify-between items-start mb-3">
                          <div className="stamp-effect text-stamp-red border-stamp-red text-[10px] -rotate-2">REVIEW</div>
                          <BookMarked className="w-5 h-5 text-pencil-gray/30" />
                        </div>
                        <h4 className="font-serif font-bold text-lg text-ink-black mb-2">Partial Fractions</h4>
                        <p className="text-sm text-pencil-gray font-sans mb-5 leading-snug">
                          Decomposing rational functions into simpler fractions for integration.
                        </p>
                        <Link
                          to="/course/calc2/technique/partial_fractions_linear"
                          className="w-full py-2 border border-pencil-gray text-ink-black text-xs font-bold hover:bg-ink-black hover:text-paper-cream transition-colors tracking-widest font-sans text-center block"
                        >
                          OPEN CARD
                        </Link>
                      </div>
                      <div className="index-card p-5 absolute top-full left-2 right-2 -mt-12 rotate-2 bg-paper-aged opacity-40 border-dashed">
                        <div className="flex justify-between items-start mb-3">
                          <div className="stamp-effect text-stamp-red border-stamp-red text-[10px] rotate-1 opacity-60">
                            PENDING
                          </div>
                          <BookMarked className="w-5 h-5 text-pencil-gray/30" />
                        </div>
                        <h4 className="font-serif font-bold text-lg text-ink-black mb-2 opacity-60">Integration by Parts</h4>
                        <p className="text-sm text-pencil-gray font-sans mb-5 leading-snug opacity-60">
                          Product rule for integration. Choosing u and dv correctly.
                        </p>
                        <button className="w-full py-2 border border-pencil-gray/30 text-pencil-gray/50 text-xs font-bold tracking-widest font-sans cursor-not-allowed">
                          OPEN CARD
                        </button>
                      </div>
                      <div className="h-24"></div>
                    </div>
                  </section>
                </div>
              </>
            ) : (
              <LockedContent courseName={activeCourse?.name || ''} />
            )}
          </div>

          {/* Maintenance Overlay */}
          {!isActiveAvailable && activeCourse && (
            <MaintenanceOverlay courseName={activeCourse.name} courseRef={activeCourse.ref} />
          )}

          {/* Activity Log - Timeline Style */}
          <div className={`mt-12 pt-8 border-t border-pencil-gray md:pl-12 ${!isActiveAvailable ? 'opacity-40 grayscale' : ''}`}>
            <h2 className="text-base font-serif font-bold text-ink-black mb-6">Activity Log</h2>
            <div className="relative activity-timeline">
              <div className="activity-timeline-line hidden md:block"></div>
              <div className="activity-timeline-end hidden md:block"></div>
              <div className="flex flex-col md:flex-row gap-6 md:gap-8 pb-4">
                {isActiveAvailable ? (
                  activities.length > 0 ? (
                    activities.map((activity, index) => (
                      <motion.div
                        key={activity.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-4 md:min-w-[240px]"
                      >
                        <div className="flex flex-col items-center gap-1 mt-1">
                          <div className={`w-3 h-3 rounded-full flex items-center justify-center ${
                            activity.isRecent
                              ? 'bg-blueprint-navy'
                              : 'bg-paper-cream border border-pencil-gray'
                          }`}>
                            {activity.isRecent && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                          </div>
                          {index < activities.length - 1 && (
                            <div className="w-px h-8 bg-pencil-gray/20 hidden md:block"></div>
                          )}
                        </div>
                        <div className="flex items-start gap-2">
                          <div className={`p-1.5 rounded-sm ${activity.isRecent ? 'bg-blueprint-navy/10' : 'bg-paper-aged'}`}>
                            {getActivityIcon(activity.type)}
                          </div>
                          <div>
                            <p className="text-xs font-mono text-pencil-gray mb-1 uppercase">{activity.timestamp}</p>
                            <h4 className="text-sm font-bold font-serif text-ink-black">{activity.title}</h4>
                            <p className="text-xs text-pencil-gray font-sans">{activity.subtitle}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <>
                      <div className="flex items-start gap-4 md:min-w-[240px]">
                        <div className="flex flex-col items-center gap-1 mt-1">
                          <div className="w-3 h-3 rounded-full bg-blueprint-navy flex items-center justify-center">
                            <div className="w-1.5 h-1.5 bg-white rounded-full" />
                          </div>
                          <div className="w-px h-8 bg-pencil-gray/20 hidden md:block"></div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="p-1.5 rounded-sm bg-blueprint-navy/10">
                            <Target className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-mono text-pencil-gray mb-1 uppercase">Today</p>
                            <h4 className="text-sm font-bold font-serif text-ink-black">Started Study Session</h4>
                            <p className="text-xs text-pencil-gray font-sans">Welcome back to Arkived</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 md:min-w-[240px]">
                        <div className="flex flex-col items-center gap-1 mt-1">
                          <div className="w-3 h-3 rounded-full bg-paper-cream border border-pencil-gray"></div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="p-1.5 rounded-sm bg-paper-aged">
                            <BookMarked className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-mono text-pencil-gray mb-1 uppercase">Getting Started</p>
                            <h4 className="text-sm font-bold font-serif text-ink-black">Explore Topic Briefings</h4>
                            <p className="text-xs text-pencil-gray font-sans">Begin with Section 3.1</p>
                          </div>
                        </div>
                      </div>
                    </>
                  )
                ) : (
                  <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center gap-1 mt-1">
                      <div className="w-3 h-3 rounded-full bg-pencil-gray/30"></div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-pencil-gray mb-1 uppercase">--:--</p>
                      <h4 className="text-sm font-bold font-serif text-ink-black">No Activity</h4>
                      <p className="text-xs text-pencil-gray font-sans">Course pending setup</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Access Section */}
        {isActiveAvailable && (
        <motion.section initial="hidden" animate="visible" variants={sectionVariants} className="mt-10">
          <div className="flex justify-between items-end mb-4 border-b border-pencil-gray pb-1">
            <h2 className="text-base font-serif font-bold text-ink-black">Quick Access</h2>
            <span className="text-xs font-mono text-pencil-gray">TOOLS</span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to={archivePath('library')}
              className="group bg-paper-cream border border-pencil-gray p-4 hover:shadow-index transition-all"
            >
              <div className="flex flex-col h-full">
                <div className="w-10 h-10 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center mb-3">
                  <FolderArchive className="w-5 h-5 text-ink-black" />
                </div>
                <span className="font-serif font-bold text-sm text-ink-black mb-1">Browse Archive</span>
                <span className="font-mono text-[10px] text-pencil-gray uppercase">Question Library</span>
              </div>
            </Link>
            <Link
              to={archivePath('patterns')}
              className="group bg-paper-cream border border-pencil-gray p-4 hover:shadow-index transition-all"
            >
              <div className="flex flex-col h-full">
                <div className="w-10 h-10 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center mb-3">
                  <Zap className="w-5 h-5 text-ink-black" />
                </div>
                <span className="font-serif font-bold text-sm text-ink-black mb-1">Pattern Workbench</span>
                <span className="font-mono text-[10px] text-pencil-gray uppercase">Practice Patterns</span>
              </div>
            </Link>
            <Link
              to={archivePath('exam')}
              className="group bg-paper-cream border border-pencil-gray p-4 hover:shadow-index transition-all"
            >
              <div className="flex flex-col h-full">
                <div className="w-10 h-10 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center mb-3">
                  <BookMarked className="w-5 h-5 text-ink-black" />
                </div>
                <span className="font-serif font-bold text-sm text-ink-black mb-1">Midterm Generator</span>
                <span className="font-mono text-[10px] text-pencil-gray uppercase">Create Exam</span>
              </div>
            </Link>
            <Link
              to={archivePath('technique')}
              className="group bg-paper-cream border border-pencil-gray p-4 hover:shadow-index transition-all"
            >
              <div className="flex flex-col h-full">
                <div className="w-10 h-10 bg-paper-aged border border-pencil-gray/20 flex items-center justify-center mb-3">
                  <GraduationCap className="w-5 h-5 text-ink-black" />
                </div>
                <span className="font-serif font-bold text-sm text-ink-black mb-1">Technique Mastery</span>
                <span className="font-mono text-[10px] text-pencil-gray uppercase">Learn Methods</span>
              </div>
            </Link>
          </div>
        </motion.section>
        )}

        {/* Study Streak - With Purpose */}
        {isActiveAvailable && (
        <motion.section initial="hidden" animate="visible" variants={sectionVariants} className="mt-10">
          <div className="bg-paper-cream border border-pencil-gray p-6 relative overflow-hidden streak-purpose">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-paper-aged border-2 border-pencil-gray flex items-center justify-center rounded-sm">
                  <Flame className={`w-7 h-7 ${streak.currentStreak > 0 ? 'text-orange-600' : 'text-pencil-gray'}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-xl text-ink-black streak-days">{streak.currentStreak}</h3>
                    <span className="font-serif text-lg text-pencil-gray">Day Streak</span>
                  </div>
                  <p className="font-mono text-xs text-pencil-gray mt-1">
                    BEST: {streak.longestStreak} DAYS • GOAL: {streak.streakGoal} DAYS
                  </p>
                </div>
              </div>

              <div className="flex-grow max-w-md">
                <div className="flex justify-between text-xs mb-2 font-mono">
                  <span className="text-pencil-gray">Progress to daily reward</span>
                  <span className="text-blueprint-navy font-bold">
                    {Math.min(100, Math.round((streak.currentStreak / streak.streakGoal) * 100))}%
                  </span>
                </div>
                <div className="h-3 w-full bg-paper-aged border border-pencil-gray/30 rounded-sm flex overflow-hidden">
                  {[...Array(streak.streakGoal)].map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 border-r border-paper-cream last:border-r-0 transition-all duration-500 ${
                        i < streak.currentStreak
                          ? 'bg-gradient-to-r from-orange-400 to-orange-500'
                          : 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs font-mono text-pencil-gray mt-2">
                  {streak.currentStreak >= streak.streakGoal
                    ? `🎉 Goal reached! ${streak.reward} unlocked!`
                    : `${streak.streakGoal - streak.currentStreak} more days to unlock ${streak.reward}`}
                </p>
              </div>

              <div className="flex items-center gap-3 bg-paper-aged px-4 py-2 border border-pencil-gray/20">
                {streak.currentStreak > 0 ? (
                  <>
                    <CircleCheck className="w-5 h-5 text-blueprint-navy" />
                    <div>
                      <span className="font-sans text-sm font-medium text-ink-black block">Session today</span>
                      <span className="font-mono text-[10px] text-pencil-gray">Keep it up!</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-pencil-gray/30" />
                    <div>
                      <span className="font-sans text-sm font-medium text-pencil-gray block">Start today</span>
                      <span className="font-mono text-[10px] text-pencil-gray">Begin your streak</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.section>
        )}

      </main>
    </div>
  );
}
