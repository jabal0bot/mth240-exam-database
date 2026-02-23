import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import type { ReactNode } from 'react';
import './App.css';

// Redirect component for /practice to /archive
function PracticeRedirect() {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/course/${slug}/archive`} replace />;
}

function ArchiveModeRedirect({ mode }: { mode: 'technique' | 'patterns' | 'exam' }) {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/course/${slug}/archive?mode=${mode}`} replace />;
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
import CourseMockMidtermStudio from './pages/course/CourseMockMidtermStudio';
import UpgradePage from './pages/UpgradePage';
import SuccessPage from './pages/SuccessPage';
import ProfilePage from './pages/ProfilePage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';

// Admin imports
import { ProtectedAdminRoute } from './components/auth/ProtectedAdminRoute';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ContactFormManagement from './pages/admin/ContactFormManagement';
import PlatformAnalytics from './pages/admin/PlatformAnalytics';
import ContentManagement from './pages/admin/ContentManagement';
import SystemHealth from './pages/admin/SystemHealth';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-cream flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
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
          <Route path="midterm" element={<ArchiveModeRedirect mode="exam" />} />
          <Route path="patterns" element={<ArchiveModeRedirect mode="patterns" />} />
          <Route path="techniques" element={<ArchiveModeRedirect mode="technique" />} />
          <Route path="pattern/:patternId" element={<PatternWorkbench />} />
          <Route path="technique/:techniqueId" element={<TechniqueMastery />} />
          <Route path="question/:id" element={<QuestionPage />} />
          <Route path="midterm-review" element={<CourseMidtermReview />} />
          <Route path="mock-midterm-studio" element={<CourseMockMidtermStudio />} />
        </Route>

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="contact-forms" element={<ContactFormManagement />} />
          <Route path="analytics" element={<PlatformAnalytics />} />
          <Route path="content" element={<ContentManagement />} />
          <Route path="system" element={<SystemHealth />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
