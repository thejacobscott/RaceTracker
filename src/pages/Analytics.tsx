import { useSessions, useSettings } from '@/lib/hooks';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { RaceTimePrediction } from '@/components/analytics/RaceTimePrediction';
import { PaceTrends } from '@/components/analytics/PaceTrends';
import { HRTrends } from '@/components/analytics/HRTrends';
import { VolumeProgression } from '@/components/analytics/VolumeProgression';
import { TrainingLoadACWR } from '@/components/analytics/TrainingLoadACWR';
import { PRsBoard } from '@/components/analytics/PRsBoard';
import { PageLoading } from '@/components/layout/PageLoading';

export default function Analytics() {
  const sessions = useSessions();
  const settings = useSettings();

  if (settings === undefined) {
    return <PageLoading />;
  }

  return (
    <article className="space-y-24">
      <SectionLabel
        numeral="III"
        title="Analytics"
        kicker="six spreads, every one earning its space"
      />

      <RaceTimePrediction sessions={sessions} settings={settings} />

      <hr className="hairline" />

      <PaceTrends sessions={sessions} settings={settings} />

      <hr className="hairline" />

      <HRTrends sessions={sessions} settings={settings} />

      <hr className="hairline" />

      <VolumeProgression sessions={sessions} settings={settings} />

      <hr className="hairline" />

      <TrainingLoadACWR sessions={sessions} />

      <hr className="hairline" />

      <PRsBoard sessions={sessions} />
    </article>
  );
}
