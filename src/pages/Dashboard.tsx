import { useMemo } from 'react';
import { useSessions, useSettings } from '@/lib/hooks';
import { computePhases, currentPhase } from '@/lib/phase';
import { computeReadiness } from '@/lib/readiness';
import { CountdownHero } from '@/components/dashboard/CountdownHero';
import { PhaseStrip } from '@/components/dashboard/PhaseStrip';
import { ReadinessScore } from '@/components/dashboard/ReadinessScore';
import { SwimAlert } from '@/components/dashboard/SwimAlert';
import { DisciplineRow } from '@/components/dashboard/DisciplineRow';
import { LoadChart } from '@/components/dashboard/LoadChart';
import { ThisWeek } from '@/components/dashboard/ThisWeek';
import { RecentSessions } from '@/components/dashboard/RecentSessions';
import { PageLoading } from '@/components/layout/PageLoading';

export default function Dashboard() {
  const settings = useSettings();
  const sessions = useSessions();

  const planInfo = useMemo(() => {
    if (!settings) return null;
    const phases = computePhases(settings.planStartDate, settings.raceDate);
    const progress = currentPhase(phases);
    return { phases, progress };
  }, [settings]);

  const readiness = useMemo(() => {
    if (!planInfo) return null;
    return computeReadiness(sessions, planInfo.progress.phase.name);
  }, [sessions, planInfo]);

  // Loading: settings hook returns undefined while resolving, null when explicitly empty.
  if (settings === undefined) {
    return <PageLoading />;
  }

  return (
    <article className="space-y-24">
      <CountdownHero settings={settings} />

      {planInfo && <PhaseStrip phases={planInfo.phases} progress={planInfo.progress} />}

      {readiness && <ReadinessScore result={readiness} />}

      {planInfo && planInfo.progress.state !== 'pre-plan' && <SwimAlert sessions={sessions} />}

      <DisciplineRow sessions={sessions} />

      {planInfo && <LoadChart sessions={sessions} phase={planInfo.progress.phase.name} />}

      <ThisWeek sessions={sessions} />

      <RecentSessions sessions={sessions} />
    </article>
  );
}
