import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { UserProvider } from './context/UserContext';
import { HomePage } from './pages/HomePage';
import { initGoogleAnalytics, trackPageView } from './utils/analytics';

const ExplorePage = lazy(() =>
  import('./pages/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage }))
);
const AlgorithmDetailsPage = lazy(() =>
  import('./pages/AlgorithmDetailsPage').then((m) => ({ default: m.AlgorithmDetailsPage }))
);
const ComparePage = lazy(() =>
  import('./pages/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const ComplexityLabPage = lazy(() =>
  import('./pages/ComplexityLabPage').then((m) => ({ default: m.ComplexityLabPage }))
);
const VisualDebuggerPage = lazy(() =>
  import('./pages/VisualDebuggerPage').then((m) => ({ default: m.VisualDebuggerPage }))
);
const NewFeaturesPage = lazy(() =>
  import('./pages/NewFeaturesPage').then((m) => ({ default: m.NewFeaturesPage }))
);
const RoadmapsPage = lazy(() =>
  import('./pages/RoadmapsPage').then((m) => ({ default: m.RoadmapsPage }))
);
const QuizzesPage = lazy(() =>
  import('./pages/QuizzesPage').then((m) => ({ default: m.QuizzesPage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.DashboardPage }))
);
const TeacherModePage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.TeacherModePage }))
);
const BookmarksPage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.BookmarksPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.SettingsPage }))
);
const LoginPage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.LoginPage }))
);
const AdminPage = lazy(() =>
  import('./pages/DashboardAndTeacherPages').then((m) => ({ default: m.AdminPage }))
);
const DocsPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.DocsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.ContactPage }))
);
const FeedbackPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.FeedbackPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.PrivacyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.TermsPage }))
);
const DisclaimerPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.DisclaimerPage }))
);
const CookiePolicyPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.CookiePolicyPage }))
);
const AcceptableUsePage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AcceptableUsePage }))
);
const AccessibilityPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.AccessibilityPage }))
);
const LicensesPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.LicensesPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/StaticPages').then((m) => ({ default: m.NotFoundPage }))
);

const PageLoader: React.FC = () => (
  <div className="flex min-h-screen items-center justify-center bg-white text-xs font-medium text-slate-600 dark:bg-slate-950 dark:text-slate-400">
    Loading PseudoVerse workspace...
  </div>
);

const RouteTracker: React.FC = () => {
  const location = useLocation();
  useEffect(() => {
    initGoogleAnalytics();
  }, []);
  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);
  return null;
};

export function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <BrowserRouter>
          <RouteTracker />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/visualize" element={<Navigate to="/visualize/bubble-sort" replace />} />
              <Route path="/visualize/:algorithmId" element={<WorkspacePage />} />
              <Route path="/algorithm/:algorithmId" element={<AlgorithmDetailsPage />} />
              <Route path="/learn/:algorithmId" element={<AlgorithmDetailsPage />} />
              <Route path="/learn/:category/:algorithmId" element={<AlgorithmDetailsPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/complexity-lab" element={<ComplexityLabPage />} />
              <Route path="/debugger" element={<VisualDebuggerPage />} />
              <Route path="/new-features" element={<NewFeaturesPage />} />
              <Route path="/roadmaps" element={<RoadmapsPage />} />
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/teacher" element={<TeacherModePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/cookies" element={<CookiePolicyPage />} />
              <Route path="/acceptable-use" element={<AcceptableUsePage />} />
              <Route path="/accessibility" element={<AccessibilityPage />} />
              <Route path="/licenses" element={<LicensesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </UserProvider>
    </ThemeProvider>
  );
}

export default App;
