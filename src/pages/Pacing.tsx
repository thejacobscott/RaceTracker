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
import { EmptyPageState } from '@/components/layout/EmptyPageState';
import { fmtDateLong } from '@/lib/fmt';

export default function Pacing() {
  const settings = useSettings();

  if (settings === undefined) {
    return <PageLoading />;
  }

  const plan = buildPacingPlan(settings ?? null);

  if (!plan || !settings) {
    return (
      <EmptyPageState kicker="race-day pacing">
        <p className="empty-state max-w-reading">
          The pacing plan is built from your target finish and discipline
          splits — there's nothing to plan until those are set.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/races"
            className="inline-flex items-center px-5 py-3 border border-ink text-body caps text-ink hover:bg-ink hover:text-paper transition-colors whitespace-nowrap"
          >
            pick a race
          </Link>
          <Link
            to="/settings"
            className="inline-flex items-center px-5 py-3 border border-rule text-body caps text-ink-muted hover:text-ink hover:border-ink-muted transition-colors whitespace-nowrap"
          >
            open settings
          </Link>
        </div>
      </EmptyPageState>
    );
  }

  return (
    <article className="space-y-24">
      {/* Print-only header — repeats race name + date on every printed page
          so a folded race-day sheet always identifies itself. */}
      <header className="print-only border-b border-rule pb-3 mb-6">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-display text-lede-lg">
            {settings.raceName || 'Race-day pacing'}
          </span>
          <span className="caps">{fmtDateLong(settings.raceDate)}</span>
        </div>
      </header>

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
          <Printer size={14} aria-hidden="true" />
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
