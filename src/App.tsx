import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { PageLoading } from '@/components/layout/PageLoading';
import Dashboard from '@/pages/Dashboard';
import Sessions from '@/pages/Sessions';
import Gear from '@/pages/Gear';
import Milestones from '@/pages/Milestones';
import Settings from '@/pages/Settings';

// Heavy pages — split into their own chunks so first paint doesn't
// pay for them. Recharts-driven (Analytics, Nutrition), pacing math
// (Pacing), and the 25-race catalog (RaceFinder) all qualify.
const Analytics = lazy(() => import('@/pages/Analytics'));
const Pacing = lazy(() => import('@/pages/Pacing'));
const Nutrition = lazy(() => import('@/pages/Nutrition'));
const RaceFinder = lazy(() => import('@/pages/RaceFinder'));

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="sessions" element={<Sessions />} />
        <Route
          path="analytics"
          element={
            <Suspense fallback={<PageLoading />}>
              <Analytics />
            </Suspense>
          }
        />
        <Route path="gear" element={<Gear />} />
        <Route path="milestones" element={<Milestones />} />
        <Route
          path="races"
          element={
            <Suspense fallback={<PageLoading />}>
              <RaceFinder />
            </Suspense>
          }
        />
        <Route
          path="pacing"
          element={
            <Suspense fallback={<PageLoading />}>
              <Pacing />
            </Suspense>
          }
        />
        <Route
          path="nutrition"
          element={
            <Suspense fallback={<PageLoading />}>
              <Nutrition />
            </Suspense>
          }
        />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
