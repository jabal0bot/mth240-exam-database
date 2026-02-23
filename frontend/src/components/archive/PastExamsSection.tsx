import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Clock, Award, Calendar, ChevronRight, Loader2 } from 'lucide-react';
import { apiGet, ApiError } from '../../lib/api';
import { EASING, DURATION, STAGGER } from '../../lib/animations';

interface Exam {
  id: string;
  year: number;
  semester: string;
  exam_type: string;
  total_points: number;
  question_count: number;
  difficulty_label?: string;
  exam_ids?: string[];
  is_mock?: number;
}

interface PastExamsSectionProps {
  courseId: string;
  userCredits: number;
  isUnlimited: boolean;
  onStartExam: (exam: Exam) => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: STAGGER.normal,
      delayChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.normal,
      ease: EASING.entrance,
    },
  },
};

function getEstimatedDuration(questionCount: number): number {
  // Rough estimate: 12-15 minutes per question for full exam simulation
  return Math.round(questionCount * 13);
}

function getCreditCost(questionCount: number): number {
  void questionCount;
  return 2;
}

function isMockExam(exam: Exam): boolean {
  return exam.is_mock === 1 || /mock/i.test(exam.exam_type || '');
}

export function consolidateExams(items: Exam[]): Exam[] {
  const semesterOrder: Record<string, number> = { Winter: 3, Summer: 2, Spring: 1, Fall: 0 };
  const normalizeSemester = (value: string) => {
    const raw = (value || '').trim();
    if (!raw) return 'Unknown';
    return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
  };

  const grouped = new Map<string, Exam>();
  for (const exam of items) {
    const semester = normalizeSemester(exam.semester);
    const examType = (exam.exam_type || '').trim();
    const isCoreMidterm = /^midterm(\s+[12])?$/i.test(examType);
    const key = isMockExam(exam)
      ? `${exam.year}::${semester}::mock::${exam.id}`
      : isCoreMidterm
        ? `${exam.year}::${semester}`
        : `${exam.year}::${semester}::${examType.toLowerCase() || 'unknown'}`;
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, {
        ...exam,
        semester,
        exam_ids: [exam.id],
      });
      continue;
    }

    const mergedIds = Array.from(new Set([...(existing.exam_ids || [existing.id]), exam.id]));
    grouped.set(key, {
      ...existing,
      total_points: Number(existing.total_points || 0) + Number(exam.total_points || 0),
      question_count: Number(existing.question_count || 0) + Number(exam.question_count || 0),
      exam_ids: mergedIds,
    });
  }

  return Array.from(grouped.values()).sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    return (semesterOrder[b.semester] || -1) - (semesterOrder[a.semester] || -1);
  });
}

export function PastExamsSection({
  courseId,
  userCredits,
  isUnlimited,
  onStartExam,
}: PastExamsSectionProps) {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadExams = async () => {
      try {
        setLoading(true);
        const response = await apiGet<{ exams: Exam[] }>(`/api/courses/${courseId}/exams`);
        setExams(consolidateExams(response.exams || []));
      } catch (err) {
        console.error('Failed to load exams:', err);
        if (err instanceof ApiError && err.status === 401) {
          setError('Please log in to view past exams');
        } else {
          setError('Failed to load exams. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadExams();
  }, [courseId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3 text-pencil-gray">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="font-sans text-sm">Loading available exams...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-stamp-red/5 border border-stamp-red/20 p-4 rounded-sm">
        <p className="font-sans text-sm text-stamp-red">{error}</p>
      </div>
    );
  }

  if (exams.length === 0) {
    return (
      <div className="bg-paper-cream border border-blueprint-navy/10 p-6 rounded-sm">
        <p className="font-sans text-sm text-pencil-gray">
          No past exams available for this course yet.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex items-center justify-between">
        <p className="font-sans text-sm text-pencil-gray">
          Select an exam to practice with actual questions from that year
        </p>
        <span className="font-mono text-xs text-pencil-gray/60">
          {exams.length} exams available
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {exams.map((exam) => {
          const duration = getEstimatedDuration(exam.question_count);
          const creditCost = getCreditCost(exam.question_count);
          const hasEnoughCredits = isUnlimited || userCredits >= creditCost;

          return (
            <motion.button
              key={exam.id}
              variants={cardVariants}
              whileHover={{ scale: hasEnoughCredits ? 1.02 : 1 }}
              whileTap={{ scale: hasEnoughCredits ? 0.98 : 1 }}
              onClick={() => hasEnoughCredits && onStartExam(exam)}
              disabled={!hasEnoughCredits}
              className={`
                relative text-left p-4 rounded-sm border transition-all
                ${hasEnoughCredits
                  ? 'bg-white border-blueprint-navy/15 hover:border-blueprint-navy/30 hover:shadow-md cursor-pointer'
                  : 'bg-paper-cream/50 border-pencil-gray/10 cursor-not-allowed opacity-70'
                }
              `}
            >
              {/* Year Badge */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blueprint-navy" />
                  <span className="font-serif text-lg font-semibold text-ink-black">
                    {exam.year} {exam.semester}
                  </span>
                </div>
                <span className={`
                  px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider
                  ${hasEnoughCredits
                    ? 'bg-paper-cream text-pencil-gray'
                    : 'bg-stamp-red/10 text-stamp-red'
                  }
                `}>
                  {hasEnoughCredits ? `${creditCost} CR` : `NEED ${creditCost} CR`}
                </span>
              </div>

              {/* Exam Type - hide Midterm 1/2 to avoid confusion, use season+year only */}
              {!exam.exam_type?.match(/^Midterm [12]$/) && (
                <p className="font-sans text-sm text-pencil-gray mb-3">
                  {isMockExam(exam) ? 'Mock Midterm' : exam.exam_type}
                </p>
              )}

              {/* Stats Row */}
              <div className="flex items-center gap-4 text-xs text-pencil-gray/70">
                <span className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {exam.question_count} questions
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  ~{duration} min
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  {exam.total_points} pts
                </span>
              </div>

              {/* Difficulty Label */}
              {exam.difficulty_label && (
                <div className="mt-3 pt-3 border-t border-pencil-gray/10">
                  <span className={`
                    text-[10px] font-mono uppercase tracking-wider
                    ${exam.difficulty_label === 'hard'
                      ? 'text-stamp-red'
                      : exam.difficulty_label === 'medium'
                        ? 'text-blueprint-navy'
                        : 'text-pencil-gray'
                    }
                  `}>
                    {exam.difficulty_label} difficulty
                  </span>
                </div>
              )}

              {/* Arrow indicator */}
              {hasEnoughCredits && (
                <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blueprint-navy/30" />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="bg-paper-cream border border-blueprint-navy/10 p-4 rounded-sm">
        <h4 className="font-serif text-sm font-semibold text-ink-black mb-2">
          How Past Exams Work
        </h4>
        <ul className="font-sans text-xs text-pencil-gray space-y-1 list-disc list-inside">
          <li>Each exam contains the exact questions from that year</li>
          <li>Navigate through questions sequentially with previous/next</li>
          <li>Your progress is saved automatically</li>
          <li>Complete the exam to see your score and review answers</li>
        </ul>
      </div>
    </motion.div>
  );
}

export default PastExamsSection;
