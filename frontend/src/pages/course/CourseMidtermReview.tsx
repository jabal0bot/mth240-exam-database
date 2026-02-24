import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import type { MidtermReviewLecture, MidtermReviewQuiz } from '../../types/midtermReview';
import lectureDataSource from '../../data/midtermReviewLecture.json';
import quizDataSource from '../../data/midtermReviewQuizzes.json';
import { normalizeMidtermLectureContent, normalizeMidtermQuizContent } from '../../lib/midtermContentNormalizer';
import CourseReviewWorkspace from './CourseReviewWorkspace';

export default function CourseMidtermReview() {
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
      progressScopeId="lecture-midterm"
      howToStorageKey="arkived:midterm-how-to-dismissed:lecture:v1"
      moduleVariant="lecture"
      titlePrimary="Lecture Midterm"
      titleAccent="Review"
      moduleLabel="Lecture Midterm Review"
      moduleSummary="Comprehensive lecture-aligned review materials with worked activities, algebraic techniques, and practice quizzes."
      lectureData={lectureData}
      quizData={quizData}
    />
  );
}
