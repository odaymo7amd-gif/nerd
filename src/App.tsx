import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, type ReactNode } from 'react';
import { FullPageLoader } from './components/ui.tsx';
import { useSession } from './lib/session.tsx';

// كل صفحة تُحمَّل عند الحاجة فقط، حتى لا يدفع المستخدم ثمن أدوات لا يستخدمها.
const LoginPage = lazy(() => import('./pages/Login.tsx'));
const RegisterPage = lazy(() => import('./pages/Register.tsx'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPassword.tsx'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPassword.tsx'));
const OnboardingPage = lazy(() => import('./pages/Onboarding.tsx'));
const HomePage = lazy(() => import('./pages/Home.tsx'));
const ToolsPage = lazy(() => import('./pages/Tools.tsx'));
const MorePage = lazy(() => import('./pages/More.tsx'));
const SupportDeveloperPage = lazy(() => import('./pages/SupportDeveloper.tsx'));
const ProfilePage = lazy(() => import('./pages/Profile.tsx'));
const SettingsPage = lazy(() => import('./pages/Settings.tsx'));
const NotificationsPage = lazy(() => import('./pages/Notifications.tsx'));
const FeedbackPage = lazy(() => import('./pages/Feedback.tsx'));
const DeveloperPage = lazy(() => import('./pages/Developer.tsx'));
const DeveloperUserPage = lazy(() => import('./pages/DeveloperUser.tsx'));
const ContentLibraryPage = lazy(() => import('./pages/ContentLibrary.tsx'));
const ContentNewPage = lazy(() => import('./pages/ContentNew.tsx'));
const ContentViewPage = lazy(() => import('./pages/ContentView.tsx'));
const BooksPage = lazy(() => import('./pages/Books.tsx'));
const BookUploadPage = lazy(() => import('./pages/BookUpload.tsx'));
const BookViewPage = lazy(() => import('./pages/BookView.tsx'));
const SummaryPage = lazy(() => import('./pages/Summary.tsx'));
const SummaryViewPage = lazy(() => import('./pages/SummaryView.tsx'));
const AssistantPage = lazy(() => import('./pages/Assistant.tsx'));
const AskTeacherPage = lazy(() => import('./pages/AskTeacher.tsx'));
const StudyToolPage = lazy(() => import('./pages/StudyTool.tsx'));
const EnglishLearningPage = lazy(() => import('./pages/EnglishLearning.tsx'));
const ArabicLearningPage = lazy(() =>
  import('./pages/EnglishLearning.tsx').then((module) => ({ default: module.ArabicLearningPage })),
);
const SchedulePage = lazy(() => import('./pages/Schedule.tsx'));
const SearchPage = lazy(() => import('./pages/Search.tsx'));
const ChallengePage = lazy(() => import('./pages/Challenge.tsx'));
const TestsPage = lazy(() => import('./pages/Tests.tsx'));
const QuestionBankPage = lazy(() => import('./pages/QuestionBank.tsx'));
const TestViewPage = lazy(() => import('./pages/TestView.tsx'));
const TestTakePage = lazy(() => import('./pages/TestTake.tsx'));
const TestResultPage = lazy(() => import('./pages/TestResult.tsx'));
const NotFoundPage = lazy(() => import('./pages/NotFound.tsx'));
const LegalPage = lazy(() => import('./pages/Legal.tsx'));
const MafiaCardsPage = lazy(() => import('./pages/MafiaCards.tsx'));

