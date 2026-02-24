import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import lectureDataSource from '../../data/mockMidtermReviewLecture_premium_v2.json';
import quizDataSource from '../../data/mockMidtermReviewQuizzes.json';
import { normalizeMidtermLectureContent, normalizeMidtermQuizContent } from '../../lib/midtermContentNormalizer';
import CourseReviewWorkspace from './CourseReviewWorkspace';

export default function CourseMockMidtermStudio() {
  const { slug } = useParams<{ slug: string }>();
  const courseSlug = slug ?? 'mth240';
  const lectureData = useMemo(
    () => normalizeMidtermLectureContent(lectureDataSource as MidtermReviewLecture),
    []
  );
  const quizData = useMemo(
    () => normalizeMidtermQuizContent(quizDataSource as MidtermReviewQuiz),
    []
  );

  return (
    <CourseReviewWorkspace
      courseSlug={courseSlug}
      progressScopeId="mock-midterm-2026"
      howToStorageKey="arkived:midterm-how-to-dismissed:mock-2026:v1"
      moduleVariant="mock"
      titlePrimary="Mock Midterm"
      titleAccent="Analysis"
      moduleLabel="Mock Midterm Analysis"
      moduleSummary="Study the Winter 2026 mock exam with a method-first workflow: overview, worked examples, algebraic tools, and quiz feedback."
      lectureData={lectureData}
      quizData={quizData}
    />
  );
}
