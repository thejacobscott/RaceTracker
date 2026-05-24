import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import Dashboard from '@/pages/Dashboard';
import Sessions from '@/pages/Sessions';
import Analytics from '@/pages/Analytics';
import Gear from '@/pages/Gear';
import Milestones from '@/pages/Milestones';
import RaceFinder from '@/pages/RaceFinder';
import Pacing from '@/pages/Pacing';
import Nutrition from '@/pages/Nutrition';
import Settings from '@/pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="sessions" element={<Sessions />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="gear" element={<Gear />} />
        <Route path="milestones" element={<Milestones />} />
        <Route path="races" element={<RaceFinder />} />
        <Route path="pacing" element={<Pacing />} />
        <Route path="nutrition" element={<Nutrition />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
