import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useSettings } from '@/lib/hooks';
import { buildPacingPlan } from '@/lib/pacing';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { PacingHeader } from '@/components/pacing/PacingHeader';
import { SwimLeg } from '@/components/pacing/SwimLeg';
import { TransitionPanel } from '@/components/pacing/TransitionPanel';
import { BikeLeg } from '@/components/pacing/BikeLeg';
import { RunLeg } from '@/components/pacing/RunLeg';
import { CourseNotes } from '@/components/pacing/CourseNotes';
import { PageLoading } from '@/components/layout/PageLoading';

export default function Pacing() {
  const settings = useSettings();

  if (settings === undefined) {
    return <PageLoading />;
  }

  const plan = buildPacingPlan(settings ?? null);

  if (!plan || !settings) {
    return (
      <article className="space-y-12">
        <SectionLabel numeral="VII" title="Race-Day Pacing" kicker="set a race first" />
        <p className="text-body max-w-reading text-ink-muted">
          The pacing plan is built from your target finish and discipline splits. Set them in{' '}
          <Link to="/settings" className="underline decoration-accent underline-offset-4 hover:text-ink">
            Settings
          </Link>{' '}
          (or edit them inline from the Dashboard), then come back.
        </p>
      </article>
    );
  }

  return (
    <article className="space-y-24">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <SectionLabel
          numeral="VII"
          title="Race-Day Pacing"
          kicker="discipline beats heroics — execute the plan"
        />
        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-3 py-1.5 border border-rule caps text-ink-muted hover:text-ink hover:border-ink-muted"
        >
          <Printer size={14} />
          print plan
        </button>
      </div>

      <PacingHeader plan={plan} settings={settings} />

      <hr className="hairline" />

      <SwimLeg plan={plan.swim} />

      <hr className="hairline" />

      <TransitionPanel plan={plan.t1} />

      <hr className="hairline" />

      <BikeLeg plan={plan.bike} />

      <hr className="hairline" />

      <TransitionPanel plan={plan.t2} />

      <hr className="hairline" />

      <RunLeg plan={plan.run} />

      <hr className="hairline" />

      <CourseNotes settings={settings} />
    </article>
  );
}
