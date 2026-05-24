import type { PacingPlan } from '@/lib/pacing';
import type { Settings } from '@/lib/db';
import { fmtDuration, fmtDateLong } from '@/lib/fmt';

interface Props {
  plan: PacingPlan;
  settings: Settings;
}

export function PacingHeader({ plan, settings }: Props) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-1">
        <span className="kicker text-ink-muted">{settings.raceName || 'race day'}</span>
        <span className="caps text-ink-faint">{fmtDateLong(settings.raceDate)} · plan</span>
      </div>

      <div className="flex items-baseline gap-6 flex-wrap">
        <span className="data font-light text-[6.5rem] leading-[0.95] tracking-tight text-ink">
          {fmtDuration(plan.finishSeconds)}
        </span>
        <span className="font-display italic text-ink-muted text-[1.25rem]">
          all in · including T1 and T2
        </span>
      </div>

      <hr className="hairline mt-6" />

      <dl className="grid grid-cols-2 sm:grid-cols-5 gap-y-4 gap-x-8 pt-2">
        <Leg label="swim"   value={plan.swim.totalSeconds} tint="text-swim" />
        <Leg label="t1"     value={plan.t1.seconds}        tint="text-ink-muted" small />
        <Leg label="bike"   value={plan.bike.totalSeconds} tint="text-bike" />
        <Leg label="t2"     value={plan.t2.seconds}        tint="text-ink-muted" small />
        <Leg label="run"    value={plan.run.totalSeconds}  tint="text-run" />
      </dl>
    </section>
  );
}

function Leg({
  label,
  value,
  tint,
  small,
}: {
  label: string;
  value: number;
  tint: string;
  small?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="caps text-ink-faint">{label}</dt>
      <dd className={`data font-medium ${tint} ${small ? 'text-[1.125rem]' : 'text-[1.5rem]'}`}>
        {fmtDuration(value)}
      </dd>
    </div>
  );
}
