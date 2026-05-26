import type { Session, Settings } from '@/lib/db';
import { projectRaceTime, type LegProjection } from '@/lib/prediction';
import { fmtDuration } from '@/lib/fmt';

interface Props {
  sessions: Session[];
  settings: Settings | null;
}

const BASIS_COPY: Record<string, string> = {
  recent_data: 'based on your best paces from the last 4 weeks',
  partial_data: 'mixed — some legs from data, some from your target splits',
  targets_only: 'no recent data yet — showing your target splits',
};

export function RaceTimePrediction({ sessions, settings }: Props) {
  if (!settings) {
    return (
      <section className="space-y-4">
        <header className="flex items-baseline justify-between">
          <span className="caps">projected finish</span>
          <span className="kicker text-ink-muted">configure a race first</span>
        </header>
      </section>
    );
  }

  const proj = projectRaceTime(sessions, settings);

  return (
    <section className="space-y-6">
      <header className="flex items-baseline justify-between">
        <span className="caps">projected finish</span>
        <span className="kicker text-ink-muted">{BASIS_COPY[proj.basis]}</span>
      </header>

      <div className="flex items-baseline gap-6 flex-wrap">
        <span className="data font-light text-[5.5rem] leading-none tracking-tight">
          {fmtDuration(proj.total)}
        </span>
        <span className="font-display italic text-ink-muted text-[1.25rem]">
          range <span className="data not-italic text-ink">{fmtDuration(proj.rangeMin)}</span> –{' '}
          <span className="data not-italic text-ink">{fmtDuration(proj.rangeMax)}</span>
        </span>
      </div>

      <hr className="hairline" />

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-10">
        <Leg label="swim" tint="text-swim" leg={proj.swim} />
        <Leg label="bike" tint="text-bike" leg={proj.bike} />
        <Leg label="run"  tint="text-run"  leg={proj.run} />
        <Leg label="transitions" tint="text-ink-muted" leg={{ seconds: proj.transitionSeconds, paceLabel: 'T1 + T2', fromData: true }} />
      </dl>
    </section>
  );
}

function Leg({ label, tint, leg }: { label: string; tint: string; leg: LegProjection }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="caps text-ink-faint">{label}</dt>
      <dd className={`data text-[1.5rem] font-medium ${tint}`}>{fmtDuration(leg.seconds)}</dd>
      {leg.fromData ? (
        <span className="data text-[0.8125rem] text-ink-muted">{leg.paceLabel}</span>
      ) : (
        <span className="text-[0.8125rem] text-ink-faint italic">
          {leg.paceLabel} · from target
        </span>
      )}
    </div>
  );
}
