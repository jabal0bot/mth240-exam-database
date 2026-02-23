import { useParams } from 'react-router-dom';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import lectureDataSource from '../../data/midtermReviewLecture.json';
import quizDataSource from '../../data/midtermReviewQuizzes.json';
import CourseReviewWorkspace from './CourseReviewWorkspace';

export default function CourseMidtermReview() {
  const { slug } = useParams<{ slug: string }>();
  const courseSlug = slug ?? 'mth240';

  return (
    <CourseReviewWorkspace
      courseSlug={courseSlug}
      progressScopeId="lecture-midterm"
      howToStorageKey="arkived:midterm-how-to-dismissed:lecture:v1"
      titlePrimary="Midterm"
      titleAccent="Review"
      moduleLabel="Midterm Review"
      moduleSummary="Comprehensive study materials with worked activities, algebraic techniques, and practice quizzes."
      lectureData={lectureDataSource as unknown as MidtermReviewLecture}
      quizData={quizDataSource as MidtermReviewQuiz}
    />
  );
}
