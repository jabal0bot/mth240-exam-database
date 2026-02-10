import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BarChart3, ChevronRight, GraduationCap, Zap } from 'lucide-react';
import { apiGet } from '../lib/api';
import Navbar from '../components/Navbar';
import {
  EASING,
  DURATION,
  STAGGER,
  fadeInDirection,
  staggerContainer,
  staggerItem,
  cardHover,
} from '../lib/animations';

interface User {
  readonly name: string;
  readonly email: string;
  readonly credits: number;
  readonly plan: 'free' | 'starter' | 'unlimited';
}

interface Course {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly description: string;
  readonly examCount: number;
  readonly questionCount: number;
  readonly topicsCount: number;
  readonly exam_count?: number;
  readonly question_count?: number;
}

// Pre-defined animation configs to prevent re-renders
const heroContainerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const heroTitleVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
};

const heroBadgeVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1 },
};

const heroSubtitleVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const heroTransition = {
  container: { duration: DURATION.dramatic, ease: EASING.entrance },
  title: { duration: DURATION.slow, delay: 0.1, ease: EASING.entrance },
  badge: { duration: DURATION.normal, delay: 0.3, ease: EASING.bounce },
  subtitle: { duration: DURATION.normal, delay: 0.4 },
};

const quickActionHover = { scale: 1.02 };
const quickActionTap = { scale: 0.98 };

const springTransition = { type: 'spring' as const, stiffness: 300 };

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        // Parallel data fetching (vercel-react-best-practices: async-parallel)
        const [me, courseResp] = await Promise.all([
          apiGet<{ user: User }>('/api/auth/me'),
          apiGet<{ courses: Course[] }>('/api/courses'),
        ]);

        setUser(me.user);
        setCourses(courseResp.courses.map((course) => ({
          ...course,
          slug: course.id,
          examCount: course.exam_count ?? course.examCount ?? 0,
          questionCount: course.question_count ?? course.questionCount ?? 0,
          topicsCount: course.topicsCount ?? 0,
        })));
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-paper-cream">
      <Navbar
        credits={user?.credits ?? 0}
        plan={user?.plan}
        userName={user?.name}
      />

      <main className="px-8 lg:px-[8vw] py-12">
        <motion.div
          className="mb-12"
          initial="hidden"
          animate="visible"
          variants={heroContainerVariants}
          transition={heroTransition.container}
        >
          <div className="flex items-center gap-3 mb-2">
            <motion.h1
              className="font-serif font-semibold text-ink-black text-3xl lg:text-4xl"
              initial="hidden"
              animate="visible"
              variants={heroTitleVariants}
              transition={heroTransition.title}
            >
              Ready to study?
            </motion.h1>
            <motion.span
              className="date-stamp"
              initial="hidden"
              animate="visible"
              variants={heroBadgeVariants}
              transition={heroTransition.badge}
            >
              {user?.plan === 'unlimited' ? 'UNLIMITED' : `${user?.credits} CREDITS`}
            </motion.span>
          </div>
          <motion.p
            className="font-sans text-pencil-gray"
            initial="hidden"
            animate="visible"
            variants={heroSubtitleVariants}
            transition={heroTransition.subtitle}
          >
            Pick up where you left off. Same patterns, different numbers.
          </motion.p>
        </motion.div>

        <motion.div
          className="mb-12"
          initial="hidden"
          animate="visible"
          variants={staggerContainer(STAGGER.normal)}
        >
          <motion.h2
            className="font-condensed text-pencil-gray text-xs uppercase tracking-widest mb-6"
            variants={staggerItem}
          >
            Your Courses
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, index) => (
              <motion.div
                key={course.id}
                variants={staggerItem}
                initial="rest"
                whileHover="hover"
                animate="rest"
              >
                <Link
                  to={`/course/${course.slug}`}
                  className="group block index-card p-6 hover:shadow-lg transition-shadow"
                >
                  <motion.div
                    variants={cardHover}
                    className="h-full flex flex-col"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-blueprint-navy/10 flex items-center justify-center">
                        <GraduationCap className="w-6 h-6 text-blueprint-navy" />
                      </div>
                      <span className="date-stamp">Active</span>
                    </div>

                    <h3 className="font-serif font-semibold text-ink-black text-xl mb-2 group-hover:text-blueprint-navy transition-colors">
                      {course.name}
                    </h3>
                    <p className="font-sans text-pencil-gray text-sm mb-4">
                      {course.description}
                    </p>

                    <div className="flex items-center gap-4 text-xs font-mono text-pencil-gray/70 mb-4">
                      <span>{course.examCount} exams</span>
                      <span>•</span>
                      <span>{course.questionCount} questions</span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-pencil-gray/10 mt-auto">
                      <span className="font-condensed text-blueprint-navy text-xs uppercase tracking-widest">
                        Continue Studying
                      </span>
                      <ChevronRight className="w-4 h-4 text-blueprint-navy" />
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}

            <motion.div
              variants={staggerItem}
              className="index-card p-6 border-dashed border-2 border-pencil-gray/30 flex flex-col items-center justify-center text-center min-h-[280px]"
            >
              <div className="w-12 h-12 border-2 border-pencil-gray/30 flex items-center justify-center mb-4">
                <span className="font-serif text-pencil-gray text-2xl">+</span>
              </div>
              <p className="font-sans text-pencil-gray text-sm">More courses coming soon</p>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer(STAGGER.normal)}
        >
          <motion.h2
            className="font-condensed text-pencil-gray text-xs uppercase tracking-widest mb-6"
            variants={staggerItem}
          >
            Quick Actions
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div variants={staggerItem} whileHover={quickActionHover} whileTap={quickActionTap}>
              <Link
                to="/upgrade"
                className="flex items-center gap-4 p-4 bg-paper-aged hover:bg-paper-aged/80 transition-colors"
              >
                <motion.div
                  className="w-10 h-10 bg-blueprint-navy flex items-center justify-center"
                  whileHover={{ rotate: 15 }}
                  transition={springTransition}
                >
                  <Zap className="w-5 h-5 text-paper-cream" />
                </motion.div>
                <div>
                  <h4 className="font-sans font-medium text-ink-black">Upgrade Plan</h4>
                  <p className="font-sans text-pencil-gray text-sm">From $10/month</p>
                </div>
              </Link>
            </motion.div>

            <motion.div variants={staggerItem} whileHover={quickActionHover} whileTap={quickActionTap}>
              <Link
                to="/profile"
                className="flex items-center gap-4 p-4 bg-paper-aged hover:bg-paper-aged/80 transition-colors"
              >
                <motion.div
                  className="w-10 h-10 bg-pencil-gray/20 flex items-center justify-center"
                  whileHover={{ scale: 1.1 }}
                  transition={springTransition}
                >
                  <BarChart3 className="w-5 h-5 text-pencil-gray" />
                </motion.div>
                <div>
                  <h4 className="font-sans font-medium text-ink-black">View Progress</h4>
                  <p className="font-sans text-pencil-gray text-sm">Track your study stats</p>
                </div>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
