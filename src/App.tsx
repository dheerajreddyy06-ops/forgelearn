import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/Layout';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const TracksPage = lazy(() =>
  import('./pages/TracksPage').then((m) => ({ default: m.TracksPage })),
);
const LessonsPage = lazy(() =>
  import('./pages/LessonsPage').then((m) => ({ default: m.LessonsPage })),
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const ProblemWorkspacePage = lazy(() =>
  import('./pages/ProblemWorkspacePage').then((m) => ({ default: m.ProblemWorkspacePage })),
);
const AssessmentsPage = lazy(() =>
  import('./pages/AssessmentsPage').then((m) => ({ default: m.AssessmentsPage })),
);
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage })),
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })),
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

const RouteFallback: React.FC = () => (
  <div className="flex min-h-[300px] items-center justify-center text-sm text-[var(--text-muted)]">
    Loading view...
  </div>
);

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/tracks" element={<TracksPage />} />
              <Route path="/lessons" element={<LessonsPage />} />
              <Route path="/practice" element={<PracticePage />} />
              <Route path="/practice/:id" element={<ProblemWorkspacePage />} />
              <Route path="/assessments" element={<AssessmentsPage />} />
              <Route path="/playground" element={<PlaygroundPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