function Protected({
  children,
  developerOnly = false,
  adminOnly = false,
}: {
  children: ReactNode;
  developerOnly?: boolean;
  adminOnly?: boolean;
}) {
  const { user, loading } = useSession();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4">
        <FullPageLoader />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!user.onboarded && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }
  if (developerOnly && !user.isDeveloper) return <Navigate to="/" replace />;
  if (adminOnly && !user.isDeveloper) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useSession();
  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4">
        <FullPageLoader />
      </div>
    );
  }
  if (user) return <Navigate to={user.onboarded ? '/' : '/onboarding'} replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4">
          <FullPageLoader />
        </div>
      }
    >
      <Routes>
      <Route
        path="/login"
        element={
          <PublicOnly>
            <LoginPage />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <RegisterPage />
          </PublicOnly>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicOnly>
            <ForgotPasswordPage />
          </PublicOnly>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicOnly>
            <ResetPasswordPage />
          </PublicOnly>
        }
      />

      <Route path="/privacy" element={<LegalPage kind="privacy" />} />
      <Route path="/terms" element={<LegalPage kind="terms" />} />
      <Route path="/mafia-card" element={<MafiaCardsPage />} />

      <Route
        path="/"
        element={
          <Protected>
            <HomePage />
          </Protected>
        }
      />
      <Route
        path="/onboarding"
        element={
          <Protected>
            <OnboardingPage />
          </Protected>
        }
      />
      <Route
        path="/more"
        element={
          <Protected>
            <MorePage />
          </Protected>
        }
      />
      <Route
        path="/support"
        element={
          <Protected>
            <SupportDeveloperPage />
          </Protected>
        }
      />
      <Route
        path="/tools"
        element={
          <Protected>
            <ToolsPage />
          </Protected>
        }
      />
      <Route
        path="/content"
        element={
          <Protected>
            <ContentLibraryPage />
          </Protected>
        }
      />
      <Route
        path="/content/new"
        element={
          <Protected>
            <ContentNewPage />
          </Protected>
        }
      />
      <Route
        path="/content/:id"
        element={
          <Protected>
            <ContentViewPage />
          </Protected>
        }
      />
      <Route
        path="/books"
        element={
          <Protected>
            <BooksPage />
          </Protected>
        }
      />
      <Route
        path="/books/upload"
        element={
          <Protected>
            <BookUploadPage />
          </Protected>
        }
      />
      <Route
        path="/books/:id"
        element={
          <Protected>
            <BookViewPage />
          </Protected>
        }
      />
      <Route
        path="/schedule"
        element={
          <Protected>
            <SchedulePage />
          </Protected>
        }
      />
      <Route
        path="/search"
        element={
          <Protected>
            <SearchPage />
          </Protected>
        }
      />
      <Route
        path="/challenge"
        element={
          <Protected>
            <ChallengePage />
          </Protected>
        }
      />
      <Route
        path="/teacher"
        element={
          <Protected>
            <StudyToolPage mode="teacher" />
          </Protected>
        }
      />
      <Route
        path="/solver"
        element={
          <Protected>
            <StudyToolPage mode="solver" />
          </Protected>
        }
      />
      <Route
        path="/grader"
        element={
          <Protected>
            <StudyToolPage mode="grader" />
          </Protected>
        }
      />
      <Route
        path="/expression"
        element={
          <Protected>
            <StudyToolPage mode="expression" />
          </Protected>
        }
      />
      <Route
        path="/english-grammar"
        element={
          <Protected>
            <EnglishLearningPage />
          </Protected>
        }
      />
      <Route
        path="/arabic-grammar"
        element={
          <Protected>
            <ArabicLearningPage />
          </Protected>
        }
      />
      <Route
        path="/tests"
        element={
          <Protected>
            <TestsPage />
          </Protected>
        }
      />
      <Route
        path="/bank"
        element={
          <Protected>
            <QuestionBankPage />
          </Protected>
        }
      />
      <Route
        path="/tests/:id"
        element={
          <Protected>
            <TestViewPage />
          </Protected>
        }
      />
      <Route
        path="/tests/:id/take"
        element={
          <Protected>
            <TestTakePage />
          </Protected>
        }
      />
      <Route
        path="/tests/:id/results/:attemptId"
        element={
          <Protected>
            <TestResultPage />
          </Protected>
        }
      />
      <Route
        path="/assistant"
        element={
          <Protected>
            <AssistantPage />
          </Protected>
        }
      />
      <Route
        path="/ask-teacher"
        element={
          <Protected>
            <AskTeacherPage />
          </Protected>
        }
      />
      <Route
        path="/summary"
        element={
          <Protected>
            <SummaryPage />
          </Protected>
        }
      />
      <Route
        path="/summary/:id"
        element={
          <Protected>
            <SummaryViewPage />
          </Protected>
        }
      />
      <Route
        path="/profile"
        element={
          <Protected>
            <ProfilePage />
          </Protected>
        }
      />
      <Route
        path="/settings"
        element={
          <Protected>
            <SettingsPage />
          </Protected>
        }
      />
      <Route
        path="/notifications"
        element={
          <Protected>
            <NotificationsPage />
          </Protected>
        }
      />
      <Route
        path="/feedback"
        element={
          <Protected>
            <FeedbackPage />
          </Protected>
        }
      />
      <Route
        path="/developer"
        element={
          <Protected developerOnly>
            <DeveloperPage />
          </Protected>
        }
      />
      <Route
        path="/developer/users/:id"
        element={
          <Protected developerOnly>
            <DeveloperUserPage />
          </Protected>
        }
      />
      <Route
        path="/admin"
        element={
          <Protected adminOnly>
            <DeveloperPage />
          </Protected>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
