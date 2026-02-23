import { useParams } from 'react-router-dom';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import lectureDataSource from '../../data/mockMidtermReviewLecture_premium_v2.json';
import quizDataSource from '../../data/mockMidtermReviewQuizzes.json';
import CourseReviewWorkspace from './CourseReviewWorkspace';

export default function CourseMockMidtermStudio() {
  const { slug } = useParams<{ slug: string }>();
  const courseSlug = slug ?? 'mth240';

  return (
    <CourseReviewWorkspace
      courseSlug={courseSlug}
      progressScopeId="mock-midterm-2026"
      howToStorageKey="arkived:midterm-how-to-dismissed:mock-2026:v1"
      titlePrimary="Mock Midterm"
      titleAccent="Studio"
      moduleLabel="Mock Midterm Studio"
      moduleSummary="Study the Winter 2026 mock exam using the same structured workflow as Midterm Review: overview, worked examples, algebraic tools, and quiz feedback."
      lectureData={lectureDataSource as unknown as MidtermReviewLecture}
      quizData={quizDataSource as MidtermReviewQuiz}
    />
  );
}
