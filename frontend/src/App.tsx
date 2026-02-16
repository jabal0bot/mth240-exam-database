import { BrowserRouter, Routes, Route, Navigate, useSearchParams, useParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import './App.css';

// Redirect component for /practice to /archive
function PracticeRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/course/${slug}/archive`} replace />;
}

import { AuthProvider, useAuth } from './contexts/AuthContext';

import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import LoginPage from './pages/LoginPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import DashboardPage from './pages/DashboardPage';
import CourseLayout from './layouts/CourseLayout';
import CourseHome from './pages/course/CourseHome';
import CourseAnalysis from './pages/course/CourseAnalysis';
import CourseAnalysisChapter from './pages/course/CourseAnalysisChapter';
import TopicAnalysisDetail from './pages/course/TopicAnalysisDetail';
import CourseArchive from './pages/course/CourseArchive';
import CourseMidterm from './pages/course/CourseMidterm';
import QuestionPage from './pages/course/QuestionPage';
import PatternWorkbench from './pages/course/PatternWorkbench';
import TechniqueMastery from './pages/course/TechniqueMastery';
import CourseMidtermReview from './pages/course/CourseMidtermReview';
import UpgradePage from './pages/UpgradePage';
import SuccessPage from './pages/SuccessPage';
import ProfilePage from './pages/ProfilePage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [searchParams] = useSearchParams();
  const isDemo = searchParams.get('demo') === 'true';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated && !isDemo) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/upgrade"
          element={
            <ProtectedRoute>
              <UpgradePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/success"
          element={
            <ProtectedRoute>
              <SuccessPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/course/:slug"
          element={
            <ProtectedRoute>
              <CourseLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CourseHome />} />
          <Route path="analysis" element={<CourseAnalysis />} />
          <Route path="analysis/chapter/:chapterId" element={<CourseAnalysisChapter />} />
          <Route path="analysis/:topicId" element={<TopicAnalysisDetail />} />
          <Route path="practice" element={<PracticeRedirect />} />
          <Route path="archive" element={<CourseArchive />} />
          <Route path="archive/midterm/:difficulty" element={<CourseMidterm />} />
          <Route path="midterm" element={<Navigate to="archive" replace />} />
          <Route path="patterns" element={<Navigate to="." replace />} />
          <Route path="techniques" element={<Navigate to="." replace />} />
          <Route path="pattern/:patternId" element={<PatternWorkbench />} />
          <Route path="technique/:techniqueId" element={<TechniqueMastery />} />
          <Route path="question/:id" element={<QuestionPage />} />
          <Route path="midterm-review" element={<CourseMidtermReview />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
